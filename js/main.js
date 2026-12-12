const pages = [
  ["index.html", "Home", "முகப்பு"],
  ["profile.html", "Profile", "சுயவிவரம்"],
  ["research.html", "Research", "ஆய்வுகள்"],
  ["contact.html", "Contact", "தொடர்பு"]
];
const current = location.pathname.split("/").pop() || "index.html";

document.getElementById("site-header").innerHTML =
  '<nav><a class="logo" href="index.html">Dr. Anish K</a><div class="links">' +
  pages.map(([url, en, ta]) =>
    `<a href="${url}" data-ta="${ta}" ${url.replace(".html", "") === current.replace(".html", "") ? 'aria-current="page"' : ""}>${en}</a>`
  ).join("") +
  '<select id="lang" aria-label="Language"><option value="en">EN</option><option value="ta">தமிழ்</option></select></div></nav>';

document.getElementById("site-footer").textContent = "Dr. Anish K • " + new Date().getFullYear();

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
  });
});

// Contact form opens the visitor's email app
const form = document.getElementById("contact-form");
if (form) {
  form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(form);
    location.href = "mailto:anish.k@sru.edu.in?subject=" +
      encodeURIComponent("Website message from " + data.get("name")) +
      "&body=" + encodeURIComponent(data.get("message"));
  });
}