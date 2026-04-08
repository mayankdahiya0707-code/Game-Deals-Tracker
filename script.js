let dealsData = [];
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

let savedTheme = localStorage.getItem("theme");
let btn = document.getElementById("themeBtn");

if (savedTheme === "dark") {
  document.body.classList.add("dark");
  if (btn) btn.innerText = "☀️ Light Mode";
} else {
  if (btn) btn.innerText = "🌙 Dark Mode";
}

async function fetchDeals() {
  let loading = document.getElementById("loading");
  loading.style.display = "block";

  let res = await fetch("https://www.cheapshark.com/api/1.0/deals");
  let data = await res.json();

  dealsData = data;
  applyFilters();

  loading.style.display = "none";
}

function applyFilters() {
  let searchValue = document.getElementById("searchInput").value.toLowerCase();
  let priceFilter = document.getElementById("priceFilter").value;
  let sortOption = document.getElementById("sortOption").value;

  let result = dealsData
    .filter(deal =>
      deal.title.toLowerCase().includes(searchValue)
    )
    .filter(deal => {
      if (priceFilter === "low") return deal.salePrice < 15;
      if (priceFilter === "high") return deal.salePrice > 15;
      return true;
    });

  if (sortOption === "price") {
    result.sort((a, b) => a.salePrice - b.salePrice);
  } else if (sortOption === "discount") {
    result.sort((a, b) => b.savings - a.savings);
  }

  displayDeals(result);
}

function displayDeals(data) {
  let container = document.getElementById("dealsContainer");

  if (data.length === 0) {
    container.innerHTML = "<p>No games found 😢</p>";
    return;
  }

  container.innerHTML = data.map(deal => `
    <div class="card">
      <img src="${deal.thumb}">
      <h3>${deal.title}</h3>
      <p class="price">₹${deal.salePrice}</p>
      <p><s>₹${deal.normalPrice}</s></p>
      <p class="discount">-${Math.round(deal.savings)}%</p>
      <button onclick='addToWishlist(${JSON.stringify(deal)})'>❤️</button>
    </div>
  `).join("");
}

document.getElementById("searchInput").addEventListener("input", applyFilters);

function addToWishlist(deal) {
  let exists = wishlist.find(item => item.dealID === deal.dealID);

  if (!exists) {
    wishlist.push(deal);
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    displayWishlist();
  }
}

function displayWishlist() {
  let container = document.getElementById("wishlistContainer");

  container.innerHTML = wishlist.map(item => `
    <div class="card">
      <img src="${item.thumb}">
      <p>${item.title}</p>
      <p class="price">₹${item.salePrice}</p>
      <button onclick="removeFromWishlist('${item.dealID}')">❌ Remove</button>
    </div>
  `).join("");
}

function removeFromWishlist(id) {
  wishlist = wishlist.filter(item => String(item.dealID) !== String(id));
  localStorage.setItem("wishlist", JSON.stringify(wishlist));
  displayWishlist();
}

function toggleTheme() {
  let body = document.body;
  let btn = document.getElementById("themeBtn");

  body.classList.toggle("dark");

  if (body.classList.contains("dark")) {
    btn.innerText = "☀️ Light Mode";
    localStorage.setItem("theme", "dark");
  } else {
    btn.innerText = "🌙 Dark Mode";
    localStorage.setItem("theme", "light");
  }
}

fetchDeals();
displayWishlist();