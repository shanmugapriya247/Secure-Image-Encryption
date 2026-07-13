// public/js/decrypt.js
// Shows a progress loader while the decrypt form is submitting.

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("decryptForm");
  const loader = document.getElementById("loaderOverlay");

  if (form && loader) {
    form.addEventListener("submit", function () {
      loader.classList.add("active");
    });
  }
});
