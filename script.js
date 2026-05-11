const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const quantityInput = document.querySelector("#quantity");
const cartToast = document.querySelector("#cartToast");
const addToCart = document.querySelector("#addToCart");
const checkout = document.querySelector("#checkout");
const contactForm = document.querySelector("#contact");
const revealItems = document.querySelectorAll(".reveal");

const showToast = (message) => {
  cartToast.textContent = message;
  cartToast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => cartToast.classList.remove("show"), 3000);
};

navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("nav-open", isOpen);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }
});

document.querySelectorAll("[data-qty]").forEach((button) => {
  button.addEventListener("click", () => {
    const current = Number(quantityInput.value) || 1;
    const next = button.dataset.qty === "increase" ? current + 1 : current - 1;
    quantityInput.value = Math.min(9, Math.max(1, next));
  });
});

addToCart.addEventListener("click", () => {
  const quantity = Number(quantityInput.value) || 1;
  showToast(`${quantity} Pill Pulse Starter Kit${quantity > 1 ? "s" : ""} added to cart.`);
});

checkout.addEventListener("click", () => {
  const quantity = Number(quantityInput.value) || 1;
  const total = quantity * 4499;
  showToast(`Order preview ready. Total: ₹${total.toLocaleString("en-IN")}.`);
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

revealItems.forEach((item) => revealObserver.observe(item));

document.querySelectorAll(".faq-item").forEach((item) => {
  item.addEventListener("click", () => {
    item.classList.toggle("open");
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = contactForm.querySelector(".form-message");
  message.textContent = "Thanks. NovaCare will follow up with you shortly.";
  contactForm.reset();
});
