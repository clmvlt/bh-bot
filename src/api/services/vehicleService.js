const { apiClient } = require('../client');

/** @typedef {import('../models').CustomVehicle} CustomVehicle */

const vehicleService = {
  /** @param {string} discordid @returns {Promise<CustomVehicle[]>} */
  getVehicles(discordid) {
    return apiClient.get(`/users/${discordid}/vehicles`);
  },

  /** @param {string} discordid @param {{ name: string, modelName?: string, vehicleOptions?: string }} data @returns {Promise<CustomVehicle>} */
  createVehicle(discordid, data) {
    return apiClient.post(`/users/${discordid}/vehicles`, data);
  },

  /** @param {string} discordid @param {string} modelName @returns {Promise<CustomVehicle>} */
  getVehicleByModel(discordid, modelName) {
    return apiClient.get(`/users/${discordid}/vehicles/${modelName}`);
  },

  /** @param {string} discordid @param {string} name @param {{ vehicleOptions: string }} data @returns {Promise<CustomVehicle>} */
  replaceVehicle(discordid, name, data) {
    return apiClient.put(`/users/${discordid}/vehicles/${name}/replace`, data);
  },

  /** @param {string} discordid @param {string} name @param {{ newName: string }} data @returns {Promise<CustomVehicle>} */
  renameVehicle(discordid, name, data) {
    return apiClient.patch(`/users/${discordid}/vehicles/${name}/rename`, data);
  },

  /** @param {string} discordid @param {string} name @returns {Promise<null>} */
  deleteVehicle(discordid, name) {
    return apiClient.delete(`/users/${discordid}/vehicles/${name}`);
  },

  /** @param {string} discordid @returns {Promise<CustomVehicle>} */
  getDefaultVehicle(discordid) {
    return apiClient.get(`/users/${discordid}/vehicles/default`);
  },

  /** @param {string} discordid @param {string} name @returns {Promise<CustomVehicle>} */
  setDefaultVehicle(discordid, name) {
    return apiClient.put(`/users/${discordid}/vehicles/default/${name}`);
  },

  /** @param {string} discordid @returns {Promise<null>} */
  clearDefaultVehicle(discordid) {
    return apiClient.delete(`/users/${discordid}/vehicles/default`);
  },

  /** @param {string} discordid @param {string} model @returns {Promise<CustomVehicle>} */
  getRandomVehicle(discordid, model) {
    return apiClient.get(`/vehicles/random/${discordid}/${model}`);
  }
};

module.exports = { vehicleService };
