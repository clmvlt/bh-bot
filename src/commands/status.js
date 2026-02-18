const { SlashCommandBuilder } = require('discord.js');
const { fetchServersStatus, createStatusEmbed, createErrorEmbed } = require('../services/serverMonitor');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('status')
    .setDescription('Affiche le status des serveurs FiveM'),

  async execute(interaction) {
    await interaction.deferReply();

    const data = await fetchServersStatus();
    const embed = data ? createStatusEmbed(data) : createErrorEmbed();

    await interaction.editReply({ embeds: [embed] });
  }
};
