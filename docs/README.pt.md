<div align="center">

<img src="../src/assets/maki.svg" alt="" width="140">

# Makits

**Ferramentas grátis para PDF, imagens e texto. Funcionam no seu navegador, sem enviar seus arquivos.**

[English](../README.md) · [Español](README.es.md) · **Português** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md)

[makits.pages.dev](https://makits.pages.dev/pt/)

</div>

![Página inicial do Makits, em inglês](home.png)

## Ferramentas

| Ferramenta | O que faz |
| --- | --- |
| **Contador de palavras** | Conta palavras, caracteres, frases e parágrafos de um texto, calcula quanto tempo leva para lê-lo e mostra as palavras mais repetidas. Com um limite de caracteres ou de palavras, diz quanto resta e destaca em vermelho o que passa. Também abre arquivos `.txt` e `.md`. |
| **Comparar textos** | Coloca dois textos lado a lado e destaca o que muda enquanto você escreve. Dá para invertê-los. Abaixo, pode listar só as diferenças. Baixa-as em um `.diff`, como os do Git. Também abre arquivos de texto de até 2 MB. |
| **Transformar texto** | Passa um texto para MAIÚSCULAS, minúsculas, `snake_case`, `camelCase` e outros formatos, e remove os espaços a mais ou todos. Também localiza e substitui, ordena as linhas e remove as repetidas ou vazias. O resultado pode ser copiado ou baixado. |
| **Converter Markdown** | Mostra como fica um texto em Markdown e o converte em PDF (com a janela de impressão), HTML ou texto sem formatação. Também abre arquivos `.md` e `.txt`. |
| **Dados de teste** | Gera até 1000 pessoas fictícias de oito países, com o documento, o telefone e o endereço de cada uma, além de empresa, preço, status e UUID, para testar seus programas, em CSV, JSON ou um script SQL. |
| **Gerador de senhas** | Cria senhas aleatórias, com o tamanho e os caracteres que você escolher, frases de palavras soltas (com símbolos no lugar de algumas letras, se quiser) e PINs. O histórico fica desligado até você ativá-lo. |
| **Conversor de cores** | Converte uma cor entre HEX, RGB e HSL, e diz se um texto é legível sobre um fundo, segundo as WCAG 2.2. |
| **Código QR** | Transforma um link, um texto ou uma rede wifi em um código QR, normal ou como uma cidade em 3D cujos telhados formam o código quando vista de cima. |
| **Roleta para decidir** | Escolhe ao acaso entre as opções que você escrever, até 100. Pode ir removendo as que saem, para sortear turnos ou nomes sem repetir. Mostra o histórico do que saiu. |
| **Escolher com o dedo** | Cada um põe um dedo numa tela de toque e ela escolhe um vencedor ou forma duas equipes. |
| **Pomodoro** | Conta seus blocos de trabalho e suas pausas com uma cena animada diferente conforme a duração: um bolo no forno (até 25 minutos), uma viagem de carro (até 60), um voo (até 3 horas) e uma xícara de café nas pausas. Toca no fim e mostra o tempo na aba. |
| **Comprimir e converter imagens** | Reduz o peso ou o tamanho de várias imagens de uma vez e as converte em JPG, PNG ou WebP. Você escolhe a qualidade ou um peso máximo. |
| **Ocultar dados em uma foto** | Cobre com caixas sólidas um número de documento, um endereço ou um rosto. O que foi coberto não pode ser recuperado da cópia, que também sai sem dados ocultos. |
| **Remover dados de fotos** | Mostra os dados ocultos de uma foto, como o lugar ou a câmera, e os remove sem tocar na imagem. |
| **Cores de uma foto** | Mostra as cores principais de uma imagem, ou a de um ponto que você tocar, em HEX, RGB ou HSL. |
| **Juntar PDF** | Junta vários PDFs em um só, na ordem que você escolher. |
| **Dividir PDF** | Extrai as páginas de que você precisa, em um único PDF ou em vários dentro de um ZIP. |
| **Organizar PDF** | Muda a ordem das páginas de um PDF ou remove as que sobram. |
| **Girar PDF** | Endireita as páginas de um PDF, uma a uma ou todas de uma vez. |
| **Numerar PDF** | Coloca números nas páginas de um PDF, da primeira à última ou ao contrário, em uma de seis posições. Pode pular a capa e começar em outro número. |
| **Assinar PDF** | Coloca em um PDF a sua assinatura, desenhada ou tirada de uma foto, e também textos e a data. |
| **Comprimir PDF** | Reduz as imagens de um PDF para que pese menos. O texto não muda. |
| **Senha de PDF** | Coloca senha em um PDF, ou a remove se você a souber. |
| **Imagens para PDF** | Junta várias imagens em um PDF, uma por página, em folhas A4, Carta ou do tamanho de cada imagem. Cada imagem pode ser girada. |

O que você cria em uma ferramenta pode seguir para outra sem precisar baixar antes e, no celular, ser compartilhado com outro
aplicativo. As imagens também podem ser coladas com Ctrl+V.

Com a estrela de cada cartão você guarda seus favoritos, e em Recentes ficam as últimas que usou.
Está em seis idiomas e tem modo claro e escuro. O projeto está em desenvolvimento e mais
ferramentas serão adicionadas.

![Página de Dados de teste, em inglês, com as colunas, a quantidade e o formato para escolher](test-data.png)

## Seus arquivos não saem do seu dispositivo

Tudo é processado no navegador: não há servidor que receba seus arquivos, nem contas. Além disso, o site
tem uma política de segurança (CSP) com `connect-src 'none'`, que faz o navegador bloquear
`fetch`, XHR, WebSocket e `sendBeacon`. O cabeçalho `Connection-Allowlist` também fecha o WebRTC nos
navegadores que já o aceitam. Os testes automáticos verificam isso.

## Começar

Você precisa do [Node.js](https://nodejs.org) 22.23.4 ou posterior.

```sh
git clone https://github.com/bryam-talledo/makits.git
cd makits
npm ci
npm run dev
```

Abra <http://localhost:4321>.

| Comando | Para que serve |
| --- | --- |
| `npm run dev` | Desenvolver, com recarga automática. |
| `npm run build` | Gerar o site estático em `dist/`. |
| `npm run serve` | Servir `dist/` com os cabeçalhos de segurança, em <http://127.0.0.1:4322>. |
| `npm test` | Testar a lógica com Vitest. |
| `npm run check` | Verificar os tipos. |
| `npm run test:e2e` | Testar no navegador as funções, a privacidade e o uso sem conexão. |

Antes do primeiro teste no navegador, execute `npx playwright install chromium`.

### Testes

Descrevem como o Makits funciona hoje, para que uma mudança não quebre algo sem ninguém perceber.

| Teste | Onde está | O que cuida |
| --- | --- | --- |
| De lógica, com Vitest | `*.test.ts`, junto ao código | Cálculos e regras: contar, comparar, ler intervalos de páginas, juntar PDFs. Levam segundos. |
| De navegador, com Playwright | `*.e2e.ts` em cada ferramenta e `e2e/` para o site todo | O que uma pessoa faz: abrir, tocar, copiar e baixar, no computador e no celular. |

Enquanto trabalha, execute só o que está mudando:

```sh
npx vitest src/tools/split-pdf
npm run test:e2e -- src/tools/split-pdf
npm run test:e2e -- --ui
```

O último abre uma janela em que se vê cada passo. Antes de um PR, execute `npm run check` e `npm test`.

Em cada PR, o GitHub executa tudo de novo, inclusive a suíte completa de navegador (`.github/workflows/tests.yml`).
Se «Listo para unir» (pronto para unir) aparecer em vermelho, abra o teste que falhou e não una o PR até corrigi-lo.

Se um teste falhar, leia o nome dele (estão em espanhol): diz o que deixou de ser cumprido. Se você não queria mudar isso, corrija o código.
Se mudou de propósito, atualize o que o teste espera no mesmo commit. Dois pedem mais cuidado,
porque afetam quem já usa o Makits: `src/catalog/addresses.test.ts` (links compartilhados, favoritos e
recentes) e «lo que la gente ya tiene guardado se sigue leyendo» (o que as pessoas já têm salvo continua sendo lido), em `e2e/memory.spec.ts`.

### Bibliotecas

As versões são exatas, sem `^`, e `package-lock.json` também fixa as que as outras trazem. `npm ci` instala
exatamente essas. Nenhuma se atualiza sozinha, nem para corrigir uma falha: verifique de vez em quando com `npm audit` e
`npm outdated`, e atualize uma por uma com `npm install nome@versão`, lendo as mudanças e executando os testes.

## Como é feito

O [Astro](https://astro.build) gera as páginas estáticas, o [Preact](https://preactjs.com) dá vida a cada
ferramenta e tudo é escrito em TypeScript. O Preact se escreve como o React e pesa muito menos: por isso se importa
de `preact/compat`. Os PDFs são criados com
[`@cantoo/pdf-lib`](https://github.com/cantoo-scribe/pdf-lib), uma continuação mantida do `pdf-lib`, e
suas miniaturas são desenhadas com o [PDF.js](https://mozilla.github.io/pdf.js/).
Os textos são comparados com [`diff`](https://github.com/kpdecker/jsdiff) e os ícones da interface são do
[Lucide](https://lucide.dev/icons). Cada ferramenta tem o seu próprio desenho, com olhos, feito com `ui/FaceIcon.tsx`.
O Markdown é lido com código próprio, sem biblioteca: cobre o mais usado, e o resto fica como texto. A lista
está no início de `src/tools/convert-markdown/parser.ts`.

O código se organiza pelo que o Makits faz, não por tipo de arquivo: tudo de uma ferramenta fica em
sua pasta.

```text
src/
├── tools/                       uma pasta por ferramenta
│   ├── merge-pdf/
│   │   ├── tool.ts              ficha: categoria, ícone, e nome, endereço e busca em cada idioma
│   │   ├── icon.tsx             o seu desenho para a lista, com olhos
│   │   ├── texts.ts             textos em cada idioma
│   │   ├── MergePdf.tsx         interface
│   │   ├── merge-pdf.css        estilos
│   │   └── merge-pdf.e2e.ts     teste no navegador
│   ├── clean-photos/
│   ├── colors/
│   ├── compare-texts/
│   ├── compress-images/
│   ├── compress-pdf/
│   ├── convert-markdown/
│   ├── finger-chooser/
│   ├── images-to-pdf/
│   ├── number-pdf/
│   ├── organize-pdf/
│   ├── passwords/
│   ├── pdf-password/
│   ├── photo-colors/
│   ├── pomodoro/
│   ├── qr-code/
│   ├── redact-photo/
│   ├── rotate-pdf/
│   ├── sign-pdf/
│   ├── split-pdf/
│   ├── test-data/
│   │   ├── processor.ts         lógica, sem nada de interface
│   │   ├── processor.test.ts    teste da lógica
│   │   └── ...
│   ├── transform-text/
│   ├── wheel/
│   └── word-counter/
├── catalog/                     página inicial, lista, filtros, busca, favoritos e recentes
├── settings/                    página de configurações
├── shared/                      estrutura das páginas, estilos base, modo escuro, idiomas,
│   │                            memória e funções comuns
│   ├── ui/                      peças da interface: botões, campos, caixas de seleção, listas e avisos
│   ├── image/                   o que as ferramentas de imagens compartilham: abri-las, limpá-las
│   │                            e salvá-las de novo
│   └── pdf/                     o que as ferramentas de PDF compartilham; trabalham em um worker
│                                para não travar a página
├── assets/                      logo e mascote
└── pages/                       só rotas: um arquivo por página, que o Astro cria em cada idioma
docs/                            este README nos outros idiomas, e suas capturas
e2e/                             testes do site todo: privacidade, celular, letra, modo escuro e idiomas
scripts/preload.mjs              anota em cada página o código que ela vai usar, para pedir tudo de uma vez
scripts/one-locale.mjs           ao compilar, separa os textos por idioma: cada página traz só os do seu
scripts/not-found.mjs            deixa cada página 404 onde o Cloudflare a procura
public/_headers                  cabeçalhos de segurança para o Cloudflare
public/_redirects                endereços antigos
public/google….html              prova ao Google Search Console de que o site é nosso: não se apaga nem se muda
```

Uma ferramenta não importa código de outra, e `shared/` não importa ferramentas. Assim você pode mudar ou
apagar uma sem quebrar o resto. `src/architecture.test.ts` verifica isso.

### Adicionar uma ferramenta

1. Crie a pasta dela em `src/tools/` com a mesma forma das demais. `test-data/` é um bom ponto de
   partida. Na ficha, use como `id` o nome da pasta e não o mude depois: com ele se guardam
   os favoritos e os recentes. Desenhe também o seu `icon.tsx` com `ui/FaceIcon.tsx`, um desenho que conte o que ela faz.
   O `title` é para o Google: escreva o que alguém buscaria, em 56 caracteres no máximo.
2. Some a ficha à lista de `src/catalog/tools.ts`. Ela aparecerá na lista, nos filtros e na busca.
   Em `src/catalog/related.ts`, escolha três ferramentas parecidas para o fim da página.
3. Crie a página copiando uma de `src/pages/`. O nome do arquivo deve coincidir com o primeiro argumento de
   `localizedPaths`. Os endereços saem do `path` de cada idioma na ficha. Se ela cria arquivos que outra ferramenta
   pode abrir, copie uma que use `FileTool`, e some-a às opções de `src/catalog/OpenedFiles.tsx` se também os abre.

Abaixo da ferramenta pode ir um guia: passos, o que é próprio dela e perguntas. Ele é escrito em `guide.ts`, na
pasta dela, e passado à página com `guides`. Se um idioma não o tem, não é mostrado. Copie o de `test-data/`.

Os botões, campos e demais peças que se veem e se tocam estão em `src/shared/ui/`, uma por arquivo. Se você mudar uma,
ela muda em todas as ferramentas. Antes de escrever algo comum, veja se já está em `src/shared/`:

| Para | Use |
| --- | --- |
| Um botão; com `primary`, o da ação principal | `ui/Button.tsx` |
| O botão principal que entrega um arquivo: encolhe até virar um visto | `ui/DownloadButton.tsx` |
| O botão principal, com uma seta para escolher como fazer | `ui/SplitButton.tsx` |
| Um botão secundário, como apagar ou trocar de arquivo | `ui/SoftButton.tsx` |
| Um botão que só tem um ícone | `ui/IconButton.tsx`, dentro de `.icon-buttons` |
| Um botão que pergunta antes de fazer algo sem volta | `ui/ConfirmButton.tsx` |
| Um campo de uma linha, com nome, ajuda e erro | `ui/TextField.tsx` |
| Um número que se escolhe deslizando | `ui/Range.tsx` |
| Somar ou subtrair um | `ui/StepButton.tsx` |
| Uma caixa de seleção sozinha, para ativar algo | `ui/Checkbox.tsx` |
| Escolher várias opções | `ui/CheckChoices.tsx` |
| Escolher arquivos com um botão | `ui/FilePicker.tsx` |
| Soltar arquivos sobre a ferramenta | `useFileDrop.ts` |
| O quadro quando ainda não há arquivos | `ui/DropZone.tsx` |
| O quadro baixo para adicionar mais, com a lista já começada | `ui/DropMore.tsx` |
| Avisar que os arquivos abertos não são salvos | `NotSaved.tsx` |
| Ler um arquivo de texto, seja qual for a codificação | `read-text.ts` |
| Escolher uma opção entre poucas | `ui/RadioChoices.tsx`; com `icon`, grande, se decide quais outras opções aparecem |
| Escolher uma opção entre muitas, em uma lista suspensa | `ui/Picker.tsx`, a mesma do idioma |
| Copiar e avisar se funcionou | `copy.ts` e `CopyNotice`, em `ui/Notices.tsx` |
| Uma caixa de texto com seu nome e, se for um resultado, copiar e baixar dentro | `ui/TextBox.tsx` |
| Dois textos em um quadro dividido, como um original e seu resultado | `ui/SplitBox.tsx` |
| Compartilhar um resultado ou seguir com ele em outra ferramenta | `ResultActions.tsx`; `pdf/JobBar.tsx` já o traz |
| Colar arquivos com Ctrl+V | `usePaste.ts` |
| Mostrar um erro | `ErrorNotice`, em `ui/Notices.tsx` |
| Um número ao acaso, sem favorecer nenhum | `random.ts` |
| Ordenar uma lista arrastando | `reorder.ts` |
| Subir, descer ou remover uma linha | `ui/RowButtons.tsx` |
| Abrir imagens e mostrá-las em uma lista | `image/useImages.ts` e `image/ImageBoard.tsx` |
| Fazer algo pesado sem travar a página | `background.ts`: um worker, ou a própria página se não for possível |
| Reduzir uma imagem ou mudar seu formato | `image/canvas.ts` |
| Dizer quanto algo pesa e quanto pesaria | `compression/WeightChange.tsx` |
| Escolher quanto comprimir, com o peso de cada nível | `compression/LevelChoices.tsx` |
| Abrir um só PDF | `pdf/OnePdf.tsx` |
| Mostrar uma página de um PDF em tamanho grande | `pdf/PageImage.tsx`; enquanto é desenhada, a folha já tem sua forma |
| Passar de uma página a outra | `pdf/PageTurner.tsx` |
| Criar um PDF, com progresso e cancelar | `pdf/JobBar.tsx` |

Algo passa para `shared/` quando duas ferramentas precisam do mesmo pela mesma razão. Se só se parecem,
cada uma fica com o seu.

Se estreia uma categoria, adicione-a antes a `categories`, em `src/shared/tool.ts`, e dê um nome a ela em
`src/catalog/texts.ts`.

### Idiomas

São seis: inglês, espanhol, português, francês, alemão e italiano. O principal é o inglês, que não tem prefixo
(`/merge-pdf/`); os demais têm o seu, como `/es/unir-pdf/` e `/fr/fusionner-pdf/`. Os endereços de antes,
`/unir-pdf/` e `/en/merge-pdf/`, levam aos novos a partir de `public/_redirects`: não os remova. Os textos estão em
arquivos `texts.ts`, junto ao que descrevem. Se faltar uma tradução, `npm run check` aponta.

O idioma escolhido é lembrado: `src/shared/language.js` leva à mesma página nesse idioma, também ao
voltar. Quem nunca escolheu e chega à página inicial a vê no primeiro idioma do seu navegador que tivermos, ou em
inglês; os demais links abrem no idioma do seu endereço.

Para somar um idioma, adicione-o em `src/shared/i18n.ts` e complete o que `npm run check` apontar. As
páginas e a opção no seletor aparecem sozinhas.

Este README também está nos seis: o principal é o de inglês e os demais estão em `docs/`. Se mudar um, mude todos.

### Mudar as cores

A paleta é um fundo, uma tinta e uma cor de marca, com uma versão clara e outra escura. Muda-se em
`src/shared/styles/tokens.css`. Se mudar `--banda`, mude também `BAR` em `src/shared/theme/theme.js`,
que colore a barra do navegador.

O modo segue o sistema até alguém usar o interruptor do cabeçalho. Em Configurações dá para
voltar a “Sistema”.

### Memória

O Makits lembra em `localStorage` o modo e o idioma escolhidos, os favoritos, as ferramentas usadas há pouco (sem
hora nem conteúdo), as opções de algumas ferramentas e, se estiver
ativado, o histórico de senhas, que fica sem criptografia. Os textos e os arquivos não são salvos. Em
Configurações se vê quanto ocupa e se pode apagar tudo.

Para que uma ferramenta lembre suas opções, use `useSaved`, de `src/shared/storage.ts`, em vez de
`useState`. Ele pede uma função que confira o que foi salvo, porque pode ser de uma versão anterior.

### Tamanhos de letra

Cada texto usa um destes oito tamanhos, definidos em `src/shared/styles/tokens.css`. Não se
escrevem tamanhos soltos em outros estilos: um teste verifica isso.

| Variável | Para quê | Celular | Tablet (736 px ou mais) | Computador (1024 px ou mais) |
| --- | --- | --- | --- | --- |
| `--letra-portada` | Título da página inicial | 36 px | 48 px | 64 px |
| `--letra-titulo` | Título de cada ferramenta | 28 px | 36 px | 44 px |
| `--letra-seccion` | Seções, como “Ferramentas” | 20 px | 24 px | 28 px |
| `--letra-nombre` | Nomes nos cartões recentes e relacionados | 18 px | 20 px | 22 px |
| `--letra-intro` | Frase da página inicial | 16 px | 18 px | 20 px |
| `--letra-texto` | Textos, botões e campos | 16 px | 16 px | 17 px |
| `--letra-nota` | Ajudas, etiquetas e tabelas | 14 px | 14 px | 14 px |
| `--letra-cifra` | Total de palavras | 36 px | 56 px | 72 px |

### Estilo de desenho

O site parece uma história em quadrinhos suave: contorno de tinta, sombra plana e cantos um pouco irregulares. Tudo sai de
`src/shared/styles/tokens.css`:

- `--trazo`: o contorno.
- `--mano` e `--mano-2`: os cantos.
- `--sombra`: a sombra de cartões e botões, que muda no modo escuro.
- `--fuente-titulo`: Grandstander, só para títulos. O resto usa M PLUS Rounded 1c.

Na lista, a cor do ícone depende do tipo de ferramenta (`src/catalog/catalog.css`).

### Ao publicar

Um worker não herda a CSP do `<meta>` da página: obedece aos cabeçalhos do seu próprio arquivo. Por
isso a hospedagem deve aplicar `public/_headers`, como faz o Cloudflare. Se o ignorar, o worker dos
PDFs perde essa proteção. `npm run dev` também não aplica esses cabeçalhos; para verificá-los, use
`npm run build` e depois `npm run serve`.

Se o domínio mudar, mude-o em `site`, dentro de `astro.config.mjs`: dali saem o mapa do site
(`/sitemap.xml`), `/robots.txt` e a prévia dos links, que usa `public/compartir.png`. Também
em `SAMPLE`, dentro de `src/tools/qr-code/processor.ts`.

### Branches

Trabalha-se em `develop` e publica-se com um PR para `main`, unido com *merge commit*. Ao uni-lo,
`.github/workflows/sync-develop.yml` põe `develop` em dia. Antes de continuar trabalhando, execute `git pull` em `develop`.

## Limites das ferramentas de imagens

- Só se abre o que o navegador entende: as fotos HEIC de um iPhone, por enquanto, só no Safari.
- No iPhone e no iPad, nenhum navegador sabe criar WebP sozinho, e no Mac o Safari também não: ali se usa o codificador de vídeo VP8 do navegador. Se não tiver um, essa opção não aparece.
- De uma imagem animada só se conserva o primeiro quadro ao comprimi-la ou convertê-la.
- “Remover dados de fotos” limpa JPG, PNG e WebP. Para outros formatos, converta-os primeiro: os dados também são removidos.

## Limites das ferramentas de PDF

- Só “Senha de PDF” abre PDFs com senha, e é preciso sabê-la. As demais pedem para removê-la antes.
- “Assinar PDF” coloca a imagem de uma assinatura. Não é uma assinatura digital com certificado. Os textos e a data também vão como imagem: não podem ser selecionados.
- “Numerar PDF” escreve os números em preto, por cima do que houver: não remove os que o PDF já trazia.
- “Comprimir PDF” só reduz imagens: um PDF que só tem texto quase não diminui.
- Uma assinatura digital deixa de ser válida e os campos preenchíveis podem deixar de ser editáveis. A
  ferramenta avisa nos dois casos.
- Os marcadores (o índice lateral) não são conservados. Ao dividir ou organizar, os links internos também não.
- Dividir não serve para ocultar informação: se o original compartilha imagens ou fontes entre páginas,
  o arquivo novo pode levar algumas que não se veem.
- Em alguns PDFs escaneados a miniatura pode sair em branco. O arquivo baixado não muda.
