const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  ModalBuilder,
  SectionBuilder,
  SeparatorBuilder,
  TextDisplayBuilder,
  ThumbnailBuilder,
  TextInputBuilder,
  TextInputStyle
} = require('discord.js');
const { emojiData, emojiMarkup } = require('./emojis');

const ACCENT = 0xED4245;

const EMOJI = {
  title: ['painel', 'engrenagem', 'prancheta'],
  edit: ['editar', 'engrenagem', 'configuracoes'],
  server: ['servidor', 'apelido', 'renomear', 'nome'],
  icon: ['icone', 'perfil', 'mascarar_identidade'],
  channel: ['canal', 'chat', 'definir_canal'],
  count: ['quantidade', 'medir_uso', 'estoque', 'caixa'],
  perChannel: ['mensagens', 'limpar_mensagens', 'chat'],
  content: ['conteudo', 'anunciar', 'mencao', 'chat'],
  system: ['sistema', 'engrenagem', 'pausar_bot', 'atualizar_bot'],
  modules: ['modulos', 'permissoes', 'comparar_configuracoes', 'engrenagem'],
  channels: ['canais', 'arquivar', 'restricao_por_canal', 'definir_canal'],
  roles: ['cargos', 'atribuir_cargo', 'revogar_cargo', 'atribuicao_cargo'],
  categories: ['categorias', 'categoria_produto', 'grupo'],
  create: ['criar', 'definir_canal', 'adicionar', 'gerar_relatorio'],
  messages: ['mensagens', 'chat', 'mencao', 'anunciar'],
  name: ['renomear', 'apelido', 'nome'],
  iconToggle: ['icone', 'perfil', 'imagem'],
  run: ['executar', 'expulsar', 'banir', 'reiniciar_bot', 'atualizar_bot'],
  back: ['voltar', 'recarregar_configuracao', 'retornar'],
  running: ['executando', 'recarregar_configuracao', 'atualizar_bot'],
  done: ['concluido', 'verificado', 'validar_configuracao', 'verificar_integracao'],
  warning: ['advertencia', 'alerta_reposicao', 'alerta_seguranca']
};

const EDIT_FIELDS = {
  serverName: {
    title: 'nome do servidor',
    label: 'nome',
    placeholder: 'ex: THOPS',
    max: 100,
    style: TextInputStyle.Short,
    value: (settings) => settings.serverName
  },
  iconUrl: {
    title: 'ícone do servidor',
    label: 'URL da imagem',
    placeholder: 'https://...',
    max: 512,
    style: TextInputStyle.Short,
    value: (settings) => settings.iconUrl
  },
  channelName: {
    title: 'nome dos canais',
    label: 'nome',
    placeholder: 'ex: canal',
    max: 100,
    style: TextInputStyle.Short,
    value: (settings) => settings.channelName
  },
  channelCount: {
    title: 'quantidade de canais',
    label: 'quantidade',
    placeholder: 'ex: 25',
    max: 3,
    style: TextInputStyle.Short,
    required: true,
    value: (settings) => String(settings.channelCount)
  },
  messageCount: {
    title: 'mensagens por canal',
    label: 'quantidade',
    placeholder: 'ex: 3',
    max: 2,
    style: TextInputStyle.Short,
    required: true,
    value: (settings) => String(settings.messageCount)
  },
  messageContent: {
    title: 'conteúdo da mensagem',
    label: 'conteúdo',
    placeholder: 'texto ou link',
    max: 2000,
    style: TextInputStyle.Paragraph,
    value: (settings) => settings.messageContent
  }
};

function display(content) {
  return new TextDisplayBuilder().setContent(content);
}

function button(customId, label, style, emojis = [], disabled = false) {
  const builder = new ButtonBuilder()
    .setCustomId(customId)
    .setLabel(label)
    .setStyle(style);

  const emoji = emojiData(...emojis);
  if (emoji) builder.setEmoji(emoji);
  if (disabled) builder.setDisabled(true);

  return builder;
}

function title(text, ...emojis) {
  const markup = emojiMarkup(...emojis);
  return markup ? `${markup} ${text}` : text;
}

function statLine(emojis, label, value) {
  const mark = emojiMarkup(...emojis);
  return `${mark ? `${mark} ` : ''}**${label}** ${value}`;
}

function truncate(text, size) {
  return text.length > size ? `${text.slice(0, size)}...` : text;
}

function section(label, value, customId, emojis) {
  return new SectionBuilder()
    .addTextDisplayComponents(display(`**${label}**\n-# ${value}`))
    .setButtonAccessory(button(customId, 'editar', ButtonStyle.Secondary, emojis));
}

function toggleButton(active, key, label, emojis = []) {
  return button(
    `pnl:toggle:${key}`,
    `${label} ${active ? 'on' : 'off'}`,
    active ? ButtonStyle.Success : ButtonStyle.Secondary,
    emojis
  );
}

function renderPanel(settings) {
  const modules = settings.modules;
  const server = settings.serverName ? `\`${settings.serverName}\`` : '`sem nome`';
  const icon = settings.iconUrl ? '`definido`' : '`sem ícone`';
  const channelName = `\`${settings.channelName || 'canal'}\``;
  const preview = settings.messageContent
    ? `\`${truncate(settings.messageContent, 60)}\``
    : '`sem mensagem`';

  const container = new ContainerBuilder().setAccentColor(ACCENT);

  container.addTextDisplayComponents(display(
    `## ${title('painel', ...EMOJI.title)}\n` +
    `-# ${settings.enabled ? 'ativado' : 'desativado'} · uso restrito`
  ));

  container.addSeparatorComponents(new SeparatorBuilder());

  container.addSectionComponents(
    section('servidor', server, 'pnl:edit:serverName', EMOJI.server),
    section('ícone do servidor', icon, 'pnl:edit:iconUrl', EMOJI.icon),
    section('nome dos canais', channelName, 'pnl:edit:channelName', EMOJI.channel),
    section('quantidade de canais', `\`${settings.channelCount}\``, 'pnl:edit:channelCount', EMOJI.count),
    section('mensagens por canal', `\`${settings.messageCount}x\``, 'pnl:edit:messageCount', EMOJI.perChannel),
    section('conteúdo da mensagem', preview, 'pnl:edit:messageContent', EMOJI.content)
  );

  container.addSeparatorComponents(new SeparatorBuilder());

  container.addTextDisplayComponents(display(
    `### ${title('módulos', ...EMOJI.modules)}`
  ));

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      toggleButton(settings.enabled, 'enabled', 'sistema', EMOJI.system),
      toggleButton(modules.channels, 'channels', 'canais', EMOJI.channels),
      toggleButton(modules.roles, 'roles', 'cargos', EMOJI.roles),
      toggleButton(modules.categories, 'categories', 'categorias', EMOJI.categories),
      toggleButton(modules.create, 'create', 'criar', EMOJI.create)
    ),
    new ActionRowBuilder().addComponents(
      toggleButton(modules.messages, 'messages', 'mensagens', EMOJI.messages),
      toggleButton(modules.name, 'name', 'renomear', EMOJI.name),
      toggleButton(modules.icon, 'icon', 'ícone', EMOJI.iconToggle)
    )
  );

  container.addSeparatorComponents(new SeparatorBuilder());

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      button('pnl:run', 'executar', ButtonStyle.Danger, EMOJI.run, !settings.enabled)
    )
  );

  return container;
}

function renderProgress({ label, stats }) {
  const container = new ContainerBuilder().setAccentColor(ACCENT);

  container.addTextDisplayComponents(display(
    `## ${title('executando', ...EMOJI.running)}\n` +
    `-# ${label}`
  ));

  container.addSeparatorComponents(new SeparatorBuilder());

  container.addTextDisplayComponents(display(
    `**apagados** \`${stats.channels + stats.categories}\` · **cargos** \`${stats.roles}\`\n` +
    `**criados** \`${stats.created}\` · **mensagens** \`${stats.messages}\``
  ));

  return container;
}

function renderResult({ stats, elapsed }) {
  const seconds = (Math.max(0, elapsed) / 1000).toFixed(1);
  const container = new ContainerBuilder().setAccentColor(ACCENT);

  container.addTextDisplayComponents(display(
    `## ${title('concluído', ...EMOJI.done)}\n` +
    `-# ${seconds}s`
  ));

  container.addSeparatorComponents(new SeparatorBuilder());

  container.addTextDisplayComponents(display(
    `**canais** \`${stats.channels}\` · **categorias** \`${stats.categories}\` · **cargos** \`${stats.roles}\`\n` +
    `**criados** \`${stats.created}\` · **mensagens** \`${stats.messages}\`\n` +
    `-# falhas: ${stats.failures}`
  ));

  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      button('pnl:back', 'painel', ButtonStyle.Secondary, EMOJI.back)
    )
  );

  return container;
}

function renderDmResult({ stats, elapsed, guildName, iconUrl }) {
  const seconds = (Math.max(0, elapsed) / 1000).toFixed(1);
  const subtitle = guildName ? `${guildName} · ${seconds}s` : `${seconds}s`;
  const header = `## ${title('concluído', ...EMOJI.done)}\n-# ${subtitle}`;
  const container = new ContainerBuilder().setAccentColor(ACCENT);

  if (iconUrl) {
    container.addSectionComponents(
      new SectionBuilder()
        .addTextDisplayComponents(display(header))
        .setThumbnailAccessory(new ThumbnailBuilder().setURL(iconUrl))
    );
  } else {
    container.addTextDisplayComponents(display(header));
  }

  container.addSeparatorComponents(new SeparatorBuilder());

  container.addTextDisplayComponents(display([
    statLine(EMOJI.channels, 'apagados', `\`${stats.channels} canais\` · \`${stats.categories} categorias\` · \`${stats.roles} cargos\``),
    statLine(EMOJI.create, 'criados', `\`${stats.created} canais\``),
    statLine(EMOJI.messages, 'mensagens', `\`${stats.messages}\``)
  ].join('\n')));

  container.addSeparatorComponents(new SeparatorBuilder());

  container.addTextDisplayComponents(display(
    stats.failures > 0
      ? statLine(EMOJI.warning, 'falhas', `\`${stats.failures}\``)
      : '-# falhas: 0'
  ));

  return container;
}

function buildModal(key, settings) {
  const field = EDIT_FIELDS[key];
  if (!field) return null;

  const input = new TextInputBuilder()
    .setCustomId('value')
    .setLabel(field.label)
    .setStyle(field.style)
    .setMaxLength(field.max)
    .setRequired(Boolean(field.required))
    .setPlaceholder(field.placeholder);

  const current = field.value(settings);
  if (current) input.setValue(String(current).slice(0, field.max));

  return new ModalBuilder()
    .setCustomId(`pnl:modal:${key}`)
    .setTitle(field.title)
    .addComponents(new ActionRowBuilder().addComponents(input));
}

function applyField(settings, key, raw) {
  switch (key) {
    case 'serverName':
      settings.serverName = raw.slice(0, 100);
      break;
    case 'iconUrl': {
      if (raw) {
        try {
          const url = new URL(raw);
          if (!/^https?:$/.test(url.protocol)) throw new Error('protocolo');
        } catch {
          return 'url inválida.';
        }
      }
      settings.iconUrl = raw.slice(0, 512);
      break;
    }
    case 'channelName':
      settings.channelName = raw.slice(0, 100);
      break;
    case 'channelCount': {
      const count = Number.parseInt(raw, 10);
      if (!Number.isInteger(count) || count < 1) return 'quantidade inválida.';
      settings.channelCount = Math.min(500, count);
      break;
    }
    case 'messageCount': {
      const count = Number.parseInt(raw, 10);
      if (!Number.isInteger(count) || count < 1) return 'quantidade inválida.';
      settings.messageCount = Math.min(50, count);
      break;
    }
    case 'messageContent':
      settings.messageContent = raw.slice(0, 2000);
      break;
    default:
      return 'campo desconhecido.';
  }

  return null;
}

module.exports = {
  ACCENT,
  EDIT_FIELDS,
  buildModal,
  applyField,
  renderPanel,
  renderProgress,
  renderResult,
  renderDmResult
};
