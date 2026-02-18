const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { friendService } = require('../api/services/friendService');
const { ApiError } = require('../api/client');
const botAdmins = process.env.BOT_ADMINS?.split(',') ?? [];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('demandes-amis')
    .setDescription('Afficher vos demandes d\'ami en attente')
    .addStringOption(option =>
      option.setName('type')
        .setDescription('Type de demandes à afficher')
        .setRequired(false)
        .addChoices(
          { name: 'Reçues', value: 'incoming' },
          { name: 'Envoyées', value: 'outgoing' },
          { name: 'Toutes', value: 'all' }
        ))
    .addUserOption(option =>
      option.setName('user')
        .setDescription('L\'utilisateur dont afficher les demandes (admin seulement)')
        .setRequired(false)),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user') || interaction.user;
    const type = interaction.options.getString('type') || 'all';
    const isAdmin = botAdmins.includes(interaction.user.id);

    if (targetUser.id !== interaction.user.id && !isAdmin) {
      return interaction.reply({ content: 'Vous ne pouvez voir que vos propres demandes d\'ami.', flags: 64 });
    }

    await interaction.deferReply();

    try {
      const embeds = [];

      if (type === 'incoming' || type === 'all') {
        const incoming = await friendService.getIncomingRequests(targetUser.id);

        const incomingEmbed = new EmbedBuilder()
          .setColor(0x2ECC71)
          .setTitle(`Demandes reçues`)
          .setTimestamp();

        if (incoming.length === 0) {
          incomingEmbed.setDescription('Aucune demande d\'ami reçue.');
        } else {
          const incomingList = incoming.map((request, index) => {
            const requestedAt = new Date(request.requestedAt).toLocaleDateString('fr-FR');
            const name = request.user.discordid ? `<@${request.user.discordid}>` : request.user.pseudo || 'Inconnu';
            const grade = request.user.grade?.name || 'Aucun grade';
            return `**${index + 1}.** ${name}\n   Grade: ${grade} | Demandée le ${requestedAt}`;
          }).join('\n\n');

          incomingEmbed.setDescription(incomingList);
          incomingEmbed.setFooter({ text: `${incoming.length} demande(s) reçue(s)` });
        }

        embeds.push(incomingEmbed);
      }

      if (type === 'outgoing' || type === 'all') {
        const outgoing = await friendService.getOutgoingRequests(targetUser.id);

        const outgoingEmbed = new EmbedBuilder()
          .setColor(0xE74C3C)
          .setTitle(`Demandes envoyées`)
          .setTimestamp();

        if (outgoing.length === 0) {
          outgoingEmbed.setDescription('Aucune demande d\'ami envoyée.');
        } else {
          const outgoingList = outgoing.map((request, index) => {
            const requestedAt = new Date(request.requestedAt).toLocaleDateString('fr-FR');
            const name = request.user.discordid ? `<@${request.user.discordid}>` : request.user.pseudo || 'Inconnu';
            const grade = request.user.grade?.name || 'Aucun grade';
            return `**${index + 1}.** ${name}\n   Grade: ${grade} | Envoyée le ${requestedAt}`;
          }).join('\n\n');

          outgoingEmbed.setDescription(outgoingList);
          outgoingEmbed.setFooter({ text: `${outgoing.length} demande(s) envoyée(s)` });
        }

        embeds.push(outgoingEmbed);
      }

      const headerEmbed = new EmbedBuilder()
        .setColor(0x3498DB)
        .setTitle(`Demandes d'ami de ${targetUser.tag}`)
        .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }));

      return interaction.editReply({ embeds: [headerEmbed, ...embeds] });

    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return interaction.editReply({ content: `L'utilisateur ${targetUser.tag} n'est pas enregistré dans la base de données.` });
      }
      console.error('Erreur demandes-amis:', error);
      return interaction.editReply({ content: 'Une erreur est survenue lors de l\'exécution de la commande.' });
    }
  }
};
