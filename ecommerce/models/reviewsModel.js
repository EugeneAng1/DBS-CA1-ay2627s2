const { query } = require("../config/database");

// Returns an integer, or null if the value isn't a valid whole number.
// The DB function then rejects null with a proper error message.
function toIntOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isInteger(n) ? n : null;
}

async function createReview({ memberId, productId, rating, reviewText }) {
  const result = await query(
    "SELECT * FROM create_review($1::int, $2::int, $3::int, $4::text)",
    [toIntOrNull(memberId), toIntOrNull(productId), toIntOrNull(rating), reviewText ?? null]
  );
  return result.rows[0];
}

async function getReviews(memberId) {
  const result = await query(
    "SELECT * FROM get_reviews($1::int)",
    [toIntOrNull(memberId)]
  );
  return result.rows;
}

async function updateReview({ memberId, reviewId, rating, reviewText }) {
  const result = await query(
    "SELECT * FROM update_review($1::int, $2::int, $3::int, $4::text)",
    [toIntOrNull(memberId), toIntOrNull(reviewId), toIntOrNull(rating), reviewText ?? null]
  );
  return result.rows[0];
}

async function deleteReview({ memberId, reviewId }) {
  const result = await query(
    "SELECT * FROM delete_review($1::int, $2::int)",
    [toIntOrNull(memberId), toIntOrNull(reviewId)]
  );
  return result.rows[0];
}

module.exports = { createReview, getReviews, updateReview, deleteReview };