(function () {
  const site = window.SITE;
  if (!site) return;

  const text = (value) => document.createTextNode(value ?? "");
  const el = (tag, className, children = []) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    for (const child of children) {
      if (child == null || child === false) continue;
      node.appendChild(typeof child === "string" ? text(child) : child);
    }
    return node;
  };

  document.getElementById("brand-name").textContent = site.name;
  document.getElementById("hero-name").textContent = site.name;
  document.getElementById("hero-tagline").textContent = site.tagline;
  document.getElementById("hero-location").textContent = site.location;
  document.title = site.name;
  document.getElementById("footer-copy").textContent =
    "© " + new Date().getFullYear() + " " + site.name + " · Personal site";

  const about = document.getElementById("about-copy");
  for (const paragraph of site.about || []) {
    about.appendChild(el("p", null, [paragraph]));
  }

  const fillTimeline = (containerId, items, mapItem) => {
    const root = document.getElementById(containerId);
    for (const item of items || []) {
      root.appendChild(mapItem(item));
    }
  };

  fillTimeline("research-list", site.research, (item) => {
    const points = el(
      "ul",
      null,
      (item.points || []).map((point) => el("li", null, [point]))
    );
    return el("article", "entry", [
      el("div", "entry-meta", [
        el("h3", null, [item.title]),
        el("span", "dates", [item.dates])
      ]),
      points
    ]);
  });

  fillTimeline("leadership-list", site.leadership, (item) => {
    const points = el(
      "ul",
      null,
      (item.points || []).map((point) => el("li", null, [point]))
    );
    return el("article", "entry", [
      el("div", "entry-meta", [
        el("h3", null, [item.role]),
        el("span", "dates", [item.dates])
      ]),
      points
    ]);
  });

  fillTimeline("education-list", site.education, (item) =>
    el("article", "entry", [
      el("div", "entry-meta", [
        el("h3", null, [item.school]),
        el("span", "place", [item.place]),
        el("span", "dates", [item.dates])
      ]),
      el("p", "degree", [item.degree])
    ])
  );

  const pubs = document.getElementById("publications-list");
  for (const pub of site.publications || []) {
    pubs.appendChild(
      el("li", null, [
        el("p", "pub-title", [pub.title]),
        el("p", "pub-authors", [pub.authors]),
        pub.venue ? el("p", "pub-venue", [pub.venue]) : null
      ])
    );
  }

  const honors = document.getElementById("honors-list");
  for (const honor of site.honors || []) {
    honors.appendChild(
      el("li", null, [
        el("p", "honor-name", [honor.name]),
        el("p", "honor-year", [honor.year])
      ])
    );
  }

  const skills = document.getElementById("skills-grid");
  for (const block of site.knowledge || []) {
    skills.appendChild(
      el("div", "skill-block", [
        el("h3", null, [block.label]),
        el(
          "ul",
          null,
          (block.items || []).map((item) => el("li", null, [item]))
        )
      ])
    );
  }

  const langs = document.getElementById("lang-row");
  if (site.languages?.toefl) {
    langs.appendChild(el("span", "lang-chip", [site.languages.toefl]));
  }
  if (site.languages?.native) {
    langs.appendChild(el("span", "lang-chip", [site.languages.native]));
  }

  const copyText = async (value, button) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch (error) {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    const previous = button.textContent;
    button.textContent = "Copied";
    window.setTimeout(() => {
      button.textContent = previous;
    }, 1200);
  };

  const copyButton = (label, value) => {
    const button = el("button", "copy-button", [label]);
    button.type = "button";
    button.addEventListener("click", () => copyText(value, button));
    return button;
  };

  const contact = document.getElementById("contact-panel");
  if (site.email) {
    const mail = el("a", null, [site.email]);
    mail.href = "mailto:" + site.email;
    contact.appendChild(
      el("div", "contact-row", [
        mail,
        copyButton("Copy email", site.email)
      ])
    );
  }
  if (site.phone) {
    const phone = el("a", null, [site.phone]);
    phone.href = "tel:" + site.phone.replace(/[^\d+]/g, "");
    contact.appendChild(
      el("div", "contact-row", [
        phone,
        copyButton("Copy phone", site.phone)
      ])
    );
  }
  contact.appendChild(
    el("p", "contact-note", [
      "Based in " + (site.location || "Hong Kong") + "."
    ])
  );

  document
    .querySelectorAll(".entry, .pub-list li, .honor-list li, .skill-block, .about-copy p, .lang-chip")
    .forEach((node) => {
      node.dataset.search = node.textContent.replace(/\s+/g, " ").trim();
    });

  document.querySelectorAll(".pub-list li").forEach((item, index) => {
    const pub = (site.publications || [])[index];
    if (!pub) return;
    const citation = [pub.authors, pub.title, pub.venue].filter(Boolean).join(". ");
    item.appendChild(copyButton("Copy citation", citation));
  });

  const now = document.getElementById("now-card");
  const currentSchool = (site.education || [])[0];
  const currentResearch = (site.research || [])[0];
  if (currentSchool) {
    now.appendChild(el("p", "now-kicker", ["Now"]));
    now.appendChild(
      el("p", null, [
        [currentSchool.degree, currentSchool.school].filter(Boolean).join(" · ")
      ])
    );
  }
  if (currentResearch) {
    now.appendChild(el("p", "now-research", [currentResearch.title]));
  }

  const snapshot = document.getElementById("snapshot");
  [
    [(site.research || []).length, "Research projects"],
    [(site.publications || []).length, "Publications"],
    [(site.education || []).length, "Degree programs"],
    [(site.honors || []).length, "Honors"]
  ].forEach(([count, label]) => {
    if (!count) return;
    snapshot.appendChild(
      el("li", null, [
        el("span", "snapshot-count", [String(count)]),
        el("span", "snapshot-label", [label])
      ])
    );
  });

  const filters = document.getElementById("skill-filters");
  const skillBlocks = Array.from(document.querySelectorAll(".skill-block"));
  const search = document.getElementById("site-search");
  const searchStatus = document.getElementById("search-status");
  let skillFilter = "All";

  const applySearch = () => {
    const query = search.value.trim().toLowerCase();
    let matches = 0;
    document.querySelectorAll("[data-search]").forEach((node) => {
      const textHit = !query || (node.dataset.search || "").toLowerCase().includes(query);
      const heading = node.querySelector("h3")?.textContent || "";
      const filterHit =
        !node.classList.contains("skill-block") ||
        skillFilter === "All" ||
        heading === skillFilter;
      const hit = textHit && filterHit;
      node.hidden = !hit;
      if (hit) matches += 1;
    });
    document.querySelectorAll(".section").forEach((section) => {
      const items = section.querySelectorAll("[data-search]");
      if (!items.length) return;
      section.hidden = Boolean(query) && Array.from(items).every((node) => node.hidden);
    });
    searchStatus.textContent = query
      ? matches
        ? matches + (matches === 1 ? " match" : " matches")
        : "No matches"
      : "";
  };

  ["All", ...skillBlocks.map((block) => block.querySelector("h3")?.textContent || "")]
    .filter(Boolean)
    .forEach((label) => {
      const button = el("button", "filter-button", [label]);
      button.type = "button";
      button.dataset.filter = label;
      button.setAttribute("aria-pressed", label === "All" ? "true" : "false");
      button.addEventListener("click", () => {
        skillFilter = label;
        filters.querySelectorAll("button").forEach((item) => {
          item.setAttribute("aria-pressed", String(item.dataset.filter === label));
        });
        applySearch();
      });
      filters.appendChild(button);
    });

  search.addEventListener("input", applySearch);
  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    if (event.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
      event.preventDefault();
      search.focus();
    }
  });

  const themeToggle = document.getElementById("theme-toggle");
  const applyTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    const dark = theme === "dark";
    themeToggle.textContent = dark ? "Light mode" : "Dark mode";
    themeToggle.setAttribute("aria-pressed", String(dark));
    try {
      localStorage.setItem("site-theme", theme);
    } catch (error) {
      /* private browsing can block storage */
    }
  };
  let storedTheme = "";
  try {
    storedTheme = localStorage.getItem("site-theme") || "";
  } catch (error) {
    storedTheme = "";
  }
  const preferredDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(storedTheme || (preferredDark ? "dark" : "light"));
  themeToggle.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  document.getElementById("print-page").addEventListener("click", () => window.print());

  const toTop = document.getElementById("to-top");
  const onScroll = () => {
    toTop.hidden = window.scrollY < 480;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pageshow", onScroll);
  window.addEventListener("hashchange", onScroll);
  window.addEventListener("load", onScroll);
  onScroll();
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });

  const navLinks = Array.from(nav.querySelectorAll("a"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        navLinks.forEach((link) => {
          const current = link.getAttribute("href") === "#" + visible.target.id;
          if (current) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.15, 0.4, 0.7] }
    );
    sections.forEach((section) => spy.observe(section));
  }
})();
