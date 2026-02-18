# bh-bot

Bot Discord pour la communauté **BH FiveM**. Il assure le monitoring en temps réel des serveurs FiveM, la gestion des joueurs (coins, grades, vehicules, tenues, amis) et la synchronisation automatique des boosters Discord.

## Fonctionnalites

### Monitoring des serveurs FiveM

- Affichage en temps reel du statut des serveurs dans un salon dedie (embed mis a jour toutes les 60s)
- Monitoring public avec generation d'image (canvas) et boutons de connexion
- Statut du bot affichant le nombre de joueurs en ligne

### Gestion des joueurs

- `/userinfo` — Afficher les informations d'un utilisateur (coins, grade, vehicule, tenue)
- `/addcoin` — Ajouter des coins a un utilisateur
- `/removecoin` — Retirer des coins a un utilisateur
- `/setgrade` — Definir le grade d'un utilisateur (permanent ou temporaire)
- `/grades` — Lister les grades disponibles
- `/vehicules` — Afficher les vehicules d'un utilisateur
- `/tenues` — Afficher les tenues d'un utilisateur
- `/amis` — Afficher la liste d'amis
- `/demandes-amis` — Afficher les demandes d'amis en attente

### Serveurs

- `/status` — Afficher le statut des serveurs FiveM (embed)
- `/status-image` — Afficher le statut des serveurs FiveM (image)

### Services automatiques

- **ServerMonitor** — Met a jour un embed de statut dans un salon prive toutes les 60s
- **PublicServerMonitor** — Met a jour une image de statut dans un salon public toutes les 60s
- **BoosterChecker** — Synchronise le statut booster Discord avec l'API toutes les 5 minutes

## Prerequis

- [Node.js](https://nodejs.org/) >= 18
- Un bot Discord avec les intents `Guilds` et `GuildMembers`
- Une API backend accessible (configuree via `API_URL`)

## Installation

```bash
git clone <url-du-repo>
cd bh-bot
npm install
```

## Configuration

Creer un fichier `.env` a la racine du projet :

```env
# Bot Discord
DISCORD_TOKEN=your_bot_token
DISCORD_CLIENT_ID=your_client_id

# API
API_URL=http://localhost:6060/
API_TOKEN=your_api_token

# IDs Discord
BOT_ADMINS=discord_user_id_1,discord_user_id_2
GUILD_ID=your_guild_id
PUBLIC_CHANNEL_ID=your_public_channel_id
MONITOR_CHANNEL_ID=your_monitor_channel_id

# Serveurs FiveM (prefixe FIVEM_SERVER_ + nom)
FIVEM_PUBLIC_HOST=your.domain.fr
FIVEM_SERVER_POURSUITE=127.0.0.1:30122
FIVEM_SERVER_DEV=127.0.0.1:30123
```

| Variable | Description |
|---|---|
| `DISCORD_TOKEN` | Token du bot Discord |
| `DISCORD_CLIENT_ID` | Client ID de l'application Discord |
| `API_URL` | URL de l'API backend |
| `API_TOKEN` | Token d'authentification de l'API |
| `BOT_ADMINS` | IDs Discord des administrateurs (separes par des virgules) |
| `GUILD_ID` | ID du serveur Discord cible |
| `PUBLIC_CHANNEL_ID` | ID du salon pour le monitoring public (image) |
| `MONITOR_CHANNEL_ID` | ID du salon pour le monitoring prive (embed) |
| `FIVEM_PUBLIC_HOST` | Domaine public pour les adresses de connexion |
| `FIVEM_SERVER_*` | Adresses IP:port des serveurs FiveM a monitorer |

## Utilisation

```bash
npm start
```

Le bot enregistre automatiquement les slash commands au demarrage et lance les services de monitoring.

## Deploiement

Un script de deploiement automatique est fourni pour deployer sur un serveur Linux via SSH :

```bash
python deploy.py
```

Le script :

1. Se connecte au serveur distant via SSH
2. Upload les fichiers du projet (hors `node_modules`, `.env`, `.git`)
3. Upload un `.env` filtre (sans les variables `DEPLOY_*`)
4. Installe les dependances npm
5. Configure et demarre un service systemd

Variables de deploiement supplementaires dans `.env` :

| Variable | Description |
|---|---|
| `DEPLOY_SSH_HOST` | Adresse du serveur distant |
| `DEPLOY_SSH_PORT` | Port SSH (defaut: 22) |
| `DEPLOY_SSH_USER` | Utilisateur SSH |
| `DEPLOY_SSH_PASSWORD` | Mot de passe SSH |
| `DEPLOY_REMOTE_DIR` | Repertoire distant du projet |
| `DEPLOY_SERVICE_NAME` | Nom du service systemd (defaut: bh-bot) |

## Structure du projet

```
bh-bot/
├── src/
│   ├── index.js              # Point d'entree
│   ├── commands/              # Slash commands (une commande par fichier)
│   ├── services/              # Services en arriere-plan
│   └── api/                   # Client HTTP et services API
│       ├── client.js          # Wrapper fetch + gestion d'erreurs
│       ├── models.js          # Modeles de donnees
│       └── services/          # Modules par entite (user, vehicle, etc.)
├── package.json
├── deploy.py                  # Script de deploiement SSH
└── .env                       # Variables d'environnement (non versionne)
```

## Licence

ISC
