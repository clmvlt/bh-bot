const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { friendService } = require('../api/services/friendService');
const { ApiError } = require('../api/client');
const botAdmins = process.env.BOT_ADMINS?.split(',') ?? [];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('amis')
    .setDescription('Afficher votre liste d\'amis ou celle d\'un autre utilisateur')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('L\'utilisateur dont afficher les amis (admin seulement)')
        .setRequired(false)),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user') || interaction.user;
    const isAdmin = botAdmins.includes(interaction.user.id);

    if (targetUser.id !== interaction.user.id && !isAdmin) {
      return interaction.reply({ content: 'Vous ne pouvez voir que votre propre liste d\'amis.', flags: 64 });
    }

    await interaction.deferReply();

    try {
      const friends = await friendService.getFriends(targetUser.id);

      if (friends.length === 0) {
        const embed = new EmbedBuilder()
          .setColor(0xFFA500)
          .setTitle(`Amis de ${targetUser.tag}`)
          .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
          .setDescription('Aucun ami pour le moment.')
          .setTimestamp();

        return interaction.editReply({ embeds: [embed] });
      }

      const friendList = friends.map((friend, index) => {
        const friendsSince = new Date(friend.friendsSince).toLocaleDateString('fr-FR');
        const friendName = friend.user.discordid ? `<@${friend.user.discordid}>` : friend.user.pseudo || 'Inconnu';
        const grade = friend.user.grade?.name || 'Aucun grade';
        return `**${index + 1}.** ${friendName}\n   Grade: ${grade} | Amis depuis le ${friendsSince}`;
      });

      const embed = new EmbedBuilder()
        .setColor(0x3498DB)
        .setTitle(`Amis de ${targetUser.tag}`)
        .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
        .setDescription(friendList.join('\n\n'))
        .setFooter({ text: `Total: ${friends.length} ami(s)` })
        .setTimestamp();

      return interaction.editReply({ embeds: [embed] });

    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return interaction.editReply({ content: `L'utilisateur ${targetUser.tag} n'est pas enregistré dans la base de données.` });
      }
      console.error('Erreur amis:', error);
      return interaction.editReply({ content: 'Une erreur est survenue lors de l\'exécution de la commande.' });
    }
  }
};
