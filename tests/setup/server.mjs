import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { parseEnv } from 'node:util';

const HOST = '127.0.0.1';
const READY_TIMEOUT_MS = 30_000;
const POLL_INTERVAL_MS = 150;
const SHUTDOWN_TIMEOUT_MS = 5_000;

const require = createRequire(import.meta.url);

function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, HOST, () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        server.close(() => reject(new Error('Não foi possível obter porta.')));
        return;
      }

      const { port } = address;
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(port);
      });
    });
  });
}

function canConnect(host, port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function sendSignal(child, signal) {
  if (!child.pid) {
    return;
  }

  try {
    if (process.platform !== 'win32') {
      process.kill(-child.pid, signal);
    } else {
      child.kill(signal);
    }
  } catch (error) {
    if (error?.code !== 'ESRCH') {
      throw error;
    }
  }
}

async function stopServer(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  const exitPromise = new Promise((resolve) => {
    child.once('close', resolve);
  });

  sendSignal(child, 'SIGTERM');

  const exitedGracefully = await Promise.race([
    exitPromise.then(() => true),
    wait(SHUTDOWN_TIMEOUT_MS).then(() => false),
  ]);

  if (
    !exitedGracefully &&
    child.exitCode === null &&
    child.signalCode === null
  ) {
    sendSignal(child, 'SIGKILL');
    await exitPromise;
  }
}

async function waitForServerReady(child, port, getOutput) {
  const deadline = Date.now() + READY_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(
        `Servidor Next.js encerrou antes de ficar pronto (código ${child.exitCode ?? child.signalCode}).\n${getOutput()}`,
      );
    }

    if (await canConnect(HOST, port)) {
      return;
    }

    await wait(POLL_INTERVAL_MS);
  }

  throw new Error(
    `Tempo esgotado aguardando o servidor Next.js em http://${HOST}:${port}.\n${getOutput()}`,
  );
}

function loadDevelopmentEnvDefaults() {
  const envFilePath = path.join(process.cwd(), '.env.development');

  if (!fs.existsSync(envFilePath)) {
    return {};
  }

  return parseEnv(fs.readFileSync(envFilePath, 'utf8'));
}

export default async function setup(project) {
  const port = await getAvailablePort();
  const nextBin = require.resolve('next/dist/bin/next');
  const outputChunks = [];

  const serverProcess = spawn(
    process.execPath,
    [nextBin, 'start', '-H', HOST, '-p', String(port)],
    {
      cwd: process.cwd(),
      env: {
        ...loadDevelopmentEnvDefaults(),
        ...process.env,
        NODE_ENV: 'production',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: process.platform !== 'win32',
    },
  );

  serverProcess.stdout?.on('data', (chunk) => {
    outputChunks.push(chunk.toString());
  });
  serverProcess.stderr?.on('data', (chunk) => {
    outputChunks.push(chunk.toString());
  });

  try {
    await waitForServerReady(serverProcess, port, () => outputChunks.join(''));
  } catch (error) {
    await stopServer(serverProcess);
    throw error;
  }

  project.provide('baseUrl', `http://${HOST}:${port}`);

  return async () => {
    await stopServer(serverProcess);
  };
}
