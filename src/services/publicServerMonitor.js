const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { fetchServersStatus } = require('./serverMonitor');
const { createImageAttachment } = require('./serverImageGenerator');

const PUBLIC_CHANNEL_ID = process.env.PUBLIC_CHANNEL_ID;
const REFRESH_INTERVAL = 60 * 1000; // 1 minute

let statusMessageId = null;
let isUpdating = false;

async function updatePublicStatus(client) {
  if (isUpdating) return;
  isUpdating = true;

  try {
    await _updatePublicStatus(client);
  } finally {
    isUpdating = false;
  }
}

async function _updatePublicStatus(client) {
  const channel = await client.channels.fetch(PUBLIC_CHANNEL_ID).catch(() => null);

  if (!channel) {
    console.error('[PublicMonitor] Salon introuvable:', PUBLIC_CHANNEL_ID);
    return;
  }

  const data = await fetchServersStatus(['poursuite']);

  if (!data) {
    console.error('[PublicMonitor] Impossible de récupérer les données');
    return;
  }

  const attachment = await createImageAttachment(data);

  // Create buttons for each server
  const buttons = data.servers.map(server => {
    const label = server.name.toUpperCase();
    const truncatedLabel = label.length > 15 ? label.substring(0, 15) + '...' : label;

    // Discord buttons only support http/https URLs
    const hasHttpUrl = server.connectUrl && /^https?:\/\//.test(server.connectUrl);

    if (server.online && hasHttpUrl) {
      return new ButtonBuilder()
        .setLabel(`${truncatedLabel}`)
        .setStyle(ButtonStyle.Link)
        .setURL(server.connectUrl);
    } else {
      return new ButtonBuilder()
        .setCustomId(`server_${server.name}`)
        .setLabel(`${truncatedLabel}`)
        .setStyle(server.online ? ButtonStyle.Success : ButtonStyle.Danger)
        .setDisabled(true);
    }
  });

  const row = buttons.length > 0 ? new ActionRowBuilder().addComponents(buttons) : null;

  const messagePayload = {
    content: '',
    files: [attachment],
    attachments: [],
    components: row ? [row] : []
  };

  try {
    if (statusMessageId) {
      const existingMessage = await channel.messages.fetch(statusMessageId).catch(() => null);

      if (existingMessage) {
        await existingMessage.edit(messagePayload);
        console.log('[PublicMonitor] Image mise à jour');
        return;
      }
    }

    const messages = await channel.messages.fetch({ limit: 10 });
    const botMessage = messages.find(m => m.author.id === client.user.id);

    if (botMessage) {
      await botMessage.edit(messagePayload);
      statusMessageId = botMessage.id;
      console.log('[PublicMonitor] Message existant modifié:', statusMessageId);
      return;
    }

    const newMessage = await channel.send(messagePayload);
    statusMessageId = newMessage.id;
    console.log('[PublicMonitor] Nouveau message envoyé:', statusMessageId);

  } catch (error) {
    console.error('[PublicMonitor] Erreur lors de la mise à jour:', error.message);
  }
}

function startPublicMonitoring(client) {
  if (!PUBLIC_CHANNEL_ID) {
    console.warn('[PublicMonitor] Channel ID non configuré, monitoring public désactivé');
    return;
  }

  console.log('[PublicMonitor] Démarrage du monitoring public...');

  updatePublicStatus(client);

  setInterval(() => {
    updatePublicStatus(client);
  }, REFRESH_INTERVAL);

  console.log(`[PublicMonitor] Actualisation toutes les ${REFRESH_INTERVAL / 1000} secondes`);
}

module.exports = { startPublicMonitoring };
