// Basic instructions are provided to guide students.
// Students are required to implement any additional code deem necessary
// for their app to work.
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Redirect non-admins away
  if (!token || parseInt(role) !== 1) {
    window.location.href = "/auth/login";
    return;
  }

  const username = localStorage.getItem("username") || "Admin";
  document.getElementById("navUsername").textContent = username;

  // Set default date range: last 6 months to today
  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("startDate").value = formatDate(sixMonthsAgo);
});

function formatDate(date) {
  return date.toISOString().split("T")[0];
}

// =============================================================
// TODO: Implement this function to load the sales order summary
// This function should:
// 1. Read the filter values from the form
// 2. Send a GET request to the API endpoint with the filters
// 3. Display the results in the table 
// 4. Update the stat cards with the summary data
// =============================================================
async function loadSummary() {
// TODO: Students to implement this function  
const val = (id) => document.getElementById(id).value;
  const message = document.getElementById("message");
  const params = new URLSearchParams({
    startDate: val("startDate"),
    endDate: val("endDate"),
    productType: val("productCategory"),
    gender: val("genderFilter"),
    status: val("statusFilter"),
    sort: val("sortBy") === "order_date" ? "date_desc" : val("sortBy"),
  });

  try {
    const res = await fetch(`/api/dashboard/salesOrderSummary?${params}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Failed to load data");

    message.className = "message hidden";
    renderTable(data.rows);
    updateStatCards(data.totals);
  } catch (err) {
    clearTable();
    showMessage(message, err.message, "error");
  }
}

// =============================================================
// TODO: Implement this function to render the table
// This function should:
// 1. Accept an array of rows as a parameter
// 2. Loop through the rows and generate HTML table rows
// 3. Dispaly the rows in the table body
// =============================================================
function renderTable(rows) {
// TODO: Students to implement this function
 const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const money = (n) => `S$${Number(n).toFixed(2)}`;
  const genders = { M: "Male", F: "Female" };

  document.getElementById("resultCount").textContent = `${rows.length} records found`;
  document.getElementById("summaryTableBody").innerHTML = rows.map((r) => `
    <tr>
      <td>#${r.order_id}</td>
      <td>${new Date(r.order_date).toLocaleDateString("en-SG")}</td>
      <td>${esc(r.customer_name)}</td>
      <td>${esc(genders[r.gender] || r.gender)}</td>
      <td>${esc(r.product_name)}</td>
      <td>${esc(r.category)}</td>
      <td>${r.total_quantity}</td>
      <td>${money(r.unit_price)}</td>
      <td>${money(r.total_amount)}</td>
      <td>${esc(r.status)}</td>
    </tr>`).join("") || `<tr><td colspan="10" class="table-placeholder">No records found</td></tr>`;
}

// =============================================================
// TODO: Implement this function to update the stat cards
// This function should:
// 1. Accept an array of rows as a parameter
// 2. Calculate the total orders, total revenue, total customers
//    and average order value 
// 3. Display the values in the stat cards
// =============================================================
function updateStatCards(rows) {
// TODO: Students to implement this function
  const set = (id, value) => (document.getElementById(id).textContent = value);
  set("statTotalOrders", rows ? rows.total_orders : 0);
  set("statTotalRevenue", `S$${Number(rows?.total_amount || 0).toFixed(2)}`);
  set("statTotalCustomers", rows ? rows.total_customers : 0);
  set("statAvgOrder", `S$${Number(rows?.avg_order_value || 0).toFixed(2)}`);
}

function clearTable() {
  const tbody = document.getElementById("summaryTableBody");
  const countEl = document.getElementById("resultCount");
  countEl.textContent = "No data loaded";
  tbody.innerHTML = `
    <tr>
      <td colspan="10" class="table-placeholder">
        <div class="placeholder-content">
          <div class="placeholder-icon">📊</div>
          <p>Use the filters above and click <strong>Search</strong> to load data.</p>
        </div>
      </td>
    </tr>`;

  // Reset stat cards
  ["statTotalOrders", "statTotalRevenue", "statTotalCustomers", "statAvgOrder"]
    .forEach((id) => {
      document.getElementById(id).textContent = "–";
    });
}

function resetFilters() {
  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("startDate").value = formatDate(sixMonthsAgo);
  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("productCategory").value = "";
  document.getElementById("sortBy").value = "order_date";
  document.getElementById("genderFilter").value = "";
  document.getElementById("statusFilter").value = "";

  clearTable();
  document.getElementById("message").className = "message hidden";
}

// =============================================================
// TODO: Implement this function to export the table as CSV
// This function should:
// 1. Read the table rows from the HTML table
// 2. Convert the rows to CSV format
// 3. Trigger a file download
// =============================================================
function exportCSV() {
// Optional: Students to implement this function
  const table = document.querySelector("table");
  const trs = table.querySelectorAll("tr");
  const csv = [];

  trs.forEach((tr) => {
    // skip the "no data" placeholder row
    if (tr.querySelector(".table-placeholder")) return;
    const cells = [...tr.querySelectorAll("th, td")].map(
      (c) => `"${c.innerText.replace(/\s+/g, " ").trim().replace(/"/g, '""')}"`
    );
    csv.push(cells.join(","));
  });

  if (csv.length <= 1) {
    showMessage(document.getElementById("message"), "No data to export", "error");
    return;
  }

  const blob = new Blob([csv.join("\n")], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sales_order_summary.csv";
  a.click();
  URL.revokeObjectURL(a.href); 
}

function showMessage(el, msg, type) {
  el.textContent = msg;
  el.className = `message ${type}`;
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}