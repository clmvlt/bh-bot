const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { vehicleService } = require('../api/services/vehicleService');
const { ApiError } = require('../api/client');
const botAdmins = process.env.BOT_ADMINS?.split(',') ?? [];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('vehicules')
    .setDescription('Afficher vos véhicules personnalisés ou ceux d\'un autre utilisateur')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('L\'utilisateur dont afficher les véhicules (admin seulement)')
        .setRequired(false)),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user') || interaction.user;
    const isAdmin = botAdmins.includes(interaction.user.id);

    if (targetUser.id !== interaction.user.id && !isAdmin) {
      return interaction.reply({ content: 'Vous ne pouvez voir que vos propres véhicules.', flags: 64 });
    }

    await interaction.deferReply();

    try {
      const vehicles = await vehicleService.getVehicles(targetUser.id);

      if (vehicles.length === 0) {
        const embed = new EmbedBuilder()
          .setColor(0xFFA500)
          .setTitle(`Véhicules de ${targetUser.tag}`)
          .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
          .setDescription('Aucun véhicule personnalisé enregistré.')
          .setTimestamp();

        return interaction.editReply({ embeds: [embed] });
      }

      const vehicleList = vehicles.map((vehicle, index) => {
        const createdAt = new Date(vehicle.createdAt).toLocaleDateString('fr-FR');
        const model = vehicle.modelName || vehicle.model || 'Non spécifié';
        return `**${index + 1}.** ${vehicle.name}\n   Modèle: ${model} | Créé le ${createdAt}`;
      }).join('\n\n');

      const embed = new EmbedBuilder()
        .setColor(0xE67E22)
        .setTitle(`Véhicules de ${targetUser.tag}`)
        .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
        .setDescription(vehicleList)
        .setFooter({ text: `Total: ${vehicles.length} véhicule(s)` })
        .setTimestamp();

      return interaction.editReply({ embeds: [embed] });

    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return interaction.editReply({ content: `L'utilisateur ${targetUser.tag} n'est pas enregistré dans la base de données.` });
      }
      console.error('Erreur vehicules:', error);
      return interaction.editReply({ content: 'Une erreur est survenue lors de l\'exécution de la commande.' });
    }
  }
};
