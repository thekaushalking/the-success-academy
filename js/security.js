// Basic protection against casual image/content theft & broken images
document.addEventListener("contextmenu", (e) => {
  if (e.target.tagName === "IMG") {
    e.preventDefault();
  }
});

// Agar koi image load na ho to default tree icon dikhayein
window.addEventListener("error", (e) => {
  if (e.target.tagName === "IMG" && !e.target.dataset.fallbackApplied) {
    e.target.dataset.fallbackApplied = "true";
    e.target.src = "assets/logo-icon.png";
  }
}, true);
