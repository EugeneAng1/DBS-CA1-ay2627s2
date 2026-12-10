const { query } = require("../config/database");

async function createReview({ memberId, productId, rating, reviewText }) {
  // If create_review is a FUNCTION returning a row/value:
  const result = await query(
    "SELECT * FROM create_review($1, $2, $3, $4)",
    [memberId, productId, rating, reviewText]
  );
  return result.rows[0];

  // If create_review is a STORED PROCEDURE (CALL):
  // await query("CALL create_review($1, $2, $3, $4)", [
  //   memberId,
  //   productId,
  //   rating,
  //   reviewText,
  // ]);
  // return { success: true };
}

async function getReviews(memberId) {
  const result = await query(
    "SELECT * FROM get_reviews($1)",
    [memberId]
  );
  return result.rows;
}

async function updateReview({ memberId, reviewId, rating, reviewText }) {
  const result = await query(
    "SELECT * FROM update_review($1, $2, $3, $4)",
    [memberId, reviewId, rating, reviewText]
  );
  return result.rows[0];
}

async function deleteReview({ memberId, reviewId }) {
  const result = await query(
    "SELECT * FROM delete_review($1, $2)",
    [memberId, reviewId]
  );
  return result.rows[0];
}

module.exports = {
  createReview,
  getReviews,
  updateReview,
  deleteReview,
};