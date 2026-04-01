let dealsData = [];
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

async function fetchDeals(query = "") {
  let loading = document.getElementById("loading");
  loading.style.display = "block";

  try {
    let res = await fetch(`https://www.cheapshark.com/api/1.0/deals?title=${query}`);
    let data = await res.json();

    dealsData = data;
    displayDeals(data);
  } catch (error) {
    console.log("Error:", error);
  }

  loading.style.display = "none";
}

function displayDeals(data) {
  let container = document.getElementById("dealsContainer");
  container.innerHTML = "";

  data.forEach(deal => {
    let card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <img src="${deal.thumb}">
      <h3>${deal.title}</h3>
      <p class="price">₹${deal.salePrice}</p>
      <p><s>₹${deal.normalPrice}</s></p>
      <p class="discount">-${Math.round(deal.savings)}%</p>
      <button onclick='addToWishlist(${JSON.stringify(deal)})'>❤️</button>
    `;

    container.appendChild(card);
  });
}

function searchDeals() {
  let query = document.getElementById("searchInput").value;
  fetchDeals(query);
}

function sortDeals() {
  let option = document.getElementById("sortOption").value;
  let sorted = [...dealsData];

  if (option === "price") {
    sorted.sort((a, b) => a.salePrice - b.salePrice);
  } else if (option === "discount") {
    sorted.sort((a, b) => b.savings - a.savings);
  }

  displayDeals(sorted);
}

function addToWishlist(deal) {
  if (!wishlist.find(item => item.dealID === deal.dealID)) {
    wishlist.push(deal);
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    displayWishlist();
  }
}

function displayWishlist() {
  let container = document.getElementById("wishlistContainer");
  container.innerHTML = "";

  wishlist.forEach(item => {
    let div = document.createElement("div");
    div.className = "card";

    div.innerHTML = `
      <img src="${item.thumb}">
      <p>${item.title}</p>
      <p class="price">₹${item.salePrice}</p>
      <button onclick="removeFromWishlist('${item.dealID}')">Remove</button>
    `;

    container.appendChild(div);
  });
}
function removeFromWishlist(id) {
  console.log("Removing:", id);

  wishlist = wishlist.filter(item => String(item.dealID) !== String(id));

  localStorage.setItem("wishlist", JSON.stringify(wishlist));

  displayWishlist();
}
fetchDeals();
displayWishlist();
