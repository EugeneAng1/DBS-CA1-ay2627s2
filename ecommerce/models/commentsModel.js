const { query } = require("../config/database");

// Convert values into valid integers
const toIntOrNull = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const n = Number(value);

  return Number.isInteger(n) ? n : null;
};

// Create Comment
async function createComments({
  memberId,
  reviewId,
  commentText,
  parentCommentId
}) {
  const r = await query(
    `SELECT create_comment(
      $1::int,
      $2::int,
      $3::text,
      $4::int
    ) AS comment_id`,
    [
      toIntOrNull(memberId),
      toIntOrNull(reviewId),
      commentText ?? null,
      toIntOrNull(parentCommentId)
    ]
  );

  return r.rows[0].comment_id;
}

// Retrieve Comments
async function getComments({ reviewId, memberId }) {
  const r = await query(
    `SELECT * FROM get_comments($1::int, $2::int)`,
    [
      toIntOrNull(reviewId),
      toIntOrNull(memberId)
    ]
  );

  return r.rows;
}

// Delete Comment
async function deleteComments({ memberId, commentId }) {
  const r = await query(
    `SELECT delete_comment($1::int, $2::int)`,
    [
      toIntOrNull(memberId),
      toIntOrNull(commentId)
    ]
  );

  return r.rows[0];
}

module.exports = {
  createComments,
  getComments,
  deleteComments
};