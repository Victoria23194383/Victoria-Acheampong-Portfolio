const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== Typing effect (skipped if the visitor prefers less motion) =====
const roles = [
  "Computer Engineering Student",
  "Freelancer",
  "Fast Learner",
  "Future Engineer"
];
const typedEl = document.getElementById("typed");
let roleIndex = 0, charIndex = 0, deleting = false;

function type() {
  const current = roles[roleIndex];
  typedEl.textContent = current.substring(0, charIndex);

  if (!deleting && charIndex < current.length) {
    charIndex++;
    setTimeout(type, 90);
  } else if (!deleting) {
    deleting = true;
    setTimeout(type, 1400);
  } else if (charIndex > 0) {
    charIndex--;
    setTimeout(type, 45);
  } else {
    deleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    setTimeout(type, 300);
  }
}
if (!reduceMotion) { charIndex = 0; type(); }

// ===== Mobile menu =====
const nav = document.getElementById("nav");
const menuBtn = document.getElementById("menuToggle");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

// ===== Dark / light mode (remembers your choice, follows device setting first time) =====
const themeBtn = document.getElementById("themeToggle");
function applyTheme(dark) {
  document.body.classList.toggle("dark", dark);
  themeBtn.textContent = dark ? "☀️" : "🌙";
  themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}
let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch (e) {}
applyTheme(savedTheme ? savedTheme === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches);
themeBtn.addEventListener("click", () => {
  const dark = !document.body.classList.contains("dark");
  applyTheme(dark);
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
});

// ===== Reveal sections on scroll =====
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => revealObs.observe(el));
} else {
  revealEls.forEach(el => el.classList.add("show"));
}

// ===== Highlight the current section in the menu =====
const navLinks = Array.from(nav.querySelectorAll("a"));
const sections = navLinks
  .map(a => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);
function updateActiveLink() {
  let current = null;
  const y = window.scrollY + 120;
  sections.forEach(sec => { if (sec.offsetTop <= y) current = sec.id; });
  navLinks.forEach(a => {
    if (a.getAttribute("href") === "#" + current) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
}

// ===== Back-to-top button =====
const toTop = document.getElementById("toTop");
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
window.addEventListener("scroll", () => {
  toTop.hidden = window.scrollY < 600;
  updateActiveLink();
}, { passive: true });
updateActiveLink();

// ===== Project filter =====
const filterBtns = document.querySelectorAll(".filter");
const projects = document.querySelectorAll(".project");
const noProjects = document.getElementById("noProjects");
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.filter;
    filterBtns.forEach(b => {
      const on = b === btn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    let shown = 0;
    projects.forEach(p => {
      const match = f === "all" || p.dataset.category.split(" ").includes(f);
      p.hidden = !match;
      if (match) shown++;
    });
    noProjects.hidden = shown !== 0;
  });
});

// ===== Contact form (opens the visitor's email app) =====
const form = document.getElementById("contactForm");
const note = document.getElementById("formNote");
form.addEventListener("submit", e => {
  e.preventDefault();
  const fields = [document.getElementById("fname"), document.getElementById("femail"), document.getElementById("fmsg")];
  let ok = true;
  fields.forEach(f => {
    const valid = f.checkValidity() && f.value.trim() !== "";
    f.classList.toggle("invalid", !valid);
    f.setAttribute("aria-invalid", String(!valid));
    if (!valid) ok = false;
  });
  if (!ok) {
    note.className = "error";
    note.textContent = "Please fill in your name, a valid email and a message.";
    return;
  }
  const name = fields[0].value.trim();
  const email = fields[1].value.trim();
  const msg = fields[2].value.trim();
  const subject = encodeURIComponent("Message from " + name);
  const body = encodeURIComponent(msg + "\n\nFrom: " + name + " (" + email + ")");
  note.className = "";
  note.textContent = "Thank you, " + name + "! Your email app should open now.";
  window.location.href = "mailto:victoriaacheampongsimms@gmail.com?subject=" + subject + "&body=" + body;
});

// ===== Footer year =====
document.getElementById("year").textContent = new Date().getFullYear();
