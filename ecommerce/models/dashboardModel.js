const { query } = require("../config/database");

async function getSummary(f, groupBy) {
  const values = [f.startDate, f.endDate, f.gender, f.productType, f.status,
    f.minAge, f.maxAge, groupBy, f.sort || "date_desc"].map((v) => v || null);

  // only the detail rows need the date as text
  const columns = groupBy === "detail"
    ? "*, to_char(order_date, 'DD Mon YYYY') AS order_date_text"
    : "*";

  const r = await query(
    `SELECT ${columns} FROM get_sale_order_summary($1::date,$2::date,$3::text,$4::text,
       $5::text,$6::int,$7::int,$8::text,$9::text)`, values);
  return r.rows;
}


module.exports = { getSummary };