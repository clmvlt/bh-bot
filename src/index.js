require('dotenv').config();

const { Client, Collection, GatewayIntentBits, REST, Routes, ActivityType } = require('discord.js');
const fs = require('fs');
const path = require('path');

const { startMonitoring, fetchServersStatus } = require('./services/serverMonitor');
const { startPublicMonitoring } = require('./services/publicServerMonitor');
const { startBoosterChecker } = require('./services/boosterChecker');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

client.commands = new Collection();

const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

const commands = [];

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);

  if ('data' in command && 'execute' in command) {
    client.commands.set(command.data.name, command);
    commands.push(command.data.toJSON());
  } else {
    console.warn(`[WARNING] La commande ${filePath} manque "data" ou "execute".`);
  }
}

async function registerCommands() {
  const rest = new REST().setToken(process.env.DISCORD_TOKEN);

  try {
    console.log(`Enregistrement de ${commands.length} commande(s)...`);

    await rest.put(
      Routes.applicationCommands(process.env.DISCORD_CLIENT_ID),
      { body: commands }
    );

    console.log('Commandes enregistrées avec succès.');
  } catch (error) {
    console.error('Erreur lors de l\'enregistrement des commandes:', error);
  }
}

async function updateBotStatus() {
  const data = await fetchServersStatus(['poursuite']);

  if (data) {
    const poursuite = data.servers[0];
    const players = poursuite?.online ? poursuite.currentPlayers ?? 0 : 0;

    client.user.setActivity(`BH POURSUITE | ${players} joueurs`, { type: ActivityType.Playing });
  }
}

client.once('ready', () => {
  console.log(`Connecté en tant que ${client.user.tag}`);
  registerCommands();
  startMonitoring(client);
  startPublicMonitoring(client);
  startBoosterChecker(client);

  // Update bot status
  updateBotStatus();
  setInterval(updateBotStatus, 60 * 1000);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);

  if (!command) {
    console.error(`Commande ${interaction.commandName} introuvable.`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Erreur lors de l'exécution de ${interaction.commandName}:`, error);

    try {
      const errorMessage = { content: 'Une erreur est survenue.', flags: 64 };

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(errorMessage);
      } else {
        await interaction.reply(errorMessage);
      }
    } catch (replyError) {
      console.error(`Impossible de répondre à l'interaction ${interaction.commandName}:`, replyError.message);
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
