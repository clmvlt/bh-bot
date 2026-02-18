const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { fetchServersStatus } = require('../services/serverMonitor');
const { createImageAttachment } = require('../services/serverImageGenerator');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('status-image')
    .setDescription('Affiche le status des serveurs FiveM en image'),

  async execute(interaction) {
    await interaction.deferReply();

    const data = await fetchServersStatus();

    if (!data) {
      await interaction.editReply('Impossible de récupérer le status des serveurs.');
      return;
    }

    const attachment = await createImageAttachment(data);

    // Create buttons for each server
    const buttons = data.servers.map(server => {
      const label = server.name.toUpperCase();
      const truncatedLabel = label.length > 15 ? label.substring(0, 15) + '...' : label;

      // Discord buttons only support http/https URLs
      const hasHttpUrl = server.connectUrl && /^https?:\/\//.test(server.connectUrl);

      if (server.online && hasHttpUrl) {
        return new ButtonBuilder()
          .setLabel(`${truncatedLabel}`)
          .setStyle(ButtonStyle.Link)
          .setURL(server.connectUrl);
      } else {
        return new ButtonBuilder()
          .setCustomId(`server_${server.name}`)
          .setLabel(`${truncatedLabel}`)
          .setStyle(server.online ? ButtonStyle.Success : ButtonStyle.Danger)
          .setDisabled(true);
      }
    });

    const row = buttons.length > 0 ? new ActionRowBuilder().addComponents(buttons) : null;

    await interaction.editReply({
      files: [attachment],
      components: row ? [row] : []
    });
  }
};
