const { MessageFlags, SlashCommandBuilder } = require('discord.js');
const { createContainer } = require('../functions/createContainer');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Verifica a latência do bot.'),

  async execute(interaction) {
    await interaction.deferReply({
      flags: MessageFlags.IsComponentsV2
    });

    const responsePing = Math.max(0, Date.now() - interaction.createdTimestamp);
    const websocketPing = interaction.client.ws.ping;
    const websocketStatus = Number.isFinite(websocketPing) && websocketPing >= 0
      ? `${websocketPing}ms`
      : 'Indisponível';

    await interaction.editReply({
      flags: MessageFlags.IsComponentsV2,
      components: [
        createContainer([
          '## Pong',
          '> Conexão estabelecida com sucesso.',
          '',
          '### Estatísticas',
          `- **Resposta:** \`${responsePing}ms\``,
          `- **WebSocket:** \`${websocketStatus}\``
        ].join('\n'), 0x57F287)
      ]
    });
  }
};
