(() => {
  "use strict";

  const WORKS = Object.freeze({
    taktum: {
      index: "I",
      title: "taktum",
      category: "Audio · Rust",
      year: "2026",
      body: "A lightweight, cross-platform terminal metronome written in Rust. Synthesizes 48 kHz sinusoidal downbeat (880 Hz) and beat (440 Hz) clicks with attack/release envelopes via rodio and clap, packaged as a Nix flake.",
      tags: ["metronome", "nix-flake", "ratatui-rs"],
      url: "https://github.com/nettzsu/taktum",
    },
    sonorg: {
      index: "II",
      title: "sonorg",
      category: "Audio · Python",
      year: "2026",
      body: "A tool for turning youtube videos and audio recordings into org-mode notes. Built with FastAPI, yt-dlp, local faster-whisper transcription, and Nix flakes.",
      tags: [
        "fastapi",
        "gemini-api",
        "nix-flake",
        "org-mode",
        "speech-to-text-transcription",
      ],
      url: "https://github.com/nettzsu/sonorg",
    },
    "nix-ml-templates": {
      index: "III",
      title: "nix-ml-templates",
      category: "ML & Data · Nix",
      year: "2026",
      body: "Machine learning project templates for Nix users. Flake starters with uv2nix, Jupyter, and PyTorch for pinned Python environments.",
      tags: [
        "jupyter",
        "machine-learning",
        "nix-flake",
        "nix-templates",
        "torch",
        "uv2nix",
      ],
      url: "https://github.com/nettzsu/nix-ml-templates",
    },
    "bialystok-apartments-eda": {
      index: "IV",
      title: "bialystok-apartments-eda",
      category: "ML & Data · Jupyter",
      year: "2026",
      body: "Geospatial EDA of Białystok's rental apartment market, built from apartment listings scraped from OLX.pl.",
      tags: ["eda", "geospatial-visualization", "jupyter"],
      url: "https://github.com/nettzsu/bialystok-apartments-eda",
    },
    "org-roam-ui.nvim": {
      index: "V",
      title: "org-roam-ui.nvim",
      category: "Systems · TypeScript",
      year: "2026",
      body: "An interactive browser graph for org-roam.nvim notes.",
      tags: ["nvim-plugin", "org-roam-ui"],
      url: "https://github.com/nettzsu/org-roam-ui.nvim",
    },
    nixfiles: {
      index: "VI",
      title: "nixfiles",
      category: "Systems · Nix",
      year: "2026",
      body: "My personal Nix configuration files, covering NixOS, Home Manager, niri, Neovim, and per-language dev shells.",
      tags: [
        "home-manager",
        "nix-configuration",
        "nix-dotfiles",
        "nix-templates",
        "nixos",
      ],
      url: "https://github.com/nettzsu/nixfiles",
    },
    Phoevra: {
      index: "VII",
      title: "Phoevra",
      category: "Audio · Pascal",
      year: "2026",
      body: "A MIDI software synthesizer written in Delphi (VCL). Built as a university coursework project at BSUIR.",
      tags: [],
      url: "https://github.com/nettzsu/Phoevra",
    },
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const initAudio = () => {
    const audio = document.getElementById("ambient");
    const sound = document.getElementById("sound");
    if (!audio || !sound) return;

    audio.volume = 0.3;

    const toggleAudio = async () => {
      if (!audio.paused) {
        audio.pause();
      } else {
        try {
          await audio.play();
        } catch (err) {
          if (err?.name !== "AbortError") {
            sound.title = "Audio unavailable. Click to retry.";
            sound.setAttribute("aria-pressed", "false");
          }
        }
      }
    };

    sound.addEventListener("click", toggleAudio);

    audio.addEventListener("playing", () => {
      sound.setAttribute("aria-pressed", "true");
      sound.title = "Pause music (M)";
    });

    audio.addEventListener("pause", () => {
      sound.setAttribute("aria-pressed", "false");
      sound.title = "Play music (M)";
    });

    document.addEventListener("keydown", (e) => {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.key.toLowerCase() !== "m"
      ) {
        return;
      }

      const target = e.target;
      if (
        target instanceof Element &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          target.closest?.("[contenteditable]"))
      ) {
        return;
      }

      toggleAudio();
    });
  };

  const initMotion = () => {
    const video = document.getElementById("acheron-video");
    if (!video) return;

    const syncReducedMotion = () => {
      if (reducedMotion.matches) {
        video.autoplay = false;
        video.removeAttribute("autoplay");
        video.pause();
      } else if (video.paused) {
        video.play()?.catch(() => {});
      }
    };

    video.addEventListener("playing", () => {
      if (reducedMotion.matches) {
        video.pause();
      }
    });

    syncReducedMotion();
    reducedMotion.addEventListener("change", syncReducedMotion);
  };

  const initWorksFilter = () => {
    const PAGE_SIZE = 6;
    const worksSection = document.getElementById("works");
    const buttons = Array.from(
      document.querySelectorAll(".filter-btn[data-filter]"),
    );
    const cards = Array.from(
      document.querySelectorAll(".work-card[data-category]"),
    );
    const status = document.getElementById("works-status");
    const pagination = document.getElementById("works-pagination");
    const prevBtn = document.getElementById("works-prev");
    const nextBtn = document.getElementById("works-next");
    const pageInfo = document.getElementById("works-page-info");
    if (!buttons.length || !cards.length) return;

    const filterLabels = {
      audio: "Audio",
      ml: "ML & Data",
      systems: "Systems",
    };

    let currentFilter = "all";
    let currentPage = 1;

    const render = () => {
      for (const btn of buttons) {
        btn.setAttribute(
          "aria-pressed",
          String(btn.dataset.filter === currentFilter),
        );
      }

      const matching =
        currentFilter === "all"
          ? cards
          : cards.filter((card) => card.dataset.category === currentFilter);

      const totalPages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;
      if (currentPage < 1) currentPage = 1;

      const start = (currentPage - 1) * PAGE_SIZE;
      const pageCards = new Set(matching.slice(start, start + PAGE_SIZE));

      for (const card of cards) {
        card.hidden = !pageCards.has(card);
      }

      if (pagination) {
        pagination.hidden = totalPages <= 1;
      }
      if (prevBtn) {
        prevBtn.disabled = currentPage <= 1;
      }
      if (nextBtn) {
        nextBtn.disabled = currentPage >= totalPages;
      }
      if (pageInfo) {
        pageInfo.textContent = `Page ${currentPage} / ${totalPages}`;
      }

      if (status) {
        const suffix =
          currentFilter === "all"
            ? ""
            : ` (${filterLabels[currentFilter] || currentFilter})`;
        if (totalPages > 1) {
          const from = start + 1;
          const to = start + pageCards.size;
          const range = from === to ? `${from}` : `${from}-${to}`;
          status.textContent = `Showing ${range} of ${matching.length} works${suffix}`;
        } else {
          status.textContent = `Showing ${matching.length} of ${cards.length} works${suffix}`;
        }
      }
    };

    const goToPage = (page) => {
      currentPage = page;
      render();
      if (worksSection && worksSection.getBoundingClientRect().top < 0) {
        worksSection.scrollIntoView({
          behavior: reducedMotion.matches ? "auto" : "smooth",
          block: "start",
        });
      }
    };

    for (const btn of buttons) {
      btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter || "all";
        currentPage = 1;
        render();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (currentPage > 1) goToPage(currentPage - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        goToPage(currentPage + 1);
      });
    }

    render();
  };

  const initWorkDialog = () => {
    const dialog = document.getElementById("work-dialog");
    const closeBtn = document.getElementById("dialog-close");
    const indexEl = document.getElementById("dialog-index");
    const categoryEl = document.getElementById("dialog-category");
    const yearEl = document.getElementById("dialog-year");
    const titleEl = document.getElementById("dialog-title");
    const bodyEl = document.getElementById("dialog-body");
    const tagsEl = document.getElementById("dialog-tags");
    const linkEl = document.getElementById("dialog-link");
    if (
      !dialog ||
      !closeBtn ||
      !indexEl ||
      !categoryEl ||
      !yearEl ||
      !titleEl ||
      !bodyEl ||
      !tagsEl
    ) {
      return;
    }

    let lastTrigger = null;

    document.addEventListener("click", (e) => {
      if (!(e.target instanceof Element)) return;
      const trigger = e.target.closest("[data-work-id]");
      if (!trigger) return;

      const id = trigger.dataset.workId;
      if (!id || !Object.prototype.hasOwnProperty.call(WORKS, id)) return;
      const work = WORKS[id];

      indexEl.textContent = work.index;
      categoryEl.textContent = work.category;
      yearEl.textContent = work.year;
      titleEl.textContent = work.title;
      bodyEl.textContent = work.body;

      const tagNodes = work.tags.map((tag) => {
        const li = document.createElement("li");
        li.className = "tag";
        li.textContent = tag;
        return li;
      });
      tagsEl.replaceChildren(...tagNodes);

      if (linkEl) {
        if (work.url) {
          linkEl.href = work.url;
          linkEl.hidden = false;
        } else {
          linkEl.hidden = true;
        }
      }

      lastTrigger = trigger;
      if (typeof dialog.showModal === "function" && !dialog.open) {
        dialog.showModal();
      }
    });

    closeBtn.addEventListener("click", () => {
      if (dialog.open) dialog.close();
    });

    let backdropPointerDown = false;

    dialog.addEventListener("pointerdown", (e) => {
      backdropPointerDown = e.target === dialog;
    });

    dialog.addEventListener("click", (e) => {
      if (backdropPointerDown && e.target === dialog && dialog.open) {
        dialog.close();
      }
      backdropPointerDown = false;
    });

    dialog.addEventListener("close", () => {
      if (
        lastTrigger &&
        lastTrigger.isConnected &&
        typeof lastTrigger.focus === "function"
      ) {
        lastTrigger.focus();
      }
      lastTrigger = null;
    });
  };

  const initCopyEmail = () => {
    const btn = document.getElementById("copy-email");
    const feedback = document.getElementById("copy-feedback");
    if (!btn || !feedback) return;

    let resetTimer = null;

    const fallbackCopy = (text) => {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();

      let copied = false;
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }

      document.body.removeChild(textarea);
      btn.focus();
      return copied;
    };

    btn.addEventListener("click", async () => {
      const email = btn.dataset.email || "maximiliankuzniatsou@gmail.com";
      let copied = false;

      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch {
          copied = fallbackCopy(email);
        }
      } else {
        copied = fallbackCopy(email);
      }

      if (resetTimer !== null) {
        window.clearTimeout(resetTimer);
        resetTimer = null;
      }

      if (copied) {
        btn.dataset.copied = "true";
        feedback.textContent = "";
        window.requestAnimationFrame(() => {
          feedback.textContent = "Copied to clipboard.";
        });
        resetTimer = window.setTimeout(() => {
          delete btn.dataset.copied;
          feedback.textContent = "";
          resetTimer = null;
        }, 2500);
      } else {
        delete btn.dataset.copied;
        feedback.textContent = "Copy failed. Select address manually.";
      }
    });
  };

  const initNavAndReveal = () => {
    const menuToggle = document.getElementById("menu-toggle");
    const navMenu = document.getElementById("nav-menu");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));

    if (menuToggle && navMenu) {
      const setMenuOpen = (isOpen) => {
        navMenu.classList.toggle("is-open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
      };

      menuToggle.addEventListener("click", () => {
        const isOpen = navMenu.classList.contains("is-open");
        setMenuOpen(!isOpen);
      });

      for (const link of navLinks) {
        link.addEventListener("click", () => {
          if (navMenu.classList.contains("is-open")) {
            setMenuOpen(false);
          }
        });
      }

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && navMenu.classList.contains("is-open")) {
          setMenuOpen(false);
          menuToggle.focus();
        }
      });

      const header = document.getElementById("site-header");
      document.addEventListener("click", (e) => {
        if (
          navMenu.classList.contains("is-open") &&
          header &&
          e.target instanceof Node &&
          !header.contains(e.target)
        ) {
          setMenuOpen(false);
        }
      });

      const desktopMQ = window.matchMedia("(min-width: 700px)");
      desktopMQ.addEventListener("change", (e) => {
        if (e.matches && navMenu.classList.contains("is-open")) {
          setMenuOpen(false);
        }
      });
    }

    const reveals = Array.from(document.querySelectorAll(".reveal"));
    if (reveals.length) {
      if (reducedMotion.matches || !("IntersectionObserver" in window)) {
        for (const el of reveals) {
          el.classList.add("is-visible");
        }
      } else {
        const revealObserver = new IntersectionObserver(
          (entries, observer) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
              }
            }
          },
          { threshold: 0.01, rootMargin: "0px" },
        );

        for (const el of reveals) {
          revealObserver.observe(el);
        }
      }
    }

    const sections = Array.from(
      document.querySelectorAll("#about, #works, #chronicle, #contact"),
    );
    if (
      sections.length &&
      navLinks.length &&
      "IntersectionObserver" in window
    ) {
      const setActiveSection = (id) => {
        const targetHref = `#${id}`;
        for (const link of navLinks) {
          if (link.getAttribute("href") === targetHref) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        }
      };

      const sectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && entry.target.id) {
              setActiveSection(entry.target.id);
            }
          }
        },
        { rootMargin: "-30% 0px -55% 0px" },
      );

      for (const section of sections) {
        sectionObserver.observe(section);
      }
    }
  };

  const init = () => {
    initAudio();
    initMotion();
    initWorksFilter();
    initWorkDialog();
    initCopyEmail();
    initNavAndReveal();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
