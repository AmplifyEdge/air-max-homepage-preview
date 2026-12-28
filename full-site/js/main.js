(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  var reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    reveals.forEach(function (el) { observer.observe(el); });
  }

  function bindToggle(buttonSelector, panelSelector, cardSelector) {
    document.querySelectorAll(buttonSelector).forEach(function (button) {
      button.addEventListener("click", function () {
        var card = button.closest(cardSelector);
        var panel = card.querySelector(panelSelector);
        var open = button.getAttribute("aria-expanded") === "true";
        button.setAttribute("aria-expanded", open ? "false" : "true");
        panel.hidden = open;
        card.classList.toggle("is-open", !open);
        button.textContent = open ? (buttonSelector.indexOf("reason") >= 0 ? button.textContent : "See next steps") : (buttonSelector.indexOf("reason") >= 0 ? button.textContent : "Hide next steps");
        if (!open) panel.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
      });
    });
  }
  bindToggle(".service-toggle", ".service-more", ".service-card");
  document.querySelectorAll(".reason-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
      var card = button.closest(".reason-card");
      var panel = card.querySelector(".reason-more");
      var open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", open ? "false" : "true");
      panel.hidden = open;
      card.classList.toggle("is-open", !open);
      if (!open) panel.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  var tipTabs = document.querySelectorAll(".tip-tab");
  tipTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tipTabs.forEach(function (other) {
        var selected = other === tab;
        other.classList.toggle("is-active", selected);
        other.setAttribute("aria-selected", selected ? "true" : "false");
        var panel = document.getElementById(other.getAttribute("aria-controls"));
        if (panel) {
          panel.hidden = !selected;
          panel.classList.toggle("is-active", selected);
        }
      });
    });
  });

  var heroImg = document.querySelector(".hero-media img");
  var progressBar = document.getElementById("scroll-progress-bar");
  var floatCall = document.getElementById("float-call");
  var storyPhoto = document.querySelector(".story-photo");
  var finalCta = document.querySelector(".final-cta");
  var steps = document.querySelectorAll("[data-step]");
  var shiftCards = document.querySelectorAll(".scroll-shift");

  function updateScrollMotion() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    }
    if (floatCall) {
      floatCall.classList.toggle("is-visible", window.scrollY > 520);
    }
    if (reduceMotion) return;

    if (heroImg) {
      var y = Math.min(window.scrollY, 700);
      heroImg.style.setProperty("--parallax", (y * 0.28).toFixed(1) + "px");
    }
    if (storyPhoto) {
      var storyRect = storyPhoto.getBoundingClientRect();
      var storyShift = ((storyRect.top + storyRect.height / 2) - window.innerHeight / 2) * -0.08;
      storyPhoto.style.transform = "translate3d(0, " + storyShift.toFixed(1) + "px, 0)";
    }
    if (finalCta) {
      var ctaRect = finalCta.getBoundingClientRect();
      var ctaShift = 50 + ((ctaRect.top / window.innerHeight) * 12);
      finalCta.style.setProperty("--cta-shift", ctaShift.toFixed(1) + "%");
    }
    shiftCards.forEach(function (card) {
      var img = card.querySelector("img");
      if (!img) return;
      var rect = card.getBoundingClientRect();
      var offset = ((rect.top + rect.height / 2) - window.innerHeight / 2) / window.innerHeight;
      img.style.setProperty("--img-shift", (offset * 28).toFixed(1) + "px");
    });
    if (steps.length) {
      var active = null;
      var best = Infinity;
      steps.forEach(function (step) {
        var rect = step.getBoundingClientRect();
        var distance = Math.abs((rect.top + rect.height / 2) - window.innerHeight * 0.45);
        if (distance < best) {
          best = distance;
          active = step;
        }
      });
      steps.forEach(function (step) { step.classList.toggle("is-active", step === active); });
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateScrollMotion();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateScrollMotion();

  var serviceMap = document.getElementById("service-map");
  if (serviceMap) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      serviceMap.classList.add("is-mapped");
    } else {
      var mapObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            serviceMap.classList.add("is-mapped");
            mapObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.28 });
      mapObserver.observe(serviceMap);
    }

    var picked = document.getElementById("map-picked");
    function selectCity(name) {
      serviceMap.querySelectorAll(".map-pin").forEach(function (pin) {
        pin.classList.toggle("is-active", pin.getAttribute("data-city") === name);
      });
      serviceMap.querySelectorAll(".map-city").forEach(function (button) {
        button.classList.toggle("is-active", button.getAttribute("data-city") === name);
      });
      if (picked) {
        picked.hidden = !name;
        picked.textContent = name ? name + " is marked on the Air Max service map." : "";
      }
    }
    serviceMap.querySelectorAll(".map-city").forEach(function (button) {
      button.addEventListener("click", function () {
        selectCity(button.getAttribute("data-city"));
      });
    });
    serviceMap.querySelectorAll(".map-pin").forEach(function (pin) {
      pin.style.cursor = "pointer";
      pin.addEventListener("click", function () {
        selectCity(pin.getAttribute("data-city"));
      });
    });
  }

  function bindForm(formId, statusId) {
    var form = document.getElementById(formId);
    var status = document.getElementById(statusId);
    if (!form || !status) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = (form.elements.namedItem("name") || {}).value || "";
      var phone = (form.elements.namedItem("phone") || {}).value || "";
      if (!name.trim() || !phone.trim()) {
        status.hidden = false;
        status.textContent = "Please add your name and phone number, or call 320-686-0158.";
        return;
      }
      status.hidden = false;
      status.textContent = "Thanks. This design preview does not send requests. Call 320-686-0158 to reach Air Max.";
      form.reset();
    });
  }
  bindForm("hero-form", "hero-form-status");
  bindForm("footer-form", "footer-form-status");

  var root = document.getElementById("amx-wx");
  if (!root) return;
  var fallback = { city: "Cold Spring, MN", lat: 45.4622, lon: -94.36511 };

  function q(sel) { return root.querySelector(sel); }
  function iconFor(text) {
    text = (text || "").toLowerCase();
    if (/thunder/.test(text)) return "⛈️";
    if (/blizzard|heavy snow/.test(text)) return "❄️";
    if (/snow|flurr|sleet|wintry/.test(text)) return "🌨️";
    if (/freezing|ice/.test(text)) return "🧊";
    if (/rain|shower|drizzle/.test(text)) return "🌧️";
    if (/fog|haze|smoke/.test(text)) return "🌫️";
    if (/partly|mostly sunny|mostly clear/.test(text)) return "⛅";
    if (/cloud|overcast/.test(text)) return "☁️";
    if (/sunny|clear/.test(text)) return "☀️";
    return "🌡️";
  }
  function getJson(url) {
    return fetch(url, { headers: { Accept: "application/geo+json" } }).then(function (res) {
      if (!res.ok) throw new Error(String(res.status));
      return res.json();
    });
  }
  function showWeather(loc, isFallback) {
    getJson("https://api.weather.gov/points/" + Number(loc.lat).toFixed(4) + "," + Number(loc.lon).toFixed(4))
      .then(function (point) {
        var rel = point.properties.relativeLocation && point.properties.relativeLocation.properties;
        q(".weather-city").textContent = loc.city || (rel ? rel.city + ", " + rel.state : "Your area");
        return getJson(point.properties.forecast);
      })
      .then(function (forecast) {
        var periods = forecast.properties.periods;
        var now = periods[0];
        q(".weather-ico").textContent = iconFor(now.shortForecast);
        q(".weather-temp").textContent = now.temperature + "°" + (now.temperatureUnit || "F");
        q(".weather-desc").textContent = now.name + ": " + now.shortForecast;
        var days = periods.filter(function (period) { return period.isDaytime; }).slice(now.isDaytime ? 1 : 0, now.isDaytime ? 4 : 3);
        q(".weather-days").innerHTML = days.map(function (day) {
          return '<div class="weather-day"><b>' + day.name.slice(0, 3) + "</b><span>" + iconFor(day.shortForecast) + "</span>" + day.temperature + "°</div>";
        }).join("");
      })
      .catch(function () {
        if (!isFallback) showWeather(fallback, true);
        else q(".weather-desc").textContent = "Weather unavailable right now";
      });
  }

  fetch("https://get.geojs.io/v1/ip/geo.json")
    .then(function (res) { return res.json(); })
    .then(function (geo) {
      if (geo && geo.country_code === "US" && geo.latitude && geo.longitude && Number(geo.accuracy) < 500) {
        showWeather({
          city: geo.city ? geo.city + (geo.region ? ", " + geo.region : "") : "",
          lat: geo.latitude,
          lon: geo.longitude
        }, false);
      } else {
        showWeather(fallback, true);
      }
    })
    .catch(function () { showWeather(fallback, true); });
})();

/* Vendasta chat: start closed as a launcher.
   The widget opens its panel on a first visit unless _webchat_view is already false.
   Set that before the SDK reads cookies, and close the panel once if it still opens
   before the visitor clicks the launcher. */
(function () {
  try {
    document.cookie = "_webchat_view=false;path=/";
  } catch (err) {}

  var userOpened = false;
  var closedAuto = false;
  var mobile = window.matchMedia("(max-width: 980px)");

  function iframeEl() {
    return document.querySelector('iframe[id^="webchat-floating-iframe"]');
  }

  function frameDoc(iframe) {
    try { return iframe.contentDocument; } catch (err) { return null; }
  }

  function bindLauncher(iframe) {
    var doc = frameDoc(iframe);
    if (!doc || iframe.__aaChatDoc === doc) return;
    iframe.__aaChatDoc = doc;
    function mark(e) {
      var t = e.target;
      if (t && t.closest && t.closest('button[aria-label="Toggle web chat widget"], webchat-button')) {
        userOpened = true;
      }
    }
    doc.addEventListener("pointerdown", mark, true);
    doc.addEventListener("click", mark, true);
  }

  function closeIfAutoOpened() {
    var iframe = iframeEl();
    if (!iframe) return;
    bindLauncher(iframe);
    if (userOpened || closedAuto) return;
    var doc = frameDoc(iframe);
    if (!doc) return;
    var box = doc.querySelector("webchat-box");
    var close = doc.querySelector("button.close-button");
    if (!box || !close) return;
    close.click();
    closedAuto = true;
  }

  function textRects() {
    var out = [];
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = walker.nextNode())) {
      var t = (n.textContent || "").replace(/\s+/g, " ").trim();
      if (!t) continue;
      var el = n.parentElement;
      if (!el || el.closest("iframe, script, style, .mobile-bar, .preview-bar")) continue;
      var range = document.createRange();
      range.selectNodeContents(n);
      var rects = range.getClientRects();
      for (var i = 0; i < rects.length; i++) {
        var b = rects[i];
        if (b.width < 2 || b.height < 2) continue;
        if (b.bottom < 0 || b.top > window.innerHeight) continue;
        out.push(b);
      }
    }
    return out;
  }

  function fabRect(iframe, doc) {
    var fab = doc.querySelector('button[aria-label="Toggle web chat widget"]');
    if (!fab) return null;
    var ir = iframe.getBoundingClientRect();
    var fr = fab.getBoundingClientRect();
    return { x: ir.x + fr.x, y: ir.y + fr.y, r: ir.x + fr.right, b: ir.y + fr.bottom };
  }

  function hits(fab, texts) {
    for (var i = 0; i < texts.length; i++) {
      var b = texts[i];
      if (!(b.right < fab.x + 1 || b.left > fab.r - 1 || b.bottom < fab.y + 1 || b.top > fab.b - 1)) return true;
    }
    return false;
  }

  function placeMobileLauncher() {
    if (!mobile.matches) return;
    var iframe = iframeEl();
    if (!iframe) return;
    var doc = frameDoc(iframe);
    if (!doc) return;
    if (doc.querySelector("webchat-box")) return;
    var bar = document.querySelector(".mobile-bar");
    var barH = bar ? bar.getBoundingClientRect().height : 84;
    var base = Math.round(barH + 8);
    iframe.style.setProperty("bottom", base + "px", "important");
    var fab = fabRect(iframe, doc);
    if (!fab) return;
    var texts = textRects();
    if (!hits(fab, texts)) return;
    var header = document.querySelector("header");
    var minTop = header ? header.getBoundingClientRect().bottom + 8 : 72;
    for (var bottom = base + 6; bottom <= window.innerHeight - 120; bottom += 6) {
      iframe.style.setProperty("bottom", bottom + "px", "important");
      fab = fabRect(iframe, doc);
      if (!fab || fab.y < minTop) break;
      if (!hits(fab, texts)) return;
    }
    iframe.style.setProperty("bottom", base + "px", "important");
  }

  function tick() {
    closeIfAutoOpened();
    placeMobileLauncher();
  }

  if (window.MutationObserver) {
    new MutationObserver(tick).observe(document.documentElement, { childList: true, subtree: true });
  }
  window.addEventListener("resize", placeMobileLauncher);
  window.addEventListener("load", function () {
    tick();
    setTimeout(tick, 400);
    setTimeout(tick, 1200);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { setTimeout(tick, 50); });
  }
  var tries = 0;
  var timer = setInterval(function () {
    tick();
    if (++tries > 40) clearInterval(timer);
  }, 250);
})();
