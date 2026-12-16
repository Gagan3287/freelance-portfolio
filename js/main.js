const LI = "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z";
const pages = [
  ["index.html", "Home", "முகப்பு"],
  ["profile.html", "Profile", "சுயவிவரம்"],
  ["research.html", "Research", "ஆய்வுகள்"],
  ["contact.html", "Contact", "தொடர்பு"]
];
const current = location.pathname.split("/").pop() || "index.html";

document.getElementById("site-header").innerHTML =
  '<nav><a class="logo" href="index.html">Dr. Anish K</a>' +
  '<div class="links" id="menu">' +
  pages.map(([url, en, ta]) =>
    `<a href="${url}" data-ta="${ta}" ${url === current ? 'aria-current="page"' : ""}>${en}</a>`
  ).join("") +
  '</div><select id="lang" aria-label="Language"><option value="en">EN</option><option value="ta">தமிழ்</option></select>' +
  '<button class="menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button></nav>';

document.getElementById("site-footer").innerHTML =
  '<div class="foot"><span>&copy; ' + new Date().getFullYear() + ' Dr. Anish K</span>' +
  '<div class="foot-end">' +
  '<a class="social" href="https://www.linkedin.com/in/anish-k-199007324" target="_blank" rel="noopener" aria-label="LinkedIn"><svg viewBox="0 0 24 24"><path d="' + LI + '"/></svg></a>' +
  '<span data-ta="அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை">All rights reserved</span></div></div>';

// Scroll-to-top button with a ring that fills as the visitor scrolls
document.body.insertAdjacentHTML("beforeend",
  '<button class="to-top" id="to-top" aria-label="Back to top">' +
  '<svg class="ring" viewBox="0 0 48 48"><circle class="track" cx="24" cy="24" r="22"/><circle class="bar" cx="24" cy="24" r="22"/></svg>' +
  '<span class="arrow">&uarr;</span></button>');
const toTop = document.getElementById("to-top");
const bar = toTop.querySelector(".bar");
const C = 2 * Math.PI * 22;
bar.style.strokeDasharray = C;
let ticking = false;
function updateScroll() {
  ticking = false;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const p = max > 0 ? Math.min(y / max, 1) : 0;
  bar.style.strokeDashoffset = C * (1 - p);
  toTop.classList.toggle("show", y > 300);
}
window.addEventListener("scroll", () => {
  if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); }
}, { passive: true });
window.addEventListener("resize", updateScroll);
updateScroll();
toTop.addEventListener("click", () => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
});

// Speed: load images lazily and warm up the other pages
document.querySelectorAll("img").forEach(img => {
  img.decoding = "async";
  if (!img.closest(".about")) img.loading = "lazy";
});
if ("requestIdleCallback" in window) {
  requestIdleCallback(() => pages.forEach(([url]) => {
    if (url !== current) {
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.href = url;
      document.head.appendChild(link);
    }
  }));
}

// Mobile menu (full screen, button turns into an X)
const menu = document.getElementById("menu");
const menuBtn = document.getElementById("menu-btn");
function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  document.documentElement.classList.toggle("menu-open", open);
}
menuBtn.addEventListener("click", e => { e.stopPropagation(); setMenu(!menu.classList.contains("open")); });
document.addEventListener("click", e => { if (!menu.contains(e.target)) setMenu(false); });
menu.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
window.matchMedia("(min-width: 761px)").addEventListener("change", e => { if (e.matches) setMenu(false); });

// Language switch (English / Tamil)
function setLanguage(lang) {
  document.querySelectorAll("[data-ta]").forEach(el => {
    if (!el.dataset.en) el.dataset.en = el.textContent;
    el.textContent = lang === "ta" ? el.dataset.ta : el.dataset.en;
  });
  document.documentElement.lang = lang;
  try { localStorage.setItem("lang", lang); } catch (e) {}
}
const select = document.getElementById("lang");
let saved = "en";
try { saved = localStorage.getItem("lang") || "en"; } catch (e) {}
select.value = saved;
setLanguage(saved);
select.addEventListener("change", () => setLanguage(select.value));

// Research filters
document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach(b => b.setAttribute("aria-pressed", b === button));
    document.querySelectorAll("[data-type]").forEach(item => {
      item.hidden = button.dataset.filter !== "all" && item.dataset.type !== button.dataset.filter;
    });
    updateScroll();
  });
});

// Publication detail view: book on the left half, text on the right half
const pubs = document.querySelectorAll(".pub");
if (pubs.length) {
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML =
    '<div class="modal-panel"><button class="modal-close" aria-label="Close">&times;</button>' +
    '<div class="modal-cover"></div><div class="modal-body"></div></div>';
  document.body.appendChild(modal);

  const closeBtn = modal.querySelector(".modal-close");
  const coverBox = modal.querySelector(".modal-cover");
  const bodyBox = modal.querySelector(".modal-body");
  let lastTrigger = null;
  let pushed = false;

  function openPub(item) {
    lastTrigger = item;
    coverBox.replaceChildren(item.querySelector(".cover").cloneNode(true));
    const tag = item.querySelector(".tag").cloneNode(true);
    const title = document.createElement("h2");
    title.textContent = item.querySelector("h3").textContent;
    const cite = document.createElement("p");
    cite.className = "cite";
    cite.innerHTML = item.querySelector(".info p").innerHTML;
    const text = document.createElement("div");
    text.innerHTML = item.querySelector(".detail").innerHTML;
    bodyBox.replaceChildren(tag, title, cite, text);
    bodyBox.scrollTop = 0;

    const sw = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = "hidden";
    document.body.style.paddingRight = sw + "px";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    history.pushState({ pub: true }, "");
    pushed = true;
    closeBtn.focus({ preventScroll: true });
  }

  function closePub(fromPop) {
    if (!modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.documentElement.style.overflow = "";
    document.body.style.paddingRight = "";
    if (pushed && !fromPop) history.back();
    pushed = false;
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  }

  pubs.forEach(item => {
    item.addEventListener("click", () => openPub(item));
    item.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPub(item); }
    });
  });
  closeBtn.addEventListener("click", () => closePub(false));
  window.addEventListener("popstate", () => closePub(true));
  document.addEventListener("keydown", e => {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") closePub(false);
    if (e.key === "Tab" && !modal.contains(document.activeElement)) { e.preventDefault(); closeBtn.focus(); }
  });
}

// Fade-in on scroll
const reveal = document.querySelectorAll(".rv");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.15 });
  reveal.forEach(el => io.observe(el));
} else {
  reveal.forEach(el => el.classList.add("in"));
}

// Contact form opens the visitor's email app, using the address shown on the page
const form = document.getElementById("contact-form");
if (form) {
  form.addEventListener("submit", event => {
    event.preventDefault();
    const link = document.querySelector('a[href^="mailto:"]');
    const to = link ? link.getAttribute("href").replace("mailto:", "").split("?")[0] : "";
    const data = new FormData(form);
    location.href = "mailto:" + to + "?subject=" +
      encodeURIComponent("Website message from " + data.get("name")) +
      "&body=" + encodeURIComponent(data.get("message"));
  });
}