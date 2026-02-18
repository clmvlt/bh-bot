/**
 * @typedef {Object} Grade
 * @property {string} id
 * @property {string} code
 * @property {string} name
 * @property {number} priority
 */

/**
 * @typedef {Object} User
 * @property {string} uuid
 * @property {string} discordid
 * @property {string} pseudo
 * @property {number} coins
 * @property {Grade|null} grade
 * @property {Grade|null} previousGrade
 * @property {string|null} removeGradeDate
 * @property {boolean} booster
 * @property {string|null} defaultVehicleName
 * @property {string|null} defaultOutfitName
 * @property {string} createdAt
 */

/**
 * @typedef {Object} CustomVehicle
 * @property {string} id
 * @property {string} discordid
 * @property {string} name
 * @property {string} model
 * @property {string} modelName
 * @property {string} vehicleOptions
 * @property {string} createdAt
 */

/**
 * @typedef {Object} CustomOutfit
 * @property {string} id
 * @property {string} discordid
 * @property {string} name
 * @property {string} outfitOptions
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Friendship
 * @property {string} id
 * @property {string} discordid
 * @property {string} friendDiscordid
 * @property {'PENDING'|'ACCEPTED'} status
 * @property {string} createdAt
 */

/**
 * @typedef {Object} FriendResponse
 * @property {User} user
 * @property {string} friendsSince
 */

/**
 * @typedef {Object} FriendRequestResponse
 * @property {User} user
 * @property {string} requestedAt
 */

/**
 * @typedef {Object} PlayerInfo
 * @property {number} id
 * @property {string} name
 * @property {number} ping
 */

/**
 * @typedef {Object} FivemServerStatus
 * @property {string} name
 * @property {string} host
 * @property {number} port
 * @property {boolean} online
 * @property {number} responseTimeMs
 * @property {string} uptime
 * @property {number} uptimeSeconds
 * @property {string|null} error
 * @property {number} currentPlayers
 * @property {number} maxPlayers
 * @property {PlayerInfo[]} players
 * @property {string} hostname
 * @property {string} projectDescription
 * @property {string} connectCode
 * @property {string} connectUrl
 * @property {string} serverVersion
 * @property {string} fxServerVersion
 * @property {string} gameName
 * @property {string} gameType
 * @property {string} mapName
 * @property {string} locale
 * @property {string} enforcedGameBuild
 * @property {boolean} onesyncEnabled
 * @property {string} tags
 * @property {string[]} resources
 */

/**
 * @typedef {Object} ServerStatusResponse
 * @property {string} timestamp
 * @property {FivemServerStatus[]} servers
 */

/**
 * @typedef {Object} ConnectedPlayerInfo
 * @property {number} id
 * @property {string} name
 * @property {number} ping
 * @property {string} discordid
 * @property {string} serverName
 * @property {string} gradeCode
 * @property {string} gradeName
 * @property {number} gradePriority
 */

/**
 * @typedef {Object} ConnectedPlayersResponse
 * @property {string} timestamp
 * @property {number} totalPlayers
 * @property {ConnectedPlayerInfo[]} players
 */

module.exports = {};
