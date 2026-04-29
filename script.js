const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const leadForm = document.getElementById("leadForm");
const popupLeadForm = document.getElementById("popupLeadForm");
const enquiryPopup = document.getElementById("enquiryPopup");
const closePopup = document.getElementById("closePopup");
const GOOGLE_SHEETS_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbzW8IeIQ2eu6PFoYd0_eHoILbr3lcxE6c8qtuheU_wcYANvJlltq2X1yFM7J74MRb1xFA/exec";

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

async function pushLeadToGoogleSheet(payload) {
  if (!GOOGLE_SHEETS_WEBHOOK_URL) return;
  try {
    const body = new URLSearchParams({
      timestamp: payload.timestamp || "",
      source: payload.source || "",
      page_url: payload.page_url || "",
      name: payload.name || "",
      phone: payload.phone || "",
      course: payload.course || "",
      message: payload.message || "",
    });

    await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: body.toString(),
    });
  } catch (error) {
    console.error("Lead sync failed:", error);
  }
}

async function submitEnquiry(formElement, source) {
  const formData = new FormData(formElement);
  const name = (formData.get("name") || "").toString().trim();
  const phone = (formData.get("phone") || "").toString().trim();
  const course = (formData.get("course") || "").toString().trim();
  const message = (formData.get("message") || "").toString().trim();
  const leadPayload = {
    timestamp: new Date().toISOString(),
    source,
    page_url: window.location.href,
    name,
    phone,
    course,
    message,
  };

  await pushLeadToGoogleSheet(leadPayload);
  const text = `Hi PPI, I want details for admission.%0AName: ${encodeURIComponent(name)}%0APhone: ${encodeURIComponent(phone)}%0ACourse: ${encodeURIComponent(course)}%0AMessage: ${encodeURIComponent(message)}`;
  window.open(`https://wa.me/919818874375?text=${text}`, "_blank", "noopener");
}

if (leadForm) {
  leadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await submitEnquiry(leadForm, "main_form");
  });
}

if (popupLeadForm) {
  popupLeadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await submitEnquiry(popupLeadForm, "popup_form");
    if (enquiryPopup) {
      enquiryPopup.classList.remove("is-open");
      enquiryPopup.setAttribute("aria-hidden", "true");
      sessionStorage.setItem("ppiPopupSeen", "1");
    }
  });
}

if (closePopup && enquiryPopup) {
  closePopup.addEventListener("click", () => {
    enquiryPopup.classList.remove("is-open");
    enquiryPopup.setAttribute("aria-hidden", "true");
    sessionStorage.setItem("ppiPopupSeen", "1");
  });

  enquiryPopup.addEventListener("click", (event) => {
    if (event.target === enquiryPopup) {
      enquiryPopup.classList.remove("is-open");
      enquiryPopup.setAttribute("aria-hidden", "true");
      sessionStorage.setItem("ppiPopupSeen", "1");
    }
  });

  if (!sessionStorage.getItem("ppiPopupSeen")) {
    setTimeout(() => {
      enquiryPopup.classList.add("is-open");
      enquiryPopup.setAttribute("aria-hidden", "false");
    }, 1200);
  }
}

const curriculumCards = document.querySelectorAll(".curriculum-card");

function highlightCurriculumFromHash() {
  if (!curriculumCards.length) return;

  curriculumCards.forEach((card) => card.classList.remove("is-active"));
  const hash = window.location.hash;
  if (!hash) return;

  const targetCard = document.querySelector(hash);
  if (targetCard && targetCard.classList.contains("curriculum-card")) {
    targetCard.classList.add("is-active");
  }
}

if (curriculumCards.length) {
  window.addEventListener("hashchange", highlightCurriculumFromHash);
  highlightCurriculumFromHash();
}

/* Fixed UI must not use scroll-reveal (would override transform / trap opacity below threshold). */
const revealTargets = document.querySelectorAll(
  ".hero, .section, .course-card, .review-card, .detail-card, .curriculum-card, .feature-card"
);

if (revealTargets.length && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -40px 0px" }
  );

  revealTargets.forEach((element) => {
    element.classList.add("reveal-on-scroll");
    revealObserver.observe(element);
  });
}
