// Use `import { test, expect } from './privacidade'` em todo teste de ferramenta:
// o teste falha se a página pedir qualquer coisa fora do próprio site (trava de privacidade).
import { test as base, expect } from '@playwright/test';

export const test = base.extend<{ semEnvio: void }>({
  semEnvio: [async ({ page, baseURL }, use) => {
    const fora: string[] = [];
    page.on('request', (r) => {
      const u = r.url();
      if (!u.startsWith(baseURL!) && !u.startsWith('blob:') && !u.startsWith('data:')) fora.push(u);
    });
    await use();
    expect(fora, 'pedidos para fora do site').toEqual([]);
  }, { auto: true }],
});
export { expect };
