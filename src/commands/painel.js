const { MessageFlags, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const config = require('../../config.json');
const { getSettings } = require('../functions/store');
const { renderPanel } = require('../functions/panel');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('painel')
    .setDescription('Abre o painel de configuração.')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setDMPermission(false),

  async execute(interaction) {
    const owner = String(config.ownerId || '');

    if (!/^\d{17,20}$/.test(owner)) {
      await interaction.reply({
        content: 'ownerId não definido no config.json.',
        flags: MessageFlags.Ephemeral
      });
      return;
    }

    if (String(interaction.user.id) !== owner) {
      await interaction.reply({
        content: 'sem acesso.',
        flags: MessageFlags.Ephemeral
      });
      return;
    }

    await interaction.reply({
      components: [renderPanel(getSettings(interaction.guildId))],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
    });
  }
};
