const form = document.getElementById("quiz");
const resultEl = document.getElementById("result");
const submitBtn = document.getElementById("submitBtn");

const topPickEl = document.getElementById("topPick");
const runnerUpsEl = document.getElementById("runnerUps");
const resultSubtitleEl = document.getElementById("resultSubtitle");
const confidenceBadgeEl = document.getElementById("confidenceBadge");

function formToObject(form) {
  const fd = new FormData(form);
  return Object.fromEntries(fd.entries());
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[m]));
}

function countryCard(item, isTop=false) {
  const reasons = (item.reasons || []).map(r => `<li class="mt-1">• ${escapeHtml(r)}</li>`).join("");
  return `
    <div class="${isTop ? "border-slate-900" : ""} p-4 rounded-2xl border">
      <div class="flex items-center justify-between gap-3">
        <div class="text-xl font-bold">${escapeHtml(item.country)}</div>
        <div class="text-sm px-3 py-1 rounded-full bg-slate-100 text-slate-700">
          Score: ${escapeHtml(item.score)}
        </div>
      </div>
      <ul class="mt-3 text-slate-700">${reasons}</ul>
      ${item.warning ? `<div class="mt-3 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
        <strong>Watch out:</strong> ${escapeHtml(item.warning)}
      </div>` : ""}
    </div>
  `;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  submitBtn.disabled = true;
  submitBtn.textContent = "Calculating...";

  try {
    const payload = formToObject(form);

    const res = await fetch("/api/score", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error("API error");
    const data = await res.json();

    const ranked = data.ranked || [];
    if (!ranked.length) throw new Error("No results");

    const top = ranked[0];
    const runners = ranked.slice(1);

    resultSubtitleEl.textContent = `Based on your answers, your top match is ${top.country}.`;
    confidenceBadgeEl.textContent = `Confidence: ${data.confidence || "Medium"}`;

    topPickEl.innerHTML = countryCard(top, true);
    runnerUpsEl.innerHTML = runners.map(r => countryCard(r, false)).join("");

    resultEl.classList.remove("hidden");
    resultEl.scrollIntoView({ behavior: "smooth", block: "start" });

  } catch (err) {
    alert("Something went wrong. Try again.");
    console.error(err);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Get my result";
  }
});
