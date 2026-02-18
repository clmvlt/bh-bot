const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { gradeService } = require('../api/services/gradeService');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('grades')
    .setDescription('Afficher tous les grades disponibles'),

  async execute(interaction) {
    await interaction.deferReply();

    try {
      const grades = await gradeService.getAllGrades();

      const gradesList = grades
        .sort((a, b) => a.priority - b.priority)
        .map(g => `**${g.priority}.** ${g.name} (\`${g.code}\`)`)
        .join('\n');

      const embed = new EmbedBuilder()
        .setColor(0x0099FF)
        .setTitle('Grades disponibles')
        .setDescription(gradesList)
        .setFooter({ text: `${grades.length} grades` })
        .setTimestamp();

      return interaction.editReply({ embeds: [embed] });

    } catch (error) {
      console.error('Erreur grades:', error);
      return interaction.editReply({ content: 'Une erreur est survenue lors de l\'exécution de la commande.' });
    }
  }
};
