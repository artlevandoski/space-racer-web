/* Space Racer leaderboard overlay.
 * The game fires `spaceracer:runstart` and `spaceracer:runend` ({ detail: { score, lap } }) on window.
 * After each run this offers to post the score to /api/scores. */
(function () {
  // Only on the live site, where the /api/scores leaderboard exists.
  if (!/(^|\.)totgu\.com$/.test(location.hostname)) return;
  const css = `
  .sr-ui[hidden]{display:none!important}
  .sr-ui{position:fixed;z-index:10;font:600 15px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff1c7}
  .sr-home{top:max(10px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));padding:8px 14px;border-radius:999px;
    background:rgba(7,21,34,.85);border:2px solid #365b72;color:#fff1c7;text-decoration:none;font-weight:700;letter-spacing:.04em}
  .sr-home:hover{border-color:#54e5ff}
  .sr-panel{top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;flex-wrap:wrap;
    justify-content:center;max-width:calc(100vw - 24px);padding:10px 14px;border-radius:18px;background:rgba(7,21,34,.95);
    border:3px solid #ffb51b;box-shadow:0 6px 30px rgba(0,0,0,.5)}
  .sr-panel b{color:#ffbf34;font-size:19px}
  .sr-panel input{width:4.2em;padding:7px 8px;border-radius:10px;border:2px solid #365b72;background:#0d2335;color:#fff1c7;
    font:800 19px/1 ui-monospace,Consolas,monospace;letter-spacing:.25em;text-align:center;text-transform:uppercase}
  .sr-panel input:focus{outline:none;border-color:#54e5ff}
  .sr-panel button{padding:8px 14px;border-radius:12px;border:3px solid #ffb51b;background:#d5239f;color:#fff4cb;font:800 15px system-ui,sans-serif;cursor:pointer}
  .sr-panel button[disabled]{opacity:.6;cursor:default}
  .sr-panel .sr-x{border:0;background:none;padding:4px 6px;font-size:20px;color:#8ca8bd}
  .sr-panel a{color:#54e5ff}
  .sr-msg{color:#b4c9de}`;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const home = document.createElement("a");
  home.className = "sr-ui sr-home";
  home.href = "../";
  home.textContent = "◀ Home";
  document.body.appendChild(home);

  const panel = document.createElement("form");
  panel.className = "sr-ui sr-panel";
  panel.hidden = true;
  document.body.appendChild(panel);

  // Keep typing and taps in the panel away from the game's own Enter/Space handler.
  for (const ev of ["keydown", "keyup", "pointerdown"]) panel.addEventListener(ev, (e) => e.stopPropagation());

  let run = null;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function showForm() {
    const saved = localStorage.getItem("spaceracer:initials") || "";
    panel.innerHTML = `
      <span>You passed <b>${run.score}</b> ship${run.score === 1 ? "" : "s"}!</span>
      <label class="sr-msg" for="sr-in">Initials</label>
      <input id="sr-in" maxlength="3" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(saved)}" required>
      <button type="submit">Post score</button>
      <button type="button" class="sr-x" aria-label="Close">✕</button>`;
    panel.hidden = false;
    panel.querySelector(".sr-x").onclick = hide;
    const input = panel.querySelector("input");
    input.oninput = () => { input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); };
    if (!matchMedia("(pointer:coarse)").matches) input.focus();
  }

  function showMessage(html) {
    panel.innerHTML = `<span class="sr-msg">${html}</span><button type="button" class="sr-x" aria-label="Close">✕</button>`;
    panel.hidden = false;
    panel.querySelector(".sr-x").onclick = hide;
  }

  function hide() { panel.hidden = true; document.getElementById("game")?.focus?.(); }

  panel.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = panel.querySelector("input");
    const btn = panel.querySelector("button[type=submit]");
    const initials = input.value.trim();
    if (!initials || !run) return;
    btn.disabled = true;
    btn.textContent = "Posting…";
    try {
      const r = await fetch("/api/scores", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ initials, score: run.score, lap: run.lap }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "Couldn't post your score");
      localStorage.setItem("spaceracer:initials", initials);
      run = null;
      showMessage(`Posted! You're <b>#${data.rank}</b> on the leaderboard. <a href="../#leaderboard">View leaderboard</a>`);
    } catch (err) {
      btn.disabled = false;
      btn.textContent = "Try again";
      let note = panel.querySelector(".sr-err");
      if (!note) { note = document.createElement("span"); note.className = "sr-msg sr-err"; panel.appendChild(note); }
      note.textContent = err.message;
    }
  });

  window.addEventListener("spaceracer:runstart", () => { run = null; panel.hidden = true; home.hidden = true; });
  window.addEventListener("spaceracer:runend", (e) => {
    home.hidden = false;
    const { score = 0, lap = 1 } = e.detail || {};
    if (score > 0) { run = { score, lap }; showForm(); }
  });
})();
