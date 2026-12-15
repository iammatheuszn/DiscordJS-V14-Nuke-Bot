# Nuke Bot

Bot de nuke pra servidor de teste. O `/painel` é restrito ao ID que você colocar em `ownerId`.

## O que ele faz

- Muda nome e ícone do servidor.
- Apaga canais, categorias e cargos.
- Cria vários canais com o mesmo nome.
- Manda mensagens enquanto os canais são criados.
- Executa em paralelo e tenta de novo quando a Discord limita as requisições.
- Envia um resumo da execução na DM.

## Rodando

Node.js 20 ou superior.

```bash
npm install
copy config.json.example config.json
```

No Linux ou macOS, use `cp`.

Preencha `token` e `ownerId` e inicie com `npm start` ou `start.bat`.

Os emojis de `sets/` e `src/assets/` são enviados pro bot durante a inicialização. O nome do arquivo vira o nome do emoji.

## Usando

Rode `/painel` no servidor, ajuste servidor, ícone, canais, mensagens e módulos, e clique em `executar`.

O comando só responde para o ID definido em `ownerId`.

## Cuidado

Isso apaga canais, categorias e cargos de verdade. Use em servidor de teste. Não tem desfazer.

## Licença

MIT.
