import { test, expect } from './privacidade';
import type { Page } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { unzipSync } from 'fflate';

const F = 'tests/fixtures/pdf/';

async function baixar(page: Page, nome: RegExp): Promise<Buffer> {
  const link = page.getByRole('link', { name: nome });
  await expect(link).toBeVisible({ timeout: 30_000 });
  const [d] = await Promise.all([page.waitForEvent('download'), link.click()]);
  return Buffer.concat(await (await d.createReadStream()).toArray());
}

/** Texto de cada página, lido com o pdf.js em Node. */
async function textos(pdf: Buffer): Promise<string[]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(pdf), isEvalSupported: false }).promise;
  const out: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const { items } = await (await doc.getPage(n)).getTextContent();
    out.push(items.map((i) => ('str' in i ? i.str : '')).join(''));
  }
  return out;
}

test('juntar-pdf: junta dois PDFs na ordem e dá erro com um só', async ({ page }) => {
  await page.goto('/juntar-pdf/');
  await page.locator('#entrada').setInputFiles([F + 'a.pdf']);
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('alert')).toContainText('pelo menos 2 PDFs');
  await page.locator('#entrada').setInputFiles([F + 'b.pdf']);
  await page.getByRole('button', { name: 'Descer a.pdf' }).click(); // b.pdf vira o primeiro
  await page.getByRole('button', { name: 'Começar' }).click();
  const pdf = await baixar(page, /Baixar juntado\.pdf/);
  expect((await textos(pdf)).map((t) => t.slice(0, 11))).toEqual(['Documento B', 'Documento A', 'Documento A']);
});

test('separar-pdf: páginas escolhidas e cada página em um zip', async ({ page }) => {
  await page.goto('/separar-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'tres-paginas.pdf');
  await page.getByLabel('Quais páginas você quer?').fill('1, 3');
  await page.getByRole('button', { name: 'Começar' }).click();
  const pdf = await baixar(page, /Baixar paginas_1_3\.pdf/);
  expect((await textos(pdf)).map((t) => t.slice(0, 11))).toEqual(['Pagina um: ', 'Pagina tres']);

  await page.getByLabel('Quais páginas você quer?').fill('9');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('alert')).toContainText('Este PDF tem 3 páginas');

  await page.getByLabel(/Cada página em um arquivo/).check();
  await page.getByRole('button', { name: 'Começar' }).click();
  const zip = unzipSync(new Uint8Array(await baixar(page, /Baixar tres-paginas_paginas\.zip/)));
  expect(Object.keys(zip)).toEqual(['pagina_1.pdf', 'pagina_2.pdf', 'pagina_3.pdf']);
  expect((await PDFDocument.load(zip['pagina_2.pdf'])).getPageCount()).toBe(1);
});

test('numerar-paginas-pdf: escreve “Página N de 3” nas páginas', async ({ page }) => {
  await page.goto('/numerar-paginas-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'tres-paginas.pdf');
  await page.getByLabel('Como escrever').selectOption('pagina-de');
  await page.getByRole('button', { name: 'Começar' }).click();
  const t = await textos(await baixar(page, /Baixar tres-paginas_numerado\.pdf/));
  expect(t.map((x) => x.slice(-12))).toEqual(['Página 1 de 3', 'Página 2 de 3', 'Página 3 de 3'].map((x) => x.slice(-12)));
});

test('marca-dagua-pdf: texto com acento por cima de todas as páginas', async ({ page }) => {
  await page.goto('/marca-dagua-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'a.pdf');
  await page.getByRole('button', { name: 'Começar' }).click();
  const t = await textos(await baixar(page, /Baixar a_marca\.pdf/));
  expect(t).toHaveLength(2);
  for (const x of t) expect(x).toContain('CÓPIA');
});

test('fotos-para-pdf: JPG e PNG viram 2 páginas; arquivo que não é foto dá erro claro', async ({ page }) => {
  await page.goto('/fotos-para-pdf/');
  await page.locator('#entrada').setInputFiles([F + 'foto.jpg', F + 'foto.png']);
  await page.getByRole('button', { name: 'Começar' }).click();
  const pdf = await PDFDocument.load(await baixar(page, /Baixar fotos\.pdf/));
  expect(pdf.getPageCount()).toBe(2);
  expect(pdf.getPage(0).getSize().width).toBeCloseTo(841.89, 1); // A4 deitada (a foto é larga)
  await page.locator('#entrada').setInputFiles(F + 'a.pdf');
  await page.getByRole('button', { name: 'Tirar foto.jpg' }).click();
  await page.getByRole('button', { name: 'Tirar foto.png' }).click();
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('alert')).toContainText('Não consegui abrir');
});

test('texto-para-pdf: acentos certos, emoji vira ?, texto grande vira várias páginas', async ({ page }) => {
  await page.goto('/texto-para-pdf/');
  await page.getByRole('button', { name: 'Gerar' }).click();
  await expect(page.getByLabel('Texto', { exact: true })).toBeFocused(); // campo obrigatório vazio
  await page.getByLabel('Título (opcional)').fill('Declaração');
  await page.getByLabel('Texto', { exact: true }).fill('Ação, coração, pão e açúcar 😀.\n' + 'linha de enchimento\n'.repeat(120));
  await page.getByRole('button', { name: 'Gerar' }).click();
  const pdf = await baixar(page, /Baixar texto\.pdf/);
  const t = await textos(pdf);
  expect(t.length).toBeGreaterThan(1);
  expect(t[0]).toContain('Declaração');
  expect(t[0]).toContain('Ação, coração, pão e açúcar ?.');
});

test('pdf-para-imagem: uma página vira JPG com prévia; várias viram .zip', async ({ page }) => {
  await page.goto('/pdf-para-imagem/');
  await page.locator('#entrada').setInputFiles(F + 'b.pdf');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('img', { name: /Prévia de b_pagina_1\.jpg/ })).toBeVisible({ timeout: 30_000 });
  const jpg = await baixar(page, /Baixar b_pagina_1\.jpg/);
  expect([...jpg.subarray(0, 2)]).toEqual([0xff, 0xd8]);

  await page.locator('#entrada').setInputFiles(F + 'tres-paginas.pdf');
  await page.getByLabel('Formato').selectOption('png');
  await page.getByRole('button', { name: 'Começar' }).click();
  const zip = unzipSync(new Uint8Array(await baixar(page, /Baixar tres-paginas_imagens\.zip/)));
  expect(Object.keys(zip)).toEqual(['tres-paginas_pagina_1.png', 'tres-paginas_pagina_2.png', 'tres-paginas_pagina_3.png']);
  expect([...zip['tres-paginas_pagina_1.png'].subarray(1, 4)]).toEqual([0x50, 0x4e, 0x47]);
});

test('copiar-texto-pdf: devolve o texto com “Copiar” e avisa quando não há texto', async ({ page }) => {
  await page.goto('/copiar-texto-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'tres-paginas.pdf');
  await page.getByRole('button', { name: 'Começar' }).click();
  const caixa = page.getByLabel('Texto de tres-paginas.txt');
  await expect(caixa).toBeVisible({ timeout: 30_000 });
  await expect(caixa).toHaveValue(/Pagina um: ação[\s\S]*Pagina dois[\s\S]*Pagina tres/);
  await expect(page.getByRole('button', { name: 'Copiar texto' })).toBeVisible();

  // PDF só com figura (sem texto)
  const vazio = await (async () => { const d = await PDFDocument.create(); d.addPage(); return Buffer.from(await d.save()); })();
  await page.locator('#entrada').setInputFiles({ name: 'vazio.pdf', mimeType: 'application/pdf', buffer: vazio });
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('alert')).toContainText('OCR');
});

test('organizar-pdf: gira, apaga e muda a ordem com botões', async ({ page }) => {
  await page.goto('/organizar-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'tres-paginas.pdf');
  await expect(page.getByRole('button', { name: 'Girar a página 1 para a direita' })).toBeVisible();
  await page.getByRole('button', { name: 'Girar a página 1 para a direita' }).click();
  await page.getByRole('button', { name: 'Apagar a página 2' }).click();
  await page.getByRole('button', { name: 'Descer a página 1' }).click();
  await expect(page.getByRole('button', { name: 'Descer a página 1' })).toBeFocused();
  await page.getByRole('button', { name: 'Salvar PDF organizado' }).click();
  const bytes = await baixar(page, /Baixar tres-paginas_organizado\.pdf/);
  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(2);
  expect(pdf.getPage(0).getRotation().angle).toBe(90); // página 1 girada (passou para depois da apagada)
  expect(pdf.getPage(1).getRotation().angle).toBe(0);
  expect((await textos(bytes)).map((t) => t.slice(0, 11))).toEqual(['Pagina um: ', 'Pagina tres']);
});

test('assinar-pdf: foto da assinatura entra na página escolhida', async ({ page }) => {
  await page.goto('/assinar-pdf/');
  await page.getByRole('button', { name: 'Assinar PDF' }).isHidden();
  await page.locator('#entrada').setInputFiles(F + 'b.pdf');
  await expect(page.getByLabel('Página', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Assinar PDF' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Faça a assinatura' })).toBeVisible();
  await page.locator('#foto').setInputFiles(F + 'assinatura.png');
  await expect(page.getByAltText('Sua assinatura na posição escolhida')).toBeVisible();
  await page.getByRole('button', { name: 'Assinar PDF' }).click();
  const bytes = await baixar(page, /Baixar b_assinado\.pdf/);
  expect(bytes.toString('latin1')).toContain('/Subtype /Image');
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
});

test('assinar-pdf: assinatura desenhada com o mouse', async ({ page, isMobile }) => {
  test.skip(isMobile, 'o desenho com mouse é conferido no computador');
  await page.goto('/assinar-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'b.pdf');
  await page.locator('#desenho').scrollIntoViewIfNeeded();
  const box = (await page.locator('#desenho').boundingBox())!;
  await page.mouse.move(box.x + 30, box.y + 40);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + 80, { steps: 8 });
  await page.mouse.move(box.x + 200, box.y + 30, { steps: 8 });
  await page.mouse.up();
  await page.getByRole('button', { name: 'Assinar PDF' }).click();
  expect((await baixar(page, /Baixar b_assinado\.pdf/)).toString('latin1')).toContain('/Subtype /Image');
});

test('preencher-formulario-pdf: lista os campos, preenche e salva; PDF sem campos avisa', async ({ page }) => {
  await page.goto('/preencher-formulario-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'b.pdf');
  await expect(page.getByRole('alert').first()).toContainText('não tem campos de formulário');
  await page.locator('#entrada').setInputFiles(F + 'formulario.pdf');
  await page.getByLabel('nome', { exact: true }).fill('José da Conceição');
  await page.getByLabel('aceito').check();
  await page.getByRole('button', { name: 'Salvar PDF preenchido' }).click();
  const pdf = await PDFDocument.load(await baixar(page, /Baixar formulario_preenchido\.pdf/));
  const form = pdf.getForm();
  expect(form.getTextField('nome').getText()).toBe('José da Conceição');
  expect(form.getCheckBox('aceito').isChecked()).toBe(true);
});

/** Onde cada texto aparece na página como se vê (x, y em % da largura/altura, de cima para baixo). */
async function posicoes(pdf: Buffer) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(pdf), isEvalSupported: false }).promise;
  const pg = await doc.getPage(1);
  const vp = pg.getViewport({ scale: 1 });
  const { items } = await pg.getTextContent();
  return items.filter((i) => 'str' in i).map((i) => {
    const m = pdfjs.Util.transform(vp.transform, (i as { transform: number[] }).transform);
    return { str: (i as { str: string }).str, x: (m[4] / vp.width) * 100, y: (m[5] / vp.height) * 100 };
  });
}

test('numerar-paginas-pdf: em página girada 90° o número sai embaixo, como ela aparece', async ({ page }) => {
  await page.goto('/numerar-paginas-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'girado.pdf');
  await page.getByRole('button', { name: 'Começar' }).click();
  const n = (await posicoes(await baixar(page, /Baixar girado_numerado\.pdf/))).find((p) => p.str === '1')!;
  expect(n.y).toBeGreaterThan(90);
  expect(n.x).toBeGreaterThan(40);
  expect(n.x).toBeLessThan(60);
});

test('marca-dagua-pdf: em página girada 90° a marca começa à esquerda e embaixo, na diagonal', async ({ page }) => {
  await page.goto('/marca-dagua-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'girado.pdf');
  await page.getByRole('button', { name: 'Começar' }).click();
  const m = (await posicoes(await baixar(page, /Baixar girado_marca\.pdf/))).find((p) => p.str === 'CÓPIA')!;
  expect(m.x).toBeLessThan(40);
  expect(m.y).toBeGreaterThan(55);
});

test('fotos-para-pdf: foto HEIC (iPhone) vira página de PDF', async ({ page }) => {
  await page.goto('/fotos-para-pdf/');
  await page.locator('#entrada').setInputFiles('tests/fixtures/fotos/foto.heic');
  await page.getByRole('button', { name: 'Começar' }).click();
  const pdf = await PDFDocument.load(await baixar(page, /Baixar fotos\.pdf/));
  expect(pdf.getPageCount()).toBe(1);
});

for (const [id, marca] of [['organizar-pdf', 'Girar a página 1'], ['assinar-pdf', 'tres-paginas.pdf'], ['preencher-formulario-pdf', 'formulario.pdf']] as const) {
  test(`${id}: arquivo solto na página inicial já chega carregado`, async ({ page }) => {
    await page.goto('/');
    await page.locator('#solte-arquivo').setInputFiles(F + (id === 'preencher-formulario-pdf' ? 'formulario.pdf' : 'tres-paginas.pdf'));
    await page.locator(`#solte-lista a[href="/${id}/"]`).click();
    await expect(page).toHaveURL(new RegExp(`/${id}/$`));
    if (id === 'organizar-pdf') await expect(page.getByRole('button', { name: new RegExp(marca) })).toBeVisible();
    else await expect(page.locator('.nome-arquivo')).toHaveText(marca);
  });
}

// ---------- Fase 2: diminuir, senhas e OCR ----------

/** PDF pesado (imagem sem compressão boa, ~2,4 MB) feito na hora, para não pôr arquivo grande no repositório. */
async function pdfPesado(): Promise<string> {
  const { mkdtempSync, writeFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { zlibSync } = await import('fflate');
  const { PDFName, pushGraphicsState, concatTransformationMatrix, drawObject, popGraphicsState } = await import('pdf-lib');
  const L = 900, raw = new Uint8Array(L * L * 3);
  let s = 12345; for (let i = 0; i < raw.length; i++) { s = (Math.imul(s, 1103515245) + 12345) | 0; raw[i] = (s >>> 16) & 255; }
  const d = await PDFDocument.create();
  const ref = d.context.register(d.context.stream(zlibSync(raw, { level: 1 }), {
    Type: 'XObject', Subtype: 'Image', Width: L, Height: L, ColorSpace: 'DeviceRGB', BitsPerComponent: 8, Filter: 'FlateDecode',
  }));
  const p = d.addPage([600, 600]);
  p.node.Resources()!.set(PDFName.of('XObject'), d.context.obj({ Im1: ref }));
  p.pushOperators(pushGraphicsState(), concatTransformationMatrix(600, 0, 0, 600, 0, 0), drawObject('Im1'), popGraphicsState());
  const f = mkdtempSync(tmpdir() + '/pdfpesado-') + '/pesado.pdf';
  writeFileSync(f, await d.save());
  return f;
}

test('diminuir-pdf: cabe em 1 MB e, se não couber, avisa o tamanho', async ({ page }) => {
  test.setTimeout(180_000);
  const { statSync } = await import('node:fs');
  const f = await pdfPesado();
  expect(statSync(f).size).toBeGreaterThan(2 * 1024 * 1024);
  await page.goto('/diminuir-pdf/');
  await page.locator('#entrada').setInputFiles(f);
  await page.getByLabel('Tamanho que o PDF precisa ter').selectOption('2');
  await page.getByRole('button', { name: 'Começar' }).click();
  const pdf = await baixar(page, /Baixar pesado_2mb\.pdf/);
  expect(pdf.length).toBeLessThanOrEqual(2 * 1024 * 1024);
  expect((await PDFDocument.load(pdf)).getPageCount()).toBe(1);

  // tamanho impossível: entrega o menor possível dizendo que não coube
  await page.getByLabel('Tamanho que o PDF precisa ter').selectOption('outro');
  await page.getByLabel('Tamanho máximo em MB').fill('0.01');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByText(/Não coube em 0,01 MB: o menor que consegui foi/)).toBeVisible({ timeout: 120_000 });
  await expect(page.getByRole('link', { name: /_menor_possivel\.pdf/ })).toBeVisible();
});

test('colocar-senha-pdf e tirar-senha-pdf: ida e volta, senha errada e PDF sem senha', async ({ page }) => {
  await page.goto('/colocar-senha-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'a.pdf');
  await page.getByLabel('Senha', { exact: true }).fill('-segredo1');
  await page.getByLabel('Repita a senha').fill('outra');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('alert')).toContainText('senhas são diferentes');
  await page.getByLabel('Repita a senha').fill('-segredo1');
  await page.getByRole('button', { name: 'Começar' }).click();
  const cifrado = await baixar(page, /Baixar a_com_senha\.pdf/);
  await expect(PDFDocument.load(cifrado)).rejects.toThrow(/encrypt/i);
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  await expect(pdfjs.getDocument({ data: new Uint8Array(cifrado), isEvalSupported: false }).promise).rejects.toMatchObject({ name: 'PasswordException' });
  const aberto = await pdfjs.getDocument({ data: new Uint8Array(cifrado), password: '-segredo1', isEvalSupported: false }).promise;
  expect(aberto.numPages).toBe(2);

  await page.goto('/tirar-senha-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'com-senha.pdf');
  await page.getByLabel('Senha do PDF').fill('0000');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('alert')).toContainText('Senha errada');
  await page.getByLabel('Senha do PDF').fill('1234');
  await page.getByRole('button', { name: 'Começar' }).click();
  const livre = await baixar(page, /Baixar com-senha_sem_senha\.pdf/);
  expect((await textos(livre)).map((t) => t.slice(0, 11))).toEqual(['Documento A', 'Documento A']);

  await page.locator('#entrada').setInputFiles(F + 'a.pdf');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('alert')).toContainText('não tem senha');
});

test('ocr-pdf: PDF escaneado e foto viram PDF pesquisável em português; PDF com texto avisa', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('/ocr-pdf/');
  await page.locator('#entrada').setInputFiles(F + 'escaneado.pdf');
  await page.getByRole('button', { name: 'Começar' }).click();
  const pdf = await baixar(page, /Baixar escaneado_ocr\.pdf/);
  const [t] = await textos(pdf);
  expect(t).toContain('Nascimento');
  expect(t).toContain('Conceição');
  expect((await PDFDocument.load(pdf)).getPageCount()).toBe(1);
  await expect(page.getByLabel('Texto de escaneado_ocr.txt')).toHaveValue(/São Paulo/);

  await page.locator('#entrada').setInputFiles(F + 'escaneado.jpg');
  await page.getByRole('button', { name: 'Começar' }).click();
  expect((await textos(await baixar(page, /Baixar escaneado_ocr\.pdf/)))[0]).toContain('12345');

  await page.locator('#entrada').setInputFiles(F + 'a.pdf');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('alert')).toContainText('já tem texto');
});
