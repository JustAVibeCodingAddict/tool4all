// FONTE ÚNICA do catálogo. Só o coordenador edita (CLAUDE.md, seção 3).
// Ferramenta nova = 1 entrada aqui + src/tools/<id>.ts + 1 teste.

export type Kind = 'pdf' | 'word' | 'excel' | 'ppt' | 'image' | 'audio' | 'video' | 'code' | 'doc';
export type Weight = 'leve' | 'medio' | 'pesado';

/** Campo de ajuste (passo ②) ou de formulário (ferramentas de "criar"). */
export interface Field {
  id: string;
  label: string;
  type: 'select' | 'number' | 'text' | 'textarea' | 'checkbox' | 'color';
  choices?: { value: string; label: string }[];
  default?: string | number | boolean;
  help?: string;
  min?: number;
  max?: number;
  step?: number;
  required?: boolean;
}

export interface Tool {
  id: string;            // vira o endereço: /<id>/
  name: string;          // nome curto no cartão
  title: string;         // H1 e <title>: do jeito que o brasileiro busca
  description: string;   // 1 frase
  category: CategoryId;
  kind: Kind;            // cor + rótulo do tipo de arquivo
  chip: string;          // ex.: "ÁUDIO → MP3"
  input: 'file' | 'files' | 'form' | 'record';
  accept: string[];      // extensões (".pdf") e/ou MIME ("image/*"); vazio para form/record
  weight: Weight;
  engineMB?: number;     // tamanho do motor baixado na 1ª vez
  ai?: boolean;          // usa IA no aparelho
  phase: number;
  ready: boolean;        // false = "em breve"
  synonyms: string[];    // como as pessoas escrevem na busca
  options?: Field[];     // passo ② (ou o formulário, se input = 'form')
  mainThread?: boolean;  // roda fora do worker (Web Audio, MediaRecorder, DOM)
  customPage?: boolean;  // a ferramenta tem página própria em src/pages/<id>.astro
  faq?: { q: string; a: string }[];
}

export type CategoryId =
  | 'organizar-pdf' | 'diminuir' | 'transformar-em-pdf' | 'pdf-para-outros' | 'escaneado-senhas'
  | 'fotos' | 'audio' | 'video' | 'qr-codigos' | 'compactados-planilhas' | 'documentos-prontos';

export interface Category { id: CategoryId; name: string; description: string; icon: string; kind: Kind }

export const categories: Category[] = [
  { id: 'organizar-pdf', name: 'PDF: juntar e organizar', description: 'Juntar, separar, girar, numerar e assinar PDF.', icon: 'FileText', kind: 'pdf' },
  { id: 'diminuir', name: 'Diminuir tamanho', description: 'PDF para o gov.br, foto em KB para concurso, vídeo para o WhatsApp.', icon: 'Shrink', kind: 'doc' },
  { id: 'transformar-em-pdf', name: 'Transformar em PDF', description: 'Fotos, texto, Word, Excel e PowerPoint viram PDF.', icon: 'FileInput', kind: 'pdf' },
  { id: 'pdf-para-outros', name: 'Transformar o PDF em outra coisa', description: 'PDF para imagem, Word, Excel ou texto.', icon: 'FileOutput', kind: 'pdf' },
  { id: 'escaneado-senhas', name: 'Documento escaneado e senhas', description: 'Ler texto de escaneado (OCR), pôr ou tirar senha do PDF.', icon: 'ScanText', kind: 'pdf' },
  { id: 'fotos', name: 'Fotos', description: 'Converter, cortar, tirar fundo, foto 3x4 e mais.', icon: 'Image', kind: 'image' },
  { id: 'audio', name: 'Áudio', description: 'Áudio do WhatsApp para MP3, cortar, limpar ruído, transcrever.', icon: 'AudioLines', kind: 'audio' },
  { id: 'video', name: 'Vídeo', description: 'Cortar, converter, tirar o áudio, legenda e gravar a tela.', icon: 'Video', kind: 'video' },
  { id: 'qr-codigos', name: 'QR code e códigos', description: 'QR code que nunca expira, QR do Pix e código de barras.', icon: 'QrCode', kind: 'code' },
  { id: 'compactados-planilhas', name: 'Arquivos compactados e planilhas', description: 'Abrir ZIP, RAR e 7z; Excel para CSV.', icon: 'FileArchive', kind: 'doc' },
  { id: 'documentos-prontos', name: 'Documentos prontos', description: 'Currículo e recibo prontos para baixar em PDF.', icon: 'FilePen', kind: 'doc' },
];

const PDF = ['.pdf', 'application/pdf'];
const IMG = ['image/*', '.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif', '.gif', '.bmp', '.avif'];
const AUDIO = ['audio/*', '.mp3', '.ogg', '.opus', '.oga', '.m4a', '.wav', '.aac', '.flac', '.amr', '.weba'];
const VIDEO = ['video/*', '.mp4', '.mov', '.webm', '.mkv', '.avi', '.3gp', '.m4v'];

type Base = Omit<Tool, 'ready'> & { ready?: boolean };
const t = (x: Base): Tool => ({ ready: false, ...x });

export const tools: Tool[] = [
  // 1. PDF — juntar e organizar
  t({ id: 'juntar-pdf', name: 'Juntar PDFs', title: 'Juntar PDF grátis e sem limite', description: 'Junte vários PDFs em um só, na ordem que você quiser.', category: 'organizar-pdf', kind: 'pdf', chip: 'PDF + PDF → PDF', input: 'files', accept: PDF, weight: 'leve', phase: 1, synonyms: ['unir pdf', 'mesclar pdf', 'combinar pdf', 'juntar arquivos', 'colocar pdf junto', 'um pdf so'] }),
  t({ id: 'separar-pdf', name: 'Separar PDF', title: 'Separar páginas de PDF grátis', description: 'Tire páginas de um PDF ou divida em vários arquivos.', category: 'organizar-pdf', kind: 'pdf', chip: 'PDF → PÁGINAS', input: 'file', accept: PDF, weight: 'leve', phase: 1, synonyms: ['dividir pdf', 'extrair paginas', 'cortar pdf', 'dividir arquivo', 'tirar pagina'] }),
  t({ id: 'organizar-pdf', name: 'Organizar páginas', title: 'Organizar páginas do PDF: girar, apagar e mudar a ordem', description: 'Gire, apague ou mude a ordem das páginas.', category: 'organizar-pdf', kind: 'pdf', chip: 'PDF → PDF', input: 'file', accept: PDF, weight: 'leve', phase: 1, synonyms: ['girar pdf', 'rodar pdf', 'apagar pagina', 'excluir pagina', 'ordem das paginas', 'pdf de lado', 'pdf de cabeca para baixo'] }),
  t({ id: 'numerar-paginas-pdf', name: 'Numerar páginas', title: 'Numerar páginas do PDF grátis', description: 'Coloque número em cada página do PDF.', category: 'organizar-pdf', kind: 'pdf', chip: 'PDF → PDF', input: 'file', accept: PDF, weight: 'leve', phase: 1, synonyms: ['paginar pdf', 'numero de pagina', 'numeracao', 'tcc', 'abnt'] }),
  t({ id: 'marca-dagua-pdf', name: "Marca d'água no PDF", title: "Colocar marca d'água no PDF", description: 'Escreva "CÓPIA" ou outro texto por cima das páginas.', category: 'organizar-pdf', kind: 'pdf', chip: 'PDF → PDF', input: 'file', accept: PDF, weight: 'leve', phase: 1, synonyms: ['marca dagua', 'carimbo', 'copia', 'proteger documento', 'texto por cima'] }),
  t({ id: 'assinar-pdf', name: 'Assinar PDF', title: 'Assinar PDF grátis com desenho ou foto da assinatura', description: 'Desenhe sua assinatura ou use uma foto dela e coloque no PDF.', category: 'organizar-pdf', kind: 'pdf', chip: 'PDF → PDF', input: 'file', accept: PDF, weight: 'leve', phase: 1, synonyms: ['assinatura', 'rubrica', 'assinar contrato', 'assinar documento', 'assinar online'] }),
  t({ id: 'preencher-formulario-pdf', name: 'Preencher formulário PDF', title: 'Preencher formulário PDF grátis', description: 'Preencha os campos de um formulário em PDF e salve.', category: 'organizar-pdf', kind: 'pdf', chip: 'PDF → PDF', input: 'file', accept: PDF, weight: 'leve', phase: 1, synonyms: ['formulario', 'preencher pdf', 'escrever no pdf', 'ficha', 'requerimento'] }),

  // 2. Diminuir tamanho
  t({ id: 'diminuir-pdf', name: 'Diminuir PDF', title: 'Diminuir PDF para 30 MB, 10 MB, 5 MB ou 2 MB (gov.br)', description: 'Deixe o PDF menor para caber no limite do site do governo ou do e-mail.', category: 'diminuir', kind: 'pdf', chip: 'PDF → PDF MENOR', input: 'file', accept: PDF, weight: 'medio', engineMB: 15, phase: 2, synonyms: ['comprimir pdf', 'reduzir pdf', 'pdf menor', 'pdf pesado', 'gov', 'gov.br', 'compactar pdf', 'pdf grande', 'mb'] }),
  t({ id: 'diminuir-foto', name: 'Diminuir foto para KB', title: 'Diminuir foto para 100 KB, 200 KB ou 70 KB (concurso, Lattes)', description: 'Deixe a foto no tamanho em KB que o concurso ou o site pede.', category: 'diminuir', kind: 'image', chip: 'FOTO → FOTO MENOR', input: 'file', accept: IMG, weight: 'leve', phase: 1, ready: true, options: [
    { id: 'alvo', label: 'Tamanho máximo', type: 'select', default: '100', choices: [{ value: '100', label: '100 KB (concursos)' }, { value: '200', label: '200 KB' }, { value: '70', label: '70 KB (Lattes)' }, { value: '50', label: '50 KB' }, { value: '300', label: '300 KB' }, { value: '500', label: '500 KB' }, { value: 'outro', label: 'Outro valor (digite abaixo)' }] },
    { id: 'outro', label: 'Outro valor, em KB', type: 'number', min: 5, max: 5000, help: 'Só vale se você escolheu "Outro valor" acima.' },
  ], synonyms: ['comprimir foto', 'reduzir foto', 'foto em kb', 'concurso', 'lattes', 'inscricao', 'enem', 'foto pesada', 'kb', 'comprimir imagem'], faq: [{ q: 'Como deixar a foto com 100 KB para concurso?', a: 'Escolha a foto, deixe "100 KB (concursos)" e baixe. O arquivo final nunca passa do tamanho escolhido.' }, { q: 'A foto perde qualidade?', a: 'Um pouco. A ferramenta usa a maior qualidade que cabe no tamanho pedido e só diminui as medidas da foto se for preciso.' }, { q: 'O site pede em outro formato, e agora?', a: 'A saída é sempre JPG. Se precisar de PNG ou WEBP, use antes a ferramenta Converter foto.' }] }),
  t({ id: 'diminuir-video', name: 'Diminuir vídeo', title: 'Diminuir vídeo para enviar no WhatsApp (16 MB) ou e-mail', description: 'Deixe o vídeo leve o bastante para o WhatsApp ou o e-mail.', category: 'diminuir', kind: 'video', chip: 'VÍDEO → VÍDEO MENOR', input: 'file', accept: VIDEO, weight: 'medio', engineMB: 5, phase: 2, synonyms: ['comprimir video', 'reduzir video', 'video pesado', 'zap', 'whats', 'whatsapp', 'video grande', 'mandar video'] }),
  t({ id: 'mudar-tamanho-foto', name: 'Mudar tamanho da foto', title: 'Mudar o tamanho da foto (largura e altura)', description: 'Deixe a foto com a largura e a altura que você precisa.', category: 'diminuir', kind: 'image', chip: 'FOTO → FOTO', input: 'file', accept: IMG, weight: 'leve', phase: 1, ready: true, options: [
    { id: 'unidade', label: 'Medir em', type: 'select', default: 'px', choices: [{ value: 'px', label: 'Pixels' }, { value: 'pct', label: 'Porcentagem da foto' }] },
    { id: 'largura', label: 'Largura', type: 'number', default: 800, min: 1, max: 20000 },
    { id: 'altura', label: 'Altura', type: 'number', min: 1, max: 20000, help: 'Com "Manter a proporção" ligado, pode deixar em branco.' },
    { id: 'manter', label: 'Manter a proporção (não deformar a foto)', type: 'checkbox', default: true },
  ], synonyms: ['redimensionar', 'resize', 'pixels', 'aumentar foto', 'tamanho da imagem', 'largura', 'altura'], faq: [{ q: 'Como deixar a foto com 800 pixels de largura?', a: 'Escolha "Pixels", digite 800 na largura, deixe "Manter a proporção" ligado e a altura em branco.' }, { q: 'Posso diminuir pela metade?', a: 'Pode. Escolha "Porcentagem da foto" e digite 50 na largura.' }, { q: 'Isso muda o peso do arquivo em KB?', a: 'Em geral sim: foto com menos pixels pesa menos. Para um peso exato, use a ferramenta Diminuir foto para KB.' }] }),

  // 3. Transformar em PDF
  t({ id: 'fotos-para-pdf', name: 'Fotos para PDF', title: 'Transformar foto em PDF (JPG, PNG e foto do iPhone)', description: 'Junte fotos em um PDF, inclusive fotos HEIC do iPhone.', category: 'transformar-em-pdf', kind: 'image', chip: 'FOTO → PDF', input: 'files', accept: IMG, weight: 'leve', phase: 1, synonyms: ['jpg para pdf', 'imagem para pdf', 'foto em pdf', 'png para pdf', 'heic para pdf', 'print para pdf', 'documento fotografado'] }),
  t({ id: 'texto-para-pdf', name: 'Texto para PDF', title: 'Transformar texto em PDF', description: 'Escreva ou cole um texto e baixe em PDF.', category: 'transformar-em-pdf', kind: 'pdf', chip: 'TEXTO → PDF', input: 'form', accept: ['.txt', 'text/plain'], weight: 'leve', phase: 1, synonyms: ['txt para pdf', 'escrever pdf', 'criar pdf', 'carta', 'declaracao'] }),
  t({ id: 'word-para-pdf', name: 'Word para PDF', title: 'Converter Word para PDF grátis', description: 'Transforme um arquivo do Word (DOCX) em PDF.', category: 'transformar-em-pdf', kind: 'word', chip: 'WORD → PDF', input: 'file', accept: ['.doc', '.docx', '.odt', '.rtf'], weight: 'pesado', engineMB: 60, phase: 3, synonyms: ['docx para pdf', 'doc para pdf', 'converter word', 'trabalho escolar', 'tcc'] }),
  t({ id: 'excel-para-pdf', name: 'Excel para PDF', title: 'Converter Excel para PDF grátis', description: 'Transforme uma planilha do Excel em PDF.', category: 'transformar-em-pdf', kind: 'excel', chip: 'EXCEL → PDF', input: 'file', accept: ['.xls', '.xlsx', '.ods'], weight: 'pesado', engineMB: 60, phase: 3, synonyms: ['xlsx para pdf', 'planilha para pdf', 'tabela para pdf'] }),
  t({ id: 'powerpoint-para-pdf', name: 'PowerPoint para PDF', title: 'Converter PowerPoint para PDF grátis', description: 'Transforme uma apresentação (slides) em PDF.', category: 'transformar-em-pdf', kind: 'ppt', chip: 'POWERPOINT → PDF', input: 'file', accept: ['.ppt', '.pptx', '.odp'], weight: 'pesado', engineMB: 60, phase: 3, synonyms: ['pptx para pdf', 'slides para pdf', 'apresentacao para pdf', 'ppt'] }),

  // 4. Transformar o PDF em outra coisa
  t({ id: 'pdf-para-imagem', name: 'PDF para imagem', title: 'Converter PDF para JPG ou PNG', description: 'Transforme cada página do PDF em uma foto.', category: 'pdf-para-outros', kind: 'pdf', chip: 'PDF → FOTO', input: 'file', accept: PDF, weight: 'leve', phase: 1, synonyms: ['pdf para jpg', 'pdf para png', 'pdf em foto', 'pdf em imagem', 'print do pdf'] }),
  t({ id: 'copiar-texto-pdf', name: 'Copiar texto do PDF', title: 'Copiar o texto de um PDF', description: 'Tire todo o texto do PDF para copiar e colar.', category: 'pdf-para-outros', kind: 'pdf', chip: 'PDF → TEXTO', input: 'file', accept: PDF, weight: 'leve', phase: 1, synonyms: ['extrair texto', 'pdf para texto', 'pdf para txt', 'copiar e colar', 'tirar texto'] }),
  t({ id: 'pdf-para-word', name: 'PDF para Word', title: 'Converter PDF para Word (DOCX) grátis', description: 'Transforme o PDF em um arquivo do Word para editar.', category: 'pdf-para-outros', kind: 'word', chip: 'PDF → WORD', input: 'file', accept: PDF, weight: 'pesado', engineMB: 40, phase: 3, synonyms: ['pdf para docx', 'editar pdf', 'pdf editavel', 'pdf para doc'] }),
  t({ id: 'pdf-para-excel', name: 'PDF para Excel', title: 'Converter PDF para Excel grátis', description: 'Tire as tabelas do PDF para uma planilha.', category: 'pdf-para-outros', kind: 'excel', chip: 'PDF → EXCEL', input: 'file', accept: PDF, weight: 'pesado', engineMB: 40, phase: 3, synonyms: ['pdf para xlsx', 'pdf para planilha', 'extrato para excel', 'tabela do pdf'] }),

  // 5. Documento escaneado e senhas
  t({ id: 'ocr-pdf', name: 'Ler texto de escaneado (OCR)', title: 'OCR em português: transformar PDF escaneado em texto', description: 'Faça o computador ler o texto de um documento escaneado ou fotografado.', category: 'escaneado-senhas', kind: 'pdf', chip: 'ESCANEADO → PDF COM TEXTO', input: 'file', accept: [...PDF, ...IMG], weight: 'medio', engineMB: 15, phase: 2, synonyms: ['ocr', 'escaneado', 'digitalizado', 'pdf pesquisavel', 'ler texto da foto', 'scanner', 'gov', 'tirar texto de imagem'] }),
  t({ id: 'colocar-senha-pdf', name: 'Colocar senha no PDF', title: 'Colocar senha no PDF grátis', description: 'Proteja o PDF com uma senha.', category: 'escaneado-senhas', kind: 'pdf', chip: 'PDF → PDF COM SENHA', input: 'file', accept: PDF, weight: 'medio', engineMB: 6, phase: 2, synonyms: ['proteger pdf', 'senha no pdf', 'bloquear pdf', 'criptografar'] }),
  t({ id: 'tirar-senha-pdf', name: 'Tirar senha do PDF', title: 'Tirar senha do PDF (boleto, fatura) quando você sabe a senha', description: 'Remova a senha de um PDF seu, como boleto ou fatura travada com CPF.', category: 'escaneado-senhas', kind: 'pdf', chip: 'PDF COM SENHA → PDF', input: 'file', accept: PDF, weight: 'medio', engineMB: 6, phase: 2, synonyms: ['remover senha', 'desbloquear pdf', 'boleto', 'fatura', 'cpf', 'pdf travado', 'extrato', 'destravar'] }),

  // 6. Fotos
  t({ id: 'converter-foto', name: 'Converter foto', title: 'Converter foto: HEIC para JPG, WEBP para JPG, PNG e JPG', description: 'Mude o formato da foto, inclusive foto do iPhone (HEIC).', category: 'fotos', kind: 'image', chip: 'FOTO → JPG/PNG', input: 'files', accept: IMG, weight: 'leve', phase: 1, ready: true, options: [
    { id: 'formato', label: 'Converter para', type: 'select', default: 'image/jpeg', choices: [{ value: 'image/jpeg', label: 'JPG' }, { value: 'image/png', label: 'PNG' }, { value: 'image/webp', label: 'WEBP' }] },
    { id: 'qualidade', label: 'Qualidade (1 a 100)', type: 'number', default: 90, min: 1, max: 100, help: 'Vale para JPG e WEBP. PNG não perde qualidade. Foto com fundo transparente vira JPG com fundo branco.' },
  ], synonyms: ['heic para jpg', 'webp para jpg', 'png para jpg', 'jpg para png', 'foto do iphone', 'converter imagem', 'heic'], faq: [{ q: 'Como abrir foto HEIC do iPhone?', a: 'Escolha a foto HEIC aqui e converta para JPG. O motor que lê HEIC só é carregado quando você escolhe uma foto desse tipo.' }, { q: 'O que acontece com PNG de fundo transparente?', a: 'Ao converter para JPG, o fundo transparente vira branco, porque JPG não guarda transparência. Para manter, converta para PNG ou WEBP.' }, { q: 'Posso converter várias fotos de uma vez?', a: 'Pode. Escolha todas no passo 1 e baixe uma por uma no final.' }] }),
  t({ id: 'cortar-foto', name: 'Cortar foto', title: 'Cortar foto grátis', description: 'Recorte a parte da foto que você quer.', category: 'fotos', kind: 'image', chip: 'FOTO → FOTO', input: 'file', accept: IMG, weight: 'leve', phase: 1, ready: true, customPage: true, synonyms: ['recortar', 'cortar imagem', 'crop', 'enquadrar'], faq: [{ q: 'Como cortar a foto no tamanho 3x4?', a: 'Em "Proporção da área", escolha 3x4. A área marcada passa a manter essa proporção quando você muda a largura ou a altura.' }, { q: 'Dá para cortar sem arrastar?', a: 'Dá. Preencha a distância da esquerda, a distância do topo, a largura e a altura da área. Arrastar com o mouse é opcional.' }, { q: 'A foto perde qualidade ao cortar?', a: 'Quase nada: a parte escolhida é copiada em tamanho original e salva com qualidade alta.' }] }),
  t({ id: 'girar-foto', name: 'Girar foto', title: 'Girar ou espelhar foto', description: 'Gire a foto que ficou de lado ou de cabeça para baixo.', category: 'fotos', kind: 'image', chip: 'FOTO → FOTO', input: 'files', accept: IMG, weight: 'leve', phase: 1, ready: true, options: [
    { id: 'giro', label: 'Girar', type: 'select', default: '90', choices: [{ value: '90', label: '90° para a direita' }, { value: '270', label: '90° para a esquerda' }, { value: '180', label: 'De cabeça para baixo (180°)' }, { value: '0', label: 'Não girar (só espelhar)' }] },
    { id: 'espelho', label: 'Espelhar', type: 'select', default: 'nenhum', choices: [{ value: 'nenhum', label: 'Não espelhar' }, { value: 'horizontal', label: 'Espelhar na horizontal' }, { value: 'vertical', label: 'Espelhar na vertical' }] },
  ], synonyms: ['rodar foto', 'foto de lado', 'espelhar', 'virar foto', 'inverter'], faq: [{ q: 'A foto abre de lado no computador, como arrumar?', a: 'Escolha a foto e gire 90° para a direita ou para a esquerda até ela ficar em pé. A foto salva já fica certa em qualquer programa.' }, { q: 'Posso girar várias fotos de uma vez?', a: 'Pode, mas todas giram do mesmo jeito. Se precisar de giros diferentes, faça em grupos.' }, { q: 'Espelhar muda o texto da foto?', a: 'Sim, o texto fica ao contrário. Use "Espelhar" só quando quiser esse efeito.' }] }),
  t({ id: 'marca-dagua-foto', name: "Marca d'água na foto", title: "Colocar marca d'água na foto", description: 'Escreva seu nome ou outro texto por cima da foto.', category: 'fotos', kind: 'image', chip: 'FOTO → FOTO', input: 'files', accept: IMG, weight: 'leve', phase: 1, ready: true, options: [
    { id: 'texto', label: 'Texto da marca d’água', type: 'text', required: true, default: 'Meu nome' },
    { id: 'posicao', label: 'Onde colocar', type: 'select', default: 'repetida', choices: [{ value: 'repetida', label: 'Repetida pela foto toda' }, { value: 'centro', label: 'No centro' }, { value: 'canto', label: 'No canto de baixo' }] },
    { id: 'tamanho', label: 'Tamanho da letra', type: 'select', default: 'medio', choices: [{ value: 'pequeno', label: 'Pequena' }, { value: 'medio', label: 'Média' }, { value: 'grande', label: 'Grande' }] },
    { id: 'opacidade', label: 'Força do texto (5 a 100)', type: 'number', default: 50, min: 5, max: 100, help: '100 = texto bem forte; 20 = quase transparente.' },
    { id: 'cor', label: 'Cor do texto', type: 'color', default: '#ffffff' },
  ], synonyms: ['marca dagua', 'assinatura na foto', 'proteger foto', 'texto na foto', 'logo na foto'], faq: [{ q: 'Para que serve a marca d’água?', a: 'Para deixar seu nome ou o de sua loja por cima das suas fotos, para dificultar que outras pessoas usem a foto como se fosse delas.' }, { q: 'A marca d’água fica na foto original?', a: 'Não. Você baixa uma cópia nova com o texto e a original continua do jeito que estava.' }, { q: 'Qual posição protege mais?', a: '"Repetida pela foto toda" é a mais difícil de tirar. "No canto de baixo" atrapalha menos a imagem.' }] }),
  t({ id: 'tirar-dados-foto', name: 'Tirar dados escondidos da foto', title: 'Tirar localização e dados escondidos da foto (EXIF)', description: 'Apague o local (GPS), o modelo do celular e outros dados escondidos na foto.', category: 'fotos', kind: 'image', chip: 'FOTO → FOTO LIMPA', input: 'files', accept: IMG, weight: 'leve', phase: 1, ready: true, synonyms: ['exif', 'gps', 'localizacao', 'metadados', 'privacidade', 'dados da foto', 'remover local'], faq: [{ q: 'Que dados escondidos a foto tem?', a: 'Fotos de celular guardam o local onde foram tiradas (GPS), o dia, a hora e o modelo do aparelho. Esta ferramenta apaga tudo isso.' }, { q: 'A foto muda de aparência?', a: 'Não. Ela continua do mesmo tamanho e na mesma posição, só sem os dados escondidos. Pode ter uma pequena diferença de tamanho do arquivo.' }, { q: 'Como saber se funcionou?', a: 'A foto baixada é uma cópia nova, desenhada do zero, que não leva nenhum dado da original. Se quiser conferir, olhe as propriedades do arquivo no computador.' }] }),
  t({ id: 'borrar-foto', name: 'Borrar parte da foto', title: 'Borrar rosto, placa ou documento na foto', description: 'Esconda rosto, placa ou número de documento antes de enviar a foto.', category: 'fotos', kind: 'image', chip: 'FOTO → FOTO', input: 'file', accept: IMG, weight: 'leve', phase: 1, ready: true, customPage: true, synonyms: ['desfocar', 'pixelar', 'esconder rosto', 'tampar', 'censurar', 'placa', 'blur'], faq: [{ q: 'Como esconder rosto ou placa na foto?', a: 'Marque a área sobre o rosto ou a placa e escolha "Quadradinhos" com força "Forte". Se tiver mais de uma parte, borre uma, depois use "Borrar outra parte desta foto".' }, { q: 'O borrado dá para desfazer?', a: 'Não. Só a cópia baixada fica borrada, e a informação escondida é apagada de verdade. Guarde a original se precisar dela.' }, { q: 'Posso usar para documento?', a: 'Pode, para esconder número de CPF, RG ou endereço antes de enviar a foto. Confira o resultado antes de mandar.' }] }),
  t({ id: 'juntar-fotos', name: 'Juntar fotos', title: 'Juntar fotos em uma só (colagem)', description: 'Coloque duas ou mais fotos lado a lado em uma imagem.', category: 'fotos', kind: 'image', chip: 'FOTOS → FOTO', input: 'files', accept: IMG, weight: 'leve', phase: 1, ready: true, options: [
    { id: 'direcao', label: 'Como juntar', type: 'select', default: 'horizontal', choices: [{ value: 'horizontal', label: 'Lado a lado' }, { value: 'vertical', label: 'Uma em cima da outra' }] },
    { id: 'espaco', label: 'Espaço entre as fotos (em pixels)', type: 'number', default: 0, min: 0, max: 200, help: 'Use 0 para as fotos ficarem coladas.' },
  ], synonyms: ['colagem', 'montagem', 'foto lado a lado', 'antes e depois', 'unir fotos', 'frente e verso'], faq: [{ q: 'Em que ordem as fotos ficam?', a: 'Na ordem da lista do passo 1. Use os botões Subir e Descer para mudar.' }, { q: 'As fotos têm tamanhos diferentes. E agora?', a: 'Elas são ajustadas para a mesma altura (lado a lado) ou a mesma largura (uma em cima da outra), sem esticar a menor.' }, { q: 'Posso fazer antes e depois?', a: 'Pode. Escolha as duas fotos, deixe "Lado a lado" e baixe a imagem juntada.' }] }),
  t({ id: 'remover-fundo', name: 'Remover fundo', title: 'Remover fundo da foto grátis, em qualidade total', description: 'Tire o fundo da foto e fique só com a pessoa ou o objeto.', category: 'fotos', kind: 'image', chip: 'FOTO → PNG SEM FUNDO', input: 'file', accept: IMG, weight: 'medio', engineMB: 40, ai: true, phase: 2, synonyms: ['tirar fundo', 'fundo transparente', 'recortar pessoa', 'remove bg', 'fundo branco', 'png'] }),
  t({ id: 'foto-3x4', name: 'Foto 3x4', title: 'Fazer foto 3x4 grátis com fundo branco para imprimir', description: 'Corte no tamanho 3x4, deixe o fundo branco e monte a folha para imprimir.', category: 'fotos', kind: 'image', chip: 'FOTO → 3x4', input: 'file', accept: IMG, weight: 'medio', engineMB: 40, ai: true, phase: 2, synonyms: ['3x4', '3 por 4', 'foto documento', 'foto para rg', 'foto para cnh', 'foto de documento', '5x7'] }),
  t({ id: 'melhorar-foto', name: 'Melhorar foto', title: 'Melhorar foto e aumentar a resolução com IA', description: 'Deixe a foto maior e mais nítida (2x ou 4x).', category: 'fotos', kind: 'image', chip: 'FOTO → FOTO MAIOR', input: 'file', accept: IMG, weight: 'pesado', engineMB: 36, ai: true, phase: 4, synonyms: ['aumentar resolucao', 'foto nitida', 'foto embacada', 'upscale', 'melhorar qualidade', 'foto antiga', 'hd'] }),

  // 7. Áudio
  t({ id: 'audio-whatsapp-mp3', name: 'Áudio do WhatsApp para MP3', title: 'Converter áudio do WhatsApp para MP3', description: 'Transforme o áudio do WhatsApp (OGG/OPUS) em MP3 que toca em qualquer lugar.', category: 'audio', kind: 'audio', chip: 'ÁUDIO → MP3', input: 'files', accept: AUDIO, weight: 'leve', phase: 1, synonyms: ['zap', 'whats', 'whatsapp', 'audio do zap', 'ogg para mp3', 'opus para mp3', 'mensagem de voz', 'audio do whats'] }),
  t({ id: 'converter-audio', name: 'Converter áudio', title: 'Converter áudio: MP3, WAV, M4A e OGG', description: 'Mude o formato do áudio.', category: 'audio', kind: 'audio', chip: 'ÁUDIO → MP3/WAV', input: 'files', accept: AUDIO, weight: 'leve', phase: 1, synonyms: ['mp3', 'wav', 'm4a', 'ogg', 'converter musica', 'formato de audio'] }),
  t({ id: 'cortar-audio', name: 'Cortar áudio', title: 'Cortar áudio e música grátis', description: 'Escolha o pedaço do áudio que você quer guardar.', category: 'audio', kind: 'audio', chip: 'ÁUDIO → ÁUDIO', input: 'file', accept: AUDIO, weight: 'leve', phase: 1, synonyms: ['recortar audio', 'cortar musica', 'trecho', 'editar audio', 'aparar'] }),
  t({ id: 'juntar-audios', name: 'Juntar áudios', title: 'Juntar áudios em um só', description: 'Junte vários áudios em um arquivo, na ordem que você quiser.', category: 'audio', kind: 'audio', chip: 'ÁUDIOS → ÁUDIO', input: 'files', accept: AUDIO, weight: 'leve', phase: 1, synonyms: ['unir audios', 'juntar musicas', 'mesclar audio', 'emendar'] }),
  t({ id: 'toque-celular', name: 'Fazer toque de celular', title: 'Fazer toque de celular com uma música', description: 'Corte um pedaço da música e salve como toque.', category: 'audio', kind: 'audio', chip: 'MÚSICA → TOQUE', input: 'file', accept: AUDIO, weight: 'leve', phase: 1, synonyms: ['toque', 'ringtone', 'campainha', 'som de chamada', 'm4r'] }),
  t({ id: 'volume-audio', name: 'Aumentar ou diminuir volume', title: 'Aumentar o volume do áudio', description: 'Deixe o áudio mais alto ou mais baixo.', category: 'audio', kind: 'audio', chip: 'ÁUDIO → ÁUDIO', input: 'file', accept: AUDIO, weight: 'leve', phase: 1, synonyms: ['audio baixo', 'aumentar som', 'volume', 'mais alto', 'amplificar'] }),
  t({ id: 'gravador-voz', name: 'Gravador de voz', title: 'Gravador de voz online grátis', description: 'Grave sua voz pelo microfone e baixe o áudio.', category: 'audio', kind: 'audio', chip: 'MICROFONE → ÁUDIO', input: 'record', accept: [], weight: 'leve', phase: 1, mainThread: true, synonyms: ['gravar voz', 'gravar audio', 'microfone', 'gravacao'] }),
  t({ id: 'limpar-ruido', name: 'Limpar ruído de fundo', title: 'Limpar ruído de fundo de gravação de voz', description: 'Tire o chiado e o barulho de fundo de uma gravação de voz.', category: 'audio', kind: 'audio', chip: 'ÁUDIO → ÁUDIO LIMPO', input: 'file', accept: AUDIO, weight: 'leve', phase: 1, mainThread: true, synonyms: ['ruido', 'chiado', 'barulho de fundo', 'melhorar audio', 'limpar audio', 'eco', 'podcast'] }),
  t({ id: 'transcrever-audio', name: 'Transcrever áudio em texto', title: 'Transcrever áudio em texto grátis, sem limite de minutos', description: 'Transforme áudio (inclusive do WhatsApp) em texto escrito, em português.', category: 'audio', kind: 'audio', chip: 'ÁUDIO → TEXTO', input: 'file', accept: [...AUDIO, ...VIDEO], weight: 'pesado', engineMB: 200, ai: true, phase: 4, synonyms: ['transcricao', 'audio para texto', 'zap', 'whats', 'escrever o audio', 'ditado', 'entrevista', 'reuniao'] }),
  t({ id: 'texto-em-voz', name: 'Texto em voz', title: 'Transformar texto em voz (voz brasileira natural)', description: 'Escreva um texto e ouça ou baixe em áudio com voz brasileira.', category: 'audio', kind: 'audio', chip: 'TEXTO → ÁUDIO', input: 'form', accept: [], weight: 'pesado', engineMB: 65, ai: true, phase: 4, synonyms: ['narrar', 'narracao', 'ler texto', 'voz', 'locucao', 'tts', 'falar texto'] }),
  t({ id: 'separar-voz', name: 'Separar voz da música', title: 'Separar voz da música (karaokê ou só a voz)', description: 'Tire a voz da música para karaokê, ou fique só com a voz.', category: 'audio', kind: 'audio', chip: 'MÚSICA → VOZ + FUNDO', input: 'file', accept: AUDIO, weight: 'pesado', engineMB: 170, ai: true, phase: 4, synonyms: ['karaoke', 'karaokê', 'playback', 'tirar voz', 'instrumental', 'acapella', 'vocal'] }),

  // 8. Vídeo
  t({ id: 'cortar-video', name: 'Cortar vídeo', title: 'Cortar vídeo grátis', description: 'Escolha o pedaço do vídeo que você quer guardar.', category: 'video', kind: 'video', chip: 'VÍDEO → VÍDEO', input: 'file', accept: VIDEO, weight: 'medio', engineMB: 5, phase: 2, synonyms: ['recortar video', 'trecho do video', 'editar video', 'aparar video', 'status'] }),
  t({ id: 'converter-video', name: 'Converter vídeo', title: 'Converter vídeo: MOV para MP4 e outros', description: 'Mude o formato do vídeo (MOV do iPhone para MP4, por exemplo).', category: 'video', kind: 'video', chip: 'VÍDEO → MP4', input: 'file', accept: VIDEO, weight: 'medio', engineMB: 5, phase: 2, synonyms: ['mov para mp4', 'webm para mp4', 'avi para mp4', 'mp4', 'video do iphone'] }),
  t({ id: 'tirar-audio-video', name: 'Tirar o áudio do vídeo', title: 'Tirar o áudio do vídeo (MP3)', description: 'Salve só o som do vídeo em MP3.', category: 'video', kind: 'video', chip: 'VÍDEO → MP3', input: 'file', accept: VIDEO, weight: 'medio', engineMB: 5, phase: 2, synonyms: ['video para mp3', 'extrair audio', 'musica do video', 'som do video'] }),
  t({ id: 'video-para-gif', name: 'Vídeo para GIF', title: 'Transformar vídeo em GIF', description: 'Transforme um pedaço do vídeo em GIF animado.', category: 'video', kind: 'video', chip: 'VÍDEO → GIF', input: 'file', accept: VIDEO, weight: 'medio', engineMB: 5, phase: 2, synonyms: ['gif', 'figurinha', 'animacao', 'meme'] }),
  t({ id: 'tirar-som-video', name: 'Tirar o som do vídeo', title: 'Tirar o som do vídeo (deixar mudo)', description: 'Deixe o vídeo sem som.', category: 'video', kind: 'video', chip: 'VÍDEO → VÍDEO MUDO', input: 'file', accept: VIDEO, weight: 'medio', engineMB: 5, phase: 2, synonyms: ['mutar video', 'video sem som', 'silenciar', 'remover audio'] }),
  t({ id: 'girar-video', name: 'Girar vídeo', title: 'Girar vídeo que ficou de lado', description: 'Gire o vídeo que foi gravado de lado.', category: 'video', kind: 'video', chip: 'VÍDEO → VÍDEO', input: 'file', accept: VIDEO, weight: 'medio', engineMB: 5, phase: 2, synonyms: ['rodar video', 'video de lado', 'video deitado', 'virar video'] }),
  t({ id: 'legenda-automatica', name: 'Gerar legenda automática', title: 'Gerar legenda automática em português (arquivo SRT)', description: 'Crie a legenda do vídeo automaticamente, em português.', category: 'video', kind: 'video', chip: 'VÍDEO → LEGENDA SRT', input: 'file', accept: [...VIDEO, ...AUDIO], weight: 'pesado', engineMB: 200, ai: true, phase: 4, synonyms: ['legenda', 'srt', 'closed caption', 'legendar video', 'transcrever video'] }),
  t({ id: 'gravar-tela', name: 'Gravar a tela', title: 'Gravar a tela do computador grátis, sem marca d\'água', description: 'Grave a tela do computador, com ou sem câmera, sem limite de tempo.', category: 'video', kind: 'video', chip: 'TELA → VÍDEO', input: 'record', accept: [], weight: 'leve', phase: 1, mainThread: true, synonyms: ['gravador de tela', 'capturar tela', 'gravar aula', 'gravar reuniao', 'screen recorder', 'webcam'] }),

  // 9. QR code e códigos
  t({ id: 'qr-code', name: 'Criar QR code', title: 'Gerador de QR code grátis que não expira', description: 'Crie QR code de link, Wi-Fi, WhatsApp, contato ou texto. Ele nunca para de funcionar.', category: 'qr-codigos', kind: 'code', chip: 'TEXTO → QR CODE', input: 'form', accept: [], weight: 'leve', phase: 1, synonyms: ['qr', 'qrcode', 'gerar qr', 'qr code wifi', 'qr code whatsapp', 'qr para cardapio', 'convite', 'zap'] }),
  t({ id: 'pix-qr-code', name: 'QR code do Pix', title: 'Gerar QR code do Pix grátis (copia e cola)', description: 'Crie o QR code e o "copia e cola" do Pix, com ou sem valor.', category: 'qr-codigos', kind: 'code', chip: 'CHAVE PIX → QR CODE', input: 'form', accept: [], weight: 'leve', phase: 1, synonyms: ['pix', 'qr pix', 'copia e cola', 'cobrar pix', 'receber pix', 'chave pix', 'qr code pix'] }),
  t({ id: 'ler-qr-code', name: 'Ler QR code de foto', title: 'Ler QR code de uma foto ou print', description: 'Descubra o que está escrito num QR code a partir de uma foto ou print.', category: 'qr-codigos', kind: 'code', chip: 'FOTO → TEXTO', input: 'file', accept: IMG, weight: 'leve', phase: 1, synonyms: ['leitor de qr', 'escanear qr', 'ler codigo', 'qr do print', 'decodificar qr', 'codigo de barras'] }),
  t({ id: 'codigo-de-barras', name: 'Criar código de barras', title: 'Gerador de código de barras grátis', description: 'Crie código de barras (EAN, Code 128 e outros) para imprimir.', category: 'qr-codigos', kind: 'code', chip: 'NÚMERO → CÓDIGO', input: 'form', accept: [], weight: 'leve', phase: 1, synonyms: ['barcode', 'ean', 'ean13', 'code128', 'etiqueta', 'gerar codigo de barras'] }),

  // 10. Arquivos compactados e planilhas
  t({ id: 'criar-zip', name: 'Criar ZIP', title: 'Criar arquivo ZIP grátis', description: 'Junte vários arquivos em um ZIP.', category: 'compactados-planilhas', kind: 'doc', chip: 'ARQUIVOS → ZIP', input: 'files', accept: [], weight: 'leve', phase: 1, synonyms: ['zipar', 'compactar', 'zip', 'juntar arquivos', 'comprimir arquivos'] }),
  t({ id: 'abrir-zip', name: 'Abrir ZIP', title: 'Abrir arquivo ZIP no celular ou computador', description: 'Veja e baixe o que tem dentro de um ZIP.', category: 'compactados-planilhas', kind: 'doc', chip: 'ZIP → ARQUIVOS', input: 'file', accept: ['.zip', 'application/zip'], weight: 'leve', phase: 1, synonyms: ['descompactar', 'extrair zip', 'unzip', 'zip', 'abrir arquivo compactado'] }),
  t({ id: 'abrir-rar', name: 'Abrir RAR e 7z', title: 'Abrir arquivo RAR e 7z no celular', description: 'Veja e baixe o que tem dentro de um RAR ou 7z, até no celular.', category: 'compactados-planilhas', kind: 'doc', chip: 'RAR/7Z → ARQUIVOS', input: 'file', accept: ['.rar', '.7z', '.tar', '.gz', '.tgz'], weight: 'medio', engineMB: 2, phase: 2, synonyms: ['rar', '7z', '7zip', 'winrar', 'descompactar rar', 'extrair rar', 'abrir arquivo compactado'] }),
  t({ id: 'excel-csv', name: 'Excel ↔ CSV', title: 'Converter Excel para CSV e CSV para Excel', description: 'Transforme planilha do Excel em CSV, ou CSV em Excel.', category: 'compactados-planilhas', kind: 'excel', chip: 'EXCEL ↔ CSV', input: 'file', accept: ['.xlsx', '.xls', '.ods', '.csv', 'text/csv'], weight: 'leve', phase: 1, synonyms: ['csv', 'xlsx', 'planilha', 'excel para csv', 'csv para excel', 'tabela'] }),

  // 11. Documentos prontos
  t({ id: 'curriculo', name: 'Currículo', title: 'Fazer currículo grátis e baixar o PDF sem pagar', description: 'Preencha, escolha um modelo e baixe o currículo em PDF. Fica salvo só no seu aparelho.', category: 'documentos-prontos', kind: 'doc', chip: 'FORMULÁRIO → PDF', input: 'form', accept: [], weight: 'leve', phase: 1, customPage: true, synonyms: ['curriculo', 'cv', 'curriculum', 'emprego', 'vaga', 'primeiro emprego', 'modelo de curriculo'] }),
  t({ id: 'recibo', name: 'Recibo', title: 'Fazer recibo grátis com valor por extenso', description: 'Preencha e baixe um recibo em PDF, com o valor escrito por extenso.', category: 'documentos-prontos', kind: 'doc', chip: 'FORMULÁRIO → PDF', input: 'form', accept: [], weight: 'leve', phase: 1, synonyms: ['recibo de pagamento', 'recibo de aluguel', 'comprovante', 'valor por extenso', 'recibo simples'] }),
];

/** "As mais usadas" na tela inicial, nesta ordem. */
export const popular = [
  'juntar-pdf', 'audio-whatsapp-mp3', 'diminuir-foto', 'pix-qr-code', 'diminuir-pdf', 'fotos-para-pdf', 'qr-code', 'curriculo',
];

export const kindLabel: Record<Kind, string> = {
  pdf: 'PDF', word: 'Word', excel: 'Excel', ppt: 'PowerPoint', image: 'Foto', audio: 'Áudio', video: 'Vídeo', code: 'Código', doc: 'Documento',
};

export const weightLabel: Record<Weight, string> = { leve: 'Leve', medio: 'Médio', pesado: 'Pesado' };

export const toolById = (id: string) => tools.find((x) => x.id === id);
export const categoryById = (id: string) => categories.find((c) => c.id === id);
