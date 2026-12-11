const fs = require('node:fs');
const path = require('node:path');

function getFiles(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });

  return entries.flatMap((entry) => {
    const filePath = path.join(directory, entry.name);

    return entry.isDirectory() ? getFiles(filePath) : [filePath];
  });
}

function loadEvents(client) {
  const eventsPath = path.join(__dirname, '..', 'events');
  const eventFiles = getFiles(eventsPath).filter((file) => file.endsWith('.js'));

  for (const file of eventFiles) {
    const event = require(file);

    if (!event.name || !event.execute) {
      continue;
    }

    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
      continue;
    }

    client.on(event.name, (...args) => event.execute(...args, client));
  }
}

module.exports = { loadEvents };
