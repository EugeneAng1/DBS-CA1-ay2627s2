const { query } = require("../config/database");

async function createComments({ memberId, reviewId, commentText, parentCommentId }) {
 
}

async function getComments({ reviewId }) {
 
}

async function deleteComments({ memberId, commentId }) {
  
}

module.exports = { createComments, getComments, deleteComments };