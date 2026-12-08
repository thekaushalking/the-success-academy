const SHEET_ID = "1jK2RQxyfolu92Y0KjQSTV8d8r__jXPRePx1JThssQj8";
const CACHE_TIME_MS = 5 * 60 * 1000; // 5 minutes cache

function parseCSV(csvText) {
  const rows = [];
  let row = [];
  let val = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (ch === '"' && inQuotes && next === '"') {
      val += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      row.push(val.trim());
      val = "";
    } else if ((ch === "\n" || (ch === "\r" && next === "\n")) && !inQuotes) {
      row.push(val.trim());
      if (row.some(cell => cell !== "")) rows.push(row);
      row = [];
      val = "";
      if (ch === "\r") i++;
    } else {
      val += ch;
    }
  }
  if (val || row.length) {
    row.push(val.trim());
    if (row.some(cell => cell !== "")) rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).map(r => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = r[idx] || "";
    });
    return obj;
  });
}

async function fetchSheetTab(tabName) {
  const cacheKey = `tsa_sheet_${tabName}`;
  const cached = localStorage.getItem(cacheKey);

  if (cached) {
    const parsed = JSON.parse(cached);
    if (Date.now() - parsed.timestamp < CACHE_TIME_MS) {
      return parsed.data;
    }
  }

  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tabName)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch ${tabName}`);
  const csv = await res.text();
  const data = parseCSV(csv);

  localStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), data }));
  return data;
}

function forceRefreshData() {
  ["Notices", "Batches", "Homework", "Toppers", "Reviews"].forEach(tab => {
    localStorage.removeItem(`tsa_sheet_${tab}`);
  });
  location.reload();
}

async function initGoogleSheetsData() {
  try {
    const [notices, batches, toppers, reviews] = await Promise.all([
      fetchSheetTab("Notices"),
      fetchSheetTab("Batches"),
      fetchSheetTab("Toppers"),
      fetchSheetTab("Reviews").catch(() => [])
    ]);

    renderNotices(notices);
    renderBatches(batches);
    renderToppers(toppers);
    renderReviews(reviews);
  } catch (err) {
    console.error("Sheet sync error:", err);
  }
}

function renderNotices(notices) {
  const box = document.getElementById("live-notices-list");
  if (!box) return;
  if (!notices.length) {
    box.innerHTML = `<p class="text-slate-500 text-sm">No active announcements at the moment.</p>`;
    return;
  }

  box.innerHTML = notices.map(n => {
    const badgeColor =
      n.Tag === "EXAM" ? "bg-amber-100 text-amber-800 border-amber-300" :
      n.Tag === "HOLIDAY" ? "bg-rose-100 text-rose-800 border-rose-300" :
      "bg-emerald-100 text-brand-dark border-emerald-300";

    const linkHtml = (n.Link && n.Link !== "#")
      ? `<a href="${n.Link}" target="_blank" class="text-brand-green font-semibold text-sm hover:underline ml-auto shrink-0">View Details →</a>`
      : "";

    return `
      <div class="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-brand-green/40 transition">
        <div class="flex items-center gap-2 shrink-0">
          <span class="px-2.5 py-0.5 text-xs font-bold rounded-full border ${badgeColor}">${n.Tag || "NOTICE"}</span>
          <span class="text-xs font-medium text-slate-500">${n.Date}</span>
        </div>
        <p class="text-sm font-medium text-slate-800">${n.Title}</p>
        ${linkHtml}
      </div>
    `;
  }).join("");
}

function renderBatches(batches) {
  const tbody = document.getElementById("live-batches-body");
  if (!tbody) return;
  if (!batches.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-slate-500">Batch schedule will be updated soon.</td></tr>`;
    return;
  }

  tbody.innerHTML = batches.map(b => {
    const isOpen = (b.Status || "").toLowerCase() === "open";
    const statusBadge = isOpen
      ? `<span class="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-brand-dark">● Seats Open</span>`
      : `<span class="px-3 py-1 text-xs font-semibold rounded-full bg-rose-100 text-rose-700">● Batch Full</span>`;

    return `
      <tr class="border-b border-slate-100 hover:bg-brand-light/50 transition">
        <td class="p-4 font-bold text-brand-dark">${b.Class}</td>
        <td class="p-4 text-slate-600">${b.Board}</td>
        <td class="p-4 text-slate-700 font-medium">${b.Subjects}</td>
        <td class="p-4 text-slate-700">${b.Timing}</td>
        <td class="p-4">${statusBadge}</td>
      </tr>
    `;
  }).join("");
}

function renderToppers(toppers) {
  const grid = document.getElementById("live-toppers-grid");
  if (!grid || !toppers.length) return;

  grid.innerHTML = toppers.map(t => `
    <div class="tsa-card bg-white rounded-2xl p-6 border border-slate-200 text-center relative overflow-hidden">
      <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-brand-green via-brand-gold to-brand-dark"></div>
      <img src="${t.PhotoURL || 'assets/logo-icon.png'}" alt="${t.Name}" class="w-20 h-20 mx-auto rounded-full object-cover border-2 border-brand-gold p-1 bg-brand-light mb-3" />
      <span class="inline-block px-3 py-0.5 text-xs font-bold rounded-full bg-amber-100 text-amber-900 mb-2">${t.Marks}</span>
      <h3 class="text-lg font-bold text-brand-dark">${t.Name}</h3>
      <p class="text-xs font-semibold text-brand-green mt-0.5">${t.Class}</p>
      <p class="text-xs text-slate-500 mt-2">${t.Subject}</p>
    </div>
  `).join("");
}

function renderReviews(reviews) {
  const grid = document.getElementById("live-reviews-grid");
  if (!grid) return;
  if (!reviews.length) {
    grid.innerHTML = `<p class="col-span-full text-center text-slate-500 text-sm">Student and parent reviews will appear here shortly.</p>`;
    return;
  }

  grid.innerHTML = reviews.map(r => {
    const stars = "★".repeat(Math.min(5, Math.max(1, parseInt(r.Rating) || 5)));
    const initials = (r.Name || "S").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

    return `
      <div class="tsa-card bg-white p-6 rounded-2xl border border-slate-200 flex flex-col justify-between">
        <div>
          <div class="text-brand-gold text-base tracking-wider mb-3">${stars}</div>
          <p class="text-sm text-slate-700 leading-relaxed italic">"${r.Review}"</p>
        </div>
        <div class="flex items-center gap-3 mt-5 pt-4 border-t border-slate-100">
          <div class="w-10 h-10 rounded-full bg-brand-dark text-white font-bold text-xs flex items-center justify-center shrink-0">
            ${initials}
          </div>
          <div>
            <h4 class="text-sm font-bold text-brand-dark">${r.Name}</h4>
            <p class="text-xs text-brand-green font-medium">${r.Role}</p>
          </div>
        </div>
      </div>
    `;
  }).join("");
}
