const { query } = require("../config/database");

async function getReviews(memberId) {
  const result = await query(
    "SELECT * FROM get_reviews($1::int)",
    [toIntOrNull(memberId)]
  );
  return result.rows;
}

module.exports = { getReviews };