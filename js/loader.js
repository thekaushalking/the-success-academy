async function loadComponent(elementId, filePath) {
  const container = document.getElementById(elementId);
  if (!container) return;

  try {
    const response = await fetch(filePath);
    if (!response.ok) return;
    container.innerHTML = await response.text();
  } catch (error) {
    console.warn(`Skipping ${filePath}`);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  await Promise.all([
    loadComponent("sec-navbar", "components/navbar.html"),
    loadComponent("sec-hero", "components/hero.html"),
    loadComponent("sec-notice", "components/live-notice.html"),
    loadComponent("sec-results", "components/results-stats.html"),
    loadComponent("sec-director", "components/director.html"),
    loadComponent("sec-mission", "components/mission-vision.html"),
    loadComponent("sec-courses", "components/courses.html"),
    loadComponent("sec-special-9-10", "components/class9-10-special.html"),
    loadComponent("sec-methodology", "components/methodology.html"),
    loadComponent("sec-why-us", "components/why-us.html"),
    loadComponent("sec-toppers", "components/toppers.html"),
    loadComponent("sec-reviews", "components/reviews.html"),
    loadComponent("sec-gallery", "components/gallery.html"),
    loadComponent("sec-batches", "components/batches.html"),
    loadComponent("sec-faq", "components/faq.html"),
    loadComponent("sec-cta", "components/cta-banner.html"),
    loadComponent("sec-footer", "components/footer.html")
  ]);

  if (typeof initGoogleSheetsData === "function") {
    initGoogleSheetsData();
  }
});
