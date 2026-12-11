const fs = require('node:fs');
const path = require('node:path');
const { log } = require('./terminal');

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp']);
const UPLOAD_CONCURRENCY = 4;
const registry = new Map();

function normalizeName(raw) {
  let name = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);

  if (name.length === 1) name = `${name}_`;

  return name.length >= 2 ? name : null;
}

function folders() {
  return [
    path.join(__dirname, '..', '..', 'sets'),
    path.join(__dirname, '..', 'sets'),
    path.join(__dirname, '..', 'assets')
  ];
}

function scanFiles() {
  const found = new Map();

  for (const folder of folders()) {
    if (!fs.existsSync(folder)) continue;

    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      if (!entry.isFile()) continue;

      const extension = path.extname(entry.name).toLowerCase();
      if (!IMAGE_EXTENSIONS.has(extension)) continue;

      const name = normalizeName(path.basename(entry.name, extension));
      if (name && !found.has(name)) {
        found.set(name, path.join(folder, entry.name));
      }
    }
  }

  return found;
}

async function loadEmojis(client) {
  registry.clear();

  let applicationEmojis = null;

  try {
    applicationEmojis = await client.application.emojis.fetch();
  } catch (error) {
    log(`Emojis: falha ao listar (${error.message}).`);
  }

  if (applicationEmojis) {
    for (const emoji of applicationEmojis.values()) {
      registry.set(emoji.name, emoji);
    }
  }

  const files = scanFiles();
  const pending = [...files].filter(([name]) => !registry.has(name));

  if (pending.length) {
    log(`Emojis: enviando ${pending.length} de ${files.size} arquivo(s)...`);
  }
  let cursor = 0;
  let uploaded = 0;
  let rejected = 0;

  const worker = async () => {
    while (cursor < pending.length) {
      const [name, file] = pending[cursor];
      cursor += 1;

      try {
        const emoji = await client.application.emojis.create({ attachment: file, name });
        registry.set(emoji.name, emoji);
        uploaded += 1;
      } catch (error) {
        rejected += 1;
        log(`Emojis: ${path.basename(file)} fora (${error.message}).`);
      }
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(UPLOAD_CONCURRENCY, pending.length) }, () => worker())
  );

  log(`Emojis: ${files.size} arquivo(s), ${uploaded} novo(s), ${rejected} recusado(s), ${registry.size} pronto(s).`);
}

function getEmoji(...names) {
  for (const name of names) {
    const emoji = registry.get(name);
    if (emoji) return emoji;
  }

  return null;
}

function emojiMarkup(...names) {
  const emoji = getEmoji(...names);
  if (!emoji) return '';

  return `<${emoji.animated ? 'a' : ''}:${emoji.name}:${emoji.id}>`;
}

function emojiData(...names) {
  const emoji = getEmoji(...names);
  if (!emoji) return null;

  return { id: emoji.id, name: emoji.name, animated: Boolean(emoji.animated) };
}

module.exports = { loadEmojis, getEmoji, emojiMarkup, emojiData, normalizeName };
