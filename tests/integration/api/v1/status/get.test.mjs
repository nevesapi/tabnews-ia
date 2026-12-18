import { describe, expect, inject, it } from 'vitest';

describe('GET /api/v1/status', () => {
  const baseUrl = inject('baseUrl');

  it('retorna 200 com data/hora atual e métricas reais do banco de dados', async () => {
    const beforeRequest = Date.now();
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const afterRequest = Date.now();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');

    const responseBody = await response.json();

    expect(responseBody.updated_at).toBeDefined();
    const parsedUpdatedAt = new Date(responseBody.updated_at);
    expect(responseBody.updated_at).toBe(parsedUpdatedAt.toISOString());
    expect(parsedUpdatedAt.getTime()).toBeGreaterThanOrEqual(
      beforeRequest - 1000,
    );
    expect(parsedUpdatedAt.getTime()).toBeLessThanOrEqual(afterRequest + 1000);

    expect(responseBody.dependencies.database.version).toBe('19.0');
    expect(responseBody.dependencies.database.max_connections).toBe(100);
    expect(responseBody.dependencies.database.opened_connections).toBe(1);
  });

  it('teste sem expect de propósito para validar plugin do Vitest no ESLint', async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);
    await response.body?.cancel();
  });
});
