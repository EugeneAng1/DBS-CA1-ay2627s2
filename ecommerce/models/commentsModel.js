const { query } = require("../config/database");

async function createComments({ memberId, reviewId, commentText, parentCommentId }) {
  const result = await query(
    "SELECT create_comment($1::int, $2::int, $3::text, $4::int) AS id",
    [memberId, reviewId, commentText, parentCommentId]
  );
  return result.rows[0];
}

async function getComments({ reviewId }) {
  const result = await query("SELECT * FROM get_comments($1::int)", [reviewId]);
  return result.rows;
}

async function deleteComments({ memberId, commentId }) {
  await query("SELECT delete_comment($1::int, $2::int)", [memberId, commentId]);
}

module.exports = { createComments, getComments, deleteComments };