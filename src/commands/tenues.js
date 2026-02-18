const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { outfitService } = require('../api/services/outfitService');
const { ApiError } = require('../api/client');
const botAdmins = process.env.BOT_ADMINS?.split(',') ?? [];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tenues')
    .setDescription('Afficher vos tenues personnalisées ou celles d\'un autre utilisateur')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('L\'utilisateur dont afficher les tenues (admin seulement)')
        .setRequired(false)),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user') || interaction.user;
    const isAdmin = botAdmins.includes(interaction.user.id);

    if (targetUser.id !== interaction.user.id && !isAdmin) {
      return interaction.reply({ content: 'Vous ne pouvez voir que vos propres tenues.', flags: 64 });
    }

    await interaction.deferReply();

    try {
      const outfits = await outfitService.getOutfits(targetUser.id);

      if (outfits.length === 0) {
        const embed = new EmbedBuilder()
          .setColor(0xFFA500)
          .setTitle(`Tenues de ${targetUser.tag}`)
          .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
          .setDescription('Aucune tenue personnalisée enregistrée.')
          .setTimestamp();

        return interaction.editReply({ embeds: [embed] });
      }

      const outfitList = outfits.map((outfit, index) => {
        const createdAt = new Date(outfit.createdAt).toLocaleDateString('fr-FR');
        return `**${index + 1}.** ${outfit.name}\n   *Créée le ${createdAt}*`;
      }).join('\n\n');

      const embed = new EmbedBuilder()
        .setColor(0x9B59B6)
        .setTitle(`Tenues de ${targetUser.tag}`)
        .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
        .setDescription(outfitList)
        .setFooter({ text: `Total: ${outfits.length} tenue(s)` })
        .setTimestamp();

      return interaction.editReply({ embeds: [embed] });

    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return interaction.editReply({ content: `L'utilisateur ${targetUser.tag} n'est pas enregistré dans la base de données.` });
      }
      console.error('Erreur tenues:', error);
      return interaction.editReply({ content: 'Une erreur est survenue lors de l\'exécution de la commande.' });
    }
  }
};
