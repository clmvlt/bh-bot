const { SlashCommandBuilder } = require('discord.js');
const { userService } = require('../api/services/userService');
const { ApiError } = require('../api/client');
const botAdmins = process.env.BOT_ADMINS?.split(',') ?? [];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('addcoin')
    .setDescription('Ajouter des coins à un utilisateur')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('L\'utilisateur à qui ajouter des coins')
        .setRequired(true))
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('Nombre de coins à ajouter')
        .setRequired(true)
        .setMinValue(1)),

  async execute(interaction) {
    if (!botAdmins.includes(interaction.user.id)) {
      return interaction.reply({ content: 'Vous n\'avez pas la permission d\'utiliser cette commande.', flags: 64 });
    }

    const targetUser = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');

    await interaction.deferReply();

    try {
      const updatedUser = await userService.addCoins(targetUser.id, amount);

      return interaction.editReply({
        content: `${amount} coins ajoutés à ${targetUser.tag}.\nNouveau solde: ${updatedUser.coins} coins.`
      });

    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return interaction.editReply({ content: `L'utilisateur ${targetUser.tag} n'est pas enregistré dans la base de données.` });
      }
      console.error('Erreur addcoin:', error);
      return interaction.editReply({ content: 'Une erreur est survenue lors de l\'exécution de la commande.' });
    }
  }
};
