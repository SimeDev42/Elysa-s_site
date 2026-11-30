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

    var targets = Array.prototype.slice.call(document.querySelectorAll("[data-reveal], [data-scroll-line]"));
    var pending = [];

    function showTarget(el) {
      if (!el || !el.classList || el.classList.contains("is-in")) return;
      el.classList.add("is-in");
      Array.prototype.forEach.call(el.querySelectorAll("[data-count]"), function (c) {
        if (!c.getAttribute("data-counted")) {
          c.setAttribute("data-counted", "1");
          animateCount(c);
        }
      });
    }

    var io = new window.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var host = entry.target;
        var child = host._revealChild || host;
        showTarget(child);
        io.unobserve(host);
      });
    }, { threshold: 0, rootMargin: "0px 0px -2% 0px" });

    targets.forEach(function (el) {
      /* Never observe a child translated outside an overflow:hidden .reveal-mask:
         observe the unclipped parent .reveal-mask wrapper instead. */
      var host = (el.hasAttribute("data-scroll-line") && el.parentElement) ? el.parentElement : el;
      host._revealChild = el;
      pending.push({ host: host, el: el });
      io.observe(host);
    });

    /* Belt-and-suspenders sweep so fast anchor jumps never leave any heading hidden */
    function sweepVisible() {
      var vh = window.innerHeight || 900;
      pending = pending.filter(function (item) {
        if (item.el.classList && item.el.classList.contains("is-in")) return false;
        var r = item.host.getBoundingClientRect();
        if (r.top <= vh * 0.98 && r.bottom >= 0) {
          showTarget(item.el);
          io.unobserve(item.host);
          return false;
        }
        return true;
      });
    }

    if (typeof window.addEventListener === "function") {
      window.addEventListener("scroll", sweepVisible, { passive: true });
      window.addEventListener("hashchange", sweepVisible, { passive: true });
    }
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(sweepVisible);
    } else {
      sweepVisible();
    }
  }

  /* -------------------------------------------- spring magnetic buttons --- */
  function wireMagnetic() {
    if (REDUCED || (window.matchMedia && !window.matchMedia("(pointer: fine)").matches)) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-magnetic]"), function (btn) {
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;

      function step() {
        cx += (tx - cx) * 0.18;
        cy += (ty - cy) * 0.18;
        if (Math.abs(tx - cx) < 0.08 && Math.abs(ty - cy) < 0.08) {
          cx = tx;
          cy = ty;
          btn.style.transform = (cx === 0 && cy === 0)
            ? ""
            : "translate3d(" + cx.toFixed(2) + "px," + cy.toFixed(2) + "px,0)";
          raf = 0;
          return;
        }
        btn.style.transform = "translate3d(" + cx.toFixed(2) + "px," + cy.toFixed(2) + "px,0)";
        raf = window.requestAnimationFrame(step);
      }

      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 11;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 8;
        if (!raf && typeof window.requestAnimationFrame === "function") {
          raf = window.requestAnimationFrame(step);
        }
      });

      btn.addEventListener("mouseleave", function () {
        tx = 0;
        ty = 0;
        if (!raf && typeof window.requestAnimationFrame === "function") {
          raf = window.requestAnimationFrame(step);
        } else if (!raf) {
          btn.style.transform = "";
        }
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
    var rail = document.querySelector('[data-slot="theater-rail"]');
    var viewport = document.querySelector('[data-slot="theater-viewport"]');
    var prevBtn = document.querySelector('[data-slot="theater-prev"]');
    var nextBtn = document.querySelector('[data-slot="theater-next"]');
    var countEl = document.querySelector('[data-slot="theater-count"]');
    if (!nav) return;

    var tabs = Array.prototype.slice.call(nav.querySelectorAll("[data-case-tab]"));
    var panels = document.querySelectorAll("[data-case-panel]");
    var activeIndex = 0;
    var scrollRaf = 0;

    function syncFades() {
      if (!rail || !viewport || !rail.classList) return;
      var maxScroll = Math.max(0, (viewport.scrollWidth || 0) - (viewport.clientWidth || 0));
      var left = viewport.scrollLeft || 0;
      rail.classList.toggle("is-can-left", left > 4);
      rail.classList.toggle("is-can-right", maxScroll - left > 4);
    }

    function syncControls() {
      if (prevBtn) prevBtn.disabled = activeIndex <= 0;
      if (nextBtn) nextBtn.disabled = !tabs.length || activeIndex >= tabs.length - 1;
      if (countEl && tabs.length) countEl.textContent = (activeIndex + 1) + " / " + tabs.length;
    }

    function animateScrollLeft(target, instant) {
      if (!viewport || typeof viewport.scrollLeft !== "number") return;
      if (scrollRaf && typeof window.cancelAnimationFrame === "function") {
        window.cancelAnimationFrame(scrollRaf);
        scrollRaf = 0;
      }
      var maxScroll = Math.max(0, (viewport.scrollWidth || 0) - (viewport.clientWidth || 0));
      var clamped = Math.max(0, Math.min(maxScroll, target));
      if (instant || REDUCED || typeof window.requestAnimationFrame !== "function") {
        viewport.scrollLeft = clamped;
        syncFades();
        return;
      }
      var start = viewport.scrollLeft;
      var diff = clamped - start;
      if (Math.abs(diff) < 1) {
        viewport.scrollLeft = clamped;
        syncFades();
        return;
      }
      var t0 = null;
      var dur = 460;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur);
        var eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        viewport.scrollLeft = start + diff * eased;
        syncFades();
        if (p < 1) scrollRaf = window.requestAnimationFrame(step);
        else scrollRaf = 0;
      }
      scrollRaf = window.requestAnimationFrame(step);
    }

    function centerTab(btn, instant) {
      if (!viewport || !btn || typeof btn.offsetLeft !== "number") return;
      var target = btn.offsetLeft - (viewport.clientWidth - btn.offsetWidth) / 2;
      animateScrollLeft(target, instant);
    }

    function movePill(btn, instant) {
      if (!pill || !btn || typeof btn.offsetLeft !== "number") return;
      nav.classList.add("has-pill");
      if (instant && pill.style) pill.style.transition = "none";
      pill.style.width = btn.offsetWidth + "px";
      pill.style.height = btn.offsetHeight + "px";
      pill.style.transform = "translate3d(" + btn.offsetLeft + "px," + (btn.offsetTop || 0) + "px,0)";
      if (instant && pill.style) {
        void pill.offsetWidth;
        pill.style.transition = "";
      }
    }

    function activate(id, instant) {
      tabs.forEach(function (t, i) {
        var on = t.getAttribute("data-case-tab") === id;
        t.setAttribute("aria-selected", String(on));
        if (on) {
          activeIndex = i;
          movePill(t, !!instant);
          centerTab(t, !!instant);
        }
      });
      Array.prototype.forEach.call(panels, function (p) {
        var on = p.getAttribute("data-case-panel") === id;
        if (p.classList) p.classList.toggle("is-active", on);
        p.setAttribute("aria-hidden", String(!on));
        if (on) {
          p.removeAttribute("inert");
          p.inert = false;
        } else {
          p.setAttribute("inert", "");
          p.inert = true;
        }
      });
      syncControls();
    }

    nav.addEventListener("click", function (event) {
      var btn = event.target.closest ? event.target.closest("[data-case-tab]") : null;
      if (!btn) return;
      activate(btn.getAttribute("data-case-tab"), false);
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        if (activeIndex > 0) activate(tabs[activeIndex - 1].getAttribute("data-case-tab"), false);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (activeIndex < tabs.length - 1) activate(tabs[activeIndex + 1].getAttribute("data-case-tab"), false);
      });
    }

    if (viewport) {
      viewport.addEventListener("scroll", syncFades, { passive: true });
    }

    if (tabs.length) {
      var syncTheaterPill = function () {
        var active = tabs[activeIndex] || tabs[0];
        if (active) movePill(active, true);
        syncFades();
      };
      syncControls();
      syncTheaterPill();
      if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
        document.fonts.ready.then(syncTheaterPill);
      }
      if (typeof window.addEventListener === "function") {
        window.addEventListener("load", syncTheaterPill);
        window.addEventListener("resize", syncTheaterPill, { passive: true });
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

  /* ---------------------------------- inquiry routing & animated topic rail --- */
  function wireInquiryLinks() {
    var select = document.querySelector('[data-slot="inquiry-select"]');
    var topicField = document.querySelector('[data-slot="topic-field"]');
    var form = document.querySelector('[data-slot="contact-form"]');
    var rail = document.querySelector('[data-slot="topic-rail"]');
    var viewport = document.querySelector('[data-slot="topic-viewport"]');
    var track = document.querySelector('[data-slot="topic-track"]');
    var pill = document.querySelector('[data-slot="topic-pill"]');
    var prevBtn = document.querySelector('[data-slot="topic-prev"]');
    var nextBtn = document.querySelector('[data-slot="topic-next"]');
    var messageInput = document.getElementById("message");
    var nameInput = document.getElementById("name");

    var options = track ? Array.prototype.slice.call(track.querySelectorAll("[data-topic-value]")) : [];

    var MAP = {
      partnership: {
        value: "Sponsorship & partnership",
        placeholder: "Tell us about your company and how you'd like to partner with the team."
      },
      compute: {
        value: "Compute funding",
        placeholder: "Tell us about GPU credits, compute sponsorship, or hardware support."
      },
      projects: {
        value: "Partner projects",
        placeholder: "Tell us about the data, simulation, or computer vision project you have in mind."
      },
      travel: {
        value: "Travel support",
        placeholder: "Tell us about supporting our competition travel to upcoming Nordic and European events."
      },
      prototype: {
        value: "Paid prototype (2-4 weeks)",
        placeholder: "Tell us what AI proof of concept you want built in 2 to 4 weeks."
      }
    };

    var PLACEHOLDER_BY_VALUE = {
      "Sponsorship & partnership": MAP.partnership.placeholder,
      "Compute funding": MAP.compute.placeholder,
      "Partner projects": MAP.projects.placeholder,
      "Travel support": MAP.travel.placeholder,
      "Paid prototype (2-4 weeks)": MAP.prototype.placeholder,
      "Talent / recruiting": "Tell us about the student worker role, internship, or engineering team.",
      "General inquiry": "What are you working on?"
    };

    var activeIndex = 0;
    var scrollRaf = 0;
    var arrivalTimer = null;
    var clearTimer = null;

    function syncFades() {
      if (!rail || !viewport || !rail.classList) return;
      var maxScroll = Math.max(0, (viewport.scrollWidth || 0) - (viewport.clientWidth || 0));
      var left = viewport.scrollLeft || 0;
      rail.classList.toggle("is-can-left", left > 4);
      rail.classList.toggle("is-can-right", maxScroll - left > 4);
    }

    function syncArrows() {
      if (prevBtn) prevBtn.disabled = activeIndex <= 0;
      if (nextBtn) nextBtn.disabled = !options.length || activeIndex >= options.length - 1;
    }

    function movePill(btn, instant) {
      if (!pill || !track || !btn || typeof btn.offsetLeft !== "number") return;
      if (track.classList) track.classList.add("has-pill");
      if (instant && pill.style) pill.style.transition = "none";
      pill.style.width = btn.offsetWidth + "px";
      pill.style.transform = "translateX(" + btn.offsetLeft + "px)";
      if (instant && pill.style) {
        void pill.offsetWidth;
        pill.style.transition = "";
      }
    }

    function animateScrollLeft(target, instant) {
      if (!viewport || typeof viewport.scrollLeft !== "number") return;
      if (scrollRaf && typeof window.cancelAnimationFrame === "function") {
        window.cancelAnimationFrame(scrollRaf);
        scrollRaf = 0;
      }
      var maxScroll = Math.max(0, (viewport.scrollWidth || 0) - (viewport.clientWidth || 0));
      var clamped = Math.max(0, Math.min(maxScroll, target));
      if (instant || REDUCED || typeof window.requestAnimationFrame !== "function") {
        viewport.scrollLeft = clamped;
        syncFades();
        return;
      }
      var start = viewport.scrollLeft;
      var diff = clamped - start;
      if (Math.abs(diff) < 1) {
        viewport.scrollLeft = clamped;
        syncFades();
        return;
      }
      var t0 = null;
      var dur = 480;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur);
        var eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        viewport.scrollLeft = start + diff * eased;
        syncFades();
        if (p < 1) {
          scrollRaf = window.requestAnimationFrame(step);
        } else {
          scrollRaf = 0;
        }
      }
      scrollRaf = window.requestAnimationFrame(step);
    }

    function centerOption(btn, instant) {
      if (!viewport || !btn || typeof btn.offsetLeft !== "number") return;
      var target = btn.offsetLeft - (viewport.clientWidth - btn.offsetWidth) / 2;
      animateScrollLeft(target, instant);
    }

    function triggerHighlight() {
      if (topicField && topicField.classList) {
        topicField.classList.remove("is-highlighted");
        void topicField.offsetWidth;
        topicField.classList.add("is-highlighted");
      }
      if (form && form.classList) {
        form.classList.add("is-highlighted");
      }
      if (clearTimer && typeof window.clearTimeout === "function") window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(function () {
        if (topicField && topicField.classList) topicField.classList.remove("is-highlighted");
        if (form && form.classList) form.classList.remove("is-highlighted");
      }, 2200);
    }

    function selectByIndex(idx, opts) {
      opts = opts || {};
      if (!options.length) return;
      var clamped = Math.max(0, Math.min(options.length - 1, idx));
      activeIndex = clamped;
      var chosen = options[clamped];
      var val = chosen.getAttribute("data-topic-value");

      options.forEach(function (btn, i) {
        btn.setAttribute("aria-checked", String(i === clamped));
      });
      if (select) select.value = val;
      if (messageInput && PLACEHOLDER_BY_VALUE[val]) {
        messageInput.setAttribute("placeholder", PLACEHOLDER_BY_VALUE[val]);
      }

      movePill(chosen, !!opts.instant);
      centerOption(chosen, !!opts.instant);
      syncArrows();

      if (opts.highlight) triggerHighlight();
    }

    function indexForValue(val) {
      for (var i = 0; i < options.length; i++) {
        if (options[i].getAttribute("data-topic-value") === val) return i;
      }
      return 0;
    }

    if (track) {
      track.addEventListener("click", function (event) {
        var btn = event.target.closest ? event.target.closest("[data-topic-value]") : null;
        if (!btn) return;
        var idx = options.indexOf(btn);
        if (idx !== -1) selectByIndex(idx);
      });

      track.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          selectByIndex(activeIndex + 1);
          if (options[activeIndex]) options[activeIndex].focus();
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          selectByIndex(activeIndex - 1);
          if (options[activeIndex]) options[activeIndex].focus();
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        selectByIndex(activeIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        selectByIndex(activeIndex + 1);
      });
    }

    if (viewport) {
      viewport.addEventListener("scroll", syncFades, { passive: true });
    }

    if (options.length) {
      var syncTopicLayout = function () {
        movePill(options[activeIndex], true);
        syncFades();
      };
      selectByIndex(0, { instant: true });
      syncFades();
      if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
        document.fonts.ready.then(syncTopicLayout);
      }
      if (typeof window.addEventListener === "function") {
        window.addEventListener("load", syncTopicLayout);
        window.addEventListener("resize", syncTopicLayout, { passive: true });
      }
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-inquiry]"), function (link) {
      link.addEventListener("click", function () {
        var key = link.getAttribute("data-inquiry");
        var cfg = MAP[key];
        if (!cfg) return;

        /* Update form value & placeholder immediately for instant submits / tests */
        if (select) select.value = cfg.value;
        if (messageInput) messageInput.setAttribute("placeholder", cfg.placeholder);

        var targetIdx = indexForValue(cfg.value);

        if (arrivalTimer && typeof window.clearTimeout === "function") window.clearTimeout(arrivalTimer);

        /* Animate the horizontal rail right as the smooth scroll lands on #contact
           so the visitor watches the active emerald pill glide to the chosen topic. */
        if (REDUCED || !options.length) {
          selectByIndex(targetIdx, { highlight: true, instant: true });
          return;
        }

        arrivalTimer = window.setTimeout(function () {
          selectByIndex(targetIdx, { highlight: true });
          if (nameInput) {
            try { nameInput.focus({ preventScroll: true }); } catch (e) {}
          }
        }, 460);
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
          if (cross.style) {
            cross.style.transform = "translateX(" + px + "px)";
          } else {
            cross.setAttribute("x1", px);
            cross.setAttribute("x2", px);
          }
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
      if (metEl && task.evaluated) {
        metEl.textContent = "Evaluated: " + task.evaluated.value;
        if (animate && metEl.classList) {
          metEl.classList.remove("is-pop");
          void metEl.offsetWidth;
          metEl.classList.add("is-pop");
        }
      }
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

  /* ------------------------------- partners interactive topographic field --- */
  function wirePartnersField() {
    var canvas = document.querySelector('[data-slot="partners-field"]');
    var sec = document.getElementById("partners");
    if (!canvas || !sec || typeof canvas.getContext !== "function") return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 1440;
    var H = 680;
    var mouse = { x: W * 0.3, y: H * 0.5, tx: W * 0.3, ty: H * 0.5, active: false };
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
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;

      var rows = 15;
      for (var i = 0; i < rows; i++) {
        var frac = i / (rows - 1);
        var baseY = H * (0.06 + frac * 0.88);
        ctx.beginPath();
        for (var x = 0; x <= W + 24; x += 24) {
          var nx = x / W;
          var dx = x - mouse.x;
          var dy = baseY - mouse.y;
          var warp = Math.exp(-(dx * dx + dy * dy) / 52000) * (mouse.active ? -38 : -10);
          var y = baseY +
            Math.sin(nx * 4.5 + t * 0.4 + frac * 3.2) * 24 +
            Math.cos(nx * 7.8 - t * 0.25 + frac * 4.1) * 10 +
            warp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(10, 11, 13, 0.095)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    sec.addEventListener("mousemove", function (e) {
      var r = sec.getBoundingClientRect();
      mouse.tx = e.clientX - r.left;
      mouse.ty = e.clientY - r.top;
      mouse.active = true;
    }, { passive: true });

    sec.addEventListener("mouseleave", function () {
      mouse.active = false;
      mouse.tx = W * 0.3;
      mouse.ty = H * 0.5;
    });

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

  /* ------------------ sticky stacking cards & disappearing depth physics --- */
  function wireSheetTransitions() {
    if (REDUCED || typeof window.addEventListener !== "function") return;
    var main = document.getElementById("main");
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-stack]"));
    var sheets = Array.prototype.slice.call(document.querySelectorAll("[data-sheet]"));
    var footer = document.querySelector(".site-footer");
    if (!cards.length) return;

    var sectionOffsets = {};
    var ticking = false;

    function measureStack() {
      var vh = window.innerHeight || 900;

      cards.forEach(function (card) {
        var h = card.offsetHeight || vh;
        var overflow = h - vh;
        card.style.setProperty("--stick-top", overflow > 0 ? (-overflow) + "px" : "0px");
      });

      if (main) {
        var y = main.offsetTop || 0;
        Array.prototype.forEach.call(main.children, function (child) {
          var mt = 0;
          if (typeof window.getComputedStyle === "function") {
            mt = parseFloat(window.getComputedStyle(child).marginTop) || 0;
          }
          y += mt;
          var topY = Math.max(0, Math.round(y));
          if (child.id) sectionOffsets[child.id] = topY;
          y += child.offsetHeight || 0;
        });
      }
    }

    function nextCoveringLayer(card) {
      var el = card.nextElementSibling;
      while (el) {
        if (el.offsetHeight > 0) return el;
        el = el.nextElementSibling;
      }
      return footer;
    }

    function update() {
      ticking = false;
      var vh = window.innerHeight || 900;

      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var next = nextCoveringLayer(card);
        if (!next) continue;

        var cardRect = card.getBoundingClientRect();
        var nextTop = next.getBoundingClientRect().top;
        var nextMarginTop = typeof window.getComputedStyle === "function"
          ? (parseFloat(window.getComputedStyle(next).marginTop) || 0)
          : 0;
        var baseOverlap = Math.max(0, -nextMarginTop);
        var span = Math.max(1, Math.min(vh, cardRect.height || vh));
        var overlap = Math.max(0, cardRect.bottom - nextTop - baseOverlap);
        var raw = Math.min(1, overlap / span);
        var e = raw * raw * (3 - 2 * raw);

        card.style.setProperty("--stack-scale", (1 - e * 0.075).toFixed(4));
        card.style.setProperty("--stack-opacity", (1 - e * 0.85).toFixed(3));
        card.style.setProperty("--stack-shift", (-e * 28).toFixed(1) + "px");
        card.style.setProperty("--stack-dim", (e * 0.45).toFixed(3));
      }

      sheets.forEach(function (el) {
        var top = el.getBoundingClientRect().top;
        var p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.85)));
        var radius = Math.round(36 - p * 12);
        el.style.setProperty("--sheet-r", radius + "px");
      });
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(update);
        else update();
      }
    }

    /* Reliable native smooth anchor scrolling across sticky stacked cards */
    Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (link) {
      var hash = link.getAttribute("href");
      if (!hash || hash.length < 2) return;
      var targetId = hash.slice(1);
      link.addEventListener("click", function (event) {
        if (!(targetId in sectionOffsets)) return;
        measureStack();
        event.preventDefault();
        window.scrollTo({
          top: sectionOffsets[targetId],
          behavior: REDUCED ? "auto" : "smooth"
        });
      });
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () {
      measureStack();
      update();
    }, { passive: true });
    window.addEventListener("load", function () {
      measureStack();
      update();
    });
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
      document.fonts.ready.then(function () {
        measureStack();
        update();
      });
    }

    measureStack();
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
