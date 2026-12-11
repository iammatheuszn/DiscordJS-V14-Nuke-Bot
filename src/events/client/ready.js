const { Events } = require('discord.js');
const { registerCommands } = require('../../functions/registerCommands');
const { loadEmojis } = require('../../functions/emojis');
const { log } = require('../../functions/terminal');
const config = require('../../../config.json');

module.exports = {
  name: Events.ClientReady,
  once: true,

  async execute(client) {
    try {
      await registerCommands(client);
      log(`Online: ${client.user.tag}`);
      log(`${client.commands.size} comando(s) registrado(s).`);
    } catch (error) {
      log(`Falha ao registrar comandos: ${error.message}`);
    }

    try {
      await loadEmojis(client);
    } catch (error) {
      log(`Falha nos emojis: ${error.message}`);
    }

    if (!/^\d{17,20}$/.test(String(config.ownerId || ''))) {
      log('config.json: defina ownerId para liberar /painel.');
    }
  }
};
