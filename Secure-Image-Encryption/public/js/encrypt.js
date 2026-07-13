// public/js/encrypt.js
// Shows a progress loader while the encrypt form is submitting.

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("encryptForm");
  const loader = document.getElementById("loaderOverlay");

  if (form && loader) {
    form.addEventListener("submit", function () {
      loader.classList.add("active");
    });
  }
});
