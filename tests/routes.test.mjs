import { describe, expect, inject, it } from 'vitest';

describe('Rotas da aplicação', () => {
  const baseUrl = inject('baseUrl');

  it('retorna 200 na Home e exibe "Em construção"', async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain('Em construção');
  });

  it('retorna 404 para um endereço que não existe', async () => {
    const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);
    await response.body?.cancel();

    expect(response.status).toBe(404);
  });
});
