/* HEJI SEALS — site interactions. Vanilla JS, no dependencies. */
(function () {
  "use strict";

  var doc = document;

  /* ---------- Mobile navigation ---------- */
  var navToggle = doc.getElementById("navToggle");
  var primaryNav = doc.getElementById("primaryNav");

  function setNav(open) {
    if (!primaryNav || !navToggle) return;
    primaryNav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    doc.body.classList.toggle("nav-open", open);
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      setNav(!primaryNav.classList.contains("is-open"));
    });

    primaryNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setNav(false);
      });
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        setNav(false);
        navToggle.focus();
      }
    });

    var desktop = window.matchMedia("(min-width: 981px)");
    var onBreakpoint = function (event) {
      if (event.matches) setNav(false);
    };
    if (desktop.addEventListener) desktop.addEventListener("change", onBreakpoint);
    else if (desktop.addListener) desktop.addListener(onBreakpoint);
  }

  /* ---------- Reveal on scroll ---------- */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function revealAll() {
    revealItems.forEach(function (el) { el.classList.add("is-in"); });
  }

  if (!revealItems.length) {
    /* nothing to do */
  } else if (!("IntersectionObserver" in window) || reduceMotion) {
    revealAll();
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -6% 0px" });

    revealItems.forEach(function (el) { observer.observe(el); });

    /* Safety net: if something is already on screen after load, do not leave it hidden. */
    window.addEventListener("load", function () {
      window.setTimeout(function () {
        revealItems.forEach(function (el) {
          if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
            el.classList.add("is-in");
          }
        });
      }, 600);
    });
  }

  /* ---------- FAQ: one open at a time ---------- */
  var faqItems = Array.prototype.slice.call(doc.querySelectorAll(".faq-item"));
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item && other.open) other.open = false;
      });
    });
  });

  /* ---------- Toast + clipboard ---------- */
  var toastEl = doc.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) {
      toastEl = doc.createElement("div");
      toastEl.id = "toast";
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      doc.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var helper = doc.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.top = "-1000px";
      doc.body.appendChild(helper);
      helper.select();
      try {
        var ok = doc.execCommand("copy");
        doc.body.removeChild(helper);
        if (ok) resolve(); else reject(new Error("copy failed"));
      } catch (err) {
        doc.body.removeChild(helper);
        reject(err);
      }
    });
  }

  doc.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy") || "";
      var message = button.getAttribute("data-copy-message") || "Copied";
      copyText(value).then(
        function () { showToast(message); },
        function () { showToast("Copy failed — please select and copy manually."); }
      );
    });
  });

  /* ---------- RFQ form: compose an email or WhatsApp message ---------- */
  var form = doc.getElementById("rfqForm");
  if (form) {
    var fields = [
      ["name", "Name"],
      ["company", "Company"],
      ["email", "Email"],
      ["phone", "Phone / WhatsApp"],
      ["country", "Country"],
      ["product", "Product / design"],
      ["size", "Size / standard"],
      ["material", "Material / filler"],
      ["media", "Media"],
      ["pressure", "Working pressure"],
      ["temperature", "Working temperature"],
      ["quantity", "Quantity"],
      ["destination", "Delivery destination"],
      ["message", "Notes"]
    ];
    var statusEl = doc.getElementById("formStatus");
    var emailButton = doc.getElementById("sendEmail");
    var whatsappButton = doc.getElementById("sendWhatsApp");
    var copyButton = doc.getElementById("copyInquiry");
    var salesEmail = "sales@nfhejiseals.com";
    var whatsappNumber = "8617728715052";

    var setStatus = function (text, isError) {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.classList.toggle("is-error", !!isError);
    };

    var getData = function () {
      var data = {};
      fields.forEach(function (pair) {
        var el = form.elements[pair[0]];
        data[pair[0]] = el && el.value ? el.value.trim() : "";
      });
      return data;
    };

    var buildMessage = function (data) {
      var lines = ["INQUIRY — HEJI SEALS", ""];
      fields.forEach(function (pair) {
        var value = data[pair[0]];
        if (value) lines.push(pair[1] + ": " + value);
      });
      lines.push("", "Sent from nfhsealing.com");
      return lines.join("\n");
    };

    var validate = function () {
      if (typeof form.reportValidity === "function" && !form.reportValidity()) {
        setStatus("Please complete the required fields before sending.", true);
        return false;
      }
      return true;
    };

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validate()) return;
      var data = getData();
      var subject = "Quotation request — " + (data.product || "Industrial sealing") + (data.company ? " — " + data.company : "");
      var mailto = "mailto:" + salesEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(buildMessage(data));
      setStatus("Opening your email app with the inquiry. If nothing happens, use “Copy inquiry” and send it to " + salesEmail + ".");
      window.location.href = mailto;
    });

    if (whatsappButton) {
      whatsappButton.addEventListener("click", function () {
        if (!validate()) return;
        var data = getData();
        var url = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(buildMessage(data));
        var opened = window.open(url, "_blank", "noopener");
        if (!opened) {
          setStatus("Your browser blocked the WhatsApp window. Use “Copy inquiry” and paste it into WhatsApp, or message +86 177 2871 5052.", true);
        } else {
          setStatus("Opening WhatsApp with your inquiry…");
        }
      });
    }

    if (copyButton) {
      copyButton.addEventListener("click", function () {
        if (!validate()) return;
        var data = getData();
        copyText(buildMessage(data)).then(
          function () { setStatus("Inquiry copied. Paste it into an email to " + salesEmail + " or a WhatsApp message to +86 177 2871 5052."); showToast("Inquiry copied"); },
          function () { setStatus("Copy failed — please select the fields and copy them manually.", true); }
        );
      });
    }

    /* Buttons other than the submit button should not submit the form. */
    [whatsappButton, copyButton].forEach(function (button) {
      if (button) button.setAttribute("type", "button");
    });
  }
})();
