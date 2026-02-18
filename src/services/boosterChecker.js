const { userService } = require('../api/services/userService');
const { ApiError } = require('../api/client');

const GUILD_ID = process.env.GUILD_ID;
const CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes

// Discord IDs des utilisateurs actuellement marqués booster dans l'API
const knownBoosters = new Set();

async function checkBoosters(client) {
  try {
    const guild = await client.guilds.fetch(GUILD_ID);
    if (!guild) {
      console.error('[BoosterChecker] Guild introuvable:', GUILD_ID);
      return;
    }

    // Récupérer tous les membres du serveur
    const members = await guild.members.fetch();

    // Identifier les boosters actuels (premiumSince !== null)
    const currentBoosterIds = new Set();
    for (const [, member] of members) {
      if (member.premiumSince) {
        currentBoosterIds.add(member.id);
      }
    }

    console.log(`[BoosterChecker] ${currentBoosterIds.size} booster(s) détecté(s)`);

    // Activer le booster pour les nouveaux boosters
    for (const discordId of currentBoosterIds) {
      if (!knownBoosters.has(discordId)) {
        await updateBoosterStatus(discordId, true);
      }
    }

    // Désactiver le booster pour ceux qui ne boostent plus
    for (const discordId of knownBoosters) {
      if (!currentBoosterIds.has(discordId)) {
        await updateBoosterStatus(discordId, false);
      }
    }
  } catch (error) {
    console.error('[BoosterChecker] Erreur lors de la vérification:', error.message);
  }
}

async function updateBoosterStatus(discordId, booster) {
  try {
    const userData = await userService.getUser(discordId);

    // Ne pas faire de requête inutile si le statut est déjà correct
    if (userData.booster === booster) {
      if (booster) knownBoosters.add(discordId);
      else knownBoosters.delete(discordId);
      return;
    }

    await userService.setBooster(discordId, booster);

    if (booster) {
      knownBoosters.add(discordId);
      console.log(`[BoosterChecker] Booster activé pour ${discordId}`);
    } else {
      knownBoosters.delete(discordId);
      console.log(`[BoosterChecker] Booster désactivé pour ${discordId}`);
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      // Utilisateur pas enregistré dans l'API, on ignore
      return;
    }
    console.error(`[BoosterChecker] Erreur pour ${discordId}:`, error.message);
  }
}

function startBoosterChecker(client) {
  console.log('[BoosterChecker] Démarrage de la vérification des boosters...');

  checkBoosters(client);
  setInterval(() => checkBoosters(client), CHECK_INTERVAL);

  console.log(`[BoosterChecker] Vérification toutes les ${CHECK_INTERVAL / 1000 / 60} minutes`);
}

module.exports = { startBoosterChecker };
