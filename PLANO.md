# Arquivo Livre — Plano do projeto (repositório `tool4all`)

> Status: **só planejamento**. Nada foi construído ainda.
> Data: 02/12/2026.

---

## PARTE 1 — Para você (sem jargão)

### A ideia em uma frase
Um site em português com as ferramentas de arquivo que todo mundo precisa no dia a dia (juntar PDF, diminuir PDF, foto para concurso, Word para PDF, tirar senha de boleto…), **grátis de verdade, sem limite, sem cadastro e sem marca d'água**.

### Por que outros sites cobram (o que a pesquisa mostrou)
- O **Smallpdf** só deixa fazer **2 tarefas por dia** no plano grátis. Juntar e comprimir já gasta tudo.
- O **iLovePDF** limita tamanho de arquivo, quantidade por dia e trava OCR (ler texto de documento escaneado), lote e outras funções no plano pago.
- A reclamação mais comum: a pessoa envia o arquivo, espera processar e **só no final** descobre que tem que pagar.
- Motivo real dos limites: esses sites processam o arquivo **no computador deles**, e isso custa dinheiro. Por isso eles limitam.

### Como o Arquivo Livre consegue ser grátis para sempre
O trabalho é feito **no próprio celular ou computador da pessoa**, dentro do navegador. O arquivo **nunca sai do aparelho**.
- Não temos servidor para pagar → não precisamos limitar nada.
- É mais seguro: documentos com CPF, contratos e exames não vão para ninguém.
- É mais rápido: não precisa enviar e baixar o arquivo.
- O site fica hospedado de graça no GitHub Pages.

O único "custo" é para a pessoa: algumas ferramentas pesadas (ex.: Word para PDF) precisam baixar um "motor" na primeira vez. O site **avisa antes** quanto vai baixar. Depois fica guardado.

### Decisões que eu tomei (você pode vetar qualquer uma)
| Assunto | Decisão | Por quê |
|---|---|---|
| Nome do site | **Arquivo Livre** | Fala português, explica tudo: arquivo + livre (grátis e sem amarras). Fácil para qualquer idade. |
| Nome do repositório | Continua `tool4all` | Trocar muda o endereço do site. Não vale a pena. |
| Anúncios | **Nenhum no lançamento** | Anúncio confunde pessoas mais velhas ("isso é botão de baixar?"). Dá para decidir depois. |
| Cadastro / login | **Nunca** | É justamente o que irrita nos concorrentes. |
| Coleta de dados | **Nenhuma**. Sem cookies. | Facilita a LGPD e combina com a promessa de privacidade. |
| Código aberto | **Sim** (licença AGPL-3.0) | Algumas peças que vamos usar (remover fundo, compressão) exigem isso. E aumenta a confiança: qualquer um pode conferir que o arquivo não sai do aparelho. |

### O que eu preciso que você ative (quando eu avisar, na Fase 0)
1. **Deixar o repositório público.** No plano grátis do GitHub, o GitHub Pages **só funciona em repositório público**. (Hoje o `tool4all` está privado.)
   - GitHub → repositório → *Settings* → *General* → lá embaixo, *Change visibility* → *Public*.
2. **Ligar o GitHub Pages pelo GitHub Actions.**
   - *Settings* → *Pages* → em *Source*, escolher **GitHub Actions**.
3. Mais nada. Não precisa de conta paga, domínio nem servidor.

Endereço do site depois de ativo: `https://justavibecodingaddict.github.io/tool4all/`

### As ferramentas (organizadas por "o que você quer fazer")
As pessoas não pensam em "formato", pensam em **tarefa**. Por isso o site é organizado assim:

**1. Juntar e organizar PDF**
- Juntar PDFs · Separar PDF · Organizar páginas (girar, apagar, mudar a ordem) · Numerar páginas · Marca d'água

**2. Diminuir o tamanho**
- Diminuir PDF — com botões prontos: "caber em 30 MB (gov.br)", "10 MB", "5 MB", "2 MB"
- Diminuir foto para KB — botões prontos: "100 KB (concursos)", "200 KB", "70 KB (Lattes)"
- Mudar tamanho da imagem

**3. Transformar em PDF**
- Fotos para PDF (inclusive foto de iPhone, que vem em HEIC) · Word para PDF · Excel para PDF · PowerPoint para PDF · Texto para PDF

**4. Transformar o PDF em outra coisa**
- PDF para imagem (JPG/PNG) · PDF para Word · PDF para Excel · Copiar o texto do PDF

**5. Documento escaneado**
- Ler texto de documento escaneado (OCR em português) — os órgãos do governo pedem PDF "com OCR"

**6. Assinar e senha**
- Assinar PDF (desenhar com o dedo, digitar ou foto da assinatura)
- Colocar senha no PDF
- **Tirar senha do PDF** (quando você sabe a senha — ex.: fatura e boleto que vêm travados com o CPF)
- Preencher formulário PDF

**7. Fotos**
- Converter foto (HEIC→JPG, WEBP→JPG, PNG↔JPG) · Remover fundo · **Foto 3x4** (corta, fundo branco e monta folha para imprimir) · Cortar foto

**8. Planilhas**
- Excel ↔ CSV

**Depois (fase final):** vídeo para MP3, diminuir vídeo para WhatsApp, funcionar sem internet, escanear documento pela câmera.

### Como vai ser o visual (nada genérico)
- **Ideia central: "papel e marca-texto".** Fundo cor de papel (bege bem claro), texto escuro, e um destaque amarelo como se fosse grifado com marca-texto. Os arquivos aparecem como folhinhas de papel com a ponta dobrada.
- **Cor principal: verde-escuro** (passa confiança e "pode ir"). Cada tipo de arquivo tem sua cor **e** seu nome escrito (PDF vermelho, Word azul, Excel verde, PowerPoint laranja, Foto roxo) — nunca só a cor.
- **Letra grande e muito legível** (fonte feita para baixa visão). Botões grandes, fáceis de tocar.
- **Botão "A+"** para aumentar a letra do site inteiro.
- **Tela inicial:**
  1. Uma caixa grande: **"O que você precisa fazer?"** — a pessoa escreve do jeito dela ("juntar", "diminuir", "foto do concurso", "boleto com senha") e o site acha.
  2. **"Solte um arquivo aqui e eu mostro o que dá para fazer com ele."** — a pessoa arrasta qualquer arquivo e o site sugere as ferramentas certas. Ideal para quem não sabe o nome da ferramenta.
  3. As categorias acima, em cartões.
- **Toda ferramenta tem os mesmos 3 passos visíveis:** ① Escolha o arquivo → ② Ajuste → ③ Baixe. Barra de progresso com texto honesto ("Juntando página 4 de 12…"). No final: tamanho antes e depois.
- Faixa fixa em toda ferramenta: **"Grátis de verdade. Sem limite. Sem cadastro. Seu arquivo não sai do seu aparelho."**
- Movimento suave e discreto; quem desliga animações no aparelho não vê animação nenhuma.
- Modo escuro automático para quem usa o celular no escuro.

### Ordem de construção
| Fase | O que entra | Resultado |
|---|---|---|
| **0 — Base** | Visual, tela inicial, busca, página modelo de ferramenta, página de privacidade, publicação automática | Site no ar, ainda sem ferramentas. **Aqui eu peço para você ativar o Pages.** |
| **1 — As mais procuradas (leves)** | Juntar, Separar, Organizar, Fotos→PDF, PDF→Imagem, Diminuir foto para KB, Mudar tamanho, Converter foto, Assinar, Numerar, Marca d'água, Texto→PDF, Excel↔CSV | **Lançamento.** Já resolve a maior parte do dia a dia. |
| **2 — Motores médios** | Diminuir PDF, Colocar/Tirar senha, OCR, Copiar texto, Remover fundo, Foto 3x4, Preencher formulário | Fecha as ferramentas que os concorrentes mais cobram. |
| **3 — Office (pesado)** | Word/Excel/PowerPoint→PDF, PDF→Word, PDF→Excel | Antes, um teste técnico para confirmar que roda bem no GitHub Pages. |
| **4 — Extras** | Vídeo/áudio, funcionar offline, scanner pela câmera | Bônus. |

### Riscos que você precisa saber
1. **Word/Excel/PowerPoint para PDF é a parte mais difícil.** O "motor" pesa bastante (dezenas de MB na primeira vez) e precisa de um truque técnico para rodar no GitHub Pages. Funciona em outros projetos, mas vou testar antes de prometer. Se não ficar bom, existe um plano B mais leve (com qualidade um pouco menor em documentos muito enfeitados).
2. **PDF para Word nunca fica perfeito** em nenhum site do mundo (nem nos pagos). Vamos deixar isso claro na página.
3. **Celular muito antigo** pode ficar lento com arquivos grandes. O site vai avisar quando o arquivo for grande.
4. **Assinatura do site é "desenho" da assinatura**, não tem valor de certificado digital. Para valor jurídico, a página indica o assinador gratuito do gov.br.

---

## PARTE 2 — Técnico (para quem for construir)

### Princípios
- **100% client-side.** Nenhum arquivo do usuário é enviado a lugar nenhum. Nenhum `fetch` com dados do usuário. Sem analytics com cookies.
- **Carregar motor só quando a ferramenta abre** (import dinâmico). A home precisa ser leve (< 150 KB de JS).
- **Avisar antes de baixar motor > 5 MB** ("Esta ferramenta baixa 18 MB na primeira vez. Continuar?") e guardar em cache.
- **Processar em Web Worker** para não travar a tela.
- **Nada de dependência para poucas linhas.** Cada biblioteca abaixo resolve algo grande.

### Stack
| Peça | Escolha | Motivo |
|---|---|---|
| Gerador do site | **Astro** (saída estática) | Uma página HTML real por ferramenta (bom para SEO: "juntar pdf", "comprimir pdf" têm ~1,6–1,7 mi buscas/mês globais) com header/rodapé compartilhados, sem framework no cliente. |
| JS das ferramentas | TypeScript puro (sem React) | Menos peso, menos coisa para manter. |
| CSS | CSS puro com variáveis (tokens abaixo) | Sem Tailwind: o design é próprio, poucas telas-modelo. |
| Ícones | Lucide (SVG inline, só os usados) | Nada de emoji como ícone. |
| Testes | Playwright: 1 teste de fumaça por ferramenta com arquivo de exemplo em `tests/fixtures/` | Garante que cada ferramenta gera um arquivo válido. Roda no CI. |
| Deploy | GitHub Actions oficial do Astro → GitHub Pages | Push na `main` publica sozinho. `base: '/tool4all'` no config. |

### Bibliotecas por ferramenta
| Ferramentas | Biblioteca | Licença | Observação |
|---|---|---|---|
| Juntar, separar, organizar, girar, numerar, marca d'água, assinar (visual), texto→PDF, fotos→PDF | **pdf-lib** | MIT | Leve, padrão do mercado. |
| Miniaturas, PDF→imagem, copiar texto | **pdf.js** (pdfjs-dist) | Apache-2.0 | |
| Diminuir PDF | **Ghostscript WASM** (perfis `/ebook`, `/screen`) | AGPL-3.0 | Lazy load. Para "caber em X MB": tentar perfis do mais leve ao mais forte até caber. |
| Colocar/tirar senha, preencher formulário | **qpdf-wasm** ou **mupdf.js** (decidir no início da Fase 2 pelo tamanho) | Apache-2.0 / AGPL-3.0 | pdf-lib não criptografa. |
| OCR | **tesseract.js** + idioma `por` (self-host do traineddata) | Apache-2.0 | Gera PDF pesquisável (texto invisível por cima). |
| HEIC→JPG | **heic-to** (libheif) | LGPL | Segue releases do libheif. |
| Diminuir foto para KB / mudar tamanho / converter | Canvas + `toBlob` (busca binária de qualidade; se não couber, reduz dimensão) | — | Sem biblioteca. |
| Remover fundo, Foto 3x4 | **@imgly/background-removal** (self-host dos .onnx/.wasm) | AGPL-3.0 | WebGPU quando houver, senão WASM. |
| Excel↔CSV, PDF→Excel (montagem do .xlsx) | **SheetJS CE** (baixar de cdn.sheetjs.com, não do npm) | Apache-2.0 | Versão do npm está desatualizada. |
| Word/Excel/PPT→PDF | **LibreOffice WASM** (`@bentopdf/libreoffice-wasm` ou `@matbee/libreoffice-converter`) | MPL-2.0 | Pesado (~dezenas a centenas de MB). Precisa `SharedArrayBuffer` → **coi-serviceworker** só nessas páginas. Arquivos > 100 MB não cabem no git → servir via jsDelivr. **Fazer spike antes.** |
| PDF→Word | **PyMuPDF WASM** (pymupdf + pdf2docx em Pyodide) — plano B: texto + parágrafos via pdf.js gerando DOCX simples | AGPL-3.0 | Spike na Fase 3. |
| Vídeo/áudio (Fase 4) | ffmpeg.wasm (+ coi-serviceworker) | LGPL | |

Por que **não** fazer fork do BentoPDF (projeto aberto com 100+ ferramentas de PDF no navegador): só cobre PDF (faltam foto 3x4, KB para concurso, remover fundo), a interface é genérica e em inglês, e é grande demais para alguém iniciante manter. Mas ele **prova que tudo isso roda em site estático** e serviu de referência para a escolha das bibliotecas acima.

### Estrutura de pastas
```
tool4all/
├── PLANO.md
├── astro.config.mjs          # site + base '/tool4all'
├── public/
│   ├── engines/              # wasm/modelos self-hosted (< 100 MB cada)
│   └── coi-serviceworker.js  # só usado nas páginas de Office/vídeo
├── src/
│   ├── data/tools.ts         # lista única de ferramentas: id, nome, categoria, sinônimos de busca, tipos aceitos, peso do motor
│   ├── layouts/Base.astro    # header (busca, A+), faixa "grátis de verdade", rodapé
│   ├── components/           # DropZone, Steps, ProgressBar, FileCard, ResultCard, EngineNotice
│   ├── pages/
│   │   ├── index.astro       # home: busca + "solte um arquivo" + categorias
│   │   ├── privacidade.astro
│   │   └── [tool].astro      # página gerada para cada item de tools.ts
│   ├── tools/<id>.ts         # lógica de cada ferramenta (roda em worker)
│   └── styles/tokens.css
└── tests/
    ├── fixtures/             # PDFs, fotos, docx de exemplo
    └── tools.spec.ts
```
`tools.ts` é a **fonte única**: home, busca, "solte um arquivo" e as páginas saem dela. Ferramenta nova = 1 entrada em `tools.ts` + 1 arquivo em `src/tools/` + 1 teste.

### Contrato de cada ferramenta
```ts
// src/tools/<id>.ts
export async function run(files: File[], options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void): Promise<{ name: string; blob: Blob }[]>
```
A página-modelo cuida de escolher arquivo, mostrar passos, progresso, erro e download. A ferramenta só transforma arquivos.

### Design system (tokens)
Gerei uma sugestão com a skill de UI/UX; ela propôs "neumorfismo" com fundo escuro — **rejeitei**, porque tem risco alto de contraste ruim, péssimo para idosos. Direção própria:

```css
:root {
  /* papel e tinta */
  --bg: #FBF8F3;          /* papel */
  --surface: #FFFFFF;
  --ink: #1F2328;         /* texto principal, contraste > 14:1 */
  --ink-soft: #4B5563;    /* texto secundário, > 7:1 no papel */
  --line: #E7E1D6;
  /* marca */
  --primary: #0B6E4F;     /* verde-escuro; texto branco por cima = AA */
  --primary-hover: #095C42;
  --on-primary: #FFFFFF;
  --highlight: #FFD84D;   /* marca-texto (fundo de destaque, nunca texto) */
  --danger: #B42318;
  --success: #067647;
  /* cores por tipo de arquivo (sempre com rótulo escrito) */
  --t-pdf: #C8102E; --t-word: #1D5FBF; --t-excel: #157A3C;
  --t-ppt: #C2410C; --t-image: #7C3AED; --t-text: #4B5563;
  /* tipografia */
  --font-head: "Bricolage Grotesque", system-ui, sans-serif;
  --font-body: "Atkinson Hyperlegible Next", system-ui, sans-serif;
  --text-base: 1.125rem;  /* 18px; o botão A+ sobe para 21px */
  --leading: 1.6;
  /* forma */
  --radius: 14px;
  --tap: 48px;            /* alvo mínimo de toque */
  --shadow-paper: 0 1px 0 #E7E1D6, 0 8px 24px -12px rgb(31 35 40 / .18);
}
@media (prefers-color-scheme: dark) {
  :root { --bg:#16181B; --surface:#1F2226; --ink:#F2EFE9; --ink-soft:#B8BCC4; --line:#2E3238; --primary:#3DBE8B; --on-primary:#0B1F17; }
}
```
- Fontes **self-hosted** (woff2, subset latin + acentos), não Google Fonts (privacidade e LGPD).
- Motivo visual: cartão de ferramenta = folha com canto dobrado (CSS `clip-path`), "chips" de formato `PDF → DOCX`, palavra-chave do título com fundo `--highlight`.
- Movimento: só CSS. Entrada dos cartões com fade+8px (200–300 ms), botão com resposta ao toque (150 ms). Tudo desligado em `prefers-reduced-motion`. Sem GSAP.

### Regras de UX e acessibilidade (obrigatórias)
- WCAG 2.2 AA. Contraste ≥ 4,5:1. Foco sempre visível. Tudo funciona só com teclado.
- **Reordenar (páginas/arquivos) nunca só por arrastar:** botões "↑ subir / ↓ descer" ao lado (WCAG 2.5.7).
- Botão de escolher arquivo **e** área de soltar (no celular arrastar quase não existe).
- Rótulos sempre visíveis (nada de placeholder como rótulo). Erro em português claro, perto do campo, dizendo o que fazer.
- Progresso com texto, não só barra. `aria-live` para anunciar "Pronto! Seu arquivo está pronto para baixar."
- Nome do arquivo final legível: `contrato_junto.pdf`, `foto_100kb.jpg`.
- Avisar arquivo grande (> 100 MB ou > 300 páginas) em celular.
- Testar em 375, 768, 1024, 1440 px. Sem rolagem lateral. Zoom nunca bloqueado.

### SEO (para as pessoas acharem)
- Uma página por ferramenta com título no jeito que o brasileiro busca: "Juntar PDF grátis e sem limite", "Comprimir PDF para 30 MB (gov.br)", "Diminuir foto para 100 KB para concurso", "Tirar senha de PDF de boleto".
- Cada página: H1 claro, "como usar" em 3 passos, 3–5 perguntas frequentes (dados estruturados FAQ), links para ferramentas relacionadas.
- `sitemap.xml`, `robots.txt`, Open Graph com imagem por categoria, `lang="pt-BR"`.

### Critério de pronto de cada fase
- **Fase 0:** site publicado pelo Actions; home com busca e "solte um arquivo" funcionando sobre `tools.ts` (ferramentas aparecem como "em breve"); Lighthouse ≥ 95 em acessibilidade e desempenho; página de privacidade.
- **Fases 1–4:** cada ferramenta com teste Playwright passando (gera arquivo válido a partir do fixture) e verificação manual no celular. Nenhuma requisição de rede com dados do usuário (conferir na aba Network).
- **Spike da Fase 3 (antes de construir):** DOCX de 5 páginas com tabela e imagem → PDF no Chrome Android e no Safari iPhone, pelo GitHub Pages, com coi-serviceworker. Medir tamanho baixado e tempo. Se > 60 s ou falhar no iPhone → plano B.

### O que fica de fora de propósito
Contas de usuário, nuvem, histórico, IA de "conversar com PDF", assinatura com certificado digital ICP-Brasil, tradução de documentos, API para desenvolvedores, outros idiomas além de pt-BR. Tudo isso exige servidor ou foge do objetivo.
