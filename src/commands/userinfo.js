const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { userService } = require('../api/services/userService');
const { ApiError } = require('../api/client');
const botAdmins = process.env.BOT_ADMINS?.split(',') ?? [];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Afficher les informations d\'un utilisateur')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('L\'utilisateur dont afficher les informations')
        .setRequired(true)),

  async execute(interaction) {
    if (!botAdmins.includes(interaction.user.id)) {
      return interaction.reply({ content: 'Vous n\'avez pas la permission d\'utiliser cette commande.', flags: 64 });
    }

    const targetUser = interaction.options.getUser('user');

    await interaction.deferReply();

    try {
      const userData = await userService.getUser(targetUser.id);

      const gradeName = userData.grade ? userData.grade.name : 'Aucun';
      const previousGradeName = userData.previousGrade ? userData.previousGrade.name : null;
      const removeGradeDate = userData.removeGradeDate ? new Date(userData.removeGradeDate) : null;

      const fields = [
        { name: 'UUID', value: userData.uuid, inline: false },
        { name: 'Discord ID', value: userData.discordid, inline: true },
        { name: 'Pseudo', value: userData.pseudo || 'Non défini', inline: true },
        { name: 'Coins', value: userData.coins.toString(), inline: true },
        { name: 'Grade', value: gradeName, inline: true },
        { name: 'Booster', value: userData.booster ? 'Oui' : 'Non', inline: true }
      ];

      if (removeGradeDate && previousGradeName) {
        fields.push({ name: 'Grade précédent', value: previousGradeName, inline: true });
        fields.push({ name: 'Expire le', value: removeGradeDate.toLocaleString('fr-FR'), inline: true });
      }

      if (userData.defaultVehicleName) {
        fields.push({ name: 'Véhicule par défaut', value: userData.defaultVehicleName, inline: true });
      }
      if (userData.defaultOutfitName) {
        fields.push({ name: 'Tenue par défaut', value: userData.defaultOutfitName, inline: true });
      }

      fields.push({ name: 'Créé le', value: new Date(userData.createdAt).toLocaleString('fr-FR'), inline: false });

      const embed = new EmbedBuilder()
        .setColor(0x0099FF)
        .setTitle(`Informations de ${targetUser.tag}`)
        .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
        .addFields(fields)
        .setTimestamp();

      return interaction.editReply({ embeds: [embed] });

    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return interaction.editReply({ content: `L'utilisateur ${targetUser.tag} n'est pas enregistré dans la base de données.` });
      }
      console.error('Erreur userinfo:', error);
      return interaction.editReply({ content: 'Une erreur est survenue lors de l\'exécution de la commande.' });
    }
  }
};
