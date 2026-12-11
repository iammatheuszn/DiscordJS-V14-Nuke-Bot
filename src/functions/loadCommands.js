const fs = require('node:fs');
const path = require('node:path');

function getFiles(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });

  return entries.flatMap((entry) => {
    const filePath = path.join(directory, entry.name);

    return entry.isDirectory() ? getFiles(filePath) : [filePath];
  });
}

function loadCommands(client) {
  const commandsPath = path.join(__dirname, '..', 'commands');
  const commandFiles = getFiles(commandsPath).filter((file) => file.endsWith('.js'));

  for (const file of commandFiles) {
    const command = require(file);

    if (!command.data || !command.execute) {
      continue;
    }

    client.commands.set(command.data.name, command);
  }
}

module.exports = { loadCommands };
