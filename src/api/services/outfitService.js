const { apiClient } = require('../client');

/** @typedef {import('../models').CustomOutfit} CustomOutfit */

const outfitService = {
  /** @param {string} discordid @returns {Promise<CustomOutfit[]>} */
  getOutfits(discordid) {
    return apiClient.get(`/users/${discordid}/outfits`);
  },

  /** @param {string} discordid @param {{ name: string, outfitOptions?: string }} data @returns {Promise<CustomOutfit>} */
  createOutfit(discordid, data) {
    return apiClient.post(`/users/${discordid}/outfits`, data);
  },

  /** @param {string} discordid @param {string} name @returns {Promise<CustomOutfit>} */
  getOutfit(discordid, name) {
    return apiClient.get(`/users/${discordid}/outfits/${name}`);
  },

  /** @param {string} discordid @param {string} name @param {{ outfitOptions: string }} data @returns {Promise<CustomOutfit>} */
  replaceOutfit(discordid, name, data) {
    return apiClient.put(`/users/${discordid}/outfits/${name}/replace`, data);
  },

  /** @param {string} discordid @param {string} name @param {{ newName: string }} data @returns {Promise<CustomOutfit>} */
  renameOutfit(discordid, name, data) {
    return apiClient.patch(`/users/${discordid}/outfits/${name}/rename`, data);
  },

  /** @param {string} discordid @param {string} name @returns {Promise<null>} */
  deleteOutfit(discordid, name) {
    return apiClient.delete(`/users/${discordid}/outfits/${name}`);
  },

  /** @param {string} discordid @returns {Promise<CustomOutfit>} */
  getDefaultOutfit(discordid) {
    return apiClient.get(`/users/${discordid}/outfits/default`);
  },

  /** @param {string} discordid @param {string} name @returns {Promise<CustomOutfit>} */
  setDefaultOutfit(discordid, name) {
    return apiClient.put(`/users/${discordid}/outfits/default/${name}`);
  },

  /** @param {string} discordid @returns {Promise<null>} */
  clearDefaultOutfit(discordid) {
    return apiClient.delete(`/users/${discordid}/outfits/default`);
  }
};

module.exports = { outfitService };
