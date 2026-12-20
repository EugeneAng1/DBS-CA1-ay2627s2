const { query } = require("../config/database");

const toIntOrNull = (v) => {
  const n = parseInt(v, 10);
  return Number.isNaN(n) ? null : n;
};

async function createComments({ memberId, reviewId, commentText, parentCommentId }) {
  const r = await query("SELECT create_comment($1::int,$2::int,$3::text,$4::int) AS comment_id",
    [toIntOrNull(memberId), toIntOrNull(reviewId), commentText ?? null, toIntOrNull(parentCommentId)]);
  return r.rows[0].comment_id;
}

async function getComments({ reviewId, memberId }) {
  const r = await query("SELECT * FROM get_comments($1::int,$2::int)",
    [toIntOrNull(reviewId), toIntOrNull(memberId)]);
  return r.rows;
}

async function deleteComments({ memberId, commentId }) {
  await query("SELECT delete_comment($1::int,$2::int)",
    [toIntOrNull(memberId), toIntOrNull(commentId)]);
}

module.exports = { createComments, getComments, deleteComments };