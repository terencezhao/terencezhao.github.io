(function () {
  "use strict";

  const content = window.SITE_CONTENT;
  if (!content) return;

  const { profile, projects } = content;
  let activeCategory = "All";
  let lastFocusedElement = null;

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Generates a minimal, crisp geometric SVG cover when no image is provided.
   */
  function buildCoverArtwork(project) {
    if (project.image) {
      return `<img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)} preview" loading="lazy" />`;
    }

    const pattern = project.accent || "grid";
    const label = escapeHtml(project.title);

    const patterns = {
      grid: `
        <g stroke="currentColor" stroke-opacity="0.11" stroke-width="1">
          <path d="M80 0V360M160 0V360M240 0V360M320 0V360M400 0V360M480 0V360M560 0V360"/>
          <path d="M0 72H640M0 144H640M0 216H640M0 288H640"/>
        </g>
        <rect x="160" y="72" width="240" height="144" rx="10" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.24" stroke-width="1.2"/>
        <rect x="184" y="100" width="96" height="10" rx="5" fill="currentColor" fill-opacity="0.35"/>
        <rect x="184" y="124" width="160" height="8" rx="4" fill="currentColor" fill-opacity="0.16"/>
        <rect x="184" y="142" width="128" height="8" rx="4" fill="currentColor" fill-opacity="0.16"/>
        <circle cx="448" cy="244" r="36" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.22"/>
      `,
      bars: `
        <g fill="currentColor">
          <rect x="112" y="188" width="44" height="96" rx="6" fill-opacity="0.14"/>
          <rect x="176" y="144" width="44" height="140" rx="6" fill-opacity="0.22"/>
          <rect x="240" y="100" width="44" height="184" rx="6" fill-opacity="0.32"/>
          <rect x="304" y="132" width="44" height="152" rx="6" fill-opacity="0.18"/>
          <rect x="368" y="76" width="44" height="208" rx="6" fill-opacity="0.42"/>
          <rect x="432" y="156" width="44" height="128" rx="6" fill-opacity="0.14"/>
          <rect x="496" y="116" width="44" height="168" rx="6" fill-opacity="0.24"/>
        </g>
        <line x1="88" y1="284" x2="560" y2="284" stroke="currentColor" stroke-opacity="0.2" stroke-width="1.2"/>
      `,
      circles: `
        <g fill="none" stroke="currentColor">
          <circle cx="320" cy="180" r="128" stroke-opacity="0.12" stroke-width="1.2"/>
          <circle cx="320" cy="180" r="88" stroke-opacity="0.2" stroke-width="1.2"/>
          <circle cx="320" cy="180" r="48" fill="currentColor" fill-opacity="0.08" stroke-opacity="0.32" stroke-width="1.2"/>
          <line x1="120" y1="180" x2="520" y2="180" stroke-opacity="0.12"/>
          <line x1="320" y1="36" x2="320" y2="324" stroke-opacity="0.12"/>
        </g>
      `,
      waves: `
        <g fill="none" stroke="currentColor" stroke-linecap="round">
          <path d="M40 220 Q 180 120, 320 180 T 600 140" stroke-opacity="0.14" stroke-width="1.5"/>
          <path d="M40 248 Q 180 148, 320 208 T 600 168" stroke-opacity="0.24" stroke-width="1.5"/>
          <path d="M40 276 Q 180 176, 320 236 T 600 196" stroke-opacity="0.36" stroke-width="1.5"/>
          <circle cx="320" cy="208" r="7" fill="currentColor" fill-opacity="0.5"/>
        </g>
      `,
      prism: `
        <g stroke="currentColor" fill="none">
          <line x1="120" y1="252" x2="320" y2="180" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="6 6"/>
          <circle cx="320" cy="180" r="96" stroke-opacity="0.12" stroke-width="1.2"/>
          <circle cx="320" cy="180" r="56" stroke-opacity="0.24" stroke-width="1.4" stroke-dasharray="5 5"/>
          <polygon points="320,126 374,180 320,234 266,180" fill="currentColor" fill-opacity="0.1" stroke-opacity="0.55" stroke-width="1.8"/>
          <polygon points="320,154 346,180 320,206 294,180" fill="currentColor" fill-opacity="0.45" stroke="none"/>
          <polygon points="468,112 490,126 468,140 475,126" fill="currentColor" fill-opacity="0.32" stroke="none"/>
          <polygon points="186,104 206,118 186,132 192,118" fill="currentColor" fill-opacity="0.24" stroke="none"/>
          <polygon points="464,232 480,242 480,260 464,270 448,260 448,242" stroke-opacity="0.3" stroke-width="1.5"/>
        </g>
      `
    };

    const graphic = patterns[pattern] || patterns.grid;
    return `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label} artwork">
        ${graphic}
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     Populate Profile & Static Sections
     ------------------------------------------------------------------------ */
  function renderProfile() {
    document.title = profile.pageTitle || `${profile.name} — Portfolio`;
    document.getElementById("site-brand").textContent = profile.name;
    document.getElementById("hero-headline").textContent = profile.headline;
    document.getElementById("hero-bio").textContent = profile.bio;

    const statusPill = document.getElementById("status-pill");
    if (profile.status && profile.status.trim()) {
      document.getElementById("status-text").textContent = profile.status;
      statusPill.hidden = false;
    }

    // About paragraphs
    const aboutEl = document.getElementById("about-paragraphs");
    aboutEl.innerHTML = (profile.about || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");

    // Skills
    const skillsEl = document.getElementById("skills-list");
    skillsEl.innerHTML = (profile.skills || [])
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join("");

    // Contact
    document.getElementById("contact-note").textContent = profile.contactNote || "";
    const emailLink = document.getElementById("email-link");
    emailLink.href = `mailto:${profile.email}`;
    emailLink.textContent = profile.email;

    // Footer
    const year = new Date().getFullYear();
    document.getElementById("footer-copy").textContent = `© ${year} ${profile.name}`;

    const socialsEl = document.getElementById("social-links");
    socialsEl.innerHTML = (profile.socials || [])
      .map(
        (s) =>
          `<li><a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)}</a></li>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     Category Filters & Projects Grid
     ------------------------------------------------------------------------ */
  function renderFilters() {
    const categories = ["All", ...new Set(projects.map((p) => p.category))];
    const filterBar = document.getElementById("filter-bar");

    filterBar.innerHTML = categories
      .map(
        (cat) => `
          <button
            type="button"
            class="filter-btn"
            role="tab"
            data-category="${escapeHtml(cat)}"
            aria-selected="${cat === activeCategory ? "true" : "false"}"
          >
            ${escapeHtml(cat)}
          </button>
        `
      )
      .join("");

    filterBar.addEventListener("click", (event) => {
      const btn = event.target.closest(".filter-btn");
      if (!btn) return;
      activeCategory = btn.dataset.category;
      filterBar.querySelectorAll(".filter-btn").forEach((el) => {
        el.setAttribute("aria-selected", el === btn ? "true" : "false");
      });
      renderProjects();
    });
  }

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    const visible =
      activeCategory === "All"
        ? projects
        : projects.filter((p) => p.category === activeCategory);

    const featuredCount = visible.filter((p) => p.featured).length;
    const allowFeaturedSpan =
      activeCategory === "All" &&
      featuredCount > 0 &&
      (visible.length - featuredCount) % 2 === 0;

    grid.innerHTML = visible
      .map((project) => {
        const featuredClass =
          allowFeaturedSpan && project.featured ? " is-featured" : "";
        const tagsHtml = (project.tags || [])
          .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
          .join("");

        return `
          <article
            class="project-card${featuredClass}"
            tabindex="0"
            role="button"
            data-project-id="${escapeHtml(project.id)}"
            aria-label="Open details for ${escapeHtml(project.title)}"
          >
            <div class="project-visual">
              ${buildCoverArtwork(project)}
            </div>
            <div class="project-body">
              <div class="project-meta">
                <span>${escapeHtml(project.category)}</span>
                <span>${escapeHtml(project.year)}</span>
              </div>
              <h3 class="project-title">
                <span>${escapeHtml(project.title)}</span>
                <span class="project-arrow" aria-hidden="true">↗</span>
              </h3>
              <p class="project-summary">${escapeHtml(project.summary)}</p>
              <div class="project-tags">${tagsHtml}</div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Project Detail Modal
     ------------------------------------------------------------------------ */
  const modalBackdrop = document.getElementById("project-modal");
  const modalCloseBtn = document.getElementById("modal-close");

  function openProjectModal(projectId) {
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;

    lastFocusedElement = document.activeElement;

    document.getElementById("modal-meta").textContent = `${project.category} · ${project.year}`;
    document.getElementById("modal-visual").innerHTML = buildCoverArtwork(project);
    document.getElementById("modal-title").textContent = project.title;
    document.getElementById("modal-summary").textContent =
      project.details || project.summary;

    const highlightsEl = document.getElementById("modal-highlights");
    highlightsEl.innerHTML = (project.highlights || [])
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");

    const specsEl = document.getElementById("modal-specs");
    specsEl.innerHTML = `
      <dt>Role</dt>
      <dd>${escapeHtml(project.role || "Creator")}</dd>
      <dt>Year</dt>
      <dd>${escapeHtml(project.year)}</dd>
      <dt>Category</dt>
      <dd>${escapeHtml(project.category)}</dd>
    `;

    const tagsEl = document.getElementById("modal-tags");
    tagsEl.innerHTML = (project.tags || [])
      .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
      .join("");

    const links = [];
    if (project.liveUrl) {
      const isExternal = /^https?:\/\//i.test(project.liveUrl);
      const label = project.liveLabel || (isExternal ? "View Live ↗" : "Open →");
      const targetAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
      links.push(
        `<a class="btn btn-primary" href="${escapeHtml(project.liveUrl)}"${targetAttrs}>${escapeHtml(label)}</a>`
      );
    }
    if (project.repoUrl) {
      links.push(
        `<a class="btn btn-ghost" href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer">Source Code</a>`
      );
    }
    document.getElementById("modal-links").innerHTML = links.join("");

    modalBackdrop.hidden = false;
    document.body.classList.add("modal-open");
    modalCloseBtn.focus();
  }

  function closeProjectModal() {
    if (modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function bindEvents() {
    // Open modal from card click or keyboard Enter/Space
    const grid = document.getElementById("projects-grid");
    grid.addEventListener("click", (event) => {
      const card = event.target.closest(".project-card");
      if (card) openProjectModal(card.dataset.projectId);
    });
    grid.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const card = event.target.closest(".project-card");
      if (!card) return;
      event.preventDefault();
      openProjectModal(card.dataset.projectId);
    });

    // Modal close handlers
    modalCloseBtn.addEventListener("click", closeProjectModal);
    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) closeProjectModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeProjectModal();
    });

    // Theme toggle
    const themeToggle = document.getElementById("theme-toggle");
    themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
    });

    // Copy email button
    const copyBtn = document.getElementById("copy-email-btn");
    copyBtn.addEventListener("click", async () => {
      const originalText = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(profile.email);
        copyBtn.textContent = "Copied!";
      } catch {
        const input = document.createElement("input");
        input.value = profile.email;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
        copyBtn.textContent = "Copied!";
      }
      setTimeout(() => {
        copyBtn.textContent = originalText;
      }, 1800);
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  renderProfile();
  renderFilters();
  renderProjects();
  bindEvents();
})();
