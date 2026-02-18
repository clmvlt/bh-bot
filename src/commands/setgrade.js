const { SlashCommandBuilder } = require('discord.js');
const { userService } = require('../api/services/userService');
const { ApiError } = require('../api/client');
const botAdmins = process.env.BOT_ADMINS?.split(',') ?? [];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setgrade')
    .setDescription('Définir le grade d\'un utilisateur')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('L\'utilisateur dont modifier le grade')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('grade')
        .setDescription('Le code du grade (admin, dev, mod, vip, mini-vip, default)')
        .setRequired(true)
        .addChoices(
          { name: 'Administrateur', value: 'admin' },
          { name: 'Développeur', value: 'dev' },
          { name: 'Modérateur', value: 'mod' },
          { name: 'VIP', value: 'vip' },
          { name: 'Mini VIP', value: 'mini-vip' },
          { name: 'Joueur', value: 'default' }
        ))
    .addIntegerOption(option =>
      option.setName('duree')
        .setDescription('Durée (laisser vide pour permanent)')
        .setRequired(false)
        .setMinValue(1))
    .addStringOption(option =>
      option.setName('unite')
        .setDescription('Unité de temps (par défaut: minutes)')
        .setRequired(false)
        .addChoices(
          { name: 'Minutes', value: 'minutes' },
          { name: 'Heures', value: 'heures' },
          { name: 'Jours', value: 'jours' },
          { name: 'Semaines', value: 'semaines' },
          { name: 'Mois', value: 'mois' }
        )),

  async execute(interaction) {
    if (!botAdmins.includes(interaction.user.id)) {
      return interaction.reply({ content: 'Vous n\'avez pas la permission d\'utiliser cette commande.', flags: 64 });
    }

    const targetUser = interaction.options.getUser('user');
    const gradeCode = interaction.options.getString('grade');
    const duration = interaction.options.getInteger('duree');
    const unite = interaction.options.getString('unite') || 'minutes';

    await interaction.deferReply();

    try {
      // Convertir la durée en minutes selon l'unité
      let durationInMinutes = null;
      if (duration) {
        switch (unite) {
          case 'heures':
            durationInMinutes = duration * 60;
            break;
          case 'jours':
            durationInMinutes = duration * 60 * 24;
            break;
          case 'semaines':
            durationInMinutes = duration * 60 * 24 * 7;
            break;
          case 'mois':
            durationInMinutes = duration * 60 * 24 * 30;
            break;
          default:
            durationInMinutes = duration;
        }
      }

      const updatedUser = durationInMinutes
        ? await userService.setTemporaryGrade(targetUser.id, gradeCode, durationInMinutes)
        : await userService.setGrade(targetUser.id, gradeCode);

      const gradeName = updatedUser.grade ? updatedUser.grade.name : gradeCode;

      let message = `Le grade de ${targetUser} a été mis à jour : **${gradeName}**`;
      if (duration) {
        message += ` (temporaire: ${duration} ${unite})`;
      } else {
        message += ` (permanent)`;
      }

      return interaction.editReply({ content: message });

    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return interaction.editReply({ content: 'Utilisateur ou grade non trouvé.' });
      }
      console.error('Erreur setgrade:', error);
      return interaction.editReply({ content: 'Une erreur est survenue lors de l\'exécution de la commande.' });
    }
  }
};
