const { MessageFlags } = require('discord.js');
const config = require('../../config.json');
const { getSettings, updateSettings } = require('./store');
const { executeNuke, stats } = require('./nuke');
const { log } = require('./terminal');
const {
  applyField,
  buildModal,
  renderPanel,
  renderProgress,
  renderResult,
  renderDmResult
} = require('./panel');

function ownerId() {
  const id = String(config.ownerId || '');
  return /^\d{17,20}$/.test(id) ? id : null;
}

async function guard(interaction) {
  const owner = ownerId();

  if (!owner) {
    await interaction.reply({
      content: 'ownerId não definido no config.json.',
      flags: MessageFlags.Ephemeral
    });
    return false;
  }

  if (String(interaction.user.id) !== owner) {
    await interaction.reply({
      content: 'sem acesso.',
      flags: MessageFlags.Ephemeral
    });
    return false;
  }

  if (!interaction.inGuild()) {
    await interaction.reply({
      content: 'só em servidor.',
      flags: MessageFlags.Ephemeral
    });
    return false;
  }

  return true;
}

async function show(interaction, container) {
  await interaction.editReply({
    components: [container],
    flags: MessageFlags.IsComponentsV2
  });
}

async function toggle(interaction, key) {
  const settings = getSettings(interaction.guildId);

  if (key === 'enabled') {
    settings.enabled = !settings.enabled;
  } else if (Object.hasOwn(settings.modules, key)) {
    settings.modules[key] = !settings.modules[key];
  } else {
    return;
  }

  updateSettings(interaction.guildId, settings);

  await interaction.deferUpdate();
  await show(interaction, renderPanel(settings));
}

function summaryText({ stats: result, elapsed }) {
  return [
    `concluído em ${(Math.max(0, elapsed) / 1000).toFixed(1)}s`,
    `canais ${result.channels} · categorias ${result.categories} · cargos ${result.roles}`,
    `criados ${result.created} · mensagens ${result.messages} · falhas ${result.failures}`
  ].join('\n');
}

async function run(interaction) {
  const settings = getSettings(interaction.guildId);

  if (!settings.enabled) {
    await interaction.reply({
      content: 'sistema desativado.',
      flags: MessageFlags.Ephemeral
    });
    return;
  }

  await interaction.deferUpdate();

  let queue = Promise.resolve();
  let lastEdit = 0;

  const push = (container) => {
    queue = queue
      .then(() => show(interaction, container))
      .catch(() => {});
    return queue;
  };

  push(renderProgress({ label: 'iniciando', stats: stats() }));

  const onProgress = (payload) => {
    const now = Date.now();
    if (now - lastEdit < 1000) return;
    lastEdit = now;
    push(renderProgress(payload));
  };

  let result;

  try {
    result = await executeNuke(interaction.client, interaction.guild, settings, {
      sourceChannelId: interaction.channelId,
      concurrency: config.concurrency,
      messageConcurrency: config.messageConcurrency,
      onProgress
    });
  } catch (error) {
    log(`execução: ${error.message}`);
    result = { stats: stats(), elapsed: 0 };
  }

  await queue;

  try {
    await show(interaction, renderResult(result));
  } catch {
    try {
      await interaction.user.send({
        components: [renderDmResult({
          stats: result.stats,
          elapsed: result.elapsed,
          guildName: interaction.guild?.name,
          iconUrl: interaction.guild?.iconURL({ size: 128 })
            || interaction.client.user.displayAvatarURL({ size: 128, extension: 'png' })
        })],
        flags: MessageFlags.IsComponentsV2
      });
    } catch (error) {
      try {
        await interaction.user.send(summaryText(result));
      } catch {
        log(`resultado: sem canal e sem DM (${error.message}).`);
      }
    }
  }
}

async function handleButton(interaction) {
  if (!(await guard(interaction))) return;

  const [, action, key] = interaction.customId.split(':');

  if (action === 'edit') {
    const modal = buildModal(key, getSettings(interaction.guildId));
    if (modal) await interaction.showModal(modal);
    return;
  }

  if (action === 'toggle') {
    await toggle(interaction, key);
    return;
  }

  if (action === 'run') {
    await run(interaction);
    return;
  }

  if (action === 'back') {
    await interaction.deferUpdate();
    await show(interaction, renderPanel(getSettings(interaction.guildId)));
  }
}

async function handleModal(interaction) {
  if (!(await guard(interaction))) return;

  const key = interaction.customId.split(':')[2];
  const raw = interaction.fields.getTextInputValue('value').trim();
  const settings = getSettings(interaction.guildId);
  const error = applyField(settings, key, raw);

  if (error) {
    await interaction.reply({ content: error, flags: MessageFlags.Ephemeral });
    return;
  }

  updateSettings(interaction.guildId, settings);

  await interaction.deferUpdate();
  await show(interaction, renderPanel(settings));
}

module.exports = { handleButton, handleModal };
