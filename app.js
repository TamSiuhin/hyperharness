const benchmarks = {
  personamem: [
    {
      model: "Qwen3.5-9B", harness: 54.51, baseline: 48.56, method: "Long Context",
      harnessTokens: "2.07k", baselineTokens: "38.23k",
    },
    {
      model: "Qwen3.8-27B", harness: 52.83, baseline: 53.14, method: "GEPA",
      harnessTokens: "4.17k", baselineTokens: "38.30k",
    },
    {
      model: "GPT-5.6-Luna", harness: 58.59, baseline: 57.79, method: "Rolling Memory",
      harnessTokens: "2.23k", baselineTokens: "22.21k",
    },
  ],
  mempal: [
    {
      model: "Qwen3.5-9B", harness: 32.77, baseline: 29.38, method: "Meta-Harness",
      harnessTokens: "11.82k", baselineTokens: "7.52k",
    },
    {
      model: "Qwen3.8-27B", harness: 30.04, baseline: 30.08, method: "GEPA",
      harnessTokens: "11.58k", baselineTokens: "32.73k",
    },
    {
      model: "GPT-5.6-Luna", harness: 31.27, baseline: 30.92, method: "Rolling Memory",
      harnessTokens: "8.33k", baselineTokens: "54.76k",
    },
  ],
  memorycd: [
    {
      model: "Qwen3.5-9B", harness: 35.23, baseline: 34.94, method: "Long Context",
      harnessTokens: "4.96k", baselineTokens: "32.51k",
    },
    {
      model: "Qwen3.8-27B", harness: 34.51, baseline: 33.64, method: "Long Context",
      harnessTokens: "4.57k", baselineTokens: "32.54k",
    },
    {
      model: "GPT-5.6-Luna", harness: 38.56, baseline: 38.31, method: "GEPA",
      harnessTokens: "4.46k", baselineTokens: "32.24k",
    },
  ],
};

const scoreTicks = {
  personamem: [45, 50, 55, 60],
  mempal: [28, 30, 32, 34],
  memorycd: [33, 35, 37, 39],
};

const tabList = document.querySelector(".dataset-tabs");
const tabs = [...tabList.querySelectorAll("button")];
const resultsPanel = document.querySelector("#results-panel");

function renderBenchmark(selectedTab) {
  for (const tab of tabs) {
    const selected = tab === selectedTab;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  resultsPanel.setAttribute("aria-labelledby", selectedTab.id);
  const benchmark = selectedTab.dataset.benchmark;
  const ticks = scoreTicks[benchmark];
  const min = ticks[0];
  const max = ticks[ticks.length - 1];
  const position = (score) => 100 * (score - min) / (max - min);
  const rows = benchmarks[benchmark].map((result) => `
    <article class="result-row" aria-label="${result.model}">
      <h3 class="result-model">${result.model}</h3>
      <div class="score-pair">
        <div class="score-line" role="img" aria-label="HyperHarness TEST score ${result.harness.toFixed(2)}">
          <span class="bar-track" aria-hidden="true"><span class="bar-fill bar-harness" style="width:${position(result.harness)}%"></span></span>
          <span class="score" aria-hidden="true">${result.harness.toFixed(2)}</span>
        </div>
        <div class="score-line" role="img" aria-label="${result.method} TEST score ${result.baseline.toFixed(2)}">
          <span class="bar-track" aria-hidden="true"><span class="bar-fill bar-baseline" style="width:${position(result.baseline)}%"></span></span>
          <span class="score" aria-hidden="true">${result.baseline.toFixed(2)}</span>
          <span class="baseline-name" aria-hidden="true">${result.method}</span>
        </div>
      </div>
      <div class="deployment-usage">
        <p class="mobile-deploy-heading">Deployment tokens / query</p>
        <dl class="deployment-pair" aria-label="Deployment tokens per scheduled query">
          <div class="harness-deployment"><dt>HyperHarness</dt><dd>${result.harnessTokens}</dd></div>
          <div><dt>${result.method}</dt><dd>${result.baselineTokens}</dd></div>
        </dl>
      </div>
    </article>`).join("");
  resultsPanel.innerHTML = `
    <div class="results-head">
      <p class="results-head-column" aria-hidden="true">Answering model</p>
      <div class="score-line score-axis" role="img" aria-label="Zoomed TEST score axis from ${min} to ${max}">
        <p aria-hidden="true">TEST score <span>· Zoomed axis</span></p>
        <div class="score-ticks" aria-hidden="true">
          ${ticks.map((tick) => `<span style="--tick: ${position(tick)}%">${tick}</span>`).join("")}
        </div>
      </div>
      <p class="results-head-column" aria-hidden="true">Deployment tokens / query</p>
    </div>
    ${rows}`;
}

tabList.hidden = false;
renderBenchmark(tabs[0]);
tabList.addEventListener("click", (event) => {
  const tab = event.target.closest("[role=tab]");
  if (tab) renderBenchmark(tab);
});
tabList.addEventListener("keydown", (event) => {
  const current = tabs.indexOf(event.target);
  if (current < 0) return;

  let next;
  if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
  else if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = tabs.length - 1;
  else return;

  event.preventDefault();
  renderBenchmark(tabs[next]);
  tabs[next].focus();
});

const datasetNames = { personamem: "PersonaMemv3", mempal: "Mem-PAL", memorycd: "MemoryCD" };
document.querySelector("#result-table-body").innerHTML = Object.entries(benchmarks)
  .flatMap(([key, rows]) => rows.map((result) => `
    <tr>
      <th scope="row">${datasetNames[key]}</th>
      <td>${result.model}</td>
      <td>${result.harness.toFixed(2)}</td>
      <td>${result.method}</td>
      <td>${result.baseline.toFixed(2)}</td>
      <td>${result.harnessTokens}</td>
      <td>${result.baselineTokens}</td>
    </tr>`))
  .join("");
document.querySelector(".results-details").hidden = false;

const themeToggle = document.querySelector("#theme-toggle");
const themeRoot = document.documentElement;

function applyTheme(dark) {
  themeRoot.dataset.theme = dark ? "dark" : "light";
  const action = dark ? "Switch to light mode" : "Switch to dark mode";
  themeToggle.setAttribute("aria-label", action);
  themeToggle.title = action;
  document.querySelector('meta[name="theme-color"]').content = dark ? "#151c22" : "#ffffff";
}

try {
  applyTheme(localStorage.getItem("hyperharness-theme") === "dark");
} catch {
  applyTheme(false);
}
themeToggle.hidden = false;
themeToggle.addEventListener("click", () => {
  applyTheme(themeRoot.dataset.theme !== "dark");
  try {
    localStorage.setItem("hyperharness-theme", themeRoot.dataset.theme);
  } catch {
    return;
  }
});

const figureDialog = document.querySelector("#figure-dialog");
const expanded = document.querySelector("#expanded-figure");
if (typeof figureDialog.showModal === "function") {
  document.querySelectorAll("a[data-figure]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      document.querySelector("#figure-title").textContent = link.dataset.figure;
      expanded.src = link.href;
      expanded.alt = link.querySelector("img").alt;
      figureDialog.showModal();
    });
  });
  figureDialog.addEventListener("click", (event) => {
    if (event.target === figureDialog) figureDialog.close();
  });
}

const player = document.querySelector("#workflow-player");
const image = document.querySelector("#workflow-image");
const mobileSource = document.querySelector("#workflow-mobile");
const toggle = document.querySelector("#workflow-toggle");
const label = toggle.querySelector(".button-label");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let playing = false;
let userControlled = false;

function setPlaying(next) {
  if (playing === next) return;
  playing = next;
  mobileSource.srcset = playing ? "assets/workflow-mobile.gif" : "assets/workflow-mobile-poster.png";
  image.src = playing ? "assets/workflow.gif" : "assets/workflow-poster.png";
  toggle.classList.toggle("is-playing", playing);
  label.textContent = playing ? "Pause animation" : "Play animation";
}

toggle.hidden = false;
toggle.addEventListener("click", () => {
  userControlled = true;
  setPlaying(!playing);
});
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (userControlled || reducedMotion.matches) return;
    setPlaying(entry.isIntersecting);
  }, { threshold: 0.4 });
  observer.observe(player);
}
if (reducedMotion.addEventListener) {
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches && !userControlled) setPlaying(false);
  });
}

const citationCopy = document.querySelector("#citation-copy");
const citation = document.querySelector("#citation-bibtex");
const citationStatus = document.querySelector("#citation-status");

citationCopy.hidden = false;
citationCopy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(citation.textContent.trim());
    citationStatus.textContent = "Copied to clipboard";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(citation);
    selection.removeAllRanges();
    selection.addRange(range);
    citationStatus.textContent = "BibTeX selected. Use your copy shortcut.";
  }
});
