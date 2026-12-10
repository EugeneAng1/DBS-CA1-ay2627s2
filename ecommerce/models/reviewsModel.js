const { query } = require("../config/database");

async function createReview({ memberId, productId, rating, reviewText }) {
  const result = await query(
    "SELECT * FROM create_review($1::int, $2::int, $3::int, $4::text)",
    [
      memberId != null ? Number(memberId) : null,
      productId != null ? Number(productId) : null,
      rating != null ? Number(rating) : null,
      reviewText ?? null,
    ]
  );
  return result.rows[0];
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