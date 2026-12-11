const { Client, Collection, GatewayIntentBits } = require('discord.js');
const config = require('./config.json');
const { loadCommands } = require('./src/functions/loadCommands');
const { loadEvents } = require('./src/functions/loadEvents');
const { log, printBanner } = require('./src/functions/terminal');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.commands = new Collection();

printBanner();
loadCommands(client);
loadEvents(client);

if (!config.token || config.token === 'token') {
  throw new Error('Defina o token do bot em config.json antes de iniciá-lo.');
}

log('Iniciando conexão...');

client.login(config.token).catch((error) => {
  log(`Falha ao conectar: ${error.message}`);
  process.exit(1);
});
