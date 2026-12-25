const { query } = require("../config/database");

const toIntOrNull = (v) => {
  const n = parseInt(v, 10);
  return Number.isNaN(n) ? null : n;
};

async function getReviews(memberId) {
  const r = await query(
    "SELECT to_jsonb(t) AS data FROM get_reviews($1::int) AS t",
    [toIntOrNull(memberId)]
  );
  const rows = r.rows.map((row) => row.data);
  console.log(rows); // remove once it works
  return rows;
}

async function getProductReviews(productId) {
  const r = await query("SELECT * FROM get_product_reviews($1::int)",
    [toIntOrNull(productId)]);
  return r.rows;
}

async function createReview({ memberId, productId, rating, reviewText }) {
  const r = await query("SELECT create_review($1::int,$2::int,$3::int,$4::text) AS review_id",
    [toIntOrNull(memberId), toIntOrNull(productId), toIntOrNull(rating), reviewText ?? null]);
  return r.rows[0].review_id;
}

async function updateReview({ memberId, reviewId, rating, reviewText }) {
  await query("SELECT update_review($1::int,$2::int,$3::int,$4::text)",
    [toIntOrNull(reviewId), toIntOrNull(memberId), toIntOrNull(rating), reviewText ?? null]);
}

async function deleteReview({ memberId, reviewId }) {
  await query("SELECT delete_review($1::int,$2::int)",
    [toIntOrNull(reviewId), toIntOrNull(memberId)]);
}

module.exports = { getReviews, getProductReviews, createReview, updateReview, deleteReview };