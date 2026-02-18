const { apiClient } = require('../client');

/** @typedef {import('../models').FriendResponse} FriendResponse */
/** @typedef {import('../models').FriendRequestResponse} FriendRequestResponse */
/** @typedef {import('../models').Friendship} Friendship */

const friendService = {
  /** @param {string} discordid @returns {Promise<FriendResponse[]>} */
  getFriends(discordid) {
    return apiClient.get(`/users/${discordid}/friends`);
  },

  /** @param {string} discordid @param {string} friendDiscordid @returns {Promise<Friendship>} */
  sendFriendRequest(discordid, friendDiscordid) {
    return apiClient.post(`/users/${discordid}/friends/requests`, { friendDiscordid });
  },

  /** @param {string} discordid @returns {Promise<FriendRequestResponse[]>} */
  getIncomingRequests(discordid) {
    return apiClient.get(`/users/${discordid}/friends/requests/incoming`);
  },

  /** @param {string} discordid @returns {Promise<FriendRequestResponse[]>} */
  getOutgoingRequests(discordid) {
    return apiClient.get(`/users/${discordid}/friends/requests/outgoing`);
  },

  /** @param {string} discordid @param {string} friendDiscordid @returns {Promise<Friendship>} */
  acceptFriendRequest(discordid, friendDiscordid) {
    return apiClient.post(`/users/${discordid}/friends/requests/${friendDiscordid}/accept`);
  },

  /** @param {string} discordid @param {string} friendDiscordid @returns {Promise<null>} */
  rejectFriendRequest(discordid, friendDiscordid) {
    return apiClient.post(`/users/${discordid}/friends/requests/${friendDiscordid}/reject`);
  },

  /** @param {string} discordid @param {string} friendDiscordid @returns {Promise<null>} */
  removeFriend(discordid, friendDiscordid) {
    return apiClient.delete(`/users/${discordid}/friends/${friendDiscordid}`);
  }
};

module.exports = { friendService };
