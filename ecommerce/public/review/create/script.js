// TODO: Implement the necessary code for create review functionality

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  // Your index.html has no #navUsername, so guard against null
  const username = localStorage.getItem("username") || "User";
  const navUsername = document.getElementById("navUsername");
  if (navUsername) navUsername.textContent = username;

  const productIdInput = document.getElementById("productId");
  const ratingInput = document.getElementById("rating");
  const reviewTextInput = document.getElementById("reviewText");
  const createBtn = document.getElementById("createBtn");
  const message = document.getElementById("message");

  // Optional: prefill product id from the URL, e.g. /reviews/create?productId=3
  const params = new URLSearchParams(window.location.search);
  if (params.get("productId")) productIdInput.value = params.get("productId");

  function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "crimson" : "green";
  }

  createBtn.addEventListener("click", async () => {
    const productId = Number(productIdInput.value);
    const rating = Number(ratingInput.value);
    const reviewText = reviewTextInput.value.trim();

    // Validation
    if (!productId) return showMessage("Please enter a valid product id.", true);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      return showMessage("Rating must be a whole number from 1 to 5.", true);
    if (!reviewText) return showMessage("Please write a review.", true);

    createBtn.disabled = true;
    showMessage("Submitting...");

    try {
      const response = await fetch("/api/reviews", {   // <-- adjust to your endpoint
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, rating, reviewText }),
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/auth/login";
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || `Request failed (${response.status})`);
      }

      showMessage("Review created successfully!");
      ratingInput.value = "";
      reviewTextInput.value = "";
    } catch (err) {
      showMessage(err.message || "Something went wrong.", true);
    } finally {
      createBtn.disabled = false;
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;
});