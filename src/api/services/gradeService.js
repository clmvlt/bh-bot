const { apiClient } = require('../client');

/** @typedef {import('../models').Grade} Grade */

const gradeService = {
  /** @returns {Promise<Grade[]>} */
  getAllGrades() {
    return apiClient.get('/grades');
  }
};

module.exports = { gradeService };
