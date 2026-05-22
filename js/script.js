/**
 * Knowledge Logistic — Main JavaScript
 */

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "27810947144";
  const WHATSAPP_DEFAULT_MSG =
    "Hi Knowledge Logistic, I would like to enquire about your services.";

  /* ---------- WhatsApp helpers ---------- */
  function buildWhatsAppUrl(message) {
    const text = encodeURIComponent(message || WHATSAPP_DEFAULT_MSG);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
  }

  function initWhatsAppLinks() {
    document.querySelectorAll("[data-whatsapp]").forEach(function (el) {
      const customMsg = el.getAttribute("data-whatsapp-message");
      el.setAttribute("href", buildWhatsAppUrl(customMsg));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
      if (!el.getAttribute("aria-label")) {
        el.setAttribute("aria-label", "Chat on WhatsApp");
      }
    });
  }

  /* ---------- Active nav link ---------- */
  function setActiveNavLink() {
    const path = window.location.pathname.split("/").pop() || "index.html";
    const current =
      path === "" || path === "/" ? "index.html" : path.toLowerCase();

    document.querySelectorAll(".navbar-kl .nav-link").forEach(function (link) {
      const href = (link.getAttribute("href") || "").toLowerCase();
      const linkFile = href.split("/").pop();

      if (
        linkFile === current ||
        (current === "index.html" && (linkFile === "index.html" || href === "./" || href === "/"))
      ) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
      }
    });
  }

  /* ---------- Smooth scroll for anchor links ---------- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener("click", function (e) {
        const targetId = this.getAttribute("href");
        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        const navHeight =
          document.querySelector(".navbar-kl")?.offsetHeight || 0;
        const top =
          target.getBoundingClientRect().top + window.scrollY - navHeight - 12;

        window.scrollTo({ top: top, behavior: "smooth" });

        const collapse = document.querySelector(".navbar-collapse.show");
        if (collapse && typeof bootstrap !== "undefined") {
          bootstrap.Collapse.getOrCreateInstance(collapse).hide();
        }
      });
    });
  }

  /* ---------- Scroll to top ---------- */
  function initScrollToTop() {
    const btn = document.getElementById("scrollTopBtn");
    if (!btn) return;

    window.addEventListener(
      "scroll",
      function () {
        if (window.scrollY > 400) {
          btn.classList.add("visible");
        } else {
          btn.classList.remove("visible");
        }
      },
      { passive: true }
    );

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Contact form validation ---------- */
  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const fields = {
      fullName: {
        el: document.getElementById("fullName"),
        validate: function (v) {
          return v.trim().length >= 2;
        },
        message: "Please enter your full name (at least 2 characters).",
      },
      phone: {
        el: document.getElementById("phone"),
        validate: function (v) {
          const digits = v.replace(/\D/g, "");
          return digits.length >= 10;
        },
        message: "Please enter a valid South African phone number (10+ digits).",
      },
      email: {
        el: document.getElementById("email"),
        validate: function (v) {
          if (!v.trim()) return true;
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
        },
        message: "Please enter a valid email address.",
      },
      service: {
        el: document.getElementById("service"),
        validate: function (v) {
          return v !== "";
        },
        message: "Please select the service you need.",
      },
      message: {
        el: document.getElementById("message"),
        validate: function (v) {
          return v.trim().length >= 10;
        },
        message: "Please enter a message (at least 10 characters).",
      },
    };

    function showError(fieldKey) {
      const field = fields[fieldKey];
      if (!field.el) return false;

      field.el.classList.add("is-invalid");
      field.el.classList.remove("is-valid");

      let feedback = field.el.parentElement.querySelector(".invalid-feedback");
      if (!feedback) {
        feedback = document.createElement("div");
        feedback.className = "invalid-feedback";
        field.el.parentElement.appendChild(feedback);
      }
      feedback.textContent = field.message;
      return false;
    }

    function showValid(fieldKey) {
      const field = fields[fieldKey];
      if (!field.el) return;

      field.el.classList.remove("is-invalid");
      field.el.classList.add("is-valid");
    }

    function validateField(fieldKey) {
      const field = fields[fieldKey];
      if (!field.el) return true;

      const value = field.el.value;
      if (field.validate(value)) {
        showValid(fieldKey);
        return true;
      }
      showError(fieldKey);
      return false;
    }

    Object.keys(fields).forEach(function (key) {
      const field = fields[key];
      if (!field.el) return;

      field.el.addEventListener("blur", function () {
        validateField(key);
      });

      field.el.addEventListener("input", function () {
        if (field.el.classList.contains("is-invalid")) {
          validateField(key);
        }
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      let isValid = true;
      Object.keys(fields).forEach(function (key) {
        if (!validateField(key)) isValid = false;
      });

      if (!isValid) {
        const firstInvalid = form.querySelector(".is-invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const fullName = fields.fullName.el.value.trim();
      const phone = fields.phone.el.value.trim();
      const email = fields.email.el.value.trim();
      const service = fields.service.el.options[fields.service.el.selectedIndex].text;
      const message = fields.message.el.value.trim();

      const waMessage =
        `*New enquiry from website*\n\n` +
        `Name: ${fullName}\n` +
        `Phone: ${phone}\n` +
        (email ? `Email: ${email}\n` : "") +
        `Service: ${service}\n\n` +
        `Message:\n${message}`;

      const successAlert = document.getElementById("formSuccess");
      if (successAlert) {
        successAlert.classList.remove("d-none");
        successAlert.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      window.open(buildWhatsAppUrl(waMessage), "_blank", "noopener,noreferrer");

      form.reset();
      Object.keys(fields).forEach(function (key) {
        if (fields[key].el) {
          fields[key].el.classList.remove("is-valid", "is-invalid");
        }
      });
    });
  }

  /* ---------- Navbar scroll shadow ---------- */
  function initNavbarScroll() {
    const navbar = document.querySelector(".navbar-kl");
    if (!navbar) return;

    window.addEventListener(
      "scroll",
      function () {
        if (window.scrollY > 10) {
          navbar.style.boxShadow = "0 4px 16px rgba(0, 0, 0, 0.2)";
        } else {
          navbar.style.boxShadow = "0 2px 12px rgba(0, 0, 0, 0.15)";
        }
      },
      { passive: true }
    );
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initWhatsAppLinks();
    setActiveNavLink();
    initSmoothScroll();
    initScrollToTop();
    initContactForm();
    initNavbarScroll();
  });
})();
