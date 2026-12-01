// ---- Data (PLACEHOLDER PRICES: edit these) ----
const DRINKS = [
  { id: 1, emoji: "🌿", name: "Nannari Sharabath", price: 20 },
  { id: 2, emoji: "🌶️", name: "Masala Soda",       price: 20 },
  { id: 3, emoji: "🥛", name: "Butter Milk",       price: 15 },
  { id: 4, emoji: "🍋", name: "Lemon Soda Salt",   price: 15 },
  { id: 5, emoji: "🍬", name: "Lemon Soda Sweet",  price: 15 }
];
const WHATSAPP_NUMBER = "918977496902";

let cart = {};
let rating = 0;
let reviews = [];

const $ = (id) => document.getElementById(id);

function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
}

// ---- Menu ----
function renderMenu() {
  $("menu").innerHTML = DRINKS.map(d => `
    <div class="item">
      <div><div class="name">${d.emoji} ${d.name}</div><div class="price">₹${d.price}</div></div>
      <button data-add="${d.id}">Add</button>
    </div>`).join("");
  $("reviewDrink").innerHTML = DRINKS.map(d => `<option>${d.emoji} ${d.name}</option>`).join("");
}

// ---- Cart ----
function showToast() {
  const t = $("toast");
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1200);
}
function renderCart() {
  const ids = Object.keys(cart);
  let count = 0, total = 0;
  $("cartItems").innerHTML = ids.length ? ids.map(id => {
    const d = DRINKS.find(x => x.id == id), q = cart[id];
    count += q; total += q * d.price;
    return `<div class="cart-row"><div>${d.emoji} ${d.name}<br><small>₹${d.price}</small></div>
      <div class="qty"><button data-dec="${id}">−</button><span>${q}</span><button data-inc="${id}">+</button></div>
      <b>₹${q * d.price}</b></div>`;
  }).join("") : "<p>Your cart is empty.</p>";
  $("cartCount").textContent = count + (count === 1 ? " item" : " items");
  $("cartTotal").textContent = "₹" + total;
}
function sendWhatsApp() {
  const ids = Object.keys(cart);
  if (!ids.length) return;
  let total = 0;
  const lines = ids.map(id => {
    const d = DRINKS.find(x => x.id == id), q = cart[id];
    total += q * d.price;
    return `${d.name} x ${q} = ₹${q * d.price}`;
  });
  const name = $("custName").value.trim() || "Customer";
  const msg = `New order - Soda Hub\nName: ${name}\n\n${lines.join("\n")}\n\nTotal: ₹${total}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
}

// ---- Reviews ----
function renderStars() {
  $("starInput").innerHTML = [1, 2, 3, 4, 5].map(n =>
    `<span data-star="${n}" class="${n <= rating ? "on" : ""}">⭐</span>`).join(" ");
}
function renderReviews() {
  const n = reviews.length;
  const avg = n ? (reviews.reduce((s, r) => s + r.rating, 0) / n).toFixed(1) : "4.8";
  $("avgRating").textContent = avg;
  $("reviewCount").textContent = `(${n} review${n === 1 ? "" : "s"})`;
  $("reviewList").innerHTML = reviews.slice(-5).reverse().map(r => `
    <div class="review"><b>${esc(r.name)}</b> ${"⭐".repeat(r.rating)}<br>
    <small>${esc(r.drink)}</small><br>${esc(r.text)}</div>`).join("");
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function postReview() {
  if (!rating) { alert("Please select a star rating."); return; }
  reviews.push({
    name: $("reviewName").value.trim() || "Guest",
    drink: $("reviewDrink").value,
    rating, text: $("reviewText").value.trim()
  });
  save("sodahub_reviews", reviews);
  rating = 0; $("reviewText").value = ""; $("reviewName").value = "";
  renderStars(); renderReviews();
}

// ---- QR ----
function makeQR() {
  if (typeof QRCode === "undefined") return;
  new QRCode($("qrcode"), { text: window.location.href, width: 180, height: 180, colorDark: "#e5541f" });
}
function downloadQR() {
  const canvas = document.querySelector("#qrcode canvas");
  const img = document.querySelector("#qrcode img");
  const href = canvas ? canvas.toDataURL("image/png") : (img ? img.src : "");
  if (!href) return;
  const a = document.createElement("a");
  a.href = href; a.download = "soda-hub-qr.png"; a.click();
}

// ---- Events ----
document.addEventListener("click", (e) => {
  const t = e.target;
  if (t.dataset.add) { cart[t.dataset.add] = (cart[t.dataset.add] || 0) + 1; renderCart(); showToast(); }
  if (t.dataset.inc) { cart[t.dataset.inc]++; renderCart(); }
  if (t.dataset.dec) { if (--cart[t.dataset.dec] <= 0) delete cart[t.dataset.dec]; renderCart(); }
  if (t.dataset.star) { rating = +t.dataset.star; renderStars(); }
});
$("openCart").onclick = () => $("drawer").classList.add("open");
$("closeCart").onclick = () => $("drawer").classList.remove("open");
$("clearCart").onclick = () => { cart = {}; renderCart(); };
$("sendWhatsApp").onclick = sendWhatsApp;
$("postReview").onclick = postReview;
$("downloadQR").onclick = downloadQR;

// ---- Init ----
reviews = load("sodahub_reviews", []);
renderMenu(); renderCart(); renderStars(); renderReviews(); makeQR();
