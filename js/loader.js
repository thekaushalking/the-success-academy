async function loadComponent(elementId, filePath) {
  const container = document.getElementById(elementId);
  if (!container) return;

  try {
    const response = await fetch(filePath);
    if (!response.ok) throw new Error(`Failed to load ${filePath}`);
    container.innerHTML = await response.text();
  } catch (error) {
    console.warn(error.message);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  await Promise.all([
    loadComponent("sec-navbar", "components/navbar.html"),
    loadComponent("sec-hero", "components/hero.html"),
    loadComponent("sec-notice", "components/live-notice.html"),
    loadComponent("sec-courses", "components/courses.html"),
    loadComponent("sec-batches", "components/batches.html"),
    loadComponent("sec-toppers", "components/toppers.html"),
    loadComponent("sec-why-us", "components/why-us.html"),
    loadComponent("sec-footer", "components/footer.html")
  ]);

  // Sections load hone ke baad Google Sheets ka live data fetch karein
  if (typeof initGoogleSheetsData === "function") {
    initGoogleSheetsData();
  }
});
