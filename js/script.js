// =========================================
// 1. PROJECT DATA
// Every project is one object in this array.
// To add a project, copy one object and change the text.
// "image" is empty for now: put a screenshot path like "images/haveli.png" later.
// "links" are the buttons on the card that open the live project.
// "projects/..." links open copies hosted in this repo (anyone can open them).
// claude.ai links are client demos that open after logging in.
// =========================================
const projects = [
  {
    title: "Haveli & Co. Realty",
    date: "Oct 2026",
    categories: ["website"],
    emoji: "🏡",
    color: "#e9dcc6",
    image: "",
    description: "5-page real estate website for a Lahore agency: property filters, sorting, detail pages, favourites and form checks.",
    tags: ["HTML", "CSS", "JavaScript"],
    links: [{ label: "View site", url: "projects/haveli/index.html" }]
  },
  {
    title: "LevelUp Gear",
    date: "Oct 2026",
    categories: ["wordpress"],
    emoji: "🎮",
    color: "#d9d2f5",
    image: "",
    description: "Gaming store turned into a WordPress theme + plugin with WooCommerce checkout, city-wise delivery and a team dashboard.",
    tags: ["WordPress", "PHP", "WooCommerce"],
    links: [{ label: "View site", url: "https://claude.ai/artifact/VkwbLrnJ8UaSrjHBxNKqLb" }]
  },
  {
    title: "dumplify (WordPress)",
    date: "Oct 2026",
    categories: ["wordpress", "agency"],
    emoji: "🥟",
    color: "#f5e1c8",
    image: "",
    description: "Theme + plugin for a dumpling kitchen: real menu, live order board and staff roles. Sent as a free demo for cold outreach.",
    tags: ["WordPress", "PHP", "REST API"],
    links: [{ label: "View site", url: "https://claude.ai/artifact/R9KLo8icrdmDrk8AAUxhhH" }]
  },
  {
    title: "Online stores",
    date: "Oct 2026",
    categories: ["website"],
    emoji: "🛍️",
    color: "#f6d9e3",
    image: "",
    description: "Velours, d'orvain and nikee: mobile-first stores with cart, WhatsApp checkout and an owner panel. nikee has a 3D shoe viewer.",
    tags: ["HTML", "CSS", "JavaScript", "Three.js"],
    links: [{ label: "Velours", url: "projects/velours/index.html" }, { label: "d'orvain", url: "projects/dorvain/index.html" }, { label: "nikee", url: "https://claude.ai/artifact/3orw5myhnEJzTCaMznKCBy" }]
  },
  {
    title: "Soomi Cosmetics",
    date: "Nov 2026",
    categories: ["website"],
    emoji: "💄",
    color: "#f3cfd9",
    image: "",
    description: "5-page vegan K-beauty website with a 3D lipstick, shade-changing product viewer, cart and checkout.",
    tags: ["Three.js", "GSAP", "JavaScript"],
    links: [{ label: "View site", url: "projects/soomi/index.html" }]
  },
  {
    title: "Quality Chicken Shop Hisaab",
    date: "Nov 2026",
    categories: ["webapp"],
    emoji: "📒",
    color: "#f2e3b8",
    image: "",
    description: "Daily ledger apps for a chicken shop: owner and worker PINs, locked days, monthly and yearly totals saved in Google Sheets.",
    tags: ["Apps Script", "Google Sheets", "Netlify"],
    links: [{ label: "View app", url: "https://claude.ai/artifact/828J4tBruDhzKEKYXGuaHm" }]
  },
  {
    title: "Lumora Assets",
    date: "Nov 2026",
    categories: ["website"],
    emoji: "🧩",
    color: "#d5e4f2",
    image: "",
    description: "Template marketplace with live search, command palette, before/after slider and a WebGL hero.",
    tags: ["JavaScript", "Three.js"],
    links: [{ label: "View site", url: "https://claude.ai/artifact/YJ3hkkeoLYN4teakR3D64j" }]
  },
  {
    title: "The Clock House",
    date: "Nov 2026",
    categories: ["website"],
    emoji: "🕰️",
    color: "#e8dcc4",
    image: "",
    description: "3D luxury wall-clock store for my own clock brand: animated clock intro, 3D clock showcase, walnut and brass collections, personalised engraving and cash on delivery.",
    tags: ["Three.js", "GSAP", "JavaScript"],
    links: [{ label: "View site", url: "projects/clockhouse/index.html" }]
  },
  {
    title: "PASA Cafe",
    date: "Nov 2026",
    categories: ["website"],
    emoji: "☕",
    color: "#efdcc9",
    image: "",
    description: "Cute cafe website with a tabbed menu, deals, booking section and WhatsApp button.",
    tags: ["HTML", "CSS", "JavaScript"],
    links: [{ label: "View site", url: "https://claude.ai/artifact/JkfWaC85cf41ERhqi3iGWQ" }]
  },
  {
    title: "Plumbing demo sites",
    date: "Nov – Dec 2026",
    categories: ["agency"],
    emoji: "🔧",
    color: "#cde0ef",
    image: "",
    description: "Demo sites for plumbing companies (Gio, Deo, Duke, Fleet, Loop and more). Gio has a 3D house, quote builder and booking form.",
    tags: ["Three.js", "GSAP", "JavaScript"],
    links: [{ label: "Gio", url: "https://claude.ai/artifact/6agqNaUBKY3fFmM55cJRk2" }, { label: "Deo", url: "https://claude.ai/artifact/SwfesJiraYnXiKxJk9aC33" }, { label: "Duke", url: "https://claude.ai/artifact/YHLjQHRDuuyVmdfmqhKD9t" }, { label: "Fleet", url: "https://claude.ai/artifact/DXRtVwXuyAYbRPyE8varG3" }, { label: "Loop", url: "https://claude.ai/artifact/DdgapumffRAcAfsQHFy8Uk" }]
  },
  {
    title: "Mehrab Estates",
    date: "Nov 2026",
    categories: ["agency"],
    emoji: "🏙️",
    color: "#e0dcef",
    image: "",
    description: "Real estate demo designed from Archaeo Design Vault references: buy/rent search, payment calculator and agent profiles.",
    tags: ["HTML", "CSS", "Design Vault"],
    links: [{ label: "View site", url: "projects/mehrab/index.html" }]
  },
  {
    title: "Tornado Fries App Upgrade",
    date: "Dec 2026 · in progress",
    categories: ["mobile"],
    emoji: "🍟",
    color: "#fbd9b0",
    image: "",
    description: "Making my React Native food-ordering app ready for real use: bug fixes, Firebase orders and an Android APK.",
    tags: ["React Native", "Expo", "Firebase"],
    links: [{ label: "GitHub", url: "https://github.com/Aliza-Rizvi/tornado-fries" }]
  }
];

// =========================================
// 2. SHOW PROJECT CARDS
// Makes one card for each project and puts it in the grid.
// =========================================
const grid = document.getElementById("projects-grid");
const emptyMsg = document.getElementById("empty-msg");

function showProjects(filter) {
  // keep only the projects that match the chosen filter
  const list = projects.filter(function (p) {
    return filter === "all" || p.categories.includes(filter);
  });

  // build the HTML for every card
  grid.innerHTML = list.map(function (p) {
    const thumb = p.image
      ? `<img src="${p.image}" alt="Screenshot of ${p.title}">`
      : p.emoji;

    const tags = p.tags.map(function (t) {
      return `<span class="tag">${t}</span>`;
    }).join("");

    // buttons that open the live project in a new tab
    const links = (p.links || []).map(function (l) {
      return `<a class="project-link" href="${l.url}" target="_blank" rel="noopener">${l.label} ↗</a>`;
    }).join("");

    return `
      <article class="project-card">
        <div class="project-thumb" style="background:${p.color}">
          <span class="project-date">${p.date}</span>
          ${thumb}
        </div>
        <div class="project-body">
          <h3>${p.title}</h3>
          <p>${p.description}</p>
          <div class="tags">${tags}</div>
          ${links ? `<div class="project-links">${links}</div>` : ""}
        </div>
      </article>`;
  }).join("");

  // show a message if nothing matches
  emptyMsg.hidden = list.length > 0;
}

showProjects("all"); // show everything when the page opens

// =========================================
// 3. FILTER BUTTONS
// =========================================
const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    filterButtons.forEach(function (b) { b.classList.remove("active"); });
    button.classList.add("active");
    showProjects(button.dataset.filter); // reads data-filter="..." from the HTML
  });
});

// =========================================
// 4. LIGHT / DARK THEME
// Remembers the choice in localStorage (browser memory).
// =========================================
const themeBtn = document.getElementById("theme-btn");

function setTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
}

let savedTheme = "light";
try {
  savedTheme = localStorage.getItem("theme") || "light";
} catch (e) {
  // some browsers block storage; we just use light theme
}
setTheme(savedTheme);

themeBtn.addEventListener("click", function () {
  const newTheme = document.body.classList.contains("dark") ? "light" : "dark";
  setTheme(newTheme);
  try { localStorage.setItem("theme", newTheme); } catch (e) { /* ignore */ }
});

// =========================================
// 5. PHONE MENU (☰ button)
// =========================================
const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");

menuBtn.addEventListener("click", function () {
  const isOpen = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", isOpen);
  menuBtn.textContent = isOpen ? "✕" : "☰";
});

// close the menu after a link is clicked
navLinks.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.textContent = "☰";
  });
});

// =========================================
// 6. YEAR IN FOOTER
// =========================================
document.getElementById("year").textContent = new Date().getFullYear();
