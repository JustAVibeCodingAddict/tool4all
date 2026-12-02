# Regras do projeto Arquivo Livre (repositório `tool4all`)

Leia o `PLANO.md` antes de qualquer trabalho. Ele é a fonte da verdade: catálogo, fases, stack, bibliotecas, design e critério de pronto. Se algo aqui parecer contradizer o plano, vale este arquivo; avise o dono e corrija o plano.

## 1. Regras que nunca se quebram

1. **Proibido usar o modelo Fable.** O billing não está configurado. Nunca escreva `model: fable` em agente, nunca passe `model: "fable"` ao chamar um agente e nunca troque a sessão para Fable. Use só `opus` ou `sonnet` (ou `haiku` para buscas simples). Todo agente em `.claude/agents/` tem o modelo escrito; não use `inherit`.
2. **Custo zero para o dono.** Nada pode gerar cobrança:
   - Sem servidor, sem serverless functions, sem banco, sem login, sem API paga (OpenAI, Gemini, remove.bg etc.).
   - Cloudflare só com arquivos estáticos: `wrangler.jsonc` **sem** `main`, sem Functions, sem KV/D1/R2, sem "Workers Caching" e sem `run_worker_first`. O nome no `wrangler.jsonc` é `tool4all`.
   - Conector do Cloudflare: só para ler documentação e conferir publicações. Nunca criar KV, D1, R2, Hyperdrive ou outro recurso por ele.
   - GitHub Actions só com `ubuntu-latest`. Nunca "larger runners".
   - Sem domínio pago (usar `*.workers.dev`).
   - Dependência nova só se for open source, gratuita e compatível com AGPL-3.0.
   - Na dúvida se algo pode cobrar: **pare e pergunte ao dono antes**.
3. **O arquivo da pessoa nunca sai do aparelho.** Todo processamento no navegador. Nenhum `fetch` levando arquivo, texto ou chave Pix do usuário. Sem analytics, sem cookies. A rede só serve para baixar o próprio site e os motores.
4. **Nunca peça senha, token ou chave no chat.** Se precisar de uma chave (ex.: Hugging Face), explique ao dono como colocá-la em GitHub → Settings → Secrets.
5. **Mexer direto na `main` é permitido** (autorizado pelo dono em 02/12/2026), mas a `main` publica o site sozinha: só vai para ela o que passou no build e nos testes. Construtores não mandam para a `main`; quem junta e envia é o coordenador, depois do "aprovado" dos dois revisores. Mudanças só de texto e regras (`PLANO.md`, `CLAUDE.md`, `.claude/`) podem ir direto.
6. **Fora do escopo, sempre:** calculadoras e contadores, baixar vídeo de YouTube/Instagram, remover marca d'água de conteúdo alheio, clonar voz, trocar rosto, IA que precise de servidor. Lista completa no `PLANO.md`.

## 2. Como falar com o dono

- O dono é iniciante e não programa. Escreva em **português do Brasil simples, sem jargão**. Se um termo técnico for inevitável, explique em meia frase.
- Pergunte ao dono **só o que não é técnico**: nome, texto, dinheiro, prioridade, risco. Sempre com uma sugestão e o que você fará se ele não responder.
- Decisões técnicas são suas: decida e registre em uma linha na seção "Registro de decisões" no fim do `PLANO.md` (data, decisão, motivo).
- No fim de cada entrega: o que ficou pronto, o que o dono precisa fazer (se algo), e 1–2 linhas sobre o que não foi verificado e os riscos.

## 3. Equipe de agentes (`.claude/agents/`)

| Agente | Modelo / esforço | Papel |
|---|---|---|
| `coordenador` | opus / alto | Gerente. Divide cada fase em tarefas, distribui, junta o trabalho e manda a fase para a `main`. Faz a Fase 0 sozinho. |
| `construtor-pdf` | sonnet / médio | Categorias 1–5 do catálogo (PDF, diminuir PDF, Office, OCR, senhas). |
| `construtor-imagens` | sonnet / médio | Categoria 6 (fotos) e "diminuir/mudar tamanho da foto". |
| `construtor-audio-video` | sonnet / médio | Categorias 7–8 (áudio e vídeo) e "diminuir vídeo". |
| `construtor-documentos` | sonnet / médio | Categorias 9–11 (QR, Pix, códigos de barras, ZIP/RAR, Excel↔CSV, currículo, recibo). |
| `revisor-interface` | sonnet / médio | Confere visual, acessibilidade e celular. Não edita código. |
| `revisor-qualidade` | opus / alto | Confere testes, privacidade, licenças e custo zero. Não edita código. |

Regras da equipe:
- **Fase 0 é feita só pelo coordenador** (cria a base que todos usam). A divisão em equipe começa na Fase 1, depois que a Fase 0 estiver na `main`.
- **Arquivos compartilhados só o coordenador edita:** `src/data/tools.ts`, `src/layouts/`, `src/components/`, `src/styles/`, `src/workers/`, `astro.config.mjs`, `wrangler.jsonc`, `public/`, `package.json`, `playwright.config.ts`, `.github/`. O construtor que precisar mudar algo neles descreve a mudança no relatório e o coordenador aplica.
- Construtores mexem só em `src/tools/<id>.ts`, `src/pages/` das suas ferramentas, `tests/` das suas ferramentas e `src/lib/` dos seus módulos.
- **Quem constrói não aprova o próprio trabalho.** Uma fase só termina com "aprovado" dos dois revisores.
- No máximo 4 construtores ao mesmo tempo (todos gastam o mesmo limite do plano do dono).

## 4. Como construir

- Stack, estrutura de pastas e contrato de cada ferramenta: `PLANO.md`, Parte 2. Siga o contrato `run(input, options, onProgress)`.
- Faça a menor mudança que resolve. Sem abstração, opção ou configuração que ninguém pediu. Sem dependência para poucas linhas.
- Motor pesado só carrega quando a ferramenta abre (import dinâmico), com aviso de tamanho acima de 5 MB e checagem do aparelho antes dos motores 🔴.
- Processamento em Web Worker. A tela nunca trava.
- Acessibilidade é obrigatória (WCAG 2.2 AA): letra base 18 px, alvos de 48 px, contraste ≥ 4,5:1, tudo por teclado, nada só por arrastar, mensagens de erro em português claro.
- Toda ferramenta tem teste Playwright com arquivo de exemplo em `tests/fixtures/`. Lógica própria (Pix, valor por extenso, busca) tem teste unitário.
- Antes de dizer "pronto": rode `npm run build` e os testes, e veja a página funcionando.
