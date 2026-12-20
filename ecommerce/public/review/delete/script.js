// TODO: Implement the code to delete a review and its associated comments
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
  const deleteBtn = document.getElementById("deleteBtn");
  const message = document.getElementById("message");

  const params = new URLSearchParams(window.location.search);
  if (params.get("reviewId")) {
    reviewIdInput.value = params.get("reviewId");
  }

  function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "crimson" : "green";
  }

  deleteBtn.addEventListener("click", async () => {
    const reviewId = Number(reviewIdInput.value);
    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return showMessage("Please enter a valid review id.", true);
    }

    deleteBtn.disabled = true;
    showMessage("Deleting...");

    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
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

      showMessage(data.message || "Review deleted successfully.");
      reviewIdInput.value = "";
    } catch (err) {
      showMessage(err.message, true);
    } finally {
      deleteBtn.disabled = false;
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