const { apiClient } = require('../client');

/** @typedef {import('../models').ServerStatusResponse} ServerStatusResponse */
/** @typedef {import('../models').ConnectedPlayersResponse} ConnectedPlayersResponse */

const serverService = {
  /** @returns {Promise<ServerStatusResponse>} */
  getServersStatus() {
    return apiClient.get('/servers/status');
  },

  /** @returns {Promise<ConnectedPlayersResponse>} */
  getConnectedPlayers() {
    return apiClient.get('/servers/players');
  },

  /** @returns {Promise<Object>} */
  getHealth() {
    return apiClient.get('/health');
  },

  /** @returns {Promise<Object>} */
  getStats() {
    return apiClient.get('/api/stats');
  }
};

module.exports = { serverService };
