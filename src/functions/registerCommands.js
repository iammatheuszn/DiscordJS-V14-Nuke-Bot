async function registerCommands(client) {
  const commands = [...client.commands.values()].map((command) => command.data.toJSON());

  await client.application.commands.set(commands);
}

module.exports = { registerCommands };
