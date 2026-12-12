# Menu Acessível

**O cardápio que todo mundo consegue ler.**

Aplicativo mobile para pessoas com baixa visão lerem o cardápio de um restaurante sozinhas: a pessoa lê o QR Code da mesa e o cardápio abre direto no app, com letra que cresce sem quebrar a tela, cores de alto contraste e leitura em voz alta de cada prato.

Projeto Integrador App Developer (APP20262E), curso de Análise e Desenvolvimento de Sistemas, Centro Universitário ENIAC.
Autora: Thaina Bitencourt (RA 202972017), Jacareí, 2026.

## O que o app faz

| Requisito | Como aparece no app |
|---|---|
| RF1 Leitor de QR Code | Botão "Ler QR Code da mesa" abre a câmera (com lanterna). Também dá para digitar o código |
| RF2 Listagem do cardápio | Categorias e itens com nome, preço e descrição, com atalhos "Ir direto para" |
| RF3 Ajuste de fonte | Botões A- e A+ com 5 tamanhos (de 20 a 40 no texto base). Fica salvo |
| RF4 Perfis de contraste | Amarelo no preto, Preto no branco e Branco no azul-escuro (todos acima de 7:1) |
| RF5 Leitura em voz alta | Botão "Ouvir" em cada item lê nome, descrição e preço. Tocar de novo para |
| RF6 Cardápios de exemplo | 3 restaurantes fictícios: 101, 102 e 103 |
| RF7 Tela de ajustes | Letra, cores e voz ligada ou desligada, para o app inteiro |
| RF8 Versão web | https://thainahelliza.github.io/menu-acessivel/app/ |

## Arquitetura

```
App (React Native + Expo)  --->  API somente leitura (GitHub Pages)  <---  Banco SQLite
  leitor de QR                     GET /api/menu/{codigo}.json              restaurante
  letra, cores e voz               GET /api/restaurantes.json               categoria
  cópia local (sem internet)       GET /api/health.json                     item
```

O banco relacional fica em `banco/` (`schema.sql` e `seed.sql`). O script `ferramentas/gerar_dados.py` cria o `banco/menu.db`, roda as consultas e gera os arquivos JSON da API, a cópia local do app (`src/dados.js`) e os QR Codes das mesas (`qrcodes/`).

## Estrutura

```
App.js                     ponto de entrada, navegação e preferências
src/tema.js                perfis de cor e tamanhos de letra
src/componentes.js         botão, texto, cartão, etiqueta e barra A- / A+
src/api.js                 leitura do código do QR e busca do cardápio
src/voz.js                 leitura em voz alta (expo-speech)
src/formatos.js            preço na tela e preço falado
src/armazenamento.js       preferências salvas no aparelho
src/dados.js               cópia dos cardápios (gerado)
src/telas/                 Início, Leitor de QR, Cardápio, Detalhe do prato e Ajustes
banco/                     schema.sql, seed.sql e menu.db
api/                       arquivos JSON publicados no GitHub Pages
qrcodes/                   QR Codes das mesas 101, 102 e 103
snack/App.js               o app inteiro em um arquivo só, para o Expo Snack
testes/                    testes funcionais automatizados e cálculo de contraste
```

## Como rodar

**Expo Snack (sem instalar nada):** crie um Snack em https://snack.expo.dev, cole o conteúdo de `snack/App.js` no `App.js` e aceite as dependências que o Snack sugerir. Para ver no celular, abra o Snack no app Expo Go.

**No computador:**

```
npm install
npx expo start          # leia o QR Code com o Expo Go
npx expo start --web    # versão web
```

**Atualizar o banco e a API:** `pip install qrcode pillow` e depois `python ferramentas/gerar_dados.py`.

## Tecnologias (todas gratuitas)

React Native, Expo (expo-camera, expo-speech), AsyncStorage, SQLite, GitHub Pages, Figma e Atlassian Jira.
