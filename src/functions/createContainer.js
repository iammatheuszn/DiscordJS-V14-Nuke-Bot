const { ContainerBuilder, TextDisplayBuilder } = require('discord.js');

function createContainer(content, accentColor = 0x5865F2) {
  return new ContainerBuilder()
    .setAccentColor(accentColor)
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(content));
}

module.exports = { createContainer };
