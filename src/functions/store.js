const fs = require('node:fs');
const path = require('node:path');

const FILE = path.join(__dirname, '..', 'db', 'painel.json');

const DEFAULTS = {
  enabled: true,
  channelName: 'canal',
  channelCount: 25,
  messageContent: '',
  messageCount: 3,
  serverName: '',
  iconUrl: '',
  modules: {
    channels: true,
    roles: true,
    categories: true,
    create: true,
    messages: true,
    name: true,
    icon: true
  }
};

function read() {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch {
    return {};
  }
}

function write(data) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

function getSettings(guildId) {
  const stored = read()[guildId] || {};

  return {
    ...structuredClone(DEFAULTS),
    ...stored,
    modules: { ...DEFAULTS.modules, ...(stored.modules || {}) }
  };
}

function updateSettings(guildId, patch) {
  const data = read();
  const current = getSettings(guildId);

  data[guildId] = {
    ...current,
    ...patch,
    modules: { ...current.modules, ...(patch.modules || {}) }
  };

  write(data);

  return data[guildId];
}

module.exports = { DEFAULTS, getSettings, updateSettings };
