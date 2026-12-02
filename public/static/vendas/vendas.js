/* Modelo Vendas — baseado na página do Método LP. */
(function(){
  /* 1. Preservação automática de UTMs / fbclid / src do Instagram para o checkout da Cakto */
  var qs = window.location.search;
  if (qs && qs.length > 1) {
    var incoming = new URLSearchParams(qs);
    document.querySelectorAll("a.js-checkout").forEach(function(a) {
      try {
        var u = new URL(a.href);
        incoming.forEach(function(val, key) {
          if (!u.searchParams.has(key)) u.searchParams.set(key, val);
        });
        a.href = u.toString();
      } catch (_) {}
    });
  }

  /* 2. VAGAS: troque este número manualmente conforme as vendas reais */
  var VG = (window.__LP || {}); var VAGAS = VG.vagas != null ? VG.vagas : 45, TOTAL = VG.total || 100;
  document.querySelectorAll(".vg").forEach(function(e) { e.textContent = VAGAS; });
  var mt = document.getElementById("mt");
  if (mt) mt.style.width = Math.max(8, Math.min(96, Math.round((TOTAL - VAGAS) / TOTAL * 100))) + "%";

  /* 3. Revelação suave no scroll */
  var els = document.querySelectorAll("[data-a]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    els.forEach(function(e) { io.observe(e); });
  } else {
    els.forEach(function(e) { e.classList.add("in"); });
  }

  /* 4. Efeito Spotlight discreto nos cards */
  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".js-spot .card").forEach(function(card) {
      card.addEventListener("mousemove", function(ev) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (ev.clientX - r.left) + "px");
        card.style.setProperty("--my", (ev.clientY - r.top) + "px");
      }, { passive: true });
    });
  }

  /* 5. Player de Vídeo Vertical Customizado */
  var vw = document.getElementById("vw"),
      vd = document.getElementById("vd"),
      unmuteBtn = document.getElementById("unmuteBtn"),
      playBtn = document.getElementById("playBtn"),
      muteBtn = document.getElementById("muteBtn"),
      icoPlay = document.getElementById("icoPlay"),
      icoMute = document.getElementById("icoMute"),
      vidProg = document.getElementById("vidProg"),
      vidBar = document.getElementById("vidBar"),
      reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (vd && unmuteBtn && playBtn && muteBtn) {
    vd.muted = true;
    if (!reducedMotion && "IntersectionObserver" in window) {
      new IntersectionObserver(function(es) {
        es.forEach(function(e) {
          if (e.isIntersecting) {
            var p = vd.play();
            if (p && p.catch) p.catch(function(){});
          } else {
            vd.pause();
          }
        });
      }, { threshold: 0.35 }).observe(vd);
    }

    function syncIcons() {
      if (icoPlay) {
        icoPlay.innerHTML = vd.paused
          ? '<polygon points="6 4 20 12 6 20 6 4"/>'
          : '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>';
      }
      if (icoMute) {
        icoMute.innerHTML = vd.muted
          ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>'
          : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>';
      }
    }

    function activateSound(ev) {
      if (ev) ev.stopPropagation();
      vd.muted = false;
      try { vd.currentTime = 0; } catch (_) {}
      var p = vd.play();
      if (p && p.catch) p.catch(function(){});
      unmuteBtn.classList.add("hidden");
      vw.classList.add("active");
      syncIcons();
    }

    unmuteBtn.addEventListener("click", activateSound);

    vw.addEventListener("click", function(ev) {
      if (ev.target.closest(".vid-hud") || ev.target.closest(".unmute-overlay")) return;
      if (vd.muted) {
        activateSound();
      } else {
        vd.paused ? vd.play() : vd.pause();
        syncIcons();
      }
    });

    playBtn.addEventListener("click", function(ev) {
      ev.stopPropagation();
      vd.paused ? vd.play() : vd.pause();
      syncIcons();
    });

    muteBtn.addEventListener("click", function(ev) {
      ev.stopPropagation();
      vd.muted = !vd.muted;
      if (vd.muted) {
        unmuteBtn.classList.remove("hidden");
      } else {
        unmuteBtn.classList.add("hidden");
        vw.classList.add("active");
      }
      syncIcons();
    });

    vd.addEventListener("timeupdate", function() {
      if (vd.duration) {
        vidBar.style.width = ((vd.currentTime / vd.duration) * 100).toFixed(1) + "%";
      }
    });

    vidProg.addEventListener("click", function(ev) {
      ev.stopPropagation();
      if (!vd.duration) return;
      var r = vidProg.getBoundingClientRect();
      vd.currentTime = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * vd.duration;
    });
  }

  /* 6. Carrossel Mobile de Depoimentos */
  var track = document.getElementById("chatTrack"),
      dotsWrap = document.getElementById("chatDots");
  if (track && dotsWrap) {
    var cards = Array.prototype.slice.call(track.children),
        activeIdx = 0,
        autoTimer = null,
        userTouched = false;

    cards.forEach(function(_, idx) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = idx === 0 ? "on" : "";
      b.setAttribute("aria-label", "Ver depoimento " + (idx + 1));
      b.addEventListener("click", function() {
        userTouched = true;
        stopAuto();
        scrollToCard(idx);
      });
      dotsWrap.appendChild(b);
    });

    function setDot(idx) {
      activeIdx = idx;
      for (var k = 0; k < dotsWrap.children.length; k++) {
        dotsWrap.children[k].className = k === idx ? "on" : "";
      }
    }

    function scrollToCard(idx) {
      var target = cards[idx];
      if (!target) return;
      var left = target.offsetLeft - (track.clientWidth - target.clientWidth) / 2;
      track.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
      setDot(idx);
    }

    var scrollTick = false;
    track.addEventListener("scroll", function() {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(function() {
        var center = track.scrollLeft + track.clientWidth / 2;
        var best = 0, bestDist = Infinity;
        cards.forEach(function(c, i) {
          var cc = c.offsetLeft + c.clientWidth / 2;
          var d = Math.abs(cc - center);
          if (d < bestDist) { bestDist = d; best = i; }
        });
        setDot(best);
        scrollTick = false;
      });
    }, { passive: true });

    track.addEventListener("touchstart", function() { userTouched = true; stopAuto(); }, { passive: true });

    function startAuto() {
      if (reducedMotion || userTouched || autoTimer || window.innerWidth > 960) return;
      autoTimer = setInterval(function() {
        if (window.innerWidth > 960) { stopAuto(); return; }
        scrollToCard((activeIdx + 1) % cards.length);
      }, 5200);
    }

    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function(es) {
        es[0].isIntersecting ? startAuto() : stopAuto();
      }, { threshold: 0.4 }).observe(track);
    }
  }

  /* 7. Compradores reais do Método LP */
  var buyers = VG.buyers || [],
      tb = document.getElementById("toast"),
      tt = document.getElementById("tt");
  if (!reducedMotion && tb && tt && buyers.length && !document.body.classList.contains("embed")) {
    buyers.forEach(function(name, i) {
      setTimeout(function() {
        tt.textContent = ""; var bb = document.createElement("b"); bb.textContent = name; tt.appendChild(bb); tt.appendChild(document.createTextNode(" " + (VG.buyText || "")));
        tb.classList.add("show");
        setTimeout(function() { tb.classList.remove("show"); }, 4800);
      }, 4500 + i * 28000);
    });
  }

  /* 8. Barra de progresso + Sticky CTA inteligente */
  var bar = document.getElementById("bar"),
      st = document.getElementById("st"),
      oferta = document.getElementById("oferta"),
      finalSec = document.querySelector(".final"),
      ticking = false;

  function onScroll() {
    var y = window.scrollY,
        max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";

    if (st && oferta && finalSec) {
      var oRect = oferta.getBoundingClientRect(),
          fRect = finalSec.getBoundingClientRect(),
          ofertaVis = oRect.top < window.innerHeight * 0.85 && oRect.bottom > 120,
          finalVis = fRect.top < window.innerHeight * 0.9;
      st.classList.toggle("show", y > window.innerHeight * 0.72 && !ofertaVis && !finalVis);
    }
    ticking = false;
  }

  window.addEventListener("scroll", function() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* 9. FAQ: apenas um aberto por vez */
  document.querySelectorAll(".faq details").forEach(function(det) {
    det.addEventListener("toggle", function() {
      if (det.open) {
        document.querySelectorAll(".faq details").forEach(function(other) {
          if (other !== det && other.open) other.open = false;
        });
      }
    });
  });
})();
