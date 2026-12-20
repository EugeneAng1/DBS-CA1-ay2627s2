// TODO: Implement the code for the review update functionality
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  const navUsername = document.getElementById("navUsername");
  if (navUsername) {
    navUsername.textContent = localStorage.getItem("username") || "User";
  }

  const reviewIdInput = document.getElementById("reviewId");
  const ratingSelect = document.getElementById("rating");
  const reviewTextInput = document.getElementById("reviewText");
  const updateBtn = document.getElementById("updateBtn");
  const messageEl = document.getElementById("message");

  const params = new URLSearchParams(window.location.search);
  if (params.get("reviewId")) {
    reviewIdInput.value = params.get("reviewId");
  }

  function showMessage(text, isError = false) {
    if (!messageEl) return;
    messageEl.textContent = text;
    messageEl.style.color = isError ? "crimson" : "green";
  }

  updateBtn.addEventListener("click", async () => {
    const reviewId = Number(reviewIdInput.value);
    const rating = Number(ratingSelect.value);
    const reviewText = reviewTextInput.value.trim();

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return showMessage("Please enter a valid review id.", true);
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return showMessage("Please select a rating from 1 to 5.", true);
    }
    if (!reviewText) {
      return showMessage("Please enter review text.", true);
    }

    updateBtn.disabled = true;
    showMessage("Updating...");

    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating, reviewText }),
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

      showMessage(data.message || "Review updated successfully!");
    } catch (err) {
      showMessage(err.message || "Failed to update review.", true);
    } finally {
      updateBtn.disabled = false;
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