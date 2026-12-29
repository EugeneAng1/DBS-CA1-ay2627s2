// TODO: Implement the necessary code to retrieve and
// display all reviews for a product, along with their comments.
function checkAuth() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return null;
  }

  const username = localStorage.getItem("username") || "User";
  const navUsername = document.getElementById("navUsername");
  if (navUsername) navUsername.textContent = username;
  return token;
}

document.addEventListener("DOMContentLoaded", () => {
  const token = checkAuth();
  if (!token) return;
});

document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");
  if (!token) return; 

  const messageEl = document.getElementById("message");
  const container = document.getElementById("reviewsContainer");

  try {
    const response = await fetch("/api/reviews", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();

    if (!response.ok) {
      messageEl.textContent = data.message || "Failed to load reviews.";
      return;
    }

    const reviews = Array.isArray(data) ? data : data.reviews;

    if (!reviews || reviews.length === 0) {
      messageEl.textContent = "You have not written any reviews yet.";
      return;
    }

    reviews.forEach((review) => container.appendChild(buildReviewCard(review)));
  } catch (err) {
    console.error(err);
    messageEl.textContent = "Something went wrong while loading your reviews.";
  }
});

function buildReviewCard(review) {
  const id = review.reviewId ?? review.reviewID ?? review.reviewid ?? review.review_id ?? review.id;
  const productName = review.productName ?? review.productname ?? review.product_name ?? review.name;
  const reviewText = review.reviewText ?? review.reviewtext ?? review.review_text ?? review.comment;
  const lastUpdated = review.last_updated_text ?? review.last_updated ?? review.lastUpdated
  ?? review.lastupdated ?? review.updated_at;
  const card = document.createElement("div");

  const heading = document.createElement("h3");
  heading.textContent = `Review ID: ${id}`;
  heading.style.textDecoration = "underline";

  const product = document.createElement("p");
  product.textContent = `Product Name: ${productName}`;

  const rating = document.createElement("p");
  rating.textContent = "Rating: ";

  const stars = document.createElement("span");
  stars.className = "stars";
  stars.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);

  rating.appendChild(stars);

  const text = document.createElement("p");
  text.textContent = `Review Text: ${reviewText}`;

  const updated = document.createElement("p");
  updated.textContent = "Last Updated: " + new Date(lastUpdated).toLocaleString("en-US");

  const updateBtn = document.createElement("button");
  updateBtn.textContent = "Update";
  updateBtn.addEventListener("click", () => {
    window.location.href = `/review/update/?reviewId=${id}`;
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => {
    window.location.href = `/review/delete/?reviewId=${id}`;
  });

  card.append(heading, product, rating, text, updated, updateBtn, "\u00A0\u00A0\u00A0", deleteBtn);

  card.appendChild(document.createElement("hr"));
  return card;
}

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;
});
