/**
 * Portfolio interactive behaviors:
 * - Bilingual EN / VI rendering from PORTFOLIO_DATA
 * - Experience category filtering
 * - Case-study modal with keyboard focus trap & accessibility
 * - Scroll-spy active navigation & mobile drawer
 * - Clipboard email copy & per-field validated mailto inquiry composer
 */
(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  let currentLang = "en";
  let currentFilter = "all";
  let lastFocusedElement = null;

  const elements = {
    year: document.getElementById("current-year"),
    langButtons: document.querySelectorAll(".lang-btn"),
    filterTabs: document.querySelectorAll(".filter-tab"),
    dossierLedger: document.getElementById("dossier-ledger"),
    funnelBars: document.getElementById("funnel-bars"),
    academicRecord: document.getElementById("academic-record"),
    aboutPillars: document.getElementById("about-pillars"),
    experienceList: document.getElementById("experience-list"),
    projectsGrid: document.getElementById("projects-grid"),
    metricsBand: document.getElementById("metrics-band"),
    skillsGrid: document.getElementById("skills-grid"),
    mobileMenuToggle: document.getElementById("mobile-menu-toggle"),
    mobileNav: document.getElementById("mobile-nav"),
    mobileNavLinks: document.querySelectorAll(".mobile-nav-link"),
    desktopNavLinks: document.querySelectorAll(".nav-link"),
    copyEmailBtn: document.getElementById("copy-email-btn"),
    contactForm: document.getElementById("contact-form"),
    formFeedback: document.getElementById("form-feedback"),
    modal: document.getElementById("project-modal"),
    modalCategory: document.getElementById("modal-category"),
    modalTitle: document.getElementById("modal-title"),
    modalBody: document.getElementById("modal-body"),
    modalClose: document.getElementById("modal-close")
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function applyStaticTranslations(langData) {
    const ui = langData.ui;
    document.documentElement.lang = currentLang;
    document.title = ui.pageTitle;

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (ui[key] !== undefined) {
        node.textContent = ui[key];
      }
    });

    const nameInput = document.getElementById("sender-name");
    const orgInput = document.getElementById("sender-org");
    const subjectInput = document.getElementById("sender-subject");
    const messageInput = document.getElementById("sender-message");

    if (nameInput) nameInput.placeholder = ui.formNamePlaceholder;
    if (orgInput) orgInput.placeholder = ui.formOrgPlaceholder;
    if (subjectInput) subjectInput.placeholder = ui.formSubjectPlaceholder;
    if (messageInput) messageInput.placeholder = ui.formMessagePlaceholder;

    clearFormErrors();
  }

  function renderDossier(langData) {
    const ui = langData.ui;
    if (elements.dossierLedger && ui.dossierRows) {
      elements.dossierLedger.innerHTML = ui.dossierRows
        .map(
          (row) => `
          <div class="dossier-row">
            <dt>${escapeHtml(row.label)}</dt>
            <dd>${escapeHtml(row.value)}</dd>
          </div>`
        )
        .join("");
    }

    if (elements.funnelBars && ui.funnelStages) {
      elements.funnelBars.innerHTML = ui.funnelStages
        .map(
          (stage) => `
          <div class="funnel-stage">
            <div class="funnel-stage-meta">
              <span>${escapeHtml(stage.label)}</span>
              <span class="funnel-count">${escapeHtml(stage.count)}</span>
            </div>
            <div class="funnel-track" aria-hidden="true">
              <div class="funnel-fill" style="width: ${Number(stage.width)}%"></div>
            </div>
          </div>`
        )
        .join("");
    }
  }

  function renderAboutAndEducation(langData) {
    const ui = langData.ui;
    const edu = langData.education;

    if (elements.academicRecord && edu) {
      elements.academicRecord.innerHTML = `
        <h3 class="subsection-heading">${escapeHtml(ui.eduHeading)}</h3>
        <div class="edu-header-inline">
          <p class="edu-school">${escapeHtml(edu.school)}</p>
          <span class="edu-period">${escapeHtml(edu.period)}</span>
        </div>
        <p class="edu-degree">${escapeHtml(edu.degree)}</p>
        <ul class="bullet-list">
          ${edu.achievements.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      `;
    }

    if (elements.aboutPillars && langData.aboutPillars) {
      elements.aboutPillars.innerHTML = langData.aboutPillars
        .map(
          (pillar) => `
          <article class="pillar-row">
            <h4 class="pillar-title">${escapeHtml(pillar.title)}</h4>
            <p class="pillar-desc">${escapeHtml(pillar.desc)}</p>
          </article>`
        )
        .join("");
    }
  }

  function renderExperiences(langData) {
    if (!elements.experienceList) return;
    const filtered =
      currentFilter === "all"
        ? langData.experiences
        : langData.experiences.filter((item) => item.category === currentFilter);

    elements.experienceList.innerHTML = filtered
      .map(
        (exp) => `
        <article class="exp-row">
          <div class="exp-rail">
            <span class="exp-period">${escapeHtml(exp.period)}</span>
            <h3 class="exp-role">${escapeHtml(exp.role)}</h3>
            <p class="exp-org">${escapeHtml(exp.organization)}</p>
            <span class="exp-type-badge">${escapeHtml(exp.typeBadge)}</span>
          </div>
          <div class="exp-body">
            <p class="exp-context">${escapeHtml(exp.context)}</p>
            <ul class="bullet-list">
              ${exp.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}
            </ul>
          </div>
        </article>`
      )
      .join("");
  }

  function renderProjects(langData) {
    if (!elements.projectsGrid) return;
    const ui = langData.ui;

    elements.projectsGrid.innerHTML = langData.projects
      .map(
        (project) => `
        <article class="project-card">
          <div>
            <div class="project-meta-top">
              <span class="project-index">${escapeHtml(project.number)} / ${escapeHtml(project.category)}</span>
              <span class="project-period">${escapeHtml(project.period)}</span>
            </div>
            <h3 class="project-title">${escapeHtml(project.title)}</h3>
            <p class="project-objective">${escapeHtml(project.objective)}</p>
            <p class="project-outcome-line">
              <span class="project-outcome-label">${escapeHtml(ui.caseOutcomeLabel)}:</span>
              <span>${escapeHtml(project.outcome)}</span>
            </p>
          </div>
          <div class="project-footer">
            <div class="project-tools">
              ${project.tools.map((tool) => `<span class="project-tool">${escapeHtml(tool)}</span>`).join("")}
            </div>
            <button type="button" class="project-detail-btn" data-project-id="${escapeHtml(project.id)}">
              ${escapeHtml(ui.viewCaseBtn)}
            </button>
          </div>
        </article>`
      )
      .join("");
  }

  function renderMetricsAndSkills(langData) {
    if (elements.metricsBand && langData.metricsBand) {
      elements.metricsBand.innerHTML = langData.metricsBand
        .map(
          (stat) => `
          <div class="outcome-stat">
            <p class="outcome-value">${escapeHtml(stat.value)}</p>
            <p class="outcome-label">${escapeHtml(stat.label)}</p>
            <p class="outcome-detail">${escapeHtml(stat.detail)}</p>
          </div>`
        )
        .join("");
    }

    if (elements.skillsGrid && langData.skills) {
      elements.skillsGrid.innerHTML = langData.skills
        .map(
          (group) => `
          <article class="skill-group">
            <h3 class="skill-card-title">${escapeHtml(group.title)}</h3>
            <p class="skill-card-desc">${escapeHtml(group.desc)}</p>
            <div class="tag-list">
              ${group.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
            </div>
          </article>`
        )
        .join("");
    }
  }

  function renderAll() {
    const langData = DATA[currentLang];
    applyStaticTranslations(langData);
    renderDossier(langData);
    renderAboutAndEducation(langData);
    renderExperiences(langData);
    renderProjects(langData);
    renderMetricsAndSkills(langData);
  }

  function getModalFocusableElements() {
    if (!elements.modal) return [];
    return Array.from(
      elements.modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.disabled && el.offsetParent !== null);
  }

  function openProjectModal(projectId) {
    const langData = DATA[currentLang];
    const ui = langData.ui;
    const project = langData.projects.find((p) => p.id === projectId);
    if (!project || !elements.modal) return;

    lastFocusedElement = document.activeElement;
    elements.modalCategory.textContent = `${project.number} · ${project.category} · ${project.period}`;
    elements.modalTitle.textContent = project.title;

    elements.modalBody.innerHTML = `
      <div class="modal-section">
        <h4 class="modal-section-title">${escapeHtml(ui.modalObjective)}</h4>
        <p class="body-text">${escapeHtml(project.objective)}</p>
      </div>
      <div class="modal-section">
        <h4 class="modal-section-title">${escapeHtml(ui.modalContributions)}</h4>
        <ul class="bullet-list">
          ${project.contributions.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}
        </ul>
      </div>
      <div class="modal-section">
        <h4 class="modal-section-title">${escapeHtml(ui.modalOutcome)}</h4>
        <div class="modal-outcome-box">${escapeHtml(project.outcome)}</div>
      </div>
      <div class="modal-section">
        <h4 class="modal-section-title">${escapeHtml(ui.modalTools)}</h4>
        <div class="tag-list">
          ${project.tools.map((tool) => `<span class="tag">${escapeHtml(tool)}</span>`).join("")}
        </div>
      </div>
    `;

    elements.modal.hidden = false;
    document.body.style.overflow = "hidden";
    elements.modalClose.focus();
  }

  function closeProjectModal() {
    if (!elements.modal || elements.modal.hidden) return;
    elements.modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function toggleMobileMenu(forceClose) {
    if (!elements.mobileMenuToggle || !elements.mobileNav) return;
    const isExpanded = elements.mobileMenuToggle.getAttribute("aria-expanded") === "true";
    const nextState = forceClose ? false : !isExpanded;
    elements.mobileMenuToggle.setAttribute("aria-expanded", String(nextState));
    elements.mobileNav.hidden = !nextState;
  }

  function setupScrollSpy() {
    const sections = document.querySelectorAll("main section[id]");
    if (!("IntersectionObserver" in window) || !sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          elements.desktopNavLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
          elements.mobileNavLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) {
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }
    if (errorEl) {
      errorEl.textContent = message || "";
    }
  }

  function clearFormErrors() {
    setFieldError("sender-name", "error-sender-name", "");
    setFieldError("sender-subject", "error-sender-subject", "");
    setFieldError("sender-message", "error-sender-message", "");
    if (elements.formFeedback) {
      elements.formFeedback.textContent = "";
      elements.formFeedback.className = "form-feedback";
    }
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(helper);
    if (!ok) {
      throw new Error("Copy command failed");
    }
  }

  function bindEvents() {
    elements.langButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang");
        if (!nextLang || nextLang === currentLang) return;
        currentLang = nextLang;

        elements.langButtons.forEach((b) => {
          const active = b.getAttribute("data-lang") === currentLang;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        renderAll();
      });
    });

    elements.filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const filter = tab.getAttribute("data-filter");
        if (!filter || filter === currentFilter) return;
        currentFilter = filter;

        elements.filterTabs.forEach((t) => {
          const active = t.getAttribute("data-filter") === currentFilter;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });

        renderExperiences(DATA[currentLang]);
      });
    });

    if (elements.projectsGrid) {
      elements.projectsGrid.addEventListener("click", (event) => {
        const btn = event.target.closest(".project-detail-btn");
        if (!btn) return;
        openProjectModal(btn.getAttribute("data-project-id"));
      });
    }

    if (elements.modalClose) {
      elements.modalClose.addEventListener("click", closeProjectModal);
    }

    if (elements.modal) {
      elements.modal.addEventListener("click", (event) => {
        if (event.target === elements.modal) {
          closeProjectModal();
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeProjectModal();
        toggleMobileMenu(true);
        return;
      }

      if (event.key === "Tab" && elements.modal && !elements.modal.hidden) {
        const focusable = getModalFocusableElements();
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    if (elements.mobileMenuToggle) {
      elements.mobileMenuToggle.addEventListener("click", () => toggleMobileMenu(false));
    }

    elements.mobileNavLinks.forEach((link) => {
      link.addEventListener("click", () => toggleMobileMenu(true));
    });

    if (elements.copyEmailBtn) {
      elements.copyEmailBtn.addEventListener("click", async () => {
        const value = elements.copyEmailBtn.getAttribute("data-copy");
        const ui = DATA[currentLang].ui;
        try {
          await copyText(value);
          elements.copyEmailBtn.textContent = ui.copiedBtn;
          elements.copyEmailBtn.classList.add("is-copied");
          setTimeout(() => {
            elements.copyEmailBtn.textContent = DATA[currentLang].ui.copyBtn;
            elements.copyEmailBtn.classList.remove("is-copied");
          }, 2000);
        } catch {
          elements.copyEmailBtn.textContent = ui.copyFailedBtn;
          setTimeout(() => {
            elements.copyEmailBtn.textContent = DATA[currentLang].ui.copyBtn;
          }, 2000);
        }
      });
    }

    if (elements.contactForm) {
      ["sender-name", "sender-subject", "sender-message"].forEach((fieldId) => {
        const field = document.getElementById(fieldId);
        if (field) {
          field.addEventListener("input", () => {
            setFieldError(fieldId, `error-${fieldId}`, "");
          });
        }
      });

      elements.contactForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const ui = DATA[currentLang].ui;
        const nameInput = document.getElementById("sender-name");
        const orgInput = document.getElementById("sender-org");
        const subjectInput = document.getElementById("sender-subject");
        const messageInput = document.getElementById("sender-message");

        const name = nameInput.value.trim();
        const org = orgInput.value.trim();
        const subject = subjectInput.value.trim();
        const message = messageInput.value.trim();

        let firstInvalid = null;

        if (!name) {
          setFieldError("sender-name", "error-sender-name", ui.formErrorName);
          firstInvalid = firstInvalid || nameInput;
        } else {
          setFieldError("sender-name", "error-sender-name", "");
        }

        if (!subject) {
          setFieldError("sender-subject", "error-sender-subject", ui.formErrorSubject);
          firstInvalid = firstInvalid || subjectInput;
        } else {
          setFieldError("sender-subject", "error-sender-subject", "");
        }

        if (!message) {
          setFieldError("sender-message", "error-sender-message", ui.formErrorMessage);
          firstInvalid = firstInvalid || messageInput;
        } else {
          setFieldError("sender-message", "error-sender-message", "");
        }

        if (firstInvalid) {
          elements.formFeedback.textContent = "";
          elements.formFeedback.className = "form-feedback";
          firstInvalid.focus();
          return;
        }

        const senderLine = org ? `${name} (${org})` : name;
        const body = `${message}\n\n---\n${senderLine}`;
        const mailtoUrl = `mailto:tieppm.work@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        elements.formFeedback.textContent = ui.formSuccessOpened;
        elements.formFeedback.className = "form-feedback is-success";
        window.location.href = mailtoUrl;
      });
    }
  }

  function init() {
    if (elements.year) {
      elements.year.textContent = String(new Date().getFullYear());
    }
    renderAll();
    bindEvents();
    setupScrollSpy();
  }

  init();
})();
