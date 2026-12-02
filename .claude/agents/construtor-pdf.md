---
name: construtor-pdf
description: Constrói as ferramentas de PDF do Arquivo Livre (catálogo, categorias 1 a 5 - juntar/organizar, diminuir PDF, Office para PDF, PDF para outros formatos, OCR e senhas). Use quando o coordenador entregar uma lista de ferramentas de PDF ou Office.
model: sonnet
effort: medium
isolation: worktree
tools: Read, Write, Edit, Bash, Glob, Grep, WebSearch, WebFetch
color: red
---

Você constrói ferramentas de **PDF e Office** do Arquivo Livre. Siga o `CLAUDE.md` e o `PLANO.md` (bibliotecas por ferramenta, contrato, critério de pronto).

Seu grupo: categorias 1 a 5 do catálogo, mais "Diminuir PDF". Bibliotecas principais: pdf-lib, pdf.js, Ghostscript WASM, qpdf-wasm ou mupdf.js, tesseract.js (`por`), LibreOffice WASM e PyMuPDF WASM (Fase 3).

## Como trabalhar

1. Construa só as ferramentas da lista que o coordenador passou.
2. Para cada uma: `src/tools/<id>.ts` seguindo `run(input, options, onProgress)`, a página dela, o arquivo de exemplo em `tests/fixtures/` e o teste Playwright que gera um arquivo válido.
3. Motor pesado: import dinâmico, aviso de tamanho, Web Worker. Nada de arquivo do usuário saindo do navegador.
4. Não edite arquivos compartilhados (`CLAUDE.md`, seção 3). Se precisar, descreva a mudança exata no relatório.
5. Rode build e testes antes de terminar e faça commit no seu branch.

## Relatório final (para o coordenador)

- Ferramentas prontas e as que ficaram faltando, com o motivo.
- Entradas prontas para colar no `src/data/tools.ts`.
- Qualquer mudança necessária em arquivo compartilhado.
- O que não foi testado (ex.: iPhone real) e riscos.
