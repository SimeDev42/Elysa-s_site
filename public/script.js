/* ============================================================================
   elysasecret.com — motion choreography & interactive engineering theater
   Static HTML stays readable with zero JS. This script layers:
     1. Full-viewport interactive cartography / trajectory canvas on hero
     2. Staggered masked-baseline reveals, scroll progress, magnetic buttons
     3. Animated metric count-ups & self-drawing SVG score curves
     4. Cinema-scale Work theater with sliding pill & PHAROS live failover sim
     5. Inquiry routing + full leaderboards/charts on nordic-ai-cup.html
   ============================================================================ */
(function () {
  "use strict";

  var config = window.SITE_CONFIG || {};
  var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* -------------------------------------------------------- footer year --- */
  function syncYear() {
    var year = String(new Date().getFullYear());
    Array.prototype.forEach.call(document.querySelectorAll('[data-slot="year"]'), function (el) {
      el.textContent = year;
    });
  }

  /* ------------------------------------------------ scroll progress bar --- */
  function wireScrollProgress() {
    var bar = document.querySelector('[data-slot="scroll-progress"]');
    if (!bar || typeof window.addEventListener !== "function") return;
    var ticking = false;

    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = (doc.scrollHeight || 1) - (window.innerHeight || 1);
      var ratio = max > 0 ? Math.min(1, Math.max(0, (window.scrollY || 0) / max)) : 0;
      bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(update);
        else update();
      }
    }, { passive: true });
    update();
  }

  /* ---------------------------------------- reveals & metric count-ups --- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target) || REDUCED || typeof window.requestAnimationFrame !== "function") return;
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var start = null;
    var dur = 760;

    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 4);
      var val = Math.round(target * eased);
      el.textContent = prefix + val + suffix;
      if (p < 1) window.requestAnimationFrame(tick);
      else el.textContent = prefix + target + suffix;
    }
    window.requestAnimationFrame(tick);
  }

  function wireReveals() {
    if (REDUCED || typeof window.IntersectionObserver !== "function") return;
    var root = document.documentElement;
    if (root && root.classList) root.classList.add("js-motion");

    /* Immediate masked hero choreography on next frame (never gated by IO) */
    var heroItems = document.querySelectorAll("[data-line], [data-hero-reveal]");
    var kick = function () {
      Array.prototype.forEach.call(heroItems, function (el) {
        if (el.classList) el.classList.add("is-in");
      });
    };
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(function () { window.requestAnimationFrame(kick); });
    } else {
      kick();
    }

    var targets = document.querySelectorAll("[data-reveal]");
    var io = new window.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add("is-in");
        Array.prototype.forEach.call(el.querySelectorAll("[data-count]"), function (c) {
          if (!c.getAttribute("data-counted")) {
            c.setAttribute("data-counted", "1");
            animateCount(c);
          }
        });
        io.unobserve(el);
      });
    }, { threshold: 0.01 });

    Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
  }

  /* --------------------------------------------------- magnetic buttons --- */
  function wireMagnetic() {
    if (REDUCED || (window.matchMedia && !window.matchMedia("(pointer: fine)").matches)) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-magnetic]"), function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var dx = ((e.clientX - r.left) / r.width - 0.5) * 9;
        var dy = ((e.clientY - r.top) / r.height - 0.5) * 7;
        btn.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.transform = "";
      });
    });
  }

  /* --------------------------------- hero topographic contour flow field --- */
  function wireHeroField() {
    var canvas = document.querySelector('[data-slot="hero-field"]');
    var hero = document.getElementById("hero");
    if (!canvas || !hero || typeof canvas.getContext !== "function") return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 1440;
    var H = 820;
    var mouse = { x: W * 0.72, y: H * 0.45, tx: W * 0.72, ty: H * 0.45, active: false };
    var visible = true;
    var t = 0;

    function resize() {
      var rect = hero.getBoundingClientRect();
      W = Math.max(320, Math.round(rect.width || window.innerWidth || 1440));
      H = Math.max(480, Math.round(rect.height || 820));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function render() {
      ctx.clearRect(0, 0, W, H);

      /* Smooth cursor damping */
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;

      /* Subtle right-side coordinate meridian ticks */
      ctx.strokeStyle = "rgba(180, 187, 198, 0.06)";
      ctx.lineWidth = 1;
      for (var gx = Math.round(W * 0.55); gx < W; gx += 120) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }

      /* 18 flowing topographic elevation ribbons biased toward right canvas */
      var LINES = 18;
      var stepX = 16;
      for (var i = 0; i < LINES; i++) {
        var norm = i / (LINES - 1);
        var baseY = H * (0.08 + norm * 0.82);
        var isAccent = i === 7 || i === 11;

        ctx.beginPath();
        for (var x = 0; x <= W + stepX; x += stepX) {
          var nx = x / W;
          /* Amplitude grows smoothly across the right half so headline stays razor-clean */
          var envelope = 0.22 + 0.78 * Math.pow(nx, 1.35);
          var ridge =
            Math.sin(nx * 5.2 + t * 0.42 + norm * 3.1) * 34 +
            Math.cos(nx * 9.1 - t * 0.28 + norm * 5.4) * 16 +
            Math.sin((nx * 2.8 - norm * 2.2) + t * 0.18) * 24;

          /* Smooth Gaussian elevation peak under cursor */
          var dx = x - mouse.x;
          var dy = baseY - mouse.y;
          var dist2 = dx * dx + dy * dy;
          var warp = Math.exp(-dist2 / 46000) * (mouse.active ? -46 : -18);

          var y = baseY + ridge * envelope + warp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        if (isAccent) {
          ctx.strokeStyle = i === 7 ? "rgba(0, 215, 127, 0.62)" : "rgba(0, 215, 127, 0.28)";
          ctx.lineWidth = i === 7 ? 1.5 : 1.1;
        } else {
          var alpha = 0.06 + (1 - Math.abs(norm - 0.5) * 1.5) * 0.1;
          ctx.strokeStyle = "rgba(210, 218, 228, " + Math.max(0.05, alpha).toFixed(3) + ")";
          ctx.lineWidth = 1;
        }
        ctx.stroke();
      }

      /* Subtle focal marker along the primary emerald ridge */
      var mx = W * 0.78;
      var mnx = mx / W;
      var mNorm = 7 / (LINES - 1);
      var mBaseY = H * (0.08 + mNorm * 0.82);
      var mEnv = 0.22 + 0.78 * Math.pow(mnx, 1.35);
      var mRidge =
        Math.sin(mnx * 5.2 + t * 0.42 + mNorm * 3.1) * 34 +
        Math.cos(mnx * 9.1 - t * 0.28 + mNorm * 5.4) * 16 +
        Math.sin((mnx * 2.8 - mNorm * 2.2) + t * 0.18) * 24;
      var md2 = (mx - mouse.x) * (mx - mouse.x) + (mBaseY - mouse.y) * (mBaseY - mouse.y);
      var my = mBaseY + mRidge * mEnv + Math.exp(-md2 / 46000) * (mouse.active ? -46 : -18);

      ctx.beginPath();
      ctx.arc(mx, my, 12, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0, 215, 127, 0.38)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#00D77F";
      ctx.fill();
    }

    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      mouse.tx = e.clientX - r.left;
      mouse.ty = e.clientY - r.top;
      mouse.active = true;
    }, { passive: true });

    hero.addEventListener("mouseleave", function () {
      mouse.active = false;
      mouse.tx = W * 0.72;
      mouse.ty = H * 0.45;
    });

    if (typeof window.IntersectionObserver === "function") {
      new window.IntersectionObserver(function (entries) {
        visible = !!(entries[0] && entries[0].isIntersecting);
      }, { threshold: 0.01 }).observe(hero);
    }

    if (typeof window.addEventListener === "function") {
      window.addEventListener("resize", resize, { passive: true });
    }

    resize();
    render();

    if (!REDUCED && typeof window.requestAnimationFrame === "function") {
      (function loop() {
        if (visible) {
          t += 0.014;
          render();
        }
        window.requestAnimationFrame(loop);
      })();
    }
  }

  /* ------------------------------------ PHAROS live failover simulator --- */
  var swarmStarted = false;

  function ensureSwarmCanvas() {
    if (swarmStarted) return;
    var canvas = document.querySelector('[data-slot="swarm-canvas"]');
    if (!canvas || typeof canvas.getContext !== "function") return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    swarmStarted = true;

    var metricEl = document.querySelector('[data-slot="pharos-metric"]');
    var dropBtn = document.querySelector('[data-slot="sim-drop"]');
    var resetBtn = document.querySelector('[data-slot="sim-reset"]');

    var W = canvas.width;
    var H = canvas.height;
    var SHORE = { x: 48, y: 205 };

    var CABLES = [
      [{ x: 20, y: 125 }, { x: 220, y: 155 }, { x: 430, y: 132 }, { x: 620, y: 162 }],
      [{ x: 20, y: 278 }, { x: 240, y: 248 }, { x: 460, y: 282 }, { x: 620, y: 245 }]
    ];

    var STATIONS = [
      { id: "USV-01", sx: 185, sy: 148, role: "PICKET" },
      { id: "USV-02", sx: 425, sy: 138, role: "PATROL" },
      { id: "USV-03", sx: 295, sy: 200, role: "RELAY" },
      { id: "USV-04", sx: 215, sy: 255, role: "PICKET" },
      { id: "USV-05", sx: 485, sy: 268, role: "PATROL" }
    ];

    var boats = [];
    var ship = { x: 365, y: 40, vy: 0.38 };
    var t = 0;
    var electionFlash = 0;

    function activeRelay() {
      for (var i = 0; i < boats.length; i++) {
        if (boats[i].alive && boats[i].role === "RELAY") return boats[i];
      }
      return null;
    }

    function updateStatus(banner) {
      if (!metricEl) return;
      var aliveCount = boats.filter(function (b) { return b.alive; }).length;
      var relay = activeRelay();
      metricEl.textContent = banner || (aliveCount + "/5 ACTIVE · RELAY: " + (relay ? relay.id : "NONE"));
    }

    function initBoats() {
      boats = STATIONS.map(function (st, i) {
        return {
          id: st.id,
          x: st.sx + (i % 2 ? 12 : -10),
          y: st.sy + (i % 3 ? -8 : 10),
          tx: st.sx,
          ty: st.sy,
          role: st.role,
          alive: true,
          phase: i * 1.35
        };
      });
      ship = { x: 365, y: 40, vy: 0.38 };
      electionFlash = 0;
      updateStatus();
    }

    function dropRelay() {
      var relay = activeRelay();
      if (!relay) { initBoats(); return; }
      relay.alive = false;
      relay.role = "OFFLINE";

      var candidates = boats.filter(function (b) { return b.alive; });
      if (candidates.length) {
        candidates.sort(function (a, b) {
          return Math.hypot(a.x - 295, a.y - 200) - Math.hypot(b.x - 295, b.y - 200);
        });
        var next = candidates[0];
        next.role = "RELAY";
        next.tx = 295;
        next.ty = 200;
        electionFlash = 90;
        updateStatus("FAILOVER · " + next.id + " ELECTED RELAY");
      } else {
        updateStatus("ALL VESSELS OFFLINE");
      }
      if (REDUCED) drawFrame();
    }

    function drawPoly(pts, stroke, width, dash) {
      ctx.save();
      ctx.beginPath();
      pts.forEach(function (p, i) {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      if (dash) ctx.setLineDash(dash);
      ctx.stroke();
      ctx.restore();
    }

    function step() {
      t += 0.016;
      if (electionFlash > 0) {
        electionFlash--;
        if (electionFlash === 0) updateStatus();
      }
      ship.y += ship.vy;
      if (ship.y > H + 30) ship.y = -30;

      boats.forEach(function (b) {
        if (!b.alive) return;
        var goalX = b.tx + Math.sin(t * 0.7 + b.phase) * 14;
        var goalY = b.ty + Math.cos(t * 0.55 + b.phase) * 10;
        b.x += (goalX - b.x) * 0.045;
        b.y += (goalY - b.y) * 0.045;
      });
    }

    function drawFrame() {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(180, 187, 198, 0.07)";
      ctx.lineWidth = 1;
      for (var gx = 40; gx < W; gx += 60) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (var gy = 40; gy < H; gy += 50) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      ctx.fillStyle = "rgba(95, 212, 157, 0.035)";
      ctx.fillRect(322, 0, 86, H);
      drawPoly([{ x: 322, y: 0 }, { x: 322, y: H }], "rgba(95, 212, 157, 0.18)", 1, [4, 6]);
      drawPoly([{ x: 408, y: 0 }, { x: 408, y: H }], "rgba(95, 212, 157, 0.18)", 1, [4, 6]);

      CABLES.forEach(function (cable) { drawPoly(cable, "rgba(0, 215, 127, 0.45)", 2); });

      ctx.fillStyle = "#B4BBC6";
      ctx.fillRect(SHORE.x - 5, SHORE.y - 5, 10, 10);
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText("SHORE", SHORE.x - 14, SHORE.y + 20);

      var relay = activeRelay();
      if (relay) {
        drawPoly([SHORE, relay], "rgba(95, 212, 157, 0.55)", 1.5, [5, 5]);
        boats.forEach(function (b) {
          if (!b.alive || b === relay) return;
          drawPoly([relay, b], "rgba(180, 187, 198, 0.28)", 1, [3, 4]);
        });
      }

      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.beginPath();
      ctx.moveTo(0, 9); ctx.lineTo(-5, -7); ctx.lineTo(5, -7); ctx.closePath();
      ctx.fillStyle = "#F2AC57";
      ctx.fill();
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.fillText("AIS VESSEL", 10, 3);
      ctx.restore();

      boats.forEach(function (b) {
        if (!b.alive) {
          ctx.strokeStyle = "rgba(180, 187, 198, 0.35)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(b.x - 5, b.y - 5); ctx.lineTo(b.x + 5, b.y + 5);
          ctx.moveTo(b.x + 5, b.y - 5); ctx.lineTo(b.x - 5, b.y + 5);
          ctx.stroke();
          ctx.font = '500 9px "JetBrains Mono", monospace';
          ctx.fillStyle = "rgba(180, 187, 198, 0.5)";
          ctx.fillText(b.id + " OFF", b.x + 9, b.y + 3);
          return;
        }

        var isRelay = b.role === "RELAY";
        ctx.beginPath();
        ctx.arc(b.tx, b.ty, isRelay ? 26 : 19, 0, Math.PI * 2);
        ctx.strokeStyle = isRelay ? "rgba(0, 215, 127, 0.55)" : "rgba(180, 187, 198, 0.22)";
        ctx.lineWidth = 1;
        ctx.stroke();

        if (isRelay && electionFlash > 0) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, 12 + (90 - electionFlash) * 0.4, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(0, 215, 127, " + (electionFlash / 90).toFixed(2) + ")";
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(b.x, b.y, isRelay ? 6 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = isRelay ? "#00D77F" : "#DDE2EA";
        ctx.fill();

        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = "#F6F7F8";
        ctx.fillText(b.id + (isRelay ? " [RELAY]" : ""), b.x + 10, b.y + 3);
      });

      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillStyle = "rgba(180, 187, 198, 0.72)";
      ctx.fillText("GREAT BELT · 55.3°N 10.9°E · TIDE 1.2 KT", 14, H - 14);
    }

    initBoats();
    drawFrame();

    if (dropBtn) dropBtn.addEventListener("click", dropRelay);
    if (resetBtn) resetBtn.addEventListener("click", function () { initBoats(); drawFrame(); });

    if (!REDUCED && typeof window.requestAnimationFrame === "function") {
      (function loop() {
        if (!canvas.hidden) {
          step();
          drawFrame();
        }
        window.requestAnimationFrame(loop);
      })();
    }
  }

  /* ------------------------------------ Cinema Work Theater switcher --- */
  function wireTheater() {
    var nav = document.querySelector('[data-slot="theater-nav"]');
    var pill = document.querySelector('[data-slot="theater-pill"]');
    if (!nav) return;

    var tabs = nav.querySelectorAll("[data-case-tab]");
    var panels = document.querySelectorAll("[data-case-panel]");

    function movePill(btn) {
      if (!pill || !btn || typeof btn.offsetLeft !== "number") return;
      nav.classList.add("has-pill");
      pill.style.width = btn.offsetWidth + "px";
      pill.style.transform = "translateX(" + btn.offsetLeft + "px)";
    }

    function activate(id) {
      Array.prototype.forEach.call(tabs, function (t) {
        var on = t.getAttribute("data-case-tab") === id;
        t.setAttribute("aria-selected", String(on));
        if (on) movePill(t);
      });
      Array.prototype.forEach.call(panels, function (p) {
        p.hidden = p.getAttribute("data-case-panel") !== id;
      });
    }

    nav.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-case-tab]");
      if (!btn) return;
      activate(btn.getAttribute("data-case-tab"));
    });

    if (tabs.length) {
      movePill(tabs[0]);
      if (typeof window.addEventListener === "function") {
        window.addEventListener("resize", function () {
          var active = nav.querySelector('[aria-selected="true"]');
          if (active) movePill(active);
        }, { passive: true });
      }
    }
  }

  /* -------------------------------------- interactive media galleries --- */
  function wireGalleries() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-gallery]"), function (box) {
      var img = box.querySelector(".stage-card__img");
      var canvas = box.querySelector(".stage-card__canvas");
      var controls = box.querySelector('[data-slot="sim-controls"]');
      var cap = box.querySelector(".stage-card__caption");
      var metric = box.querySelector(".stage-card__metric");
      var tabs = box.querySelectorAll(".stage-card__tab");
      if (!tabs.length) return;

      box.addEventListener("click", function (event) {
        var btn = event.target.closest(".stage-card__tab");
        if (!btn) return;
        Array.prototype.forEach.call(tabs, function (b) {
          b.setAttribute("aria-selected", String(b === btn));
        });

        var mode = btn.getAttribute("data-mode");
        if (mode === "sim" && canvas) {
          if (img) img.hidden = true;
          canvas.hidden = false;
          if (controls) controls.hidden = false;
          ensureSwarmCanvas();
        } else {
          if (canvas) canvas.hidden = true;
          if (controls) controls.hidden = true;
          if (img) {
            img.hidden = false;
            var src = btn.getAttribute("data-src");
            if (src && img.getAttribute("src") !== src) {
              img.classList.add("is-swapping");
              window.setTimeout(function () {
                img.setAttribute("src", src);
                var alt = btn.getAttribute("data-alt");
                if (alt) img.setAttribute("alt", alt);
                img.classList.remove("is-swapping");
              }, 110);
            }
          }
        }
        if (cap && btn.getAttribute("data-caption")) cap.textContent = btn.getAttribute("data-caption");
        if (metric && btn.getAttribute("data-metric")) metric.textContent = btn.getAttribute("data-metric");
      });
    });
  }

  /* --------------------------------------------------- inquiry routing --- */
  function wireInquiryLinks() {
    var select = document.querySelector('[data-slot="inquiry-select"]');
    var nameInput = document.getElementById("name");
    var MAP = {
      partnership: "Sponsorship & partnership",
      prototype: "Paid prototype (2-4 weeks)"
    };

    Array.prototype.forEach.call(document.querySelectorAll("[data-inquiry]"), function (link) {
      link.addEventListener("click", function () {
        var key = link.getAttribute("data-inquiry");
        if (select && MAP[key]) select.value = MAP[key];
        if (nameInput) {
          window.setTimeout(function () {
            try { nameInput.focus({ preventScroll: true }); } catch (e) {}
          }, 300);
        }
      });
    });
  }

  /* ------------------------------------------------------- contact form --- */
  function wireContactForm() {
    var form = document.querySelector('[data-slot="contact-form"]');
    if (!form) return;

    var redirectInput = form.querySelector('[data-slot="form-redirect"]');
    if (redirectInput && window.location && /^https?:/.test(window.location.protocol)) {
      var base = window.location.origin + window.location.pathname.replace(/[^/]*$/, "");
      redirectInput.value = base + "thanks.html";
    }

    form.addEventListener("submit", function (event) {
      var ct = config.contact || {};
      if (ct.accessKey && ct.endpoint) return;
      event.preventDefault();
      var status = form.querySelector('[data-slot="form-status"]');
      if (!status) return;
      status.hidden = false;
      status.className = "form-status form-status--error";
      status.textContent = "The contact form is not connected yet. Please email " + (ct.email || "elysassecret@gmail.com") + " directly.";
    });
  }

  /* --------------------------------------------------- leaderboard tabs --- */
  var MEDALS = { "1": "gold", "2": "silver", "3": "bronze" };

  function renderBoard(id) {
    var mount = document.querySelector('[data-slot="board-table"]');
    var cfg = config.board || {};
    var board = (cfg.boards || {})[id];
    if (!mount || !board) return;

    var cols = cfg.columns || [];
    var head =
      "<tr>" +
      '<th scope="col" class="board__rank">Rank</th>' +
      '<th scope="col">Team</th>' +
      cols.map(function (col) {
        return '<th scope="col" class="board__score">' + esc(col) + "</th>";
      }).join("") +
      '<th scope="col" class="board__score">Total</th>' +
      "</tr>";

    var body = board.rows.map(function (row) {
      var cls = "board__row" + (row.highlight ? " board__row--us" : "");
      return (
        '<tr class="' + cls + '">' +
        '<td class="board__rank' + (MEDALS[row.place] ? " board__rank--" + MEDALS[row.place] : "") + '">' + esc(row.place) + "</td>" +
        '<th scope="row" class="board__team">' + esc(row.name) + "<small>" + esc(row.org) + "</small></th>" +
        row.cells.map(function (cell) {
          return (
            '<td class="board__score">' +
            '<span class="board__points">' + esc(cell.points) + "</span>" +
            '<small class="board__raw">raw ' + esc(cell.raw) + "</small>" +
            "</td>"
          );
        }).join("") +
        '<td class="board__score board__total">' + esc(row.total) + "</td>" +
        "</tr>"
      );
    }).join("");

    mount.innerHTML =
      '<p class="board__caption">' + esc(board.caption) + "</p>" +
      '<div class="board__scroll"><table class="board__table" id="board-table"><thead>' +
      head + "</thead><tbody>" + body + "</tbody></table></div>";
  }

  function wireBoard() {
    var tabsEl = document.querySelector('[data-slot="board-tabs"]');
    if (!tabsEl || !config.board) return;

    tabsEl.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-board]");
      if (!btn) return;
      var id = btn.getAttribute("data-board");
      Array.prototype.forEach.call(tabsEl.querySelectorAll("[data-board]"), function (b) {
        b.setAttribute("aria-selected", String(b === btn));
      });
      renderBoard(id);
    });
  }

  /* -------------------------------------------- score progression chart --- */
  function niceStep(range) {
    var raw = range / 5;
    if (!(raw > 0)) return 1;
    var mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var norm = raw / mag;
    var mult = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
    return mult * mag;
  }

  function fmtAxis(v) {
    var s = v.toFixed(4);
    if (s.indexOf(".") !== -1) s = s.replace(/0+$/, "").replace(/\.$/, "");
    return s;
  }

  function drawCurveSvg(svg, task, runCfg, width, height, animate) {
    var pts = task.points || [];
    if (!svg || !pts.length) return;
    var PAD = { t: 30, r: 28, b: 32, l: 64 };

    var values = pts.map(function (p) { return p.value; });
    var max = Math.max.apply(null, values);
    var min = Math.min.apply(null, values);
    var step = niceStep(max - min || Math.abs(max) || 1);
    var lo = Math.floor(min / step) * step;
    var hi = Math.ceil(max / step) * step;
    if (hi === lo) hi = lo + step;

    var x = function (i) {
      return pts.length === 1 ? PAD.l : PAD.l + (i * (width - PAD.l - PAD.r)) / (pts.length - 1);
    };
    var y = function (v) {
      return height - PAD.b - ((v - lo) / (hi - lo)) * (height - PAD.t - PAD.b);
    };

    var grid = "";
    var steps = Math.round((hi - lo) / step);
    for (var k = 0; k <= steps; k++) {
      var v = lo + k * step;
      var gy = y(v).toFixed(1);
      grid +=
        '<line class="run__gridline" x1="' + PAD.l + '" x2="' + (width - PAD.r) +
        '" y1="' + gy + '" y2="' + gy + '"/>' +
        '<text class="run__axis" x="' + (PAD.l - 10) + '" y="' + gy +
        '" text-anchor="end" dominant-baseline="middle">' + fmtAxis(v) + "</text>";
    }

    var segs = "";
    for (var s = 1; s < pts.length; s++) {
      var x1 = x(s - 1), y1 = y(pts[s - 1].value);
      var x2 = x(s), y2 = y(pts[s].value);
      var len = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) + 2;
      var segAuthor = (pts[s - 1].author && pts[s - 1].author === pts[s].author) ? pts[s].author : null;
      var animAttr = (animate && !REDUCED)
        ? ' class="run__seg run__seg--anim' + (segAuthor ? " run__by-" + esc(segAuthor) : "") +
          '" stroke-dasharray="' + len + '" stroke-dashoffset="' + len + '" style="animation-delay:' + ((s - 1) * 35) + 'ms"'
        : ' class="run__seg' + (segAuthor ? " run__by-" + esc(segAuthor) : "") + '"';
      segs +=
        "<path" + animAttr + ' d="M' + x1.toFixed(1) + " " + y1.toFixed(1) +
        " L" + x2.toFixed(1) + " " + y2.toFixed(1) + '"/>';
    }

    var marks = "";
    pts.forEach(function (p, i) {
      var px = x(i).toFixed(1);
      var py = y(p.value).toFixed(1);
      var cls = p.kind === "evaluated" ? "run__dot--evaluated" : p.kind === "validation" ? "run__dot--validation" : "run__dot--local";
      var by = p.author ? " run__by-" + esc(p.author) : "";
      var anchor = i === 0 ? "start" : i === pts.length - 1 ? "end" : "middle";
      var lx = x(i) + (i === 0 ? 8 : i === pts.length - 1 ? -8 : 0);
      var who = p.author ? ((runCfg.authors || {})[p.author] || "") : "";
      var tip = (who ? who + ": " : "") + p.label + (p.note ? " — " + p.note : "");

      marks +=
        '<circle class="run__hit" cx="' + px + '" cy="' + py + '" r="22" data-i="' + i + '" data-px="' + px + '"></circle>' +
        '<circle class="run__dot ' + cls + by + '" cx="' + px + '" cy="' + py +
        '" r="4.5" data-i="' + i + '" style="cursor:pointer"><title>' + esc(tip) + "</title></circle>" +
        '<text class="run__value' + by + '" x="' + lx.toFixed(1) + '" y="' +
        (y(p.value) - 13).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(p.value) + "</text>";
    });

    svg.innerHTML =
      '<title id="run-svg-title">Score progression — ' + esc(task.label) + "</title>" +
      '<desc id="run-svg-desc">' + esc(task.sub) + "</desc>" +
      '<g class="run__grid">' + grid + "</g>" +
      '<line class="run__crosshair" x1="0" x2="0" y1="' + PAD.t + '" y2="' + (height - PAD.b) + '" hidden></line>' +
      '<g class="run__segs">' + segs + "</g>" +
      '<g class="run__marks">' + marks + "</g>";
  }

  function renderRunTask(taskId) {
    var runCfg = config.run || {};
    var tasks = runCfg.tasks || [];
    var task = tasks.filter(function (x) { return x.id === taskId; })[0] || tasks[0];
    if (!task) return;

    var subEl = document.querySelector('[data-slot="run-task-sub"]');
    if (subEl) subEl.textContent = task.sub;

    var svg = document.querySelector('[data-slot="run-svg"]');
    var pts = task.points || [];
    if (svg && pts.length) {
      drawCurveSvg(svg, task, runCfg, 800, 340, true);

      var noteEl = document.querySelector('[data-slot="run-note"]');
      if (noteEl) {
        noteEl.hidden = true;
        noteEl.textContent = "";
        Array.prototype.forEach.call(svg.querySelectorAll(".run__dot"), function (dot) {
          dot.addEventListener("click", function () {
            var idx = parseInt(dot.getAttribute("data-i"), 10);
            var pt = pts[idx];
            if (!pt) return;
            var author = pt.author ? ((runCfg.authors || {})[pt.author] || "") : "";
            noteEl.textContent = (author ? author + ": " : "") + pt.label + ". " + pt.note;
            noteEl.hidden = false;
          });
        });
      }
    }

    var legendEl = document.querySelector('[data-slot="run-legend"]');
    if (legendEl) {
      legendEl.innerHTML = pts.map(function (p) {
        return (
          '<li class="run__legend-item' + (p.author ? " run__legend-item--marked" : "") + '">' +
          '<span class="run__legend-val">' + esc(p.value) + "</span>" +
          '<span class="run__legend-title">' + esc(p.label) + "</span>" +
          '<span class="run__legend-note">' + esc(p.note) + "</span>" +
          "</li>"
        );
      }).join("");
    }

    var closingEl = document.querySelector('[data-slot="run-closing"]');
    if (closingEl && task.evaluated) {
      closingEl.innerHTML =
        '<p class="run__closing-label">' + esc(task.evaluated.label) + "</p>" +
        '<p class="run__closing-value">' + esc(task.evaluated.value) + "</p>" +
        '<p class="run__closing-note">' + esc(task.evaluated.note) + "</p>";
    }
  }

  function wireRun() {
    var tabsEl = document.querySelector('[data-slot="run-tabs"]');
    var svg = document.querySelector('[data-slot="run-svg"]');
    if (!svg || !config.run) return;

    renderRunTask((config.run.tasks[0] || {}).id || "survival");

    if (tabsEl) {
      tabsEl.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-run-task]");
        if (!btn) return;
        var id = btn.getAttribute("data-run-task");
        Array.prototype.forEach.call(tabsEl.querySelectorAll("[data-run-task]"), function (b) {
          b.setAttribute("aria-selected", String(b === btn));
        });
        renderRunTask(id);
      });
    }
  }

  function wireHomeRun() {
    var svg = document.querySelector('[data-slot="home-run-svg"]');
    var tabsEl = document.querySelector('[data-slot="home-run-tabs"]');
    var capEl = document.querySelector('[data-slot="home-run-caption"]');
    var metEl = document.querySelector('[data-slot="home-run-metric"]');
    var mileEl = document.querySelector('[data-slot="home-run-milestone"]');
    if (!svg || !config.run) return;

    var activeTask = "survival";

    function bindHover(task) {
      var pts = task.points || [];
      var cross = svg.querySelector(".run__crosshair");
      var dots = svg.querySelectorAll(".run__dot");
      var hits = svg.querySelectorAll(".run__hit");

      function focusPoint(idx) {
        var pt = pts[idx];
        if (!pt) return;
        Array.prototype.forEach.call(dots, function (d, j) {
          d.setAttribute("r", j === idx ? "7" : "4.5");
        });
        if (cross && hits[idx]) {
          var px = hits[idx].getAttribute("data-px");
          cross.setAttribute("x1", px);
          cross.setAttribute("x2", px);
          cross.hidden = false;
        }
        if (mileEl) {
          var who = pt.author ? ((config.run.authors || {})[pt.author] || "") + " · " : "";
          mileEl.textContent = pt.value + " · " + who + pt.label + " — " + pt.note;
        }
      }

      Array.prototype.forEach.call(hits, function (h) {
        var idx = parseInt(h.getAttribute("data-i"), 10);
        h.addEventListener("mouseenter", function () { focusPoint(idx); });
        h.addEventListener("click", function () { focusPoint(idx); });
      });
    }

    function show(taskId, animate) {
      activeTask = taskId;
      var tasks = config.run.tasks || [];
      var task = tasks.filter(function (x) { return x.id === taskId; })[0] || tasks[0];
      if (!task) return;
      drawCurveSvg(svg, task, config.run, 800, 320, animate);
      bindHover(task);
      if (capEl && task.evaluated) capEl.textContent = task.evaluated.note;
      if (metEl && task.evaluated) metEl.textContent = "Evaluated: " + task.evaluated.value;
      if (mileEl) mileEl.textContent = "Hover or click any point on the curve to inspect that step.";
    }

    show("survival", false);
    if (!REDUCED && typeof window.IntersectionObserver === "function") {
      var workSec = document.getElementById("work");
      if (workSec) {
        var drawn = false;
        var io = new window.IntersectionObserver(function (entries) {
          if (!drawn && entries[0] && entries[0].isIntersecting) {
            drawn = true;
            show(activeTask, true);
            io.unobserve(workSec);
          }
        }, { threshold: 0.25 });
        io.observe(workSec);
      }
    }

    if (tabsEl) {
      tabsEl.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-home-task]");
        if (!btn) return;
        Array.prototype.forEach.call(tabsEl.querySelectorAll("[data-home-task]"), function (b) {
          b.setAttribute("aria-selected", String(b === btn));
        });
        show(btn.getAttribute("data-home-task"), true);
      });
    }
  }

  /* ------------------------------------ card cursor spotlight & parallax --- */
  function wireSpotlights() {
    if (REDUCED || (window.matchMedia && !window.matchMedia("(pointer: fine)").matches)) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-spotlight]"), function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left).toFixed(1) + "px");
        card.style.setProperty("--my", (e.clientY - r.top).toFixed(1) + "px");
      }, { passive: true });
    });
  }

  function wireParallax() {
    if (REDUCED || typeof window.addEventListener !== "function") return;
    var els = document.querySelectorAll("[data-parallax]");
    if (!els.length) return;
    var ticking = false;

    function update() {
      ticking = false;
      var wide = (window.innerWidth || 0) > 960;
      var vh = window.innerHeight || 900;
      Array.prototype.forEach.call(els, function (el) {
        if (!wide) { el.style.transform = ""; return; }
        var r = el.getBoundingClientRect();
        var center = (r.top + r.height * 0.5 - vh * 0.5) / vh;
        var shift = Math.max(-22, Math.min(22, center * 28));
        el.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0)";
      });
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(update);
        else update();
      }
    }, { passive: true });
  }

  /* ------------------------------- partners animated topographic backdrop --- */
  function wirePartnersField() {
    var canvas = document.querySelector('[data-slot="partners-field"]');
    var sec = document.getElementById("partners");
    if (!canvas || !sec || typeof canvas.getContext !== "function") return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 1440;
    var H = 680;
    var visible = false;
    var t = 0;

    function resize() {
      var r = sec.getBoundingClientRect();
      W = Math.max(320, Math.round(r.width || window.innerWidth || 1440));
      H = Math.max(420, Math.round(r.height || 680));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      var rows = 14;
      for (var i = 0; i < rows; i++) {
        var frac = i / (rows - 1);
        var baseY = H * (0.06 + frac * 0.88);
        ctx.beginPath();
        for (var x = 0; x <= W + 24; x += 24) {
          var nx = x / W;
          var y = baseY +
            Math.sin(nx * 4.5 + t * 0.4 + frac * 3.2) * 24 +
            Math.cos(nx * 7.8 - t * 0.25 + frac * 4.1) * 10;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(10, 11, 13, 0.085)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    if (typeof window.IntersectionObserver === "function") {
      new window.IntersectionObserver(function (entries) {
        visible = !!(entries[0] && entries[0].isIntersecting);
      }, { threshold: 0.01 }).observe(sec);
    }

    if (typeof window.addEventListener === "function") {
      window.addEventListener("resize", resize, { passive: true });
    }

    resize();
    draw();

    if (!REDUCED && typeof window.requestAnimationFrame === "function") {
      (function loop() {
        if (visible) {
          t += 0.012;
          draw();
        }
        window.requestAnimationFrame(loop);
      })();
    }
  }

  /* --------------------------------------------------- one-click copy mail --- */
  function wireCopyEmail() {
    var btn = document.querySelector('[data-slot="copy-email"]');
    if (!btn) return;
    btn.addEventListener("click", function () {
      var addr = btn.getAttribute("data-copy") || "elysassecret@gmail.com";
      var done = function () {
        btn.textContent = "Copied";
        btn.classList.add("is-copied");
        window.setTimeout(function () {
          btn.textContent = "Copy";
          btn.classList.remove("is-copied");
        }, 1800);
      };
      if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(addr).then(done, done);
      } else {
        done();
      }
    });
  }

  /* ------------------------------- scroll-driven architectural sheet curve --- */
  function wireSheetTransitions() {
    if (REDUCED || typeof window.addEventListener !== "function") return;
    var sheets = document.querySelectorAll("[data-sheet]");
    if (!sheets.length) return;
    var ticking = false;

    function update() {
      ticking = false;
      var vh = window.innerHeight || 900;
      Array.prototype.forEach.call(sheets, function (el) {
        var top = el.getBoundingClientRect().top;
        /* Progress 0 when approaching bottom of viewport -> 1 when top nears upper third */
        var p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.85)));
        var radius = Math.round(38 - p * 22);
        el.style.setProperty("--sheet-r", radius + "px");
      });
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(update);
        else update();
      }
    }, { passive: true });
    update();
  }

  function boot() {
    syncYear();
    wireScrollProgress();
    wireReveals();
    wireMagnetic();
    wireSpotlights();
    wireParallax();
    wireSheetTransitions();
    wireHeroField();
    wirePartnersField();
    wireTheater();
    wireGalleries();
    wireHomeRun();
    wireCopyEmail();
    wireInquiryLinks();
    wireContactForm();
    wireBoard();
    wireRun();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
