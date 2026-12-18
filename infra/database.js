import { Client } from 'pg';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);

function isLocalHost(host) {
  return Boolean(host) && LOCAL_HOSTS.has(host.toLowerCase());
}

function getHostFromConnectionString(connectionString) {
  try {
    return new URL(connectionString).hostname;
  } catch {
    return null;
  }
}

function getSSLValues(host) {
  if (process.env.POSTGRES_CA) {
    return {
      ca: process.env.POSTGRES_CA,
    };
  }

  if (process.env.POSTGRES_SSL === 'true') {
    return true;
  }

  if (process.env.POSTGRES_SSL === 'false') {
    return false;
  }

  if (host && !isLocalHost(host)) {
    return true;
  }

  return false;
}

function getClientConfig() {
  const connectionString = process.env.DATABASE_URL?.trim();

  if (connectionString) {
    const host = getHostFromConnectionString(connectionString);

    return {
      connectionString,
      ssl: getSSLValues(host),
    };
  }

  const host = process.env.POSTGRES_HOST;

  return {
    host,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    ssl: getSSLValues(host),
  };
}

async function getNewClient() {
  const client = new Client(getClientConfig());

  await client.connect();
  return client;
}

async function query(queryObject) {
  let client;

  try {
    client = await getNewClient();
    const result = await client.query(queryObject);
    return result;
  } finally {
    await client?.end();
  }
}

const database = {
  query,
  getNewClient,
};

export default database;
