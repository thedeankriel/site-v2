const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".site-nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
}

document.querySelectorAll("#year").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

const launchConfig = window.DEAN_SITE_CONFIG || {};
document.querySelectorAll("[data-contact-email]").forEach((element) => {
  if (!launchConfig.contactEmail) return;
  element.href = `mailto:${launchConfig.contactEmail}`;
  element.textContent = launchConfig.contactEmail;
});
document.querySelectorAll("[data-business-phone]").forEach((element) => {
  if (!launchConfig.businessPhone) return;
  element.href = `tel:${launchConfig.businessPhone.replace(/[^+\d]/g, "")}`;
  element.textContent = launchConfig.businessPhone;
});

const attributionFields = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content"
];

document.querySelectorAll("[data-enquiry-form]").forEach((form) => {
  const parameters = new URLSearchParams(window.location.search);
  const config = launchConfig;
  const formEndpoint = (config.formEndpoint || "").trim();
  const status = form.querySelector(".form-status");

  attributionFields.forEach((field) => {
    const input = form.querySelector(`[name="${field}"]`);
    if (input) input.value = parameters.get(field) || "";
  });

  const landingPage = form.querySelector('[name="landing_page"]');
  const referrer = form.querySelector('[name="referrer"]');
  if (landingPage) landingPage.value = window.location.href;
  if (referrer) referrer.value = document.referrer || "";

  if (formEndpoint) {
    form.action = formEndpoint;
  } else {
    form.removeAttribute("action");
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");

    if (!formEndpoint) {
      if (status) {
        status.textContent = "Direct form submission is currently paused. Please connect via LinkedIn in the meantime.";
      }
      return;
    }

    if (status) status.textContent = "Sending your enquiry…";
    if (button) button.disabled = true;
    try {
      const response = await fetch(formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.message || "Submission failed");
      form.reset();
      if (status) status.textContent = result.message;
    } catch (error) {
      if (status) {
        status.textContent = error.message || "We could not send your enquiry right now. Please try again shortly or connect via LinkedIn.";
      }
    } finally {
      if (button) button.disabled = false;
    }
  });
});