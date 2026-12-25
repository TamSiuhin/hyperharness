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

/* ───────────────────────── Theme ───────────────────────── */
const themeToggle = document.querySelector("#theme-toggle");
const themeRoot = document.documentElement;
const themeColor = document.querySelector('meta[name="theme-color"]');

function applyTheme(dark) {
  themeRoot.dataset.theme = dark ? "dark" : "light";
  const action = dark ? "Switch to light mode" : "Switch to dark mode";
  themeToggle.setAttribute("aria-label", action);
  themeToggle.title = action;
  themeColor.content = dark ? "#0e1311" : "#fbfbf8";
}

applyTheme(themeRoot.dataset.theme === "dark");
themeToggle.hidden = false;
themeToggle.addEventListener("click", () => {
  applyTheme(themeRoot.dataset.theme !== "dark");
  try {
    localStorage.setItem("hyperharness-theme", themeRoot.dataset.theme);
  } catch {
    /* Storage can be unavailable; the toggle still works for this visit. */
  }
});

/* ───────────────────────── Figure dialog ───────────────────────── */
const figureDialog = document.querySelector("#figure-dialog");
const expanded = document.querySelector("#expanded-figure");
if (typeof figureDialog.showModal === "function") {
  const viewport = document.querySelector("#figure-viewport");
  const zoom = document.querySelector("#figure-zoom");
  function setFigureZoom(zoomed) {
    viewport.classList.toggle("zoomed", zoomed);
    zoom.textContent = zoomed ? "Fit to screen" : "Zoom in";
    viewport.scrollTo(0, 0);
  }
  document.querySelectorAll("a[data-figure]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      document.querySelector("#figure-title").textContent = link.dataset.figure;
      expanded.src = link.href;
      expanded.alt = link.querySelector("img").alt;
      setFigureZoom(false);
      figureDialog.showModal();
    });
  });
  zoom.addEventListener("click", () => setFigureZoom(!viewport.classList.contains("zoomed")));
  figureDialog.addEventListener("click", (event) => {
    if (event.target === figureDialog) figureDialog.close();
  });
}

/* ───────────────────────── Walkthrough animation ───────────────────────── */
const flowRoot = document.querySelector("#flow");
if (flowRoot) setupFlow(flowRoot);

function setupFlow(root) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const caption = root.querySelector(".flow-caption");
  const toggle = root.querySelector(".flow-toggle");
  const toggleLabel = toggle.querySelector(".flow-toggle-label");

  // Each step lasts `d` ms, merges `set` into the scene's data attributes,
  // and may run one effect: type out text or count up a number.
  const scripts = {
    build: [
      { d: 1500, set: { src: "on" }, cap: "Both methods start from the same user history." },
      { d: 3000, set: { meta: "propose", round: "1", hyper: "gen", mu: "a", hu: "a" }, cap: "Meta-Harness proposes a candidate. HyperHarness separates likes, dislikes, skips and the user’s own posts." },
      { d: 3100, set: { meta: "score", hyper: "build" }, cap: "Meta-Harness scores its candidate. HyperHarness writes Python functions to retrieve and filter records and guide the ranker." },
      { d: 3000, set: { meta: "loop", hyper: "done", hu: "b" }, cap: "Meta-Harness starts another round. HyperHarness checks the personal code inside the shared program." },
      { d: 1100, set: { meta: "propose", round: "2", hyper: "sweep-b" }, cap: "While Meta-Harness searches again, HyperHarness builds User B’s harness in one pass…" },
      { d: 1100, set: { meta: "score", hyper: "sweep-c", hu: "c" }, cap: "…and User C’s." },
      { d: 1100, set: { meta: "loop", hyper: "done", hu: "done" }, cap: "Meta-Harness keeps refining candidates for User A." },
      { d: 1000, set: { meta: "propose", round: "3" } },
      { d: 1000, set: { meta: "score" } },
      { d: 1600, set: { meta: "select", mu: "a-done" }, cap: "Meta-Harness finally selects User A’s harness…" },
      { d: 2800, set: { meta: "propose", round: "1", mu: "b" }, cap: "…then starts over for User B. HyperHarness does its task-scored search once, during training." },
    ],
    infer: [
      { d: 2100, set: { q: "1", now: "q" }, fx: ["type", ".i-question .typed"], cap: "User 93’s first recommendation request contains 16 posts to rank." },
      { d: 2400, set: { h: "1", now: "h" }, cap: "The harness spots “music” in one post’s #LatinMusic tag." },
      { d: 2600, set: { r: "1", now: "r" }, cap: "It switches from a broad search to a query about Courtney Hadwin and classic soul." },
      { d: 2400, set: { e: "1", now: "e" }, cap: "Five records fill the history budget before a second search can run." },
      { d: 2500, set: { g: "1", now: "g" }, cap: "The harness tells the ranker to distinguish likes from views and skips." },
      { d: 2200, set: { m: "1", now: "m" }, cap: "Qwen3.5-9B reads the posts, the retrieved evidence and the guidance." },
      { d: 4400, set: { a: "1", now: "a" }, fx: ["type", ".i-answer .typed"], cap: "The target ranks first. Four hard negatives also make the top five, bringing NDCG@5 to zero." },
    ],
    cost: [
      { d: 900, set: { t: "1", now: "t" }, cap: "What does each method spend per scheduled query at deployment?" },
      { d: 1400, set: { m: "1", now: "m" }, fx: ["count", ".c-meta .count"], cap: "Meta-Harness uses 8.09k tokens per scheduled query on PersonaMemv3 with Qwen3.5-9B." },
      { d: 1400, set: { h: "1", now: "h" }, fx: ["count", ".c-hyper .count"], cap: "HyperHarness uses 2.07k, including its one-time construction." },
      { d: 3400, set: { p: "1", now: "p" }, fx: ["count", ".c-callout .count"], cap: "That is about 74% fewer deployment tokens with HyperHarness." },
    ],
  };

  const userStates = {
    a: ["run"],
    "a-done": ["done"],
    b: ["done", "run"],
    c: ["done", "done", "run"],
    done: ["done", "done", "done"],
  };

  function restart(el, className) {
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  function setUsers(nodes, state) {
    const states = userStates[state] || [];
    nodes.forEach((node, i) => {
      node.classList.toggle("is-run", states[i] === "run");
      node.classList.toggle("is-done", states[i] === "done");
    });
  }

  const painters = {
    build(panel, animate) {
      const d = panel.dataset;
      const $ = (selector) => panel.querySelector(selector);
      $(".m-propose").classList.toggle("is-hot", d.meta === "propose");
      $(".m-score").classList.toggle("is-hot", d.meta === "score");
      $(".m-select").classList.toggle("is-hot", d.meta === "select");
      $(".m-link-1").classList.toggle("is-hot", d.meta === "score");
      $(".m-link-2").classList.toggle("is-hot", d.meta === "select");
      $(".m-loop").classList.toggle("is-hot", d.meta === "loop");
      const round = Number(d.round || 0);
      panel.querySelectorAll(".pips i").forEach((pip, i) => pip.classList.toggle("is-on", i < round));

      const ready = ["done", "sweep-b", "sweep-c"].includes(d.hyper);
      const sweep = d.hyper === "sweep-b" || d.hyper === "sweep-c";
      const nodes = [$(".h-gen"), $(".h-build"), $(".h-harness")];
      const links = [$(".h-link-1"), $(".h-link-2")];
      nodes[0].classList.toggle("is-hot", d.hyper === "gen");
      nodes[1].classList.toggle("is-hot", d.hyper === "build");
      nodes[2].classList.toggle("is-done", ready);
      nodes[2].classList.toggle("is-spinning", ready);
      links[0].classList.toggle("is-hot", d.hyper === "build");
      links[1].classList.toggle("is-hot", d.hyper === "done");
      $(".h-ready").classList.toggle("is-on", ready);
      links.forEach((link) => link.style.removeProperty("--delay"));
      if (!sweep) nodes.forEach((node) => node.classList.remove("is-flash"));
      if (sweep && animate) {
        nodes.forEach((node, i) => {
          node.style.animationDelay = `${i * 260}ms`;
          restart(node, "is-flash");
        });
        links.forEach((link, i) => {
          link.style.setProperty("--delay", `${130 + i * 260}ms`);
          restart(link, "is-hot");
        });
      }
      setUsers(panel.querySelectorAll(".panel-meta .u"), d.mu);
      setUsers(panel.querySelectorAll(".panel-hyper .u"), d.hu);
    },
    infer(panel) {
      const d = panel.dataset;
      const $ = (selector) => panel.querySelector(selector);
      $(".i-harness").classList.toggle("is-spinning", ["h", "r", "e", "g"].includes(d.now));
      [["h", ".i-link-1"], ["e", ".i-link-2"], ["m", ".i-link-3"]].forEach(([flag, selector]) => {
        const link = $(selector);
        link.classList.toggle("is-lit", flag in d);
        link.classList.toggle("is-hot", d.now === flag);
      });
    },
  };

  const tokens = new WeakMap();
  function nextToken(el) {
    const token = (tokens.get(el) || 0) + 1;
    tokens.set(el, token);
    return token;
  }

  function typeText(el, mode) {
    const token = nextToken(el);
    const text = el.dataset.text;
    el.classList.remove("is-typing");
    if (mode !== "play") {
      el.textContent = mode === "end" ? text : "";
      return;
    }
    el.textContent = "";
    el.classList.add("is-typing");
    const start = performance.now();
    const step = (now) => {
      if (tokens.get(el) !== token) return;
      const count = Math.min(text.length, Math.floor((now - start) / 34));
      el.textContent = text.slice(0, count);
      if (count < text.length) requestAnimationFrame(step);
      else setTimeout(() => { if (tokens.get(el) === token) el.classList.remove("is-typing"); }, 700);
    };
    requestAnimationFrame(step);
  }

  function countUp(el, mode) {
    const token = nextToken(el);
    const target = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    if (mode !== "play") {
      el.textContent = (mode === "end" ? target : 0).toFixed(decimals);
      return;
    }
    const start = performance.now();
    const step = (now) => {
      if (tokens.get(el) !== token) return;
      const t = Math.min(1, (now - start) / 1000);
      el.textContent = (target * (1 - (1 - t) ** 3)).toFixed(decimals);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function runFx(panel, [kind, selector], mode) {
    const effect = kind === "type" ? typeText : countUp;
    panel.querySelectorAll(selector).forEach((el) => effect(el, mode));
  }

  const scenes = tabs.map((tab) => {
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    const steps = scripts[panel.dataset.scene];
    let at = 0;
    for (const step of steps) {
      step.at = at;
      at += step.d;
    }
    const keys = [...new Set(steps.flatMap((step) => Object.keys(step.set)))];
    return { tab, panel, steps, keys, total: at, paint: painters[panel.dataset.scene] };
  });

  let current = 0;
  let stepIndex = 0;
  let elapsed = 0;
  let playing = false;
  let userPaused = false;
  let last = 0;
  let frame = 0;

  // `jump` sets the whole scene to step `index` at once; otherwise only the new step's effect runs.
  function render(scene, index, { jump, play }) {
    const merged = {};
    let text = "";
    scene.steps.slice(0, index + 1).forEach((step) => {
      Object.assign(merged, step.set);
      if (step.cap) text = step.cap;
    });
    for (const key of scene.keys) {
      if (key in merged) scene.panel.dataset[key] = merged[key];
      else delete scene.panel.dataset[key];
    }
    if (scene.paint) scene.paint(scene.panel, !jump || play);
    caption.textContent = text;
    scene.steps.forEach((step, i) => {
      if (!step.fx) return;
      if (!jump) {
        if (i === index) runFx(scene.panel, step.fx, "play");
      } else if (i < index) runFx(scene.panel, step.fx, "end");
      else if (i > index) runFx(scene.panel, step.fx, "reset");
      else runFx(scene.panel, step.fx, play ? "play" : "end");
    });
  }

  function clear(scene) {
    for (const key of scene.keys) delete scene.panel.dataset[key];
    if (scene.paint) scene.paint(scene.panel, false);
    scene.steps.forEach((step) => step.fx && runFx(scene.panel, step.fx, "reset"));
  }

  function show(index, mode) {
    current = index;
    const scene = scenes[index];
    scenes.forEach((s, i) => {
      const on = i === index;
      s.tab.setAttribute("aria-selected", String(on));
      s.tab.tabIndex = on ? 0 : -1;
      s.tab.style.setProperty("--p", "0");
      s.panel.classList.toggle("is-current", on);
      s.panel.inert = !on;
    });
    scene.panel.classList.add("is-resetting");
    clear(scene);
    void scene.panel.offsetWidth;
    scene.panel.classList.remove("is-resetting");
    if (mode === "final") {
      stepIndex = scene.steps.length - 1;
      elapsed = scene.total;
      render(scene, stepIndex, { jump: true, play: false });
      scene.tab.style.setProperty("--p", "1");
    } else {
      stepIndex = 0;
      elapsed = 0;
      render(scene, 0, { jump: true, play: true });
    }
  }

  function tick(now) {
    frame = 0;
    if (!playing) return;
    elapsed += Math.min(now - last, 120);
    last = now;
    const scene = scenes[current];
    while (stepIndex + 1 < scene.steps.length && elapsed >= scene.steps[stepIndex + 1].at) {
      stepIndex += 1;
      render(scene, stepIndex, { jump: false });
    }
    scene.tab.style.setProperty("--p", Math.min(elapsed / scene.total, 1).toFixed(4));
    if (elapsed >= scene.total) show((current + 1) % scenes.length, "play");
    frame = requestAnimationFrame(tick);
  }

  function setPlaying(next) {
    playing = next;
    root.classList.toggle("is-paused", !next);
    toggleLabel.textContent = next ? "Pause" : "Play";
    toggle.setAttribute("aria-label", next ? "Pause walkthrough animation" : "Play walkthrough animation");
    if (next && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(i, playing ? "play" : "final"));
  });
  root.querySelector(".flow-tabs").addEventListener("keydown", (event) => {
    const i = tabs.indexOf(event.target);
    if (i < 0) return;
    let next;
    if (event.key === "ArrowRight") next = (i + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    tabs[next].click();
    tabs[next].focus();
  });

  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    if (playing) {
      userPaused = true;
      setPlaying(false);
      return;
    }
    userPaused = false;
    if (elapsed >= scenes[current].total) show(current, "play");
    setPlaying(true);
  });

  if (reducedMotion.matches) show(0, "final");
  else show(0, "play");
  setPlaying(false);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (userPaused || reducedMotion.matches) return;
      setPlaying(entry.isIntersecting);
    }, { threshold: 0.35 }).observe(root);
  } else if (!reducedMotion.matches) {
    setPlaying(true);
  }
  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener("change", (event) => {
      if (!event.matches || userPaused) return;
      setPlaying(false);
      show(current, "final");
    });
  }
}

/* ───────────────────────── Citation ───────────────────────── */
const citationCopy = document.querySelector("#citation-copy");
const citation = document.querySelector("#citation-bibtex");
const citationStatus = document.querySelector("#citation-status");
const citationLabel = citationCopy.querySelector("span");

citationCopy.hidden = false;
citationCopy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(citation.textContent.trim());
    citationLabel.textContent = "Copied";
    citationStatus.textContent = "";
    setTimeout(() => { citationLabel.textContent = "Copy"; }, 1800);
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(citation);
    selection.removeAllRanges();
    selection.addRange(range);
    citationStatus.textContent = "Selected. Use your copy shortcut.";
  }
});
