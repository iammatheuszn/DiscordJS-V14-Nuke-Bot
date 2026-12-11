# DiscordJS V14 Nuke Bot

Bot de nuke para Discord em JavaScript com painel em Components V2. Todas as ações são configuradas pelo comando `/painel`, restrito ao dono definido no `config.json`.

## Recursos

- Painel `/painel` com campos e módulos configuráveis
- Upload automático dos emojis de `sets/` e `src/assets/` para o bot
- Alteração do nome e do ícone do servidor
- Exclusão de canais, categorias e cargos
- Criação de canais em massa com o mesmo nome
- Envio de mensagens enquanto os canais são criados
- Execução paralela com repetição automática em caso de limite do Discord
- Resumo da execução enviado por DM

## Requisitos

- Node.js 20 ou superior
- Bot com permissão de administrador no servidor
- Token e ID do dono no `config.json`

## Instalação

1. Instale o [Node.js](https://nodejs.org/).
2. Clone o repositório e instale as dependências:

```bash
npm install
```

3. Copie `config.json.example` para `config.json` e preencha `token` e `ownerId`.
4. Coloque os emojis em `sets/` (o nome do arquivo vira o nome do emoji).
5. Inicie o bot com `start.bat` ou `npm start`.

Os emojis de `sets/` e `src/assets/` são enviados automaticamente para o bot durante a inicialização.

## Uso

Execute `/painel` no servidor. Ajuste servidor, ícone, canais, mensagens e módulos, depois clique em `executar`.

O comando só funciona para o ID definido em `ownerId`.

## Estrutura

```text
.
├── sets
├── src
│   ├── assets
│   ├── commands
│   ├── events
│   └── functions
├── config.json.example
├── index.js
├── start.bat
└── package.json
```

## Aviso

A execução apaga canais, categorias e cargos do servidor. Use apenas em servidores de teste.

## Licença

Distribuído sob a [Licença MIT](LICENSE).
