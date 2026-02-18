const { EmbedBuilder } = require('discord.js');

const CHANNEL_ID = process.env.MONITOR_CHANNEL_ID;
const REFRESH_INTERVAL = 60 * 1000; // 1 minute

let statusMessageId = null;
let isUpdating = false;

// Parse les serveurs FiveM depuis les variables FIVEM_SERVER_* du .env
function getFivemServers() {
  const servers = [];
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith('FIVEM_SERVER_') && value) {
      const name = key.replace('FIVEM_SERVER_', '').toLowerCase();
      servers.push({ name, address: value });
    }
  }
  return servers;
}

async function queryFivemServer(address, publicAddress) {
  const baseUrl = `http://${address}`;
  const start = Date.now();
  const fetchOptions = { signal: AbortSignal.timeout(5000), cache: 'no-store' };

  try {
    // Fetch each endpoint individually so one failure doesn't lose all data
    const [dynamicRes, playersRes, infoRes] = await Promise.allSettled([
      fetch(`${baseUrl}/dynamic.json`, fetchOptions),
      fetch(`${baseUrl}/players.json`, fetchOptions),
      fetch(`${baseUrl}/info.json`, fetchOptions)
    ]);

    const responseTimeMs = Date.now() - start;

    // At least dynamic must succeed to consider the server online
    if (dynamicRes.status !== 'fulfilled' || !dynamicRes.value.ok) {
      return { online: false, connectCode: publicAddress };
    }

    const dynamic = await dynamicRes.value.json();
    const players = (playersRes.status === 'fulfilled' && playersRes.value.ok)
      ? await playersRes.value.json() : [];
    const info = (infoRes.status === 'fulfilled' && infoRes.value.ok)
      ? await infoRes.value.json() : {};

    return {
      online: true,
      hostname: dynamic.hostname?.replace(/\^[0-9]/g, '') || null,
      currentPlayers: players.length,
      maxPlayers: dynamic.sv_maxclients ? parseInt(dynamic.sv_maxclients) : null,
      gameType: dynamic.gametype || null,
      mapName: dynamic.mapname || null,
      responseTimeMs,
      fxServerVersion: info.server || null,
      onesyncEnabled: info.vars?.onesync_enabled === 'true',
      enforcedGameBuild: info.vars?.sv_enforceGameBuild || null,
      projectDescription: info.vars?.sv_projectDesc || null,
      icon: info.icon || null,
      connectCode: publicAddress,
      connectUrl: null
    };
  } catch {
    return { online: false, connectCode: publicAddress };
  }
}

async function fetchServersStatus(filterNames) {
  let fivemServers = getFivemServers();

  if (fivemServers.length === 0) {
    console.error('[ServerMonitor] Aucun serveur FiveM configuré dans le .env');
    return null;
  }

  // Filtrer par nom si demandé (ex: ['poursuite'])
  if (filterNames) {
    const allowed = filterNames.map(n => n.toLowerCase());
    fivemServers = fivemServers.filter(s => allowed.includes(s.name));
  }

  try {
    const publicHost = process.env.FIVEM_PUBLIC_HOST;

    const results = await Promise.all(
      fivemServers.map(async (server) => {
        // Construire l'adresse publique avec le domaine et le port du serveur
        const port = server.address.split(':')[1];
        const publicAddress = publicHost ? `${publicHost}:${port}` : server.address;
        const status = await queryFivemServer(server.address, publicAddress);
        return { name: server.name, ...status };
      })
    );

    return {
      timestamp: new Date().toISOString(),
      servers: results
    };
  } catch (error) {
    console.error('[ServerMonitor] Erreur lors de la récupération des status:', error.message);
    return null;
  }
}

function createStatusEmbed(data) {
  const embed = new EmbedBuilder()
    .setTitle('Status des Serveurs FiveM')
    .setColor(0x2B2D31)
    .setTimestamp(new Date())
    .setFooter({ text: 'Dernière actualisation' });

  let allOnline = true;
  let allOffline = true;

  for (const server of data.servers) {
    if (server.online) {
      allOffline = false;
    } else {
      allOnline = false;
    }

    const statusIcon = server.online ? '🟢' : '🔴';
    const statusText = server.online ? 'En ligne' : 'Hors ligne';

    let fieldValue = `**Status:** ${statusIcon} ${statusText}\n`;

    if (server.connectCode) {
      fieldValue += `**Connect:** \`connect ${server.connectCode}\`\n`;
    }

    if (server.online) {
      fieldValue += `**Joueurs:** ${server.currentPlayers ?? 0}/${server.maxPlayers ?? '?'}\n`;
      if (server.uptime) {
        fieldValue += `**Uptime:** ${server.uptime}\n`;
      }
      if (server.responseTimeMs !== null) {
        fieldValue += `**Latence:** ${server.responseTimeMs}ms\n`;
      }
      if (server.gameType) {
        fieldValue += `**Mode:** ${server.gameType}\n`;
      }
      if (server.fxServerVersion) {
        fieldValue += `**FXServer:** ${server.fxServerVersion.split(' ')[1] || server.fxServerVersion}\n`;
      }
      if (server.onesyncEnabled) {
        fieldValue += `**OneSync:** Activé\n`;
      }
      if (server.enforcedGameBuild) {
        fieldValue += `**Build:** ${server.enforcedGameBuild}`;
      }
    } else {
      fieldValue += `\n> *Serveur actuellement indisponible*`;
    }

    embed.addFields({
      name: `📦 ${server.name.toUpperCase()}`,
      value: fieldValue,
      inline: true
    });
  }

  if (allOnline) {
    embed.setColor(0x57F287);
  } else if (allOffline) {
    embed.setColor(0xED4245);
  } else {
    embed.setColor(0xFEE75C);
  }

  const onlineCount = data.servers.filter(s => s.online).length;
  const totalPlayers = data.servers
    .filter(s => s.online)
    .reduce((acc, s) => acc + (s.currentPlayers ?? 0), 0);

  embed.setDescription(
    `**${onlineCount}/${data.servers.length}** serveurs en ligne • **${totalPlayers}** joueur(s) connecté(s)`
  );

  return embed;
}

function createErrorEmbed() {
  return new EmbedBuilder()
    .setTitle('Status des Serveurs FiveM')
    .setDescription('Impossible de récupérer le status des serveurs.')
    .setColor(0xED4245)
    .setTimestamp()
    .setFooter({ text: 'Dernière tentative' });
}

async function updateStatus(client) {
  if (isUpdating) return;
  isUpdating = true;

  try {
    await _updateStatus(client);
  } finally {
    isUpdating = false;
  }
}

async function _updateStatus(client) {
  const channel = await client.channels.fetch(CHANNEL_ID).catch(() => null);

  if (!channel) {
    console.error('[ServerMonitor] Salon introuvable:', CHANNEL_ID);
    return;
  }

  const data = await fetchServersStatus();
  const embed = data ? createStatusEmbed(data) : createErrorEmbed();

  try {
    if (statusMessageId) {
      const existingMessage = await channel.messages.fetch(statusMessageId).catch(() => null);

      if (existingMessage) {
        await existingMessage.edit({ embeds: [embed] });
        console.log('[ServerMonitor] Message mis à jour');
        return;
      }
    }

    const messages = await channel.messages.fetch({ limit: 10 });
    const botMessage = messages.find(m => m.author.id === client.user.id);

    if (botMessage) {
      await botMessage.edit({ embeds: [embed] });
      statusMessageId = botMessage.id;
      console.log('[ServerMonitor] Message existant modifié:', statusMessageId);
      return;
    }

    const newMessage = await channel.send({ embeds: [embed] });
    statusMessageId = newMessage.id;
    console.log('[ServerMonitor] Nouveau message envoyé:', statusMessageId);

  } catch (error) {
    console.error('[ServerMonitor] Erreur lors de la mise à jour:', error.message);
  }
}

function startMonitoring(client) {
  console.log('[ServerMonitor] Démarrage du monitoring des serveurs FiveM...');

  updateStatus(client);

  setInterval(() => {
    updateStatus(client);
  }, REFRESH_INTERVAL);

  console.log(`[ServerMonitor] Actualisation toutes les ${REFRESH_INTERVAL / 1000} secondes`);
}

module.exports = { startMonitoring, fetchServersStatus, createStatusEmbed, createErrorEmbed };
