# Arquivo Livre — Plano do projeto (repositório `tool4all`)

> Status: **Fase 3 no ar** (57 ferramentas) em https://tool4all.arquivolivre.workers.dev/ — falta o teste do dono no celular (Fases 1, 2 e 3: Office em Android/iPhone) e o Pix lido por app de banco. Próximo: Fase 4 (IA no aparelho), quando o dono pedir.
> Versão 5 — 02/12/2026. Regras do projeto em `CLAUDE.md` e equipe de 7 agentes em `.claude/agents/` (Fable proibido). Versão 4: hospedagem passa a ser o **Cloudflare** (grátis, tráfego ilimitado). Versão 3: regra de **custo zero para o dono**. Versão 2: o site deixa de ser só de PDF e vira uma **central de ferramentas do dia a dia** (documentos, fotos, áudio, vídeo, QR code, arquivos compactados, currículo e mais).

---

## PARTE 1 — Para você (sem jargão)

### A ideia em uma frase
Um site em português com **todas as ferramentas de arquivo** que as pessoas precisam no dia a dia e que outros sites escondem atrás de pagamento: PDF, foto, áudio do WhatsApp, vídeo, QR code, currículo, arquivo RAR… **Grátis de verdade, sem limite, sem cadastro, sem marca d'água.**

### Onde os outros sites cobram (o que a pesquisa mostrou)
| Tipo de ferramenta | Como os sites "grátis" pegam a pessoa |
|---|---|
| PDF (juntar, comprimir, converter) | Smallpdf: **2 tarefas por dia**. iLovePDF: limite de tamanho, de tarefas por dia, e OCR/lote só no pago. |
| Vídeo e áudio (cortar, converter, comprimir) | 123apps: **5 arquivos por dia**, até 500 MB, com anúncios. |
| QR code | O pior golpe da lista: o QR "grátis" **para de funcionar depois de 7 a 14 dias** se a pessoa não assinar — muitas vezes já impresso em cartão, panfleto e convite de casamento. |
| Currículo | No Brasil, sites cobram R$ 3–5 "para baixar o PDF" e depois **cobram assinatura escondida** (há reclamações de R$ 144+ no cartão). |
| Remover fundo de foto | remove.bg: grátis só em **baixa resolução** (0,25 megapixel); em boa qualidade, paga. |
| Transcrever áudio em texto | TurboScribe: **3 transcrições por dia**, de até 30 minutos. |
| Gravar a tela | Muitos colocam **marca d'água** ou limite de tempo — a marca d'água é o paywall. |
| Melhorar foto, separar voz da música, texto em voz | Créditos, assinatura de US$ 4–30 por mês. |

### Como o Arquivo Livre consegue ser grátis para sempre
Tudo é feito **no próprio celular ou computador da pessoa**, dentro do navegador. O arquivo **nunca sai do aparelho**.
- Sem servidor para pagar → nada para limitar.
- Mais seguro: documento com CPF, áudio pessoal, foto de família não vão para ninguém.
- Mais rápido: não precisa enviar e baixar.
- Hospedagem grátis no Cloudflare.

Hoje o navegador já consegue até rodar "inteligência artificial" no aparelho (transcrever áudio, tirar fundo de foto, gerar voz). Outros projetos abertos já fazem isso de graça para centenas de milhares de pessoas, sem servidor.

O único "custo" é para a pessoa: ferramentas pesadas baixam um "motor" na primeira vez (de 5 MB a ~170 MB). O site **avisa antes** quanto vai baixar e guarda para as próximas vezes.

### Quanto custa para você: R$ 0 (regra do projeto)
**Regra dura:** nenhuma peça do projeto pode ter custo. Nada de servidor, nada de serviço pago, nada de inteligência artificial "por assinatura". Se um dia alguma ideia exigir pagar algo, eu aviso antes — e a resposta padrão é **não fazer**.

| O que o site precisa | Onde fica | Custo |
|---|---|---|
| Hospedar o site | **Cloudflare** (plano grátis, só arquivos estáticos — tráfego ilimitado e sem cobrança) | R$ 0 |
| Publicar automaticamente a cada mudança | Cloudflare conectado ao GitHub: cada mudança salva no repositório vai para o ar sozinha | R$ 0 |
| Testes automáticos | GitHub Actions — grátis e sem limite em repositório público | R$ 0 |
| Processar os arquivos | No aparelho de quem usa | R$ 0 |
| "Motores" grandes (Word→PDF, IA) | Servidores públicos gratuitos de arquivos: jsDelivr e Hugging Face. Quem baixa é o visitante, uma vez só | R$ 0 |
| Inteligência artificial | Roda no aparelho de quem usa. **Nenhuma API paga** (nada de ChatGPT/Gemini cobrando por uso) | R$ 0 |
| Endereço do site | `tool4all.<nome-da-sua-conta>.workers.dev` (endereço grátis do Cloudflare) | R$ 0 (um `.com.br` custaria ~R$ 40/ano — fica de fora) |
| Banco de dados, login, e-mail | Não existem | R$ 0 |

**Por que Cloudflare e não GitHub Pages:** no Cloudflare o tráfego do site é ilimitado e grátis (o GitHub Pages tem limite de 100 GB/mês). E o Cloudflare deixa a gente ligar uma configuração de segurança que as ferramentas de Word→PDF e vídeo precisam — no GitHub Pages isso exigiria um "remendo".
**O que faria o Cloudflare cobrar:** só rodar código no servidor deles. O nosso site **não roda nada lá**, só entrega arquivos prontos. Isso fica como regra no projeto.

**Travas de segurança (fazer quando tiver tempo, 2 minutos cada):**
- **Cloudflare:** a conta grátis não pede cartão. **Não cadastre cartão** lá.
- **GitHub:** em *Settings → Billing and licensing*, confira que **não há cartão cadastrado** e que o limite de gastos está em **US$ 0**.
Sem cartão cadastrado, nenhum dos dois tem como cobrar nada, mesmo que algo dê errado.

**Plano B (se o Cloudflare mudar as regras um dia):** o mesmo site sobe no GitHub Pages sem mudar nada no conteúdo. Também R$ 0.

### Decisões que eu tomei (você pode vetar qualquer uma)
| Assunto | Decisão | Por quê |
|---|---|---|
| Nome do site | **Arquivo Livre** | Continua servindo: foto, áudio e vídeo também são arquivos. Fácil para qualquer idade. |
| Hospedagem | **Cloudflare** (plano grátis) | Tráfego ilimitado, grátis, e resolve a configuração das ferramentas pesadas. |
| Nome do repositório | Continua `tool4all` | Vira o começo do endereço do site. |
| Anúncios | **Nenhum no lançamento** | Anúncio confunde pessoas mais velhas ("isso é o botão de baixar?"). |
| Cadastro / login | **Nunca** | É exatamente o que irrita nos concorrentes. |
| Coleta de dados | **Nenhuma**. Sem cookies. | LGPD simples e combina com a promessa de privacidade. |
| Código aberto | **Sim** (licença AGPL-3.0), repositório **público** | Algumas peças que vamos usar exigem que o código seja público. E qualquer um pode conferir que o arquivo não sai do aparelho. |
| Calculadoras | **Fora** | Como você pediu. |

### O que eu preciso de você (quando eu avisar, na Fase 0)
**Importante: nunca me mande senha.** Tudo é feito por conectores (você autoriza com um clique) ou por você clicando nos botões que eu indicar.

1. ✅ **Feito (02/12/2026).** **Deixar o repositório público** (exigência da licença e deixa os testes automáticos grátis).
   GitHub → *Settings* → *General* → lá embaixo, *Change visibility* → *Public*.
2. **Criar uma conta grátis no Cloudflare** (`dash.cloudflare.com`, sem cartão).
3. ✅ **Feito (02/12/2026).** **Ligar o Cloudflare ao repositório (uma vez só, ~3 minutos):** no painel do Cloudflare → *Workers & Pages* → *Create* → *Import a repository* → autorizar o GitHub → escolher `tool4all` → conferir que o nome do projeto ficou **exatamente `tool4all`** (se for outro nome, a publicação falha) → *Deploy*. Só faça isso depois que a Fase 0 estiver na `main`. Eu deixo toda a configuração pronta dentro do repositório; você só confirma.
4. ✅ **Conector do Cloudflare: feito** (02/12/2026). Conferi pela conexão que a conta está vazia (nenhum projeto ainda). Com ele eu confiro se a publicação deu certo sem te pedir print.

**Hugging Face (só lá na Fase 3 ou 4):** criar uma conta grátis, para guardarmos uma cópia nossa dos motores de IA (assim não dependemos de outra pessoa manter os arquivos no ar). O **conector do Hugging Face já está ligado** (02/12/2026) — ele me ajuda a procurar e conferir os motores. Para *copiar* os motores para a sua conta, vou precisar de uma "chave de escrita" do Hugging Face, que você cola **no GitHub** (em *Settings → Secrets*), nunca aqui no chat. Eu passo o passo a passo na hora.

### O catálogo completo (62 ferramentas, organizadas por "o que você quer fazer")
Legenda do peso para a pessoa: 🟢 leve (abre na hora) · 🟡 médio (baixa 5–40 MB uma vez) · 🔴 pesado (baixa 40–200 MB uma vez)

**1. PDF — juntar e organizar**
- 🟢 Juntar PDFs · Separar PDF · Organizar páginas (girar, apagar, mudar ordem) · Numerar páginas · Marca d'água no PDF · Assinar PDF (desenho/foto da assinatura) · Preencher formulário PDF

**2. Diminuir tamanho**
- 🟡 Diminuir PDF — botões prontos "caber em 30 MB (gov.br)", "10 MB", "5 MB", "2 MB"
- 🟢 Diminuir foto para KB — "100 KB (concursos)", "200 KB", "70 KB (Lattes)"
- 🟡 Diminuir vídeo para o WhatsApp (até 16 MB) ou para e-mail (25 MB)
- 🟢 Mudar tamanho da foto

**3. Transformar em PDF**
- 🟢 Fotos para PDF (inclusive foto de iPhone/HEIC) · Texto para PDF
- 🔴 Word para PDF · Excel para PDF · PowerPoint para PDF

**4. Transformar o PDF em outra coisa**
- 🟢 PDF para imagem (JPG/PNG) · Copiar o texto do PDF
- 🔴 PDF para Word · PDF para Excel

**5. Documento escaneado e senhas**
- 🟡 Ler texto de documento escaneado (OCR em português) — o governo pede PDF "com OCR"
- 🟡 Colocar senha no PDF · **Tirar senha do PDF** (quando você sabe a senha — fatura/boleto travado com CPF)

**6. Fotos**
- 🟢 Converter foto (HEIC→JPG, WEBP→JPG, PNG↔JPG) · Cortar · Girar · Marca d'água na foto · **Tirar dados escondidos da foto** (local GPS, modelo do celular) · Borrar parte da foto (rosto, placa, documento) · Juntar fotos (colagem simples)
- 🟡 **Remover fundo** (qualidade total, sem crédito) · **Foto 3x4** (corta, fundo branco, monta folha para imprimir)
- 🔴 **Melhorar foto** (aumentar resolução 2x/4x com IA)

**7. Áudio**
- 🟢 **Áudio do WhatsApp para MP3** · Converter áudio (MP3, WAV, M4A, OGG) · Cortar áudio · Juntar áudios · Fazer toque de celular · Aumentar/diminuir volume · Gravador de voz
- 🟢 **Limpar ruído de fundo** de gravação de voz
- 🔴 **Transcrever áudio em texto** (português, sem limite de minutos) · Texto em voz (voz brasileira natural)
- 🔴 Separar voz da música (karaokê / só a voz)

**8. Vídeo**
- 🟡 Cortar vídeo · Converter vídeo (MOV→MP4 etc.) · **Tirar o áudio do vídeo (MP3)** · Vídeo para GIF · Tirar o som do vídeo · Girar vídeo
- 🔴 **Gerar legenda automática** (arquivo .SRT em português)
- 🟢 **Gravar a tela** do computador (com ou sem câmera, sem marca d'água, sem limite de tempo)

**9. QR code e códigos**
- 🟢 **Criar QR code que nunca expira** (link, Wi-Fi, WhatsApp, contato, texto) — com cor e logo
- 🟢 **QR code do Pix** (copia e cola + imagem, com ou sem valor)
- 🟢 Ler QR code de uma foto/print · Criar código de barras

**10. Arquivos compactados e planilhas**
- 🟢 Criar ZIP · Abrir ZIP
- 🟡 **Abrir RAR e 7z** (muita gente não consegue no celular)
- 🟢 Excel ↔ CSV

**11. Documentos prontos para preencher**
- 🟢 **Currículo** (modelos bonitos, baixa o PDF **sem pagar nada**, fica salvo só no seu aparelho)
- 🟢 **Recibo** (com valor escrito por extenso)

**Fica para o final:** funcionar sem internet, escanear documento pela câmera, livro digital (EPUB→PDF).

### O que eu decidi deixar de fora (e por quê)
| Ferramenta | Motivo |
|---|---|
| Baixar vídeo do YouTube/Instagram | Viola as regras dessas plataformas e direitos autorais; também exigiria servidor. |
| Remover marca d'água de foto/vídeo dos outros | Serve principalmente para usar conteúdo alheio sem permissão. |
| Gerar imagens com IA, "conversar com PDF", traduzir documentos | Precisa de servidor caro ou modelos enormes; foge do "grátis para sempre". |
| Clonar voz, trocar rosto | Risco alto de golpe e uso indevido. |
| Calculadoras e contadores | Você pediu para não incluir. |
| Assinatura digital com certificado (ICP-Brasil) | Exige certificado da pessoa; a página aponta para o assinador gratuito do gov.br. |

### Como vai ser o visual (nada genérico)
- **Ideia central: "papel e marca-texto".** Fundo cor de papel, texto escuro, destaque amarelo como marca-texto. Os arquivos aparecem como folhinhas com a ponta dobrada.
- **Cor principal: verde-escuro.** Cada tipo de arquivo tem cor **e** nome escrito (PDF, Word, Excel, Foto, Áudio, Vídeo…) — nunca só a cor.
- **Letra grande e muito legível**, botões grandes, botão **"A+"** para aumentar a letra.
- **Com 62 ferramentas, achar é o mais importante.** A tela inicial tem:
  1. Caixa grande **"O que você precisa fazer?"** — a pessoa escreve do jeito dela ("áudio do zap", "foto do concurso", "boleto com senha", "qr code pix") e o site acha.
  2. **"Solte um arquivo aqui e eu mostro o que dá para fazer com ele."** Solta um áudio → aparece "Transformar em MP3, Transcrever, Cortar…". Solta um PDF → aparece "Juntar, Diminuir, Assinar…".
  3. **"As mais usadas"** (uma fileira curta).
  4. As 11 categorias em cartões.
- **Toda ferramenta tem os mesmos 3 passos:** ① Escolha o arquivo → ② Ajuste → ③ Baixe. Progresso com texto honesto. No fim, tamanho antes e depois.
- Faixa fixa: **"Grátis de verdade. Sem limite. Sem cadastro. Seu arquivo não sai do seu aparelho."**
- Movimento suave e discreto; modo escuro automático.

### Ordem de construção
| Fase | O que entra | Resultado |
|---|---|---|
| **0 — Base** | Visual, tela inicial, busca, "solte um arquivo", página modelo, privacidade, publicação automática | Site no ar. **Aqui eu peço para você criar a conta no Cloudflare e ligar ao repositório.** |
| **1 — Leves e mais procuradas** (todas 🟢) | PDF básico, fotos básicas, QR code + Pix, áudio do WhatsApp→MP3 e áudio básico, limpar ruído, gravar tela e voz, ZIP, Excel↔CSV, currículo, recibo | **Lançamento** com 38 ferramentas. |
| **2 — Motores médios** (🟡) | Diminuir PDF, senha, OCR, remover fundo, foto 3x4, vídeo (cortar, converter, comprimir para WhatsApp, GIF, tirar áudio), abrir RAR/7z | Fecha o que os concorrentes mais cobram. |
| **3 — Office** (🔴) | Word/Excel/PowerPoint→PDF, PDF→Word/Excel | Antes, um teste técnico para confirmar que roda bem no celular e no computador. |
| **4 — IA no aparelho** (🔴) | Transcrever áudio, legenda automática, texto em voz, melhorar foto, separar voz da música | Os "premium" dos outros, de graça. |
| **5 — Extras** | Funcionar sem internet, scanner pela câmera, EPUB | Bônus. |

### Riscos que você precisa saber
1. **Word/Excel/PowerPoint para PDF** é o mais difícil: motor grande (dezenas de MB na primeira vez). Vou testar antes. Plano B mais leve existe (qualidade um pouco menor em documentos muito enfeitados).
2. **Ferramentas de IA (🔴) dependem do aparelho.** Em computador bom e celular recente funcionam bem; em celular antigo podem ficar lentas ou não abrir. O site vai testar o aparelho e avisar **antes** de baixar, em vez de travar no meio.
3. **Gravar a tela só funciona no computador.** Celulares não deixam sites gravarem a tela (o site avisa e ensina o gravador do próprio celular).
4. **PDF para Word nunca fica perfeito** em nenhum site, nem nos pagos. A página vai deixar isso claro.
5. **Dependemos da boa vontade de serviços gratuitos** (Cloudflare, GitHub, jsDelivr, Hugging Face). Hoje todos são grátis para projetos como este, mas as regras podem mudar. Por isso o plano já tem saída: trocar de hospedagem (GitHub Pages) e guardar cópia própria dos motores — sempre sem custo. Nenhum dado da pessoa vai para esses serviços, só o download do motor.
6. **QR do Pix:** o site só gera o código; ele não confirma pagamento e recibo não é nota fiscal. A página diz isso.

---

## PARTE 2 — Técnico (para quem for construir)

### Princípios
- **Custo zero para o dono (regra dura, acima de qualquer outra decisão técnica):**
  - Sem backend, sem serverless functions, sem banco, sem API paga (nada de OpenAI/Gemini/remove.bg etc.).
  - GitHub Actions só com runner padrão `ubuntu-latest` (grátis e ilimitado em repo público). **Nunca** "larger runners" (cobram até em repo público).
  - Repo **público** obrigatório (AGPL + Actions grátis).
  - Nada de domínio pago; usar `*.workers.dev`.
  - **Cloudflare só com arquivos estáticos:** Worker *assets-only* (sem `main` no `wrangler.jsonc`, sem Functions, sem KV/D1/R2). Requisições a arquivos estáticos são grátis e ilimitadas; qualquer script no servidor entraria na cota do plano grátis — proibido sem falar com o dono. **Nunca ligar "Workers Caching" nem `run_worker_first`**: com eles cada visita passa a contar na cota (100 mil por dia no grátis) e o site pararia ao estourar.
  - Workers Builds no plano grátis: 3.000 minutos de build por mês, 1 build por vez, até 20 min cada. Build do site deve ficar em poucos minutos; não disparar builds à toa.
  - Dependência nova só se for open source e gratuita para uso não comercial e comercial.
  - Qualquer coisa que gere cobrança potencial → parar e perguntar ao dono antes.
- **100% client-side.** Nenhum arquivo, texto ou chave Pix do usuário sai do navegador. Nenhum `fetch` com dado do usuário. Sem analytics com cookies.
- **Motor só carrega quando a ferramenta abre** (import dinâmico). Home < 150 KB de JS.
- **Aviso antes de baixar motor > 5 MB** com tamanho real, e cache (Cache API).
- **Checagem de capacidade antes do motor 🔴**: WebGPU? memória (`navigator.deviceMemory`)? Se não der, explica e oferece alternativa (modelo menor).
- **Processamento em Web Worker** para não travar a tela.
- **Onde fica cada coisa (para não estourar limites gratuitos):**
  - Site (HTML/CSS/JS/fontes, motores pequenos) → Cloudflare. Limites do plano grátis: 20.000 arquivos por versão e 25 MiB por arquivo — folgado para o site; motores acima disso nunca vão para o Cloudflare.
  - Bibliotecas e WASM médios publicados no npm → **jsDelivr** (pacotes npm até 150 MB).
  - Arquivos grandes (LibreOffice WASM, Whisper, Demucs, Real-ESRGAN, vozes Piper) → **Hugging Face** (repositórios públicos grátis, arquivos grandes, CORS liberado). Começar apontando para os repositórios originais; na Fase 3/4 espelhar os usados numa conta HF gratuita do dono, fixando a versão (commit hash) na URL.
  - Plano B documentado: **GitHub Pages** (grátis, limite suave de 100 GB/mês). O build do Astro é o mesmo; só muda o destino do deploy e volta o `coi-serviceworker` para as páginas que precisam de isolamento.
- **Sem dependência para poucas linhas** (ex.: BR Code do Pix ~40 linhas, escrito por nós com teste).

### Stack
| Peça | Escolha | Motivo |
|---|---|---|
| Gerador do site | **Astro** (saída estática) | Uma página HTML real por ferramenta (SEO) com layout compartilhado, sem framework no cliente. |
| JS das ferramentas | TypeScript puro | Menos peso. |
| CSS | CSS puro com variáveis (tokens abaixo) | Design próprio, poucas telas-modelo. |
| Ícones | Lucide (SVG inline, só os usados) | Nada de emoji como ícone no site. |
| Testes | Playwright: 1 teste de fumaça por ferramenta com fixture em `tests/fixtures/` + testes unitários das lógicas próprias (Pix, extenso, busca) | Roda no CI. |
| Deploy | **Cloudflare Workers Builds** (integração com GitHub) → Worker com *static assets* | Push na `main` publica sozinho. `wrangler.jsonc` com `name: "tool4all"` (tem que ser igual ao nome do projeto no painel), `compatibility_date` do dia da criação e `assets: { directory: "./dist", not_found_handling: "404-page" }`, sem `main`. Astro com `base: '/'`. GitHub Actions fica só para testes (Playwright). |
| Cabeçalhos HTTP | Arquivo `public/_headers` (suportado pelo Cloudflare em static assets) | Segurança básica em todas as páginas; `Cross-Origin-Opener-Policy: same-origin` + `Cross-Origin-Embedder-Policy: require-corp` (ou `credentialless`) **só** nas páginas de Office e ffmpeg, para liberar `SharedArrayBuffer` sem remendo. Cache longo para `/_astro/*`. |

### Bibliotecas por ferramenta
| Ferramentas | Biblioteca / API | Licença | Notas |
|---|---|---|---|
| PDF básico (juntar, separar, organizar, numerar, marca d'água, assinar, fotos→PDF, texto→PDF, currículo, recibo) | **pdf-lib** | MIT | |
| Miniaturas, PDF→imagem, copiar texto, preencher formulário (render) | **pdf.js** | Apache-2.0 | |
| Diminuir PDF | **Ghostscript WASM** | AGPL-3.0 | Perfis `/ebook`→`/screen` até caber no alvo. |
| Senha PDF | **qpdf-wasm** ou **mupdf.js** (decidir pelo tamanho no início da Fase 2) | Apache-2.0 / AGPL-3.0 | pdf-lib não criptografa. |
| OCR | **tesseract.js** + `por` | Apache-2.0 | PDF pesquisável com camada de texto invisível. |
| HEIC | **heic-to** (libheif) | LGPL | |
| Fotos básicas (KB, tamanho, converter, cortar, girar, marca d'água, borrar, colagem, tirar EXIF) | Canvas + `toBlob` / `createImageBitmap` | — | Recodificar pelo canvas já remove EXIF. KB-alvo: busca binária de qualidade, depois reduz dimensão. |
| Remover fundo, foto 3x4 | **@imgly/background-removal** | AGPL-3.0 | WebGPU → WASM. |
| Melhorar foto | **onnxruntime-web** + Real-ESRGAN `RealESR_General_x4` (~5 MB) e opção x4plus (~36 MB fp16) | MIT / BSD-3 | Processar em blocos (tiles) para não estourar memória. |
| Áudio: converter, cortar, juntar, toque, volume, WhatsApp→MP3 | Web Audio API (`decodeAudioData`) + **mediabunny** (+ extensão de encoder MP3) | MPL-2.0 (verificar extensão MP3) | Opus/OGG do WhatsApp decodifica nativamente no Chrome/Firefox; no Safari testar, fallback ffmpeg.wasm. |
| Gravar voz / gravar tela | `MediaRecorder` + `getUserMedia` / `getDisplayMedia` | — | Sem biblioteca. Tela só desktop. |
| Limpar ruído | **RNNoise WASM** (`@sapphi-red/web-noise-suppressor` ou jitsi) via `OfflineAudioContext` | Apache-2.0 | ~100–500 KB, leve. |
| Vídeo (cortar, converter, comprimir para alvo em MB, tirar áudio, tirar som, girar) | **mediabunny** (WebCodecs) | MPL-2.0 | Aceleração por hardware. Fallback **ffmpeg.wasm** (isolamento via `_headers`) quando o navegador não decodifica o formato. |
| Vídeo para GIF | mediabunny (extrair quadros) + **gifenc** | MIT | |
| Transcrever / legenda SRT | **transformers.js** + Whisper multilíngue (`base` ~200 MB; `tiny` como opção leve) | Apache-2.0 / MIT | WebGPU quando houver; WASM senão. Forçar `language: 'portuguese'`. |
| Texto em voz | **piper-tts-web** + vozes pt-BR (ex.: `faber`) | MIT (conferir licença de cada voz) | Roda só com WASM/CPU, funciona até no Safari. |
| Separar voz da música | **demucs-onnx** `htdemucs_ft_vocals` fp16 (~166 MB) | MIT | Só desktop recomendado. |
| QR code (criar) | **qrcode** (ou `uqr`) | MIT | Sempre QR **estático**: o conteúdo vai direto no código, nunca por link nosso. Logo no centro com correção de erro H. |
| QR / código de barras (ler) | `BarcodeDetector` nativo → fallback **zxing-wasm** | MIT / Apache-2.0 | |
| Código de barras (criar) | **JsBarcode** | MIT | |
| Pix | Código próprio (EMV TLV + CRC16-CCITT) | — | Teste com o exemplo oficial do Manual do BR Code do BACEN (o CRC inclui o "6304"). |
| ZIP criar/abrir | **fflate** | MIT | |
| RAR / 7z abrir | **libarchive.js** | MIT (libarchive BSD) | Worker; senha suportada. |
| Excel↔CSV, PDF→Excel | **SheetJS CE** (cdn.sheetjs.com) | Apache-2.0 | |
| Word/Excel/PPT→PDF | **LibreOffice WASM** (`@bentopdf/libreoffice-wasm` / `@matbee/libreoffice-converter`) + isolamento via `_headers` | MPL-2.0 | **Spike obrigatório.** |
| PDF→Word | **PyMuPDF WASM** — plano B: texto+parágrafos via pdf.js gerando DOCX simples | AGPL-3.0 | Spike na Fase 3. |
| Recibo (valor por extenso) | Código próprio | — | Teste com valores de borda (0,01; 1.000.000,00; 21; 101). |

Referências que provam viabilidade estática: BentoPDF (100+ ferramentas de PDF no navegador, AGPL), Free AI Video Upscaler (WebGPU+WebCodecs, 250 mil usuários/mês sem servidor), whisper-web (transformers.js), demucs-onnx (separação de voz no navegador). **Não** vamos fazer fork de nenhum: só PDF, interface genérica em inglês, grandes demais para manter.

### Estrutura de pastas
```
tool4all/
├── PLANO.md
├── astro.config.mjs          # saída estática, base '/'
├── public/
│   └── _headers              # segurança + COOP/COEP só nas páginas de Office/ffmpeg
├── wrangler.jsonc            # Worker só com arquivos estáticos (sem script)
├── src/
│   ├── data/tools.ts         # FONTE ÚNICA: id, nome, categoria, sinônimos, tipos aceitos (MIME/extensão), peso 🟢🟡🔴, tamanho do motor, fase
│   ├── layouts/Base.astro    # header (busca, A+), faixa "grátis de verdade", rodapé
│   ├── layouts/Tool.astro    # moldura de toda página de ferramenta (título, selos, como usar, FAQ, relacionadas)
│   ├── components/           # ToolRunner (página-modelo: passos, aviso de motor, aparelho, progresso, erro, download), DropZone, Field, ToolCard, Icon
│   ├── workers/runner.ts     # roda src/tools/<id>.ts num Web Worker (import.meta.glob = cada ferramenta baixa só quando usada)
│   ├── pages/
│   │   ├── index.astro       # busca + "solte um arquivo" + mais usadas + categorias
│   │   ├── categoria/[cat].astro
│   │   ├── privacidade.astro
│   │   ├── [tool].astro      # gerada para cada item de tools.ts (menos customPage pronta)
│   │   ├── teste-isolamento.astro  # técnica: confere COOP/COEP (noindex)
│   │   └── teste-modelo.astro      # técnica: prova a página-modelo com src/tools/exemplo.ts (noindex)
│   ├── tools/<id>.ts         # lógica de cada ferramenta (em worker)
│   ├── lib/                  # código próprio pequeno: pix.ts, extenso.ts, search.ts (+ testes)
│   └── styles/tokens.css
└── tests/
    ├── fixtures/             # PDF, JPG, HEIC, OGG do WhatsApp, MP4 curto, RAR, DOCX…
    ├── unit/*.test.ts        # node --test (busca, Pix, extenso)
    └── e2e/*.spec.ts         # Playwright contra `wrangler dev` (aplica public/_headers como no ar), computador + celular
```
Ferramenta nova = 1 entrada em `tools.ts` + 1 arquivo em `src/tools/` + 1 teste. Ferramentas de "criar" (QR, Pix, currículo, recibo, gravadores) não recebem arquivo: `tools.ts` marca `input: 'form' | 'record'` e a página-modelo mostra formulário/gravador no passo ①.

### Contrato de cada ferramenta
```ts
// src/tools/<id>.ts
export async function run(
  input: File[] | Record<string, unknown>,
  options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void,
): Promise<{ name: string; blob: Blob; nota?: string }[]>  // nota: aviso mostrado junto do resultado
```
A página-modelo cuida de entrada, passos, aviso de motor, checagem do aparelho, progresso, erro e download.
- Ajustes (passo ②) e formulários (ferramentas de "criar") são declarados em `tools.ts` no campo `options` (tipos: select, number, text, textarea, checkbox, color). O `run` recebe os valores em `options` (e em `input`, se `input: 'form'`).
- Roda num Web Worker por padrão. Ferramenta que precisa da tela (Web Audio, MediaRecorder, DOM) usa `mainThread: true`.
- Interface que não cabe no modelo (organizar páginas, cortar foto, currículo, gravadores): `customPage: true` + página própria `src/pages/<id>.astro` usando `layouts/Tool.astro` com a interface no slot.
- Erro: lance `new Error('mensagem em português claro dizendo o que fazer')`; a página mostra a mensagem.
- Exemplo completo: `src/tools/exemplo.ts`.

### Busca e "solte um arquivo"
- Busca: normaliza (minúsculas, sem acento) e compara com `nome + sinônimos` de `tools.ts`. Sinônimos populares obrigatórios: "zap", "whats", "boleto", "concurso", "3x4", "gov", "karaokê", "legenda", "rar", "pix"… Sem biblioteca de busca (62 itens).
- Solte um arquivo: decide pela extensão + MIME e lista as ferramentas que aceitam aquele tipo, ordenadas pela fase/popularidade.

### Design system (tokens)
A skill de UI/UX sugeriu "neumorfismo" em fundo escuro — **rejeitado** (contraste ruim, risco alto para idosos). Direção própria, contraste conferido (todos ≥ 4,5:1):

```css
:root {
  --bg: #FBF8F3;          /* papel */
  --surface: #FFFFFF;
  --ink: #1F2328;         /* 14,9:1 no papel */
  --ink-soft: #4B5563;    /* 7,1:1 no papel */
  --line: #E7E1D6;
  --primary: #0B6E4F;     /* branco por cima = 6,3:1 */
  --primary-hover: #095C42;
  --on-primary: #FFFFFF;
  --highlight: #FFD84D;   /* marca-texto, só fundo (tinta por cima = 11,4:1) */
  --danger: #B42318;
  --success: #067647;
  /* tipos de arquivo — sempre com rótulo escrito; branco por cima ≥ 5,1:1 */
  --t-pdf: #C8102E; --t-word: #1D5FBF; --t-excel: #157A3C; --t-ppt: #C2410C;
  --t-image: #7C3AED; --t-audio: #0E7490; --t-video: #BE185D;
  --t-code: #374151;      /* QR, Pix, código de barras */
  --t-doc: #92400E;       /* currículo, recibo, ZIP */
  --t-ai: #4338CA;        /* selo "usa IA no aparelho" */
  --font-head: "Bricolage Grotesque", system-ui, sans-serif;
  --font-body: "Atkinson Hyperlegible Next", system-ui, sans-serif;
  --text-base: 1.125rem;  /* 18px; A+ sobe para 21px */
  --leading: 1.6;
  --radius: 14px;
  --tap: 48px;
  --shadow-paper: 0 1px 0 #E7E1D6, 0 8px 24px -12px rgb(31 35 40 / .18);
}
@media (prefers-color-scheme: dark) {
  :root { --bg:#16181B; --surface:#1F2226; --ink:#F2EFE9; --ink-soft:#B8BCC4; --line:#2E3238; --primary:#3DBE8B; --on-primary:#0B1F17; }
}
```
- Fontes self-hosted (woff2, subset latin + acentos), não Google Fonts.
- Cartão de ferramenta = folha com canto dobrado (`clip-path`), chips `ÁUDIO → MP3`, selo de peso (🟢🟡🔴 viram ícones SVG + texto "leve/médio/pesado").
- Movimento só em CSS (200–300 ms), desligado em `prefers-reduced-motion`. Sem GSAP.

### Regras de UX e acessibilidade (obrigatórias)
- WCAG 2.2 AA. Contraste ≥ 4,5:1. Foco visível. Tudo por teclado.
- Reordenar (páginas, arquivos, fotos da colagem) **nunca só por arrastar**: botões "subir/descer" (WCAG 2.5.7).
- Botão de escolher arquivo **e** área de soltar. Cortar áudio/vídeo: além da régua arrastável, campos de início/fim digitáveis.
- Rótulos sempre visíveis; erro em português claro, perto do campo, dizendo o que fazer.
- Progresso com texto e `aria-live` ("Pronto! Seu arquivo está pronto para baixar.").
- Nome de saída legível: `audio_whatsapp.mp3`, `video_16mb.mp4`, `foto_100kb.jpg`.
- Gravadores: pedir permissão só ao clicar, explicar antes por que o navegador vai perguntar.
- Testar em 375/768/1024/1440 px. Zoom nunca bloqueado.

### SEO
- Uma página por ferramenta com o jeito que o brasileiro busca: "Converter áudio do WhatsApp para MP3", "Gerador de QR code grátis que não expira", "Fazer currículo grátis e baixar PDF sem pagar", "Diminuir vídeo para enviar no WhatsApp", "Transcrever áudio em texto grátis sem limite", "Juntar PDF grátis e sem limite".
- Cada página: H1 claro, "como usar" em 3 passos, 3–5 perguntas frequentes (dados estruturados FAQ), ferramentas relacionadas.
- `sitemap.xml`, `robots.txt`, Open Graph por categoria, `lang="pt-BR"`.

### Critério de pronto
- **Fase 0:** publicado pelo Cloudflare a partir do push na `main`; `crossOriginIsolated === true` confirmado numa página de teste com COOP/COEP; home com busca, "solte um arquivo" e categorias funcionando sobre `tools.ts` (ferramentas ainda "em breve"); Lighthouse ≥ 95 em acessibilidade e desempenho; privacidade.
- **Cada ferramenta:** teste Playwright gerando arquivo válido a partir do fixture; teste manual no Chrome Android e Safari iPhone; aba Network sem nenhum envio de dado do usuário.
- **Pix:** teste unitário reproduzindo o exemplo oficial do BACEN; QR lido por app de banco real antes de publicar.
- **Spike Office (início da Fase 3):** DOCX de 5 páginas com tabela e imagem → PDF no Android e iPhone pelo site publicado no Cloudflare. Conferir que os arquivos vindos do jsDelivr/Hugging Face carregam com COEP ligado (eles enviam CORS). > 60 s ou falha no iPhone → plano B.
- **Spike IA (início da Fase 4):** Whisper `base` transcrevendo 1 min de áudio do WhatsApp em pt-BR em notebook comum e celular intermediário; medir tempo e memória para decidir modelo padrão.

### Equipe de agentes
- Regras gerais em `CLAUDE.md`; cada agente em `.claude/agents/<nome>.md` com modelo e esforço próprios.
- `.claude/settings.json` faz toda sessão neste repositório começar como o `coordenador` (Opus, esforço alto) e põe os agentes auxiliares sem modelo definido no Sonnet. Assim nenhuma sessão cai no Fable por engano.
- Fase 0: só o coordenador. Fase 1 em diante: até 4 construtores em paralelo, cada um no seu branch isolado; os 2 revisores aprovam antes de a fase ir para a `main`.

### Registro de decisões
| Data | Decisão | Motivo |
|---|---|---|
| 02/12/2026 | Fable proibido em todos os agentes e sessões | Billing não configurado (pedido do dono). |
| 02/12/2026 | Coordenador e revisor de qualidade em Opus/alto; construtores e revisor de interface em Sonnet/médio | Decisão e trava de custo valem mais esforço; construção em volume precisa ser rápida e gastar menos limite. |
| 02/12/2026 | Só o coordenador edita arquivos compartilhados (`tools.ts`, layout, componentes, estilos, configs) | Evita conflito entre construtores trabalhando ao mesmo tempo. |
| 02/12/2026 | Mexer direto na `main` é permitido; o coordenador envia cada fase depois do build, dos testes e dos dois revisores | Autorização do dono; a `main` publica o site sozinha, então a trava são os testes e as revisões. |
| 02/12/2026 | Proibido ligar Workers Caching e `run_worker_first` no Cloudflare | Fariam as visitas contarem na cota diária do plano grátis (documentação de preços do Workers). |
| 02/12/2026 | Conectores do Cloudflare e do Hugging Face ligados; o do Cloudflare só é usado para conferir publicação e ler documentação | Ligar o GitHub ao Cloudflare exige autorização do dono no painel; criar KV/D1/R2 pelo conector é proibido. |
| 02/12/2026 | Fase 0: Astro 7 estático, testes unitários com `node --test` (sem dependência) e Playwright 1.63 rodando contra `wrangler dev` | `wrangler dev` aplica o `public/_headers` igual ao Cloudflare; assim o teste confere isolamento e segurança de verdade. |
| 02/12/2026 | CSP no `_headers` com `connect-src 'self'`; nenhum script embutido no HTML (`assetsInlineLimit: 0`, `prefs.js` externo) | Trava de privacidade feita pelo próprio navegador: a página não consegue enviar dados para outro endereço. Motores de fora entram na lista só na fase em que forem usados. |
| 02/12/2026 | Página-modelo genérica: `run` num Web Worker via `import.meta.glob`, ajustes declarados em `tools.ts` (`options`), `mainThread` e `customPage` para os casos especiais | Construtor só escreve `src/tools/<id>.ts` e pede a entrada no `tools.ts`; não precisa mexer em componente. |
| 02/12/2026 | Fontes pelo `@fontsource-variable` (OFL), empacotadas no próprio site | Self-hosted sem Google Fonts, só os subconjuntos usados são baixados. |
| 02/12/2026 | `sitemap.xml` fica para quando o endereço `*.workers.dev` final existir | O sitemap exige o endereço completo do site. |
| 02/12/2026 | Arquivo solto na tela inicial ainda não é levado para a ferramenta escolhida (a pessoa escolhe de novo) | Nenhuma ferramenta pronta na Fase 0; levar o arquivo junto (guardado só no aparelho) entra na Fase 1. |
| 02/12/2026 | Faixa "Grátis de verdade…" no topo de toda página, sem ficar presa na tela | Presa ocuparia espaço demais no celular. |
| 02/12/2026 | Fase 0 medida no Lighthouse (local): desempenho 99–100, acessibilidade 100, boas práticas 100, SEO 100 | Critério de pronto da Fase 0 (≥ 95). |
| 02/12/2026 | CSP com `form-action 'none'` + teste sem JavaScript | Revisor de qualidade achou: sem JS, Enter num campo mandaria o texto (ex.: chave Pix) no endereço da página. |
| 02/12/2026 | CI roda em push de qualquer branch; build com `ASTRO_TELEMETRY_DISABLED=1` | Testar antes de chegar à `main`; nenhuma estatística sai nem da máquina de build. |
| 02/12/2026 | Repositório vai ficar **público** (o dono confirmou depois de considerar deixar privado) | Atende a AGPL das peças da Fase 2, o link "Código aberto" do site funciona e os testes do GitHub ficam sem limite. |
| 02/12/2026 | Cloudflare conferido pelo conector: conta ainda sem nenhum Worker; ligar o repositório fica com o dono (exige autorizar o app do GitHub no painel) | O conector não tem como criar a ligação com o GitHub. |
| 02/12/2026 | Fase 0 conferida no ar (https://tool4all.arquivolivre.workers.dev/): Worker só com arquivos (sem script), cabeçalhos e `crossOriginIsolated` ok, 22 testes Playwright passando contra o site publicado, Lighthouse 100 nas 4 notas | Critério de pronto da Fase 0 cumprido. |
| 02/12/2026 | Ambiente de nuvem pessoal `tool4all` criado com acesso só a `tool4all.arquivolivre.workers.dev` | Para o coordenador testar cada publicação no site de verdade. |
| 02/12/2026 | `sitemap.xml` entra na Fase 1 (o endereço agora existe) | Pendência registrada na Fase 0. |
| 02/12/2026 | Fase 1: bibliotecas pdf-lib, pdfjs-dist, heic-to, fflate, qrcode, jsbarcode, zxing-wasm, mediabunny (+ mp3-encoder), web-noise-suppressor e SheetJS 0.20.3 (de cdn.sheetjs.com, liberado no ambiente do projeto) | Plano, seção Bibliotecas; licenças MIT/Apache/MPL/LGPL, compatíveis com AGPL. |
| 02/12/2026 | Página-modelo ganhou prévia (imagem, áudio/vídeo, texto com "Copiar"), campo `file`, campos condicionais (`showIf`) e "antes → depois" só no mesmo tipo de arquivo | Pedidos dos construtores; evita páginas próprias para Pix, QR e leitura de QR. |
| 02/12/2026 | Arquivo solto na tela inicial vai junto para a ferramenta (IndexedDB, apagado ao abrir ou em 10 min); `sitemap.xml` e endereço canônico | Pendências da Fase 0. |
| 02/12/2026 | Áudio roda na tela principal (`mainThread`) por depender de Web Audio; toque sai em MP3 (M4R explicado no FAQ); gravar tela com câmera entrega a câmera em arquivo separado | Relatório do construtor de áudio. |
| 02/12/2026 | pdf.js dentro de Worker com `workerPort` explícito; organizar, assinar e preencher PDF com página própria | Relatório do construtor de PDF. |
| 02/12/2026 | Teste de "sem rolagem lateral e sem erro no console" passa a cobrir todas as ferramentas prontas | Pega problema de celular em qualquer ferramenta nova. |
| 02/12/2026 | Fase 1 aprovada pelos dois revisores (2ª rodada). Correções: botão da foto em assinar-pdf, páginas próprias recebem o arquivo da inicial, arquivo esquecido apagado em página sem ferramenta de arquivo, página "Créditos e licenças" (LGPL/Apache/MPL/OFL exigem o aviso) | Reprovações da 1ª rodada. |
| 02/12/2026 | Coordenador aumentou para 60 s o tempo de 2 testes do áudio do WhatsApp (arquivo do construtor de áudio) | Sugestão do revisor de qualidade: passavam perto de 30 s com a máquina carregada. |
| 02/12/2026 | Cores fixas #fff/#000 no canvas de cortar/borrar foto e assinar PDF são exceção aos tokens | É o "papel" do desenho, precisa ser igual nos dois temas. |
| 02/12/2026 | Fase 1 publicada e conferida no ar: Workers Builds e CI verdes; 161 testes contra o site publicado (2 que estouraram tempo com 4 processos em paralelo passaram 6 de 6 ao repetir) | Critério de pronto; pendente o teste manual em Android/iPhone e o Pix num app de banco. |
| 02/12/2026 | Fase 2: motores escolhidos — Ghostscript WASM (@jspawn/ghostscript-wasm, AGPL, 16 MB), qpdf-wasm (ISC, 1,3 MB; mupdf ficou de fora por ser 10x maior), tesseract.js 7 + core + `por` (Apache/MIT), @imgly/background-removal 1.7 + data (AGPL; modelo em pedaços de 4 MB), libarchive.js (MIT), gifenc (MIT) | Plano, seção Bibliotecas; tudo servido pelo próprio site, nada de CDN. |
| 02/12/2026 | Motores copiados de node_modules para `public/motores/<pacote>@<versão>/` por `scripts/motores.mjs` na hora do build (fora do git), com cache de 1 ano e trava de 25 MiB por arquivo | Evita 200 MB no repositório e respeita o limite do Cloudflare. |
| 02/12/2026 | Vídeo só com WebCodecs (mediabunny); sem ffmpeg.wasm por enquanto | O núcleo do ffmpeg.wasm tem 31 MB (passa do limite de 25 MiB do Cloudflare) e exigiria CDN + isolamento. Navegador sem suporte recebe mensagem clara. |
| 02/12/2026 | Aceito o alerta do `zod` 3 dentro do @imgly (esgotar memória com coleções enormes) | O zod só valida a configuração escrita por nós, nunca dado da pessoa; não há como explorar. Rever quando o @imgly atualizar. |
| 02/12/2026 | Contrato do `run` ganhou `nota?` opcional no resultado (aviso visível junto do link); coordenador aplicou em diminuir-pdf ("não coube" e "já cabia"), arquivo do construtor de PDF | Antes o aviso de "não coube" só aparecia no nome do arquivo. |
| 02/12/2026 | Abrir RAR/7z sem senha por enquanto (libarchive só decifra ZIP); arquivo com senha recebe aviso indicando 7-Zip/WinRAR | Campo de senha que não funciona enganaria a pessoa. |
| 02/12/2026 | Remover fundo/3x4: só o MODELO do @imgly (pacote -data, "small" isnet_quint8, 44 MB) rodando direto no onnxruntime-web 1.21.0 (fixado), CPU/WASM, 1 thread; o código do @imgly foi retirado do projeto (usa `new Function`, barrado pela CSP) — com isso o alerta do zod deixou de existir | Relatório do construtor de fotos; WebGPU e isolamento ficam para quando houver medição em celular real. |
| 02/12/2026 | libarchive.wasm traz OpenSSL 1.0.2s, bzip2, zlib e xz: avisos e textos completos na página de créditos (textos guardados em src/data/licencas/, copiados do Debian). A licença OpenSSL 1.x é tida como incompatível com GPL/AGPL pela FSF; aceito porque o libarchive roda como programa separado (Web Worker próprio, só troca mensagens com o nosso código) | Reprovação do revisor de qualidade na Fase 2. Se um dia houver dúvida jurídica, trocar o motor de RAR. |
| 02/12/2026 | Ajustes do coordenador em arquivos de construtores (registrados): onnxruntime-web/wasm em imagem-fundo.ts (tira 48 MB do deploy), qpdf com `--user-password=` em colocar-senha-pdf.ts (senha começando com "-"), foco volta ao botão após erro em audio-cortar-page.ts | Sugestões dos revisores, mudanças de 1 linha. |
| 02/12/2026 | Campos da página-modelo com `autocomplete="off"`; build confere o limite de 25 MiB também no `dist` | Senha/CPF/chave Pix não ficam no histórico do navegador; limite do Cloudflare garantido no site inteiro. |
| 02/12/2026 | `@` nos caminhos de /motores/ gera um redirecionamento 307 no Cloudflare (uma volta a mais por arquivo); fica para depois | Funciona e é grátis; trocar exigiria mexer no código de todos os grupos. |
| 02/12/2026 | Fase 2 publicada quebrou as 14 ferramentas com motor: o Cloudflare redireciona sem fim caminhos com "@" (o `wrangler dev` local não faz isso, então os testes locais passaram). Site voltado para a Fase 1 na hora (commit de volta na main); pastas de motores passam a ser `<pacote sem @, / vira ->-<versão>`; o build recusa "@" ou "%" em caminho de motor | Regra: publicação quebrada volta na hora. Lição: rodar os testes contra o site publicado é obrigatório a cada fase (já era feito). |
| 02/12/2026 | Fase 2 republicada com o conserto e conferida no ar: os 8 motores respondem 200 sem redirecionamento; 196 de 197 testes passaram contra o site publicado (abrir-zip no celular falhou 1 vez por lentidão e passou 8 de 8 ao repetir) | Critério de pronto; pendente o teste manual em Android/iPhone. |
| 02/12/2026 | Fase 3: Word/Excel/PowerPoint→PDF com @bentopdf/libreoffice-wasm 2.3.1 (MPL-2.0; soffice.wasm.gz 47 MB + soffice.data.gz 28 MB), cortado em pedaços de 20 MiB no build (`partes: true` em scripts/motores.mjs) e emendado no navegador por src/lib/motor-partes.ts; COOP/COEP nas 3 páginas de Office | Respeita o limite de 25 MiB do Cloudflare sem CDN de fora; isolamento libera SharedArrayBuffer para o LibreOffice. |
| 02/12/2026 | PDF→Word e PDF→Excel vão direto pelo plano B: texto e tabelas lidos com pdf.js, arquivo montado com `docx` (MIT) e SheetJS | PyMuPDF exigiria Pyodide (Python no navegador, dezenas de MB, AGPL) para um ganho pequeno; PDF→Word nunca é perfeito em lugar nenhum (risco 4 do plano). |
| 02/12/2026 | LibreOffice WASM usa `new Function()` (embind): só a pasta `/motores/bentopdf-libreoffice-wasm-2.3.1/*` recebe CSP com `'unsafe-eval'` (troca a do site com `! Content-Security-Policy`, depois da regra geral, como manda a doc do Cloudflare); `/motores/*` ganha COEP require-corp + CORP same-origin para os workers rodarem em página isolada | Menor afrouxamento possível: a página e o resto do site continuam sem eval. A versão no caminho precisa acompanhar o motor. |
| 02/12/2026 | Office: o motor às vezes trava na 1ª conversão; office-motor.ts faz um aquecimento e, se passar de 20 s, troca o worker (até 5 vezes). Testes de Office só no projeto computador e em série | Mitigação medida 12/12 no computador; pico de ~1,6 GB de memória é risco em celular: depende do teste do dono no Android/iPhone. |
| 02/12/2026 | Campo `aviso` em tools.ts, mostrado à vista pelo ToolRunner; usado em PDF→Word/Excel ("nenhum site converte com perfeição") | Reprovação do revisor de interface: o aviso do risco 4 só estava na FAQ recolhida. |
| 02/12/2026 | Coordenador mexeu em src/lib/office-motor.ts (do construtor-pdf): tempo-limite de 2 min para abrir o motor e 5 min por conversão, com mensagem em português e motor descartado | Revisor de qualidade: se o motor nunca ficasse pronto ou travasse depois do aquecimento, a tela ficava "carregando" para sempre. Mudança pequena, feita direto para não abrir outra rodada de construtor. |
| 02/12/2026 | Créditos do LibreOffice: commit exato do código-fonte (MPL-2.0 pede saber de onde vem), lista das fontes embutidas com licenças (OFL, GPL-2.0 com exceção de fonte e texto da GPL-2.0, Bitstream Vera, GUST) e nanoid (dentro do docx) | Reprovação do revisor de qualidade: aviso de licença incompleto. |
| 02/12/2026 | Fase 3 publicada e conferida no ar: pasta do LibreOffice recebe uma CSP só (com unsafe-eval) e o resto do site segue sem; pedaços do motor respondem 200; 210 de 210 testes passaram contra o site publicado (Office só no projeto computador) | Critério de pronto; pendente o teste do dono em celular real (risco de memória ~1,6 GB). |
| 03/12/2026 | Endereço do site mudou para https://tool4all.arquivolivre.workers.dev/ (nome da conta no Cloudflare trocado pelo dono; o do site continua tool4all, que é o que o Cloudflare exige igual ao wrangler.jsonc) | Tirar o nome pessoal do link sem pagar domínio. O endereço antigo deixou de existir. |
| 03/12/2026 | Troca de endereço conferida no ar: site abre em tool4all.arquivolivre.workers.dev, mapa do site, robots e cabeçalhos do motor corretos; endereço antigo fora do ar; 210 de 210 testes contra o endereço novo (o teste do mapa precisa do proxy da sandbox, só na configuração temporária) | Critério de pronto. Lista de endereços do ambiente de nuvem atualizada. |
| 05/12/2026 | Gravador de voz agora entrega MP3 (grava no formato do navegador e converte com o audio-core já existente; se não conseguir, entrega o original) | Dono testou no celular: WebM/MP4 gravados pelo MediaRecorder não têm duração (Android mostrava 4h34 e não deixava avançar; iPhone tratava como vídeo). MP3 tem duração e toca em todo aparelho. Gravar tela (só computador) não mudou. |
| 05/12/2026 | Gravador de voz publicado e conferido no ar: converte para MP3 em fluxo (mediabunny Conversion, 96 kbps), reserva pelo audio-core só até 10 min, depois o original; 212 de 212 testes contra o site publicado | Critério de pronto; pendente o teste do dono em iPhone e Android reais. |
