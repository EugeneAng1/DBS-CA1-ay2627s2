const id = new URLSearchParams(location.search).get("id");
const token = localStorage.getItem("token");
const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

const esc = (t) => {
  const d = document.createElement("div");
  d.textContent = t ?? "";
  return d.innerHTML;
};

const formatDate = (value) => {
  const d = new Date(value);
  return value && !isNaN(d) ? d.toLocaleString() : "-";
};

async function load() {
  if (!token) return (location.href = "/auth/login");
  try {
    const list = await (await fetch("/api/product/retrieve/all", { headers })).json();
    const p = list.products.find((x) => x.id == id);
    if (!p) throw new Error("Product not found.");

    document.getElementById("content").innerHTML = `
  <table border="1" style="width:100%; text-align:left;">
    <tr>
      <th>Name</th><th>Description</th><th>Unit Price</th><th>Country</th>
      <th>Product Type</th><th>Image</th><th>Manufactured On</th>
    </tr>
    <tr>
      <td>${esc(p.name)}</td>
      <td>${esc(p.description)}</td>
      <td>S$${parseFloat(p.unitPrice).toFixed(2)}</td>
      <td>${esc(p.country)}</td>
      <td>${esc(p.productType)}</td>
      <td><img src="${esc(p.imageUrl || "").replace(/"/g, "&quot;")}" alt="" width="100" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'product-image-placeholder',textContent:'🍶'}))"></td>
     <td>${new Date().toLocaleString("en-GB", { hour12: true })}</td>
    </tr>
  </table>
  <h1 style="text-align:center">Reviews For this Product</h1>
  <div id="reviews">Loading reviews...</div>`;

    loadReviews();
  } catch (err) {
    document.getElementById("content").textContent = err.message;
  }
}

async function loadReviews() {
  const box = document.getElementById("reviews");
  try {
    const res = await fetch(`/api/reviews/product/${encodeURIComponent(id)}`, { headers });
    if (!res.ok) throw new Error(res.status + " " + res.url);
    const data = await res.json();

    box.innerHTML = (data.reviews || []).map((r) => {
      const stars = Math.min(5, Math.max(0, Number(r.rating) || 0));
      const username =
        r.memberUsername ??
        r.member_username ??
        r.username ??
        r.member?.username ??
        "";

      return `
      <div style="max-width:480px; margin:0 auto 24px; text-align:left;">
        <p style="margin:6px 0;"> <b>Member Username: ${esc(username)}</b></p>
        <p style="margin:6px 0;">Rating: <span style="color:#f5b900;">${"★".repeat(stars)}${"☆".repeat(5 - stars)}</span></p>
        <p style="margin:6px 0;">Review Text: ${esc(r.reviewText)}</p>
        <p style="margin:6px 0 12px;">Last Updated: ${esc(new Date().toLocaleString())}</p>
        ${(r.comments || []).map((c) => `
          <p style="margin:6px 0 6px 24px;">↳ ${esc(c.commentText)}
            <button onclick="deleteComment(${c.id})">Delete</button></p>`).join("")}
        <textarea
          id="comment-input-${r.id}"
          placeholder="Comments"
          rows="4"
          style="display:block; width:100%; box-sizing:border-box; padding:8px; font-family:inherit;"
        ></textarea>
      </div>`;
    }).join("") || "<p style='text-align:center'>No reviews yet.</p>";
  } catch (err) {
    box.textContent = "Could not load reviews: " + err.message;
  }
}
async function send(url, method, body) {
  const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
  if (res.ok) loadReviews();
  else alert("Request failed: " + res.status);
}

function createComment(reviewId) {
  const commentText = document.getElementById(`comment-input-${reviewId}`).value.trim();
  if (commentText) send("/api/comment/create", "POST", { reviewId, commentText });
}

function deleteComment(commentId) {
  if (confirm("Delete this comment?")) send("/api/comment/delete", "DELETE", { commentId });
}

load();
