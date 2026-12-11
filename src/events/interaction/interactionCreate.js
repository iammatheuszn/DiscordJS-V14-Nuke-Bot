const { Events, MessageFlags } = require('discord.js');
const { createContainer } = require('../../functions/createContainer');
const { handleButton, handleModal } = require('../../functions/panelActions');
const { log } = require('../../functions/terminal');

async function replyError(interaction) {
  const payload = {
    components: [createContainer('## erro\nnão foi possível concluir.', 0xED4245)],
    flags: MessageFlags.IsComponentsV2
  };

  try {
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(payload);
      return;
    }

    await interaction.reply({ ...payload, flags: payload.flags | MessageFlags.Ephemeral });
  } catch {
    log('erro: resposta não entregue.');
  }
}

module.exports = {
  name: Events.InteractionCreate,

  async execute(interaction) {
    try {
      if (interaction.isButton() && interaction.customId.startsWith('pnl:')) {
        await handleButton(interaction);
        return;
      }

      if (interaction.isModalSubmit() && interaction.customId.startsWith('pnl:')) {
        await handleModal(interaction);
        return;
      }

      if (!interaction.isChatInputCommand()) {
        return;
      }

      const command = interaction.client.commands.get(interaction.commandName);
      if (!command) return;

      await command.execute(interaction);
    } catch (error) {
      log(`interação: ${error.message}`);
      await replyError(interaction);
    }
  }
};
