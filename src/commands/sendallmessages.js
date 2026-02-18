const { SlashCommandBuilder } = require('discord.js');
const botAdmins = process.env.BOT_ADMINS?.split(',') ?? [];

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sendallmessages')
    .setDescription('Envoyer un message privé à tous les membres du serveur')
    .addStringOption(option =>
      option.setName('message')
        .setDescription('Le message à envoyer à tous les membres')
        .setRequired(true))
    .addUserOption(option =>
      option.setName('member')
        .setDescription('Envoyer uniquement à ce membre (sinon envoi à tous)')
        .setRequired(false)),

  async execute(interaction) {
    if (!botAdmins.includes(interaction.user.id)) {
      return interaction.reply({
        content: 'Vous n\'avez pas la permission d\'utiliser cette commande.',
        flags: 64
      });
    }

    await interaction.deferReply({ flags: 64 });

    const message = interaction.options.getString('message');
    const targetUser = interaction.options.getUser('member');

    // If a specific member is provided, send only to them
    if (targetUser) {
      try {
        await targetUser.send(message);
        return interaction.editReply({
          content: `✅ Message envoyé à **${targetUser.tag}** !`
        });
      } catch (error) {
        if (error.code === 50007) {
          return interaction.editReply({ content: `🚫 **${targetUser.tag}** a ses DMs fermés.` });
        }
        return interaction.editReply({ content: `❌ Erreur lors de l'envoi à **${targetUser.tag}**.` });
      }
    }

    // Otherwise send to all members
    const guild = interaction.guild;

    // Fetch all members (requires GuildMembers intent)
    await guild.members.fetch();

    const members = guild.members.cache.filter(member => !member.user.bot);
    const total = members.size;
    let sent = 0;
    let failed = 0;
    let blocked = 0;

    await interaction.editReply({
      content: `Envoi en cours à **${total}** membres... (0/${total})`
    });

    const DELAY_MS = 1500; // 1.5s between each DM to avoid rate limits
    let updateCounter = 0;

    for (const [, member] of members) {
      try {
        await member.send(message);
        sent++;
      } catch (error) {
        if (error.code === 50007) {
          blocked++;
        } else if (error.status === 429) {
          const retryAfter = error.retry_after || 5;
          await delay(retryAfter * 1000);
          try {
            await member.send(message);
            sent++;
          } catch {
            failed++;
          }
        } else {
          failed++;
        }
      }

      updateCounter++;
      if (updateCounter >= 10) {
        updateCounter = 0;
        await interaction.editReply({
          content: `Envoi en cours... (**${sent + failed + blocked}**/${total})\n✅ Envoyés: ${sent} | 🚫 DMs fermés: ${blocked} | ❌ Erreurs: ${failed}`
        });
      }

      await delay(DELAY_MS);
    }

    await interaction.editReply({
      content: `Envoi terminé !\n\n📊 **Résultats:**\n✅ Messages envoyés: **${sent}**/${total}\n🚫 DMs fermés: **${blocked}**\n❌ Erreurs: **${failed}**`
    });
  }
};
