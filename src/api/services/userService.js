const { apiClient } = require('../client');

/** @typedef {import('../models').User} User */

const userService = {
  /** @param {string} discordid @returns {Promise<User>} */
  getUser(discordid) {
    return apiClient.get(`/users/${discordid}`);
  },

  /** @param {{ discordid: string, pseudo?: string }} data @returns {Promise<User>} */
  createUser(data) {
    return apiClient.post('/users', data);
  },

  /** @param {string} discordid @param {{ pseudo: string }} data @returns {Promise<User>} */
  updateUser(discordid, data) {
    return apiClient.patch(`/users/${discordid}`, data);
  },

  /** @param {string} discordid @param {number} amount @returns {Promise<User>} */
  addCoins(discordid, amount) {
    return apiClient.post(`/users/${discordid}/addCoins`, { amount });
  },

  /** @param {string} discordid @param {number} amount @returns {Promise<User>} */
  removeCoins(discordid, amount) {
    return apiClient.post(`/users/${discordid}/removeCoins`, { amount });
  },

  /** @param {string} discordid @param {boolean} booster @returns {Promise<User>} */
  setBooster(discordid, booster) {
    return apiClient.post(`/users/${discordid}/booster/${booster}`);
  },

  /** @param {string} discordid @param {string} gradeCode @returns {Promise<User>} */
  setGrade(discordid, gradeCode) {
    return apiClient.post(`/users/${discordid}/grade/${gradeCode}`);
  },

  /** @param {string} discordid @param {string} gradeCode @param {number} duration @returns {Promise<User>} */
  setTemporaryGrade(discordid, gradeCode, duration) {
    return apiClient.post(`/users/${discordid}/grade/${gradeCode}/${duration}`);
  }
};

module.exports = { userService };
