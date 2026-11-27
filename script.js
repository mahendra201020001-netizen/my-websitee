(() => {
  "use strict";
  const STORAGE = { cart: "localmart_cart_v2", sellers: "localmart_seller_products_v2", favorites: "localmart_favorites_v2", orders: "localmartDemoOrders" };
  const categories = [
    {name:"All",icon:"✦"},{name:"Electronics",icon:"🎧"},{name:"Fashion",icon:"👟"},{name:"Food",icon:"🍓"},{name:"Home",icon:"🪴"},{name:"Beauty",icon:"🧴"},{name:"Sports",icon:"⚽"},{name:"Vehicles",icon:"🏍️"},{name:"Books",icon:"📚"},{name:"Toys",icon:"🧸"},{name:"Grocery",icon:"🥦"},{name:"Accessories",icon:"⌚"}
  ];
  const products = [
    {id:"p1",name:"Wireless Headphones",category:"Electronics",price:1499,emoji:"🎧",tag:"POPULAR"},
    {id:"p2",name:"Smart Watch",category:"Electronics",price:2199,emoji:"⌚",tag:"TRENDING"},
    {id:"p3",name:"Bluetooth Speaker",category:"Electronics",price:999,emoji:"🔊"},
    {id:"p4",name:"Mechanical Keyboard",category:"Electronics",price:2799,emoji:"⌨️"},
    {id:"p5",name:"Everyday Sneakers",category:"Fashion",price:1899,emoji:"👟",tag:"BESTSELLER"},
    {id:"p6",name:"Classic Backpack",category:"Fashion",price:899,emoji:"🎒"},
    {id:"p7",name:"Cotton T-Shirt",category:"Fashion",price:499,emoji:"👕"},
    {id:"p8",name:"Denim Jacket",category:"Fashion",price:1599,emoji:"🧥"},
    {id:"p9",name:"Handmade Tote Bag",category:"Fashion",price:399,emoji:"👜"},
    {id:"p10",name:"Fresh Strawberry Box",category:"Food",price:180,emoji:"🍓",tag:"FRESH"},
    {id:"p11",name:"Artisan Cookies",category:"Food",price:249,emoji:"🍪"},
    {id:"p12",name:"Chocolate Brownies",category:"Food",price:299,emoji:"🍫"},
    {id:"p13",name:"Local Honey",category:"Food",price:350,emoji:"🍯"},
    {id:"p14",name:"Ceramic Coffee Mug",category:"Home",price:299,emoji:"☕"},
    {id:"p15",name:"Indoor Money Plant",category:"Home",price:249,emoji:"🪴"},
    {id:"p16",name:"Desk Lamp",category:"Home",price:799,emoji:"💡"},
    {id:"p17",name:"Scented Candle",category:"Home",price:349,emoji:"🕯️"},
    {id:"p18",name:"Cotton Bedsheet",category:"Home",price:1199,emoji:"🛏️"},
    {id:"p19",name:"Skin Care Set",category:"Beauty",price:799,emoji:"🧴"},
    {id:"p20",name:"Herbal Shampoo",category:"Beauty",price:249,emoji:"🫧"},
    {id:"p21",name:"Yoga Mat",category:"Sports",price:699,emoji:"🧘"},
    {id:"p22",name:"Football",category:"Sports",price:599,emoji:"⚽"},
    {id:"p23",name:"Badminton Racket",category:"Sports",price:899,emoji:"🏸"},
    {id:"p24",name:"City Bicycle",category:"Vehicles",price:7499,emoji:"🚲",tag:"LOCAL PICK"},
    {id:"p25",name:"Motorbike Helmet",category:"Vehicles",price:1299,emoji:"🪖"},
    {id:"p26",name:"Pocket Notebook Set",category:"Books",price:199,emoji:"📓"},
    {id:"p27",name:"Mystery Novel",category:"Books",price:349,emoji:"📖"},
    {id:"p28",name:"Building Blocks",category:"Toys",price:599,emoji:"🧱"},
    {id:"p29",name:"Plush Teddy Bear",category:"Toys",price:499,emoji:"🧸"},
    {id:"p30",name:"Organic Vegetable Box",category:"Grocery",price:299,emoji:"🥦",tag:"FRESH"},
    {id:"p31",name:"Basmati Rice 5kg",category:"Grocery",price:499,emoji:"🍚"},
    {id:"p32",name:"Cashew Nuts 250g",category:"Grocery",price:220,emoji:"🥜"},
    {id:"p33",name:"Minimalist Wristwatch",category:"Accessories",price:1299,emoji:"⌚"},
    {id:"p34",name:"Sunglasses",category:"Accessories",price:699,emoji:"🕶️"},
    {id:"p35",name:"Phone Case",category:"Electronics",price:299,emoji:"📱"},
    {id:"p36",name:"Power Bank",category:"Electronics",price:999,emoji:"🔋"},
    {id:"p37",name:"Wireless Earbuds",category:"Electronics",price:1299,emoji:"🎶",tag:"NEW PICK"},
    {id:"p38",name:"Running Shoes",category:"Fashion",price:1499,emoji:"🏃"},
    {id:"p39",name:"Farm Fresh Eggs",category:"Food",price:120,emoji:"🥚",tag:"FRESH"},
    {id:"p40",name:"Indian Spice Box",category:"Grocery",price:399,emoji:"🌶️"},
    {id:"p41",name:"Ergonomic Office Chair",category:"Home",price:4999,emoji:"🪑"},
    {id:"p42",name:"Family Board Game",category:"Toys",price:799,emoji:"🎲"}
  ];
  const $ = id => document.getElementById(id);
  // Seller/admin authentication is verified by the FastAPI backend.
  // Use the backend directly whenever the page is opened from Live Server, file://, or another local port.
  // Only use a relative API path when the page itself is served by the LocalMart backend.
  const API_BASE = (location.hostname === "127.0.0.1" || location.hostname === "localhost") && location.port === "8000"
    ? "/api"
    : "http://127.0.0.1:8000/api";
  let authToken = localStorage.getItem("localmart_access_token") || "";
  let selectedRole = "";
  let currentRole = "";
  let currentUserName = "";
  function showRoleChoices() {
    $("authGate").hidden = false;
    $("roleChoices").hidden = false;
    $("roleLoginForm").hidden = true;
    $("userDetailsForm").hidden = true;
    $("authTitle").textContent = "Welcome to LocalMart";
    $("authSubtitle").textContent = "Choose how you want to enter the marketplace.";
    $("roleLoginError").hidden = true;
    $("userDetailsError").hidden = true;
  }
  function enterRole(role, displayName) {
    currentRole = role; currentUserName = displayName;
    $("authGate").hidden = true;
    $("sessionInfo").hidden = false;
    $("sessionInfo").textContent = `${displayName} · ${role.charAt(0).toUpperCase() + role.slice(1)}`;
    $("logoutButton").hidden = false;
    if (role === "seller") { openSeller(); }
    if (role === "admin") { openAdmin(); }
  }
  function logoutToRoles() {
    closeCart(); closeSeller(); closeWallet(); closeAdmin();
    currentRole = ""; currentUserName = ""; authToken = ""; localStorage.removeItem("localmart_access_token");
    $("sessionInfo").hidden = true; $("logoutButton").hidden = true;
    showRoleChoices();
    document.body.style.overflow = "";
  }
  function renderAdmin() {
    $("adminBaseProducts").textContent = String(products.length);
    $("adminSellerProducts").textContent = String(sellerProducts.length);
    $("adminDemoOrders").textContent = String(demoOrders);
    const rows = $("adminProductRows"); rows.replaceChildren();
    const all = [...products.map(p => ({...p, source:"LocalMart"})), ...sellerProducts.map(p => ({...p, source:"Seller listing"}))];
    all.forEach(p => { const tr = document.createElement("tr"); [p.name, p.category, money(p.price), p.source].forEach(value => { const td = document.createElement("td"); td.textContent = value; tr.appendChild(td); }); rows.appendChild(tr); });
  }
  function openAdmin() { closeCart(); closeSeller(); $("adminOverlay").hidden = false; $("adminDashboard").hidden = false; document.body.style.overflow = "hidden"; renderAdmin(); }
  function closeAdmin() { if ($("adminOverlay")) { $("adminOverlay").hidden = true; $("adminDashboard").hidden = true; } if (!$("sellerDashboard") || $("sellerDashboard").hidden) document.body.style.overflow = ""; }
  document.querySelectorAll("[data-role]").forEach(button => button.addEventListener("click", () => {
    selectedRole = button.dataset.role;
    $("roleChoices").hidden = true;
    $("roleLoginError").hidden = true; $("userDetailsError").hidden = true;
    if (selectedRole === "user") {
      $("authTitle").textContent = "Your shopping profile";
      $("authSubtitle").textContent = "Enter your details to continue to the marketplace. No password is needed for the demo user.";
      $("userDetailsForm").hidden = false; $("roleLoginForm").hidden = true;
    } else {
      $("authTitle").textContent = selectedRole === "seller" ? "Seller login" : "Admin login";
      $("authSubtitle").textContent = "Enter the demo username and password for this role.";
      $("roleNameLabel").textContent = selectedRole === "seller" ? "Seller name / username" : "Admin name / username";
      $("roleName").value = ""; $("rolePassword").value = "";
      $("roleLoginForm").hidden = false; $("userDetailsForm").hidden = true;
    }
  }));
  $("backToRoles").addEventListener("click", showRoleChoices);
  $("backUserRoles").addEventListener("click", showRoleChoices);
  $("roleLoginForm").addEventListener("submit", async event => {
    event.preventDefault();
    const username = $("roleName").value.trim().toLowerCase();
    const password = $("rolePassword").value;
    const submitButton = $("roleLoginForm").querySelector('button[type="submit"]');
    submitButton.disabled = true;
    $("roleLoginError").hidden = true;
    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, role: selectedRole })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.detail || "Login failed. Check your credentials.");
      authToken = result.access_token;
      localStorage.setItem("localmart_access_token", authToken);
      enterRole(selectedRole, result.user.display_name || result.user.username);
    } catch (error) {
      const isNetworkError = error instanceof TypeError;
      $("roleLoginError").textContent = isNetworkError
        ? "Cannot reach the LocalMart backend at http://127.0.0.1:8000. Start the backend in VS Code Terminal, then open http://127.0.0.1:8000 in your browser."
        : error.message;
      $("roleLoginError").hidden = false;
    } finally { submitButton.disabled = false; }
  });
  $("userDetailsForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("userFullName").value.trim(), phone = $("userPhone").value.trim(), address = $("userAddress").value.trim();
    if (!name || !phone || !address || !$("userPhone").checkValidity()) {
      $("userDetailsError").textContent = "Please enter a valid name, phone number and delivery address.";
      $("userDetailsError").hidden = false; return;
    }
    try { localStorage.setItem("localmartUserProfile", JSON.stringify({name, phone, address})); } catch {}
    $("userDetailsError").hidden = true;
    enterRole("user", name);
    toast("Welcome to LocalMart, " + name + "!");
  });
  $("logoutButton").addEventListener("click", logoutToRoles);
  $("closeAdminDashboard").addEventListener("click", logoutToRoles);
  $("adminLogoutButton").addEventListener("click", logoutToRoles);
  $("adminOverlay").addEventListener("click", logoutToRoles);
  showRoleChoices();
  const money = amount => "₹" + Number(amount).toLocaleString("en-IN");
  function load(key, fallback) { try { const value = JSON.parse(localStorage.getItem(key) || "null"); return value === null ? fallback : value; } catch { return fallback; } }
  function store(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { toast("Browser storage is unavailable or full."); return false; } }
  let sellerProducts = load(STORAGE.sellers, []); if (!Array.isArray(sellerProducts)) sellerProducts = [];
  let cart = load(STORAGE.cart, []); if (!Array.isArray(cart)) cart = [];
  let favorites = load(STORAGE.favorites, []); if (!Array.isArray(favorites)) favorites = [];
  let showFavorites = false;
  let activeCategory = "All", searchTerm = "", toastTimer;
  let minPrice = null, maxPrice = null, sortMode = "featured";
  const storedWallet = localStorage.getItem("localmartTeamWalletBalance");
  let walletBalance = storedWallet === null ? 5000 : Number(storedWallet);
  if (!Number.isFinite(walletBalance) || walletBalance < 0) walletBalance = 5000;
  let demoOrders = Number(localStorage.getItem(STORAGE.orders)) || 0;
  const allProducts = () => [...products, ...sellerProducts];
  function toast(message) { const el = $("toast"); el.textContent = message; el.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2500); }

  function renderCategories() {
    const grid = $("categoryGrid"); grid.replaceChildren();
    categories.forEach(category => {
      const button = document.createElement("button"); button.type = "button";
      button.className = "category-card" + (activeCategory === category.name ? " active" : "");
      const icon = document.createElement("span"); icon.className = "cat-icon"; icon.textContent = category.icon;
      const label = document.createElement("span"); label.textContent = category.name === "All" ? "All products" : category.name;
      button.append(icon, label); button.addEventListener("click", () => { activeCategory = category.name; renderCategories(); renderProducts(); }); grid.appendChild(button);
    });
  }
  function makeVisual(product) {
    const visual = document.createElement("div"); visual.className = "product-visual";
    if (product.image) {
      const img = document.createElement("img"); img.src = product.image; img.alt = product.name; img.loading = "lazy";
      img.onerror = () => { img.remove(); const emoji = document.createElement("span"); emoji.className = "product-emoji"; emoji.textContent = product.emoji || "🛍️"; visual.appendChild(emoji); };
      visual.appendChild(img);
    } else { const emoji = document.createElement("span"); emoji.className = "product-emoji"; emoji.textContent = product.emoji || "🛍️"; visual.appendChild(emoji); }
    if (product.tag) { const tag = document.createElement("span"); tag.className = "product-tag"; tag.textContent = product.tag; visual.appendChild(tag); }
    return visual;
  }
  function renderProducts() {
    const grid = $("productGrid"); grid.replaceChildren();
    let filtered = allProducts().filter(p =>
      (activeCategory === "All" || p.category === activeCategory) &&
      `${p.name} ${p.category}`.toLowerCase().includes(searchTerm) &&
      (!showFavorites || favorites.includes(p.id)) &&
      (minPrice === null || Number(p.price) >= minPrice) &&
      (maxPrice === null || Number(p.price) <= maxPrice)
    );
    if (sortMode === "price-asc") filtered.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sortMode === "price-desc") filtered.sort((a, b) => Number(b.price) - Number(a.price));
    else if (sortMode === "name-asc") filtered.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortMode === "name-desc") filtered.sort((a, b) => b.name.localeCompare(a.name));
    $("resultCount").textContent = `${filtered.length} product${filtered.length === 1 ? "" : "s"}`;
    $("emptyState").hidden = filtered.length > 0; grid.hidden = filtered.length === 0; $("activeFilters").replaceChildren();
    const favoritesToggle = document.createElement("button"); favoritesToggle.type = "button"; favoritesToggle.className = "filter-chip" + (showFavorites ? " active" : ""); favoritesToggle.textContent = `♥ Favorites (${favorites.length})`;
    favoritesToggle.setAttribute("aria-pressed", String(showFavorites));
    favoritesToggle.addEventListener("click", () => { showFavorites = !showFavorites; renderProducts(); });
    $("activeFilters").appendChild(favoritesToggle);
    if (activeCategory !== "All") { const chip = document.createElement("button"); chip.className = "filter-chip active"; chip.textContent = `${activeCategory} ×`; chip.addEventListener("click", () => { activeCategory = "All"; renderCategories(); renderProducts(); }); $("activeFilters").appendChild(chip); }
    if (searchTerm) { const chip = document.createElement("button"); chip.className = "filter-chip active"; chip.textContent = `Search: ${searchTerm} ×`; chip.addEventListener("click", () => { searchTerm = ""; $("searchInput").value = ""; renderProducts(); }); $("activeFilters").appendChild(chip); }
    if (showFavorites) { const chip = document.createElement("button"); chip.className = "filter-chip active"; chip.textContent = "Favorites only ×"; chip.addEventListener("click", () => { showFavorites = false; renderProducts(); }); $("activeFilters").appendChild(chip); }
    if (minPrice !== null || maxPrice !== null) { const chip = document.createElement("button"); chip.className = "filter-chip active"; chip.textContent = `Price: ${minPrice === null ? "₹0" : money(minPrice)} – ${maxPrice === null ? "Any" : money(maxPrice)} ×`; chip.addEventListener("click", () => { minPrice = maxPrice = null; $("minPrice").value = ""; $("maxPrice").value = ""; renderProducts(); }); $("activeFilters").appendChild(chip); }
    if (sortMode !== "featured") { const chip = document.createElement("button"); chip.className = "filter-chip active"; chip.textContent = `Sort: ${$("sortProducts").selectedOptions[0].textContent} ×`; chip.addEventListener("click", () => { sortMode = "featured"; $("sortProducts").value = sortMode; renderProducts(); }); $("activeFilters").appendChild(chip); }
    filtered.forEach(product => {
      const card = document.createElement("article"); card.className = "product-card"; card.appendChild(makeVisual(product));
      const favorite = document.createElement("button"); favorite.type = "button"; favorite.className = "favorite-btn" + (favorites.includes(product.id) ? " is-favorite" : ""); favorite.textContent = favorites.includes(product.id) ? "♥" : "♡"; favorite.setAttribute("aria-label", favorites.includes(product.id) ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`); favorite.setAttribute("aria-pressed", String(favorites.includes(product.id)));
      favorite.addEventListener("click", () => { if (favorites.includes(product.id)) favorites = favorites.filter(id => id !== product.id); else favorites.push(product.id); store(STORAGE.favorites, favorites); renderProducts(); toast(favorites.includes(product.id) ? "Added to favorites." : "Removed from favorites."); });
      card.appendChild(favorite);
      const info = document.createElement("div"); info.className = "product-info";
      const cat = document.createElement("div"); cat.className = "product-category"; cat.textContent = product.category;
      const name = document.createElement("h3"); name.className = "product-name"; name.textContent = product.name;
      const bottom = document.createElement("div"); bottom.className = "product-bottom";
      const price = document.createElement("strong"); price.className = "product-price"; price.textContent = money(product.price);
      const add = document.createElement("button"); add.type = "button"; add.className = "add-btn"; add.textContent = "+"; add.setAttribute("aria-label", `Add ${product.name} to bag`); add.addEventListener("click", () => addToCart(product.id));
      bottom.append(price, add); info.append(cat, name, bottom); card.appendChild(info); grid.appendChild(card);
    });
  }
  function countCart() { return cart.reduce((sum, item) => sum + item.quantity, 0); }
  function totalCart() { return cart.reduce((sum, item) => { const p = allProducts().find(product => product.id === item.id); return sum + (p ? Number(p.price) * item.quantity : 0); }, 0); }
  function persistCart() { store(STORAGE.cart, cart); renderCart(); }
  function addToCart(id) { const product = allProducts().find(p => p.id === id); if (!product) return toast("Product unavailable."); const item = cart.find(row => row.id === id); if (Number(product.stock ?? 99) <= (item?.quantity || 0)) return toast("Sorry, this product is out of stock or you reached the available quantity."); if (item) item.quantity++; else cart.push({id, quantity:1}); persistCart(); toast(`${product.name} added to your bag.`); }
  function changeQuantity(id, delta) { const item = cart.find(row => row.id === id); if (!item) return; item.quantity += delta; if (item.quantity <= 0) cart = cart.filter(row => row.id !== id); persistCart(); }
  function renderCart() {
    cart = cart.filter(item => allProducts().some(p => p.id === item.id) && Number.isFinite(item.quantity) && item.quantity > 0);
    $("cartCount").textContent = countCart(); $("drawerCartCount").textContent = `(${countCart()})`; $("cartSubtotal").textContent = money(totalCart());
    const container = $("cartItems"); container.replaceChildren();
    if (!cart.length) { const empty = document.createElement("div"); empty.className = "cart-empty"; empty.innerHTML = "<span>🛍️</span><h3>Your bag is waiting</h3><p>Add something you love from the marketplace.</p>"; container.appendChild(empty); store(STORAGE.cart, cart); return; }
    cart.forEach(item => {
      const p = allProducts().find(product => product.id === item.id); if (!p) return;
      const row = document.createElement("div"); row.className = "cart-row"; const thumb = document.createElement("div"); thumb.className = "cart-thumb";
      if (p.image) { const img = document.createElement("img"); img.src = p.image; img.alt = p.name; img.onerror = () => { img.remove(); thumb.textContent = p.emoji || "🛍️"; }; thumb.appendChild(img); } else thumb.textContent = p.emoji || "🛍️";
      const info = document.createElement("div"); const name = document.createElement("div"); name.className = "cart-item-name"; name.textContent = p.name; const price = document.createElement("div"); price.className = "cart-item-price"; price.textContent = money(p.price);
      const qty = document.createElement("div"); qty.className = "qty"; const minus = document.createElement("button"); minus.type = "button"; minus.textContent = "−"; minus.setAttribute("aria-label", "Decrease quantity"); minus.addEventListener("click", () => changeQuantity(item.id, -1)); const amount = document.createElement("span"); amount.textContent = item.quantity; const plus = document.createElement("button"); plus.type = "button"; plus.textContent = "+"; plus.setAttribute("aria-label", "Increase quantity"); plus.addEventListener("click", () => changeQuantity(item.id, 1)); qty.append(minus, amount, plus); info.append(name, price, qty);
      const remove = document.createElement("button"); remove.type = "button"; remove.className = "remove-item"; remove.textContent = "Remove"; remove.addEventListener("click", () => { cart = cart.filter(row => row.id !== item.id); persistCart(); }); row.append(thumb, info, remove); container.appendChild(row);
    });
    store(STORAGE.cart, cart); $("cartCount").textContent = countCart(); $("drawerCartCount").textContent = `(${countCart()})`; $("cartSubtotal").textContent = money(totalCart());
  }
  function openCart() { $("cartOverlay").hidden = false; $("cartDrawer").classList.add("open"); $("cartDrawer").setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
  function closeCart() { $("cartOverlay").hidden = true; $("cartDrawer").classList.remove("open"); $("cartDrawer").setAttribute("aria-hidden", "true"); if ($("sellerDashboard").hidden) document.body.style.overflow = ""; }
  function openSeller() { closeCart(); $("sellerOverlay").hidden = false; $("sellerDashboard").hidden = false; document.body.style.overflow = "hidden"; renderSellerProducts(); }
  function closeSeller() { if ($("sellerOverlay")) { $("sellerOverlay").hidden = true; $("sellerDashboard").hidden = true; } document.body.style.overflow = ""; }
  function renderSellerProducts() {
    const list = $("sellerProductList"); if (!list) return; list.replaceChildren(); $("sellerProductCount").textContent = sellerProducts.length; $("sellerListingLabel").textContent = `${sellerProducts.length} product${sellerProducts.length === 1 ? "" : "s"}`; $("sellerOrderCount").textContent = String(demoOrders);
    if ($("adminDashboard") && !$("adminDashboard").hidden) renderAdmin();
    if (!sellerProducts.length) { const empty = document.createElement("div"); empty.className = "no-listings"; empty.textContent = "No listings yet. Add your first product using the form."; list.appendChild(empty); return; }
    sellerProducts.forEach(p => {
      const row = document.createElement("div"); row.className = "seller-listing";
      if (p.image) { const img = document.createElement("img"); img.src = p.image; img.alt = p.name; img.onerror = () => { img.remove(); const ph = document.createElement("div"); ph.className = "listing-placeholder"; ph.textContent = p.emoji || "🛍️"; row.prepend(ph); }; row.appendChild(img); }
      else { const ph = document.createElement("div"); ph.className = "listing-placeholder"; ph.textContent = p.emoji || "🛍️"; row.appendChild(ph); }
      const info = document.createElement("div"); info.className = "listing-info"; const name = document.createElement("strong"); name.textContent = p.name; const cat = document.createElement("p"); cat.textContent = p.category; const price = document.createElement("p"); price.className = "listing-price"; price.textContent = money(p.price); info.append(name, cat, price);
      const del = document.createElement("button"); del.type = "button"; del.className = "seller-delete"; del.textContent = "Delete"; del.addEventListener("click", () => { sellerProducts = sellerProducts.filter(item => item.id !== p.id); cart = cart.filter(item => item.id !== p.id); favorites = favorites.filter(id => id !== p.id); store(STORAGE.favorites, favorites); store(STORAGE.sellers, sellerProducts); persistCart(); renderProducts(); renderSellerProducts(); toast("Listing deleted."); }); row.append(info, del); list.appendChild(row);
    });
  }
  function fillSellerCategories() { const select = $("sellerProductCategory"); categories.filter(c => c.name !== "All").forEach(c => { const option = document.createElement("option"); option.value = c.name; option.textContent = `${c.icon} ${c.name}`; select.appendChild(option); }); }

  function refreshWallet() {
    const due = totalCart();
    $("walletBalance").textContent = money(walletBalance);
    $("walletOrderTotal").textContent = money(due);
    $("walletRemaining").textContent = walletBalance >= due ? money(walletBalance - due) : "Insufficient balance";
    const message = $("walletMessage");
    message.className = "wallet-message";
    if (!cart.length || due <= 0) {
      message.textContent = "Your shopping bag is empty. Add products before checkout.";
      message.classList.add("error");
    } else if (walletBalance < due) {
      message.textContent = "Insufficient funds. Your wallet will not be charged.";
      message.classList.add("error");
    } else {
      message.textContent = "Ready to deduct the order total from your demo wallet.";
    }
    $("deductButton").disabled = !cart.length || due <= 0 || walletBalance < due;
  }
  function openWallet() {
    refreshWallet();
    $("walletChoice").hidden = false;
    $("walletDetails").hidden = true;
    $("walletOverlay").hidden = false;
    $("walletModal").hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeWallet() {
    $("walletOverlay").hidden = true;
    $("walletModal").hidden = true;
    document.body.style.overflow = "";
  }
  function showWalletDetails() {
    $("walletChoice").hidden = true;
    $("walletDetails").hidden = false;
    refreshWallet();
  }
  function deductFromWallet() {
    const due = totalCart();
    if (!cart.length || due <= 0 || walletBalance < due) return refreshWallet();
    walletBalance = Math.round((walletBalance - due) * 100) / 100;
    localStorage.setItem("localmartTeamWalletBalance", String(walletBalance));
    demoOrders += 1;
    localStorage.setItem(STORAGE.orders, String(demoOrders));
    cart = [];
    persistCart();
    renderSellerProducts();
    $("walletBalance").textContent = money(walletBalance);
    $("walletOrderTotal").textContent = money(due);
    $("walletRemaining").textContent = money(walletBalance);
    $("walletMessage").textContent = `Demo payment successful! ${money(due)} deducted from Team Wallet.`;
    $("walletMessage").className = "wallet-message success";
    $("deductButton").disabled = true;
    toast("Demo payment successful.");
    setTimeout(closeWallet, 1600);
  }

  $("searchInput").addEventListener("input", event => { searchTerm = event.target.value.trim().toLowerCase(); renderProducts(); });
  $("searchInput").addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      $("marketplace").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  function readPriceInput(id) {
    const raw = $(id).value.trim();
    if (raw === "") return null;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : null;
  }
  function applyPriceFilters() {
    const nextMin = readPriceInput("minPrice"), nextMax = readPriceInput("maxPrice");
    if (( $("minPrice").value.trim() !== "" && nextMin === null) || ( $("maxPrice").value.trim() !== "" && nextMax === null)) {
      toast("Enter valid prices of zero or more.");
      return;
    }
    if (nextMin !== null && nextMax !== null && nextMin > nextMax) {
      toast("Minimum price cannot exceed maximum price.");
      return;
    }
    minPrice = nextMin; maxPrice = nextMax;
    renderProducts();
  }
  $("minPrice").addEventListener("change", applyPriceFilters);
  $("maxPrice").addEventListener("change", applyPriceFilters);
  $("sortProducts").addEventListener("change", event => { sortMode = event.target.value; renderProducts(); });
  function resetAllFilters() {
    activeCategory = "All"; searchTerm = ""; showFavorites = false; minPrice = maxPrice = null; sortMode = "featured";
    $("searchInput").value = ""; $("minPrice").value = ""; $("maxPrice").value = ""; $("sortProducts").value = "featured";
    renderCategories(); renderProducts();
  }
  $("resetAdvancedFilters").addEventListener("click", resetAllFilters);
  $("openCartButton").addEventListener("click", openCart); $("closeCartButton").addEventListener("click", closeCart); $("continueShoppingButton").addEventListener("click", closeCart); $("cartOverlay").addEventListener("click", closeCart);
  ["sellerTopButton", "heroSellerButton", "sellerBannerButton"].forEach(id => { const button = $(id); if (button) button.addEventListener("click", () => { if (currentRole === "seller") openSeller(); else { logoutToRoles(); selectedRole = "seller"; $("roleChoices").hidden = true; $("authTitle").textContent = "Seller login"; $("authSubtitle").textContent = "Enter the demo username and password for this role."; $("roleNameLabel").textContent = "Seller name / username"; $("roleLoginForm").hidden = false; } }); }); $("closeSellerDashboard").addEventListener("click", closeSeller); $("sellerOverlay").addEventListener("click", closeSeller);
  $("allCategoriesButton").addEventListener("click", () => { activeCategory = "All"; showFavorites = false; renderCategories(); renderProducts(); $("categories").scrollIntoView({behavior:"smooth",block:"start"}); });
  $("clearFiltersButton").addEventListener("click", resetAllFilters);
  $("checkoutButton").addEventListener("click", () => { if (!cart.length) return toast("Your shopping bag is empty."); closeCart(); openWallet(); });
  $("teamWalletButton").addEventListener("click", showWalletDetails);
  $("deductButton").addEventListener("click", deductFromWallet);
  $("backPayment").addEventListener("click", () => { $("walletDetails").hidden = true; $("walletChoice").hidden = false; });
  $("cancelWalletChoice").addEventListener("click", closeWallet);
  $("closeWalletModal").addEventListener("click", closeWallet);
  $("walletOverlay").addEventListener("click", closeWallet);
  $("sellerProductForm").addEventListener("submit", event => { event.preventDefault(); const name = $("sellerProductName").value.trim(), category = $("sellerProductCategory").value, price = Number($("sellerProductPrice").value), image = $("sellerProductImage").value.trim(); if (!name || !category || !Number.isFinite(price) || price <= 0) return toast("Enter a valid name, category and price."); const product = {id:"seller-" + Date.now().toString(36) + Math.random().toString(36).slice(2,7),name,category,price,image,emoji:categories.find(c => c.name === category)?.icon || "🛍️",tag:"LOCAL SELLER"}; sellerProducts.unshift(product); store(STORAGE.sellers, sellerProducts); renderSellerProducts(); renderProducts(); event.target.reset(); toast("Product added to the marketplace!"); });
  // LocalMart feature pack v2: inventory, orders, reviews, admin moderation, wallet ledger and customer tools.
  const ADV = { orders: "localmart_orders_v2", walletTx: "localmart_wallet_transactions_v2", shop: "localmart_shop_profile_v2", reviews: "localmart_reviews_v2", complaints: "localmart_complaints_v2", settings: "localmart_settings_v2", people: "localmart_people_v2" };
  let orders = load(ADV.orders, []); if (!Array.isArray(orders)) orders = [];
  let walletTransactions = load(ADV.walletTx, []); if (!Array.isArray(walletTransactions)) walletTransactions = [];
  let reviews = load(ADV.reviews, {}); if (!reviews || typeof reviews !== "object") reviews = {};
  let complaints = load(ADV.complaints, []); if (!Array.isArray(complaints)) complaints = [];
  let marketplaceSettings = load(ADV.settings, {commission: 5, deliveryFee: 49, taxPercent: 5, categories: []});
  (marketplaceSettings.categories||[]).forEach(c=>{const item=typeof c==="string"?{name:c,icon:"✦"}:c;if(item?.name&&!categories.some(x=>x.name===item.name))categories.push({name:item.name,icon:item.icon||"✦"});});
  let editingSellerProductId = null;
  let productPage = 1, lastProductFilterSignature = "";
  const saveOrders = () => store(ADV.orders, orders);
  const saveTransactions = () => store(ADV.walletTx, walletTransactions);
  const productById = id => allProducts().find(p => p.id === id);
  const roleStatus = p => p.approved === false ? "Pending review" : "Approved";
  const sellerOf = p => p.sellerName || (String(p.id).startsWith("seller-") ? "Local Seller" : "LocalMart");
  const orderStatusOptions = ["Placed", "Processing", "Packed", "Out for delivery", "Delivered", "Cancelled", "Refunded"];
  function setFeatureModal(title, html) { $("featureModalTitle").textContent = title; $("featureModalBody").innerHTML = html; $("featureOverlay").hidden = false; $("featureModal").hidden = false; document.body.style.overflow = "hidden"; }
  function closeFeatureModal() { $("featureOverlay").hidden = true; $("featureModal").hidden = true; document.body.style.overflow = ""; }
  $("closeFeatureModal").addEventListener("click", closeFeatureModal); $("featureOverlay").addEventListener("click", closeFeatureModal);
  function currentProfile() { return load("localmartUserProfile", {name: currentUserName || "Guest", phone: "", address: ""}); }
  function addWalletTransaction(type, amount, note) { walletTransactions.unshift({id:"TX-"+Date.now().toString(36).toUpperCase(), type, amount:Number(amount), note, date:new Date().toISOString(), balance:walletBalance}); saveTransactions(); }
  function renderWalletHistory() { const box = $("walletHistoryList"); if (!box) return; box.replaceChildren(); if (!walletTransactions.length) { box.textContent = "No wallet transactions yet."; return; } walletTransactions.slice(0,8).forEach(tx => { const row=document.createElement("div"); row.className="wallet-history-row"; const left=document.createElement("span"); left.textContent=tx.note+" · "+new Date(tx.date).toLocaleDateString(); const amount=document.createElement("strong"); amount.textContent=(tx.type==="credit"?"+":"−")+money(tx.amount); amount.className=tx.type==="credit"?"credit":"debit"; row.append(left,amount); box.append(row); }); }
  function allReviewsFor(id) { return Array.isArray(reviews[id]) ? reviews[id] : []; }
  function productRating(p) { const list=allReviewsFor(p.id); return list.length ? list.reduce((n,r)=>n+r.rating,0)/list.length : Number(p.rating || 4.2); }
  function saveReview(id, rating, textValue) { const list=allReviewsFor(id); list.unshift({rating, text:textValue, name:currentUserName||"Local shopper", date:new Date().toISOString()}); reviews[id]=list.slice(0,100); store(ADV.reviews,reviews); renderProducts(); toast("Thanks for sharing your review!"); }
  function openReview(id) { const p=productById(id); if(!p)return; const existing=allReviewsFor(id); setFeatureModal("Reviews · "+p.name, `<p class="muted">Average rating: ${productRating(p).toFixed(1)} ★ · ${existing.length} customer review(s)</p><div class="review-list">${existing.length?existing.map(r=>`<article class="review-card"><strong>${escapeHtml(r.name)}</strong><span>${"★".repeat(r.rating)}${"☆".repeat(5-r.rating)}</span><p>${escapeHtml(r.text||"No written comment.")}</p><small>${new Date(r.date).toLocaleDateString()}</small></article>`).join(""):"<p class='muted'>No written reviews yet. Be the first.</p>"}</div><form id="reviewForm" class="feature-form"><label>Rating</label><select id="reviewRating"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select><label>Your review</label><textarea id="reviewText" maxlength="500" rows="3" placeholder="What did you think of this product?"></textarea><button class="primary full" type="submit">Submit review</button></form>`); $("reviewForm").addEventListener("submit",e=>{e.preventDefault();saveReview(id,Number($("reviewRating").value),$("reviewText").value.trim());closeFeatureModal();}); }
  function escapeHtml(value) { return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  // Advanced filters
  const filterSeller = $("filterSeller"), filterRating = $("filterRating"), inStockOnly = $("inStockOnly"), filterDelivery=$("filterDelivery");
  if (filterSeller) { [...new Set(allProducts().map(sellerOf))].forEach(name=>{if(![...filterSeller.options].some(o=>o.value===name)){const o=document.createElement("option");o.value=name;o.textContent=name;filterSeller.append(o);}}); filterSeller.addEventListener("change",renderProducts); }
  if (filterRating) filterRating.addEventListener("change",renderProducts); if (inStockOnly) inStockOnly.addEventListener("change",renderProducts); if(filterDelivery)filterDelivery.addEventListener("change",renderProducts); $("loadMoreProducts")?.addEventListener("click",()=>{productPage++;renderProducts();});
  const baseRenderProducts = renderProducts;
  renderProducts = function() {
    const grid=$("productGrid"); grid.replaceChildren();
    const signature=JSON.stringify([activeCategory,searchTerm,showFavorites,minPrice,maxPrice,sortMode,filterSeller?.value,filterRating?.value,inStockOnly?.checked,filterDelivery?.value]);if(signature!==lastProductFilterSignature){productPage=1;lastProductFilterSignature=signature;}
    let filtered=allProducts().filter(p=>(activeCategory==="All"||p.category===activeCategory)&&`${p.name} ${p.category} ${sellerOf(p)}`.toLowerCase().includes(searchTerm)&&(!showFavorites||favorites.includes(p.id))&&(minPrice===null||Number(p.price)>=minPrice)&&(maxPrice===null||Number(p.price)<=maxPrice)&&(filterSeller?.value==="all"||!filterSeller?.value||sellerOf(p)===filterSeller.value)&&(productRating(p)>=Number(filterRating?.value||0))&&(filterDelivery?.value==="all"||!filterDelivery?.value||(p.delivery||"standard")===filterDelivery.value)&&(!inStockOnly?.checked||Number(p.stock??99)>0)&&p.approved!==false);
    if(sortMode==="price-asc")filtered.sort((a,b)=>a.price-b.price);else if(sortMode==="price-desc")filtered.sort((a,b)=>b.price-a.price);else if(sortMode==="name-asc")filtered.sort((a,b)=>a.name.localeCompare(b.name));else if(sortMode==="name-desc")filtered.sort((a,b)=>b.name.localeCompare(a.name));
    $("resultCount").textContent=`${filtered.length} product${filtered.length===1?"":"s"}`; $("emptyState").hidden=filtered.length>0;grid.hidden=!filtered.length;$("activeFilters").replaceChildren();const visible=filtered.slice(0,productPage*12);const more=$("loadMoreProducts");if(more){more.hidden=filtered.length<=visible.length;more.textContent=`Load more products (${filtered.length-visible.length} remaining) ↓`; }
    const chips=[]; const chip=(label,fn,active=false)=>{const b=document.createElement("button");b.type="button";b.className="filter-chip"+(active?" active":"");b.textContent=label;b.addEventListener("click",fn);$("activeFilters").append(b);};
    chip(`♥ Favorites (${favorites.length})`,()=>{showFavorites=!showFavorites;renderProducts();},showFavorites);
    if(activeCategory!=="All")chip(activeCategory+" ×",()=>{activeCategory="All";renderCategories();renderProducts();},true);
    if(searchTerm)chip("Search: "+searchTerm+" ×",()=>{$("searchInput").value="";searchTerm="";renderProducts();},true);
    if(minPrice!==null||maxPrice!==null)chip(`Price: ${minPrice??0}–${maxPrice??"Any"} ×`,()=>{minPrice=maxPrice=null;$("minPrice").value=$("maxPrice").value="";renderProducts();},true);
    if(filterSeller?.value&&filterSeller.value!=="all")chip("Seller: "+filterSeller.value+" ×",()=>{filterSeller.value="all";renderProducts();},true);
    if(filterRating?.value&&filterRating.value!=="0")chip("Rating "+filterRating.value+"★+ ×",()=>{filterRating.value="0";renderProducts();},true);
    if(filterDelivery?.value&&filterDelivery.value!=="all")chip("Delivery: "+filterDelivery.options[filterDelivery.selectedIndex].text+" ×",()=>{filterDelivery.value="all";renderProducts();},true);if(inStockOnly?.checked)chip("In stock ×",()=>{inStockOnly.checked=false;renderProducts();},true);
    visible.forEach(p=>{const card=document.createElement("article");card.className="product-card";card.appendChild(makeVisual(p));const fav=document.createElement("button");fav.type="button";fav.className="favorite-btn"+(favorites.includes(p.id)?" is-favorite":"");fav.textContent=favorites.includes(p.id)?"♥":"♡";fav.setAttribute("aria-label","Toggle favorite");fav.addEventListener("click",()=>{favorites=favorites.includes(p.id)?favorites.filter(id=>id!==p.id):[...favorites,p.id];store(STORAGE.favorites,favorites);renderProducts();});card.append(fav);const info=document.createElement("div");info.className="product-info";const cat=document.createElement("div");cat.className="product-category";cat.textContent=p.category+" · "+sellerOf(p);const name=document.createElement("h3");name.className="product-name";name.textContent=p.name;const rating=document.createElement("button");rating.type="button";rating.className="rating-link";rating.textContent=`★ ${productRating(p).toFixed(1)} · ${allReviewsFor(p.id).length} review(s)`;rating.addEventListener("click",()=>openReview(p.id));const stock=document.createElement("small");stock.className="stock-label";stock.textContent=Number(p.stock??99)>0?`${p.stock??"In stock"} available`:"Out of stock";const bottom=document.createElement("div");bottom.className="product-bottom";const price=document.createElement("strong");price.className="product-price";price.textContent=money(p.price);const add=document.createElement("button");add.type="button";add.className="add-btn";add.textContent="+";add.disabled=Number(p.stock??99)<=0;add.setAttribute("aria-label","Add to bag");add.addEventListener("click",()=>addToCart(p.id));bottom.append(price,add);info.append(cat,name,rating,stock,bottom);card.append(info);grid.append(card);});
  };
  function editSellerProduct(p) { const name=prompt("Product name",p.name);if(name===null)return;const price=Number(prompt("Price in ₹",p.price));if(!name.trim()||!Number.isFinite(price)||price<=0)return toast("Invalid product name or price.");const stockRaw=prompt("Stock quantity",p.stock??10);if(stockRaw===null)return;const stock=Math.max(0,Math.floor(Number(stockRaw)));if(!Number.isFinite(stock))return toast("Invalid stock quantity.");p.name=name.trim();p.price=price;p.stock=stock;store(STORAGE.sellers,sellerProducts);renderSellerProducts();renderProducts();toast("Listing updated."); }
  // Add inventory stock and image upload controls to the existing seller form.
  const imageLabel=$("sellerProductImage").parentElement; const stockLabel=document.createElement("label");stockLabel.htmlFor="sellerProductStock";stockLabel.textContent="Stock quantity";const stockInput=document.createElement("input");stockInput.id="sellerProductStock";stockInput.type="number";stockInput.min="0";stockInput.max="100000";stockInput.value="10";stockInput.required=true;stockLabel.after;$("sellerProductForm").insertBefore(stockLabel,$("sellerProductForm").querySelector("button[type=submit]"));$("sellerProductForm").insertBefore(stockInput,$("sellerProductForm").querySelector("button[type=submit]"));
  const deliveryLabel=document.createElement("label");deliveryLabel.htmlFor="sellerProductDelivery";deliveryLabel.textContent="Delivery option";const deliverySelect=document.createElement("select");deliverySelect.id="sellerProductDelivery";[["standard","Standard delivery"],["same-day","Same-day delivery"],["pickup","Local pickup"]].forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;deliverySelect.append(o);});$("sellerProductForm").insertBefore(deliveryLabel,$("sellerProductForm").querySelector("button[type=submit]"));$("sellerProductForm").insertBefore(deliverySelect,$("sellerProductForm").querySelector("button[type=submit]"));
  const uploadLabel=document.createElement("label");uploadLabel.textContent="Or upload an image";const uploadInput=document.createElement("input");uploadInput.type="file";uploadInput.id="sellerProductUpload";uploadInput.accept="image/*";uploadLabel.htmlFor=uploadInput.id;$("sellerProductForm").insertBefore(uploadLabel,$("sellerProductForm").querySelector("button[type=submit]"));$("sellerProductForm").insertBefore(uploadInput,$("sellerProductForm").querySelector("button[type=submit]"));
  const shopProfile=load(ADV.shop,{}); ["shopName","shopPhone","shopAddress"].forEach((id,i)=>{const key=["name","phone","address"][i];if($(id))$(id).value=shopProfile[key]||"";});
  $("sellerProfileForm")?.addEventListener("submit",e=>{e.preventDefault();store(ADV.shop,{name:$("shopName").value.trim(),phone:$("shopPhone").value.trim(),address:$("shopAddress").value.trim()});toast("Shop profile saved on this browser.");});
  // Admin dashboard with moderation, order status, reports, settings and complaint review.
  renderAdmin=function(){
    $("adminBaseProducts").textContent=String(products.length);$("adminSellerProducts").textContent=String(sellerProducts.length);$("adminDemoOrders").textContent=String(orders.length||demoOrders);
    const rows=$("adminProductRows");rows.replaceChildren();[...products.map(p=>({...p,source:"LocalMart",isBase:true})),...sellerProducts.map(p=>({...p,source:sellerOf(p),isBase:false}))].forEach(p=>{const tr=document.createElement("tr");[p.name,p.category,money(p.price),p.isBase?"Built-in":`${p.source} · ${roleStatus(p)}`].forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.append(td);});const td=document.createElement("td");if(!p.isBase){const approve=document.createElement("button");approve.className="mini-action";approve.textContent=p.approved===false?"Approve":"Unpublish";approve.addEventListener("click",()=>{const real=sellerProducts.find(x=>x.id===p.id);if(real){real.approved=real.approved===false;store(STORAGE.sellers,sellerProducts);renderAdmin();renderProducts();}});const edit=document.createElement("button");edit.className="mini-action";edit.textContent="Edit";edit.addEventListener("click",()=>editSellerProduct(sellerProducts.find(x=>x.id===p.id)));const del=document.createElement("button");del.className="mini-action danger";del.textContent="Delete";del.addEventListener("click",()=>{if(!confirm("Delete this seller listing?"))return;sellerProducts=sellerProducts.filter(x=>x.id!==p.id);store(STORAGE.sellers,sellerProducts);renderAdmin();renderProducts();renderSellerProducts();});td.append(approve,edit,del);}else{const edit=document.createElement("button");edit.className="mini-action";edit.textContent="Edit";edit.addEventListener("click",()=>{const real=products.find(x=>x.id===p.id);const n=prompt("Product name",real.name);if(n===null)return;const pr=Number(prompt("Price ₹",real.price));if(n.trim()&&pr>0){real.name=n.trim();real.price=pr;renderAdmin();renderProducts();}});td.append(edit);}tr.append(td);rows.append(tr);});
    const orderRows=$("adminOrderRows");if(orderRows){orderRows.replaceChildren();if(!orders.length){orderRows.innerHTML='<tr><td colspan="5">No orders yet.</td></tr>';}orders.forEach(o=>{const tr=document.createElement("tr");[o.id,o.customer?.name||"Guest",money(o.total)].forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.append(td);});const statusTd=document.createElement("td");const select=document.createElement("select");orderStatusOptions.forEach(st=>{const opt=document.createElement("option");opt.value=st;opt.textContent=st;opt.selected=st===o.status;select.append(opt);});select.addEventListener("change",()=>{o.status=select.value;saveOrders();renderSellerOrders();renderAdmin();});statusTd.append(select);const actionTd=document.createElement("td");const view=document.createElement("button");view.className="mini-action";view.textContent="Details";view.addEventListener("click",()=>showOrderDetail(o.id));actionTd.append(view);tr.append(statusTd,actionTd);orderRows.append(tr);});}
    const people=$("adminPeopleList");if(people){people.replaceChildren();const prof=currentProfile();const row=document.createElement("div");row.className="seller-listing";const avatar=document.createElement("div");avatar.className="listing-placeholder";avatar.textContent="👤";const info=document.createElement("div");info.className="listing-info";const name=document.createElement("strong");name.textContent=prof.name||currentUserName||"Current user";const detail=document.createElement("p");detail.textContent=`User profile · ${prof.phone||"No phone saved"}`;info.append(name,detail);row.append(avatar,info);people.append(row);sellerProducts.forEach(p=>{const r=document.createElement("div");r.className="seller-listing";r.innerHTML=`<div class="listing-placeholder">🏪</div><div class="listing-info"><strong>${escapeHtml(sellerOf(p))}</strong><p>${escapeHtml(p.name)} · ${roleStatus(p)}</p></div>`;people.append(r);});}
    const sum=$("adminSalesSummary");if(sum){const revenue=orders.filter(o=>!['Cancelled','Refunded'].includes(o.status)).reduce((a,o)=>a+Number(o.total||0),0);sum.textContent=`Orders: ${orders.length} · Demo gross sales: ${money(revenue)} · Seller commission setting: ${marketplaceSettings.commission||0}%`;}
  };
  function showOrderDetail(id){const o=orders.find(x=>x.id===id);if(!o)return;setFeatureModal("Order "+o.id,`<p><strong>Status:</strong> ${escapeHtml(o.status)}</p><p><strong>Customer:</strong> ${escapeHtml(o.customer?.name||"Guest")}</p><p><strong>Delivery address:</strong> ${escapeHtml(o.customer?.address||"Not provided")}</p><p><strong>Payment:</strong> ${escapeHtml(o.payment||"Team Wallet (demo)")}</p><p><strong>Total:</strong> ${money(o.total)}</p><ul>${o.items.map(i=>`<li>${escapeHtml(i.name)} × ${i.quantity} — ${money(i.price*i.quantity)}</li>`).join("")}</ul>${o.status==="Delivered"?"<p>Delivered. You can review purchased products from the marketplace.</p>":""}`);}
  function renderSellerOrders(){const box=$("sellerOrdersList");if(!box)return;box.replaceChildren();const mine=orders.filter(o=>o.items.some(i=>String(i.id).startsWith("seller-")));if(!mine.length){box.textContent="No seller orders yet.";}mine.forEach(o=>{const row=document.createElement("div");row.className="seller-listing";const info=document.createElement("div");info.className="listing-info";const title=document.createElement("strong");title.textContent=o.id;const detail=document.createElement("p");detail.textContent=`${o.customer?.name||"Customer"} · ${o.status} · ${money(o.total)}`;info.append(title,detail);const select=document.createElement("select");orderStatusOptions.filter(s=>!['Refunded'].includes(s)).forEach(st=>{const opt=document.createElement("option");opt.value=st;opt.textContent=st;opt.selected=o.status===st;select.append(opt);});select.addEventListener("change",()=>{o.status=select.value;saveOrders();renderAdmin();renderSellerOrders();});row.append(info,select);box.append(row);});const sales=mine.filter(o=>!['Cancelled','Refunded'].includes(o.status)).reduce((sum,o)=>sum+o.items.filter(i=>String(i.id).startsWith("seller-")).reduce((a,i)=>a+i.price*i.quantity,0),0);$("sellerSalesTotal").textContent=money(sales);}
  function showCheckout() { if(!cart.length)return toast("Your shopping bag is empty.");const profile=currentProfile();setFeatureModal("Checkout & delivery",`<form id="advancedCheckoutForm" class="feature-form"><div class="checkout-summary">${cart.map(i=>{const p=productById(i.id);return p?`<div><span>${escapeHtml(p.name)} × ${i.quantity}</span><strong>${money(p.price*i.quantity)}</strong></div>`:""}).join("")}<div><span>Subtotal</span><strong id="coSubtotal"></strong></div><div><span>Delivery</span><strong id="coDelivery"></strong></div><div><span>Tax</span><strong id="coTax"></strong></div><div><span>Discount</span><strong id="coDiscount">₹0</strong></div><div class="checkout-grand"><span>Total</span><strong id="coTotal"></strong></div></div><label for="coName">Full name</label><input id="coName" required maxlength="100" value="${escapeHtml(profile.name||"")}"><label for="coPhone">Phone</label><input id="coPhone" required type="tel" pattern="[0-9+() -]{7,20}" maxlength="20" value="${escapeHtml(profile.phone||"")}"><label for="coAddress">Delivery address</label><textarea id="coAddress" required maxlength="300" rows="2">${escapeHtml(profile.address||"")}</textarea><label for="coCoupon">Coupon code</label><div class="coupon-line"><input id="coCoupon" maxlength="20" placeholder="Try LOCAL10 or WELCOME5"><button class="secondary" id="applyCoupon" type="button">Apply</button></div><p id="couponMessage" class="muted tiny">LOCAL10: 10% off (max ₹500). WELCOME5: ₹50 off orders above ₹500.</p><p id="checkoutError" class="auth-error" hidden></p><button class="primary full" type="submit">Pay with Team Wallet (demo)</button><p class="muted tiny">No real payment is taken. Delivery, tax and coupons are simulated for this project.</p></form>`);
    let coupon="";const calc=()=>{const subtotal=totalCart(),delivery=subtotal?Number(marketplaceSettings.deliveryFee??49):0,tax=Math.round(subtotal*Number(marketplaceSettings.taxPercent??5))/100;let discount=0;if(coupon==="LOCAL10")discount=Math.min(500,Math.round(subtotal*.1));if(coupon==="WELCOME5"&&subtotal>=500)discount=50;const total=Math.max(0,subtotal+delivery+tax-discount);$("coSubtotal").textContent=money(subtotal);$("coDelivery").textContent=money(delivery);$("coTax").textContent=money(tax);$("coDiscount").textContent="−"+money(discount);$("coTotal").textContent=money(total);return {subtotal,delivery,tax,discount,total};};calc();$("applyCoupon").addEventListener("click",()=>{const val=$("coCoupon").value.trim().toUpperCase();if(["LOCAL10","WELCOME5"].includes(val)){coupon=val;$("couponMessage").textContent=val+" applied.";$("couponMessage").className="wallet-message success";}else{coupon="";$("couponMessage").textContent="Invalid coupon. Try LOCAL10 or WELCOME5.";$("couponMessage").className="wallet-message error";}calc();});
    $("advancedCheckoutForm").addEventListener("submit",e=>{e.preventDefault();const name=$("coName").value.trim(),phone=$("coPhone").value.trim(),address=$("coAddress").value.trim();if(!name||!phone||!address||!$("coPhone").checkValidity()){$("checkoutError").textContent="Please complete valid contact and delivery details.";$("checkoutError").hidden=false;return;}const totals=calc();if(walletBalance<totals.total){$("checkoutError").textContent=`Insufficient Team Wallet balance. You have ${money(walletBalance)} and need ${money(totals.total)}. Add demo money in My wallet.`;$("checkoutError").hidden=false;return;}const lines=cart.map(i=>{const p=productById(i.id);return p?{id:p.id,name:p.name,category:p.category,price:Number(p.price),quantity:i.quantity,seller:sellerOf(p)}:null;}).filter(Boolean);for(const line of lines){const p=productById(line.id);if(Number(p.stock??99)<line.quantity){$("checkoutError").textContent=`Not enough stock for ${line.name}.`;$("checkoutError").hidden=false;return;}}lines.forEach(line=>{const p=productById(line.id);if(p&&p.stock!==undefined)p.stock=Math.max(0,Number(p.stock)-line.quantity);});walletBalance=Math.round((walletBalance-totals.total)*100)/100;localStorage.setItem("localmartTeamWalletBalance",String(walletBalance));addWalletTransaction("debit",totals.total,"Order payment");const order={id:"LM-"+Date.now().toString(36).toUpperCase(),date:new Date().toISOString(),customer:{name,phone,address},items:lines,subtotal:totals.subtotal,delivery:totals.delivery,tax:totals.tax,discount:totals.discount,total:totals.total,coupon,payment:"Team Wallet (demo)",status:"Placed"};orders.unshift(order);saveOrders();demoOrders=orders.length;localStorage.setItem(STORAGE.orders,String(demoOrders));store("localmartUserProfile",{name,phone,address});cart=[];persistCart();store(STORAGE.sellers,sellerProducts);renderSellerProducts();renderProducts();renderAdmin();closeFeatureModal();renderWalletHistory();toast("Order placed successfully: "+order.id);showOrderDetail(order.id);});
  }
  function openMyOrders(){const profile=currentProfile();const mine=orders.filter(o=>o.customer?.phone&&o.customer.phone===profile.phone);setFeatureModal("My orders",mine.length?mine.map(o=>`<article class="order-card"><div class="listing-head"><strong>${escapeHtml(o.id)}</strong><span class="order-status">${escapeHtml(o.status)}</span></div><p>${new Date(o.date).toLocaleString()} · ${money(o.total)}</p><p>${o.items.map(i=>`${escapeHtml(i.name)} × ${i.quantity}`).join(", ")}</p><div class="order-actions"><button class="secondary" data-order-details="${o.id}">Receipt / tracking</button>${["Placed","Processing","Packed"].includes(o.status)?`<button class="secondary" data-cancel-order="${o.id}">Cancel order</button>`:""}${o.status==="Delivered"?`<button class="secondary" data-refund-order="${o.id}">Request refund</button>`:""}</div></article>`).join(""):`<p class="muted">No orders found for this phone number yet.</p><p class="muted tiny">Orders placed with this browser profile will appear here.</p>`);$("featureModalBody").querySelectorAll("[data-order-details]").forEach(b=>b.addEventListener("click",()=>showOrderDetail(b.dataset.orderDetails)));$("featureModalBody").querySelectorAll("[data-cancel-order]").forEach(b=>b.addEventListener("click",()=>{const o=orders.find(x=>x.id===b.dataset.cancelOrder);if(!o)return;o.status="Cancelled";o.items.forEach(i=>{const p=productById(i.id);if(p&&p.stock!==undefined)p.stock=Number(p.stock)+i.quantity;});walletBalance+=o.total;localStorage.setItem("localmartTeamWalletBalance",String(walletBalance));addWalletTransaction("credit",o.total,"Refund for cancelled "+o.id);store(STORAGE.sellers,sellerProducts);saveOrders();renderProducts();openMyOrders();renderAdmin();toast("Order cancelled; demo refund returned to wallet.");}));$("featureModalBody").querySelectorAll("[data-refund-order]").forEach(b=>b.addEventListener("click",()=>{const o=orders.find(x=>x.id===b.dataset.refundOrder);if(!o)return;o.status="Refunded";o.items.forEach(i=>{const p=productById(i.id);if(p&&p.stock!==undefined)p.stock=Number(p.stock)+i.quantity;});walletBalance+=o.total;localStorage.setItem("localmartTeamWalletBalance",String(walletBalance));addWalletTransaction("credit",o.total,"Refund for "+o.id);store(STORAGE.sellers,sellerProducts);saveOrders();renderProducts();openMyOrders();renderAdmin();toast("Demo refund returned to wallet.");}));}
  function openMyWallet(){setFeatureModal("My Team Wallet",`<div class="wallet-balance-card"><span>Available demo balance</span><strong>${money(walletBalance)}</strong></div><form id="profileTopupForm" class="feature-form"><label for="profileTopupAmount">Add demo money (₹)</label><input id="profileTopupAmount" type="number" min="1" max="100000" required placeholder="e.g. 1000"><button class="primary full" type="submit">Add demo balance</button></form><h3>Transaction history</h3><div class="wallet-history">${walletTransactions.length?walletTransactions.slice(0,20).map(t=>`<div class="wallet-history-row"><span>${escapeHtml(t.note)}<small>${new Date(t.date).toLocaleString()}</small></span><strong class="${t.type}">${t.type==="credit"?"+":"−"}${money(t.amount)}</strong></div>`).join(""):"No transactions yet."}</div>`);$("profileTopupForm").addEventListener("submit",e=>{e.preventDefault();const amount=Number($("profileTopupAmount").value);if(!Number.isFinite(amount)||amount<=0||amount>100000)return toast("Enter an amount from ₹1 to ₹100,000.");walletBalance=Math.round((walletBalance+amount)*100)/100;localStorage.setItem("localmartTeamWalletBalance",String(walletBalance));addWalletTransaction("credit",amount,"Demo wallet top-up");toast("Demo balance added.");openMyWallet();});}
  $("userOrdersButton").addEventListener("click",openMyOrders);$("userWalletButton").addEventListener("click",openMyWallet);
  // Existing checkout button now opens the complete order flow, preserving Team Wallet as the demo payment method.
  $("checkoutButton").addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();closeCart();showCheckout();},true);
  // Top-up within the existing wallet dialog.
  $("walletTopupButton")?.addEventListener("click",()=>{const amount=Number($("walletTopupAmount").value);if(!Number.isFinite(amount)||amount<=0||amount>100000)return toast("Enter a top-up from ₹1 to ₹100,000.");walletBalance=Math.round((walletBalance+amount)*100)/100;localStorage.setItem("localmartTeamWalletBalance",String(walletBalance));addWalletTransaction("credit",amount,"Demo wallet top-up");refreshWallet();renderWalletHistory();toast("Demo wallet topped up.");});
  const walletDetailsObserver=()=>renderWalletHistory();$("teamWalletButton").addEventListener("click",walletDetailsObserver);
  // Enhanced seller listing controls: edit/delete and inventory image file support.
  const originalSellerSubmit = $("sellerProductForm");
  originalSellerSubmit.addEventListener("submit", e=>{
    e.preventDefault(); e.stopImmediatePropagation();
    const file=$("sellerProductUpload").files?.[0];
    const name=$("sellerProductName").value.trim(), category=$("sellerProductCategory").value, price=Number($("sellerProductPrice").value), stock=Number($("sellerProductStock").value||10), imageUrl=$("sellerProductImage").value.trim(), delivery=$("sellerProductDelivery").value;
    if(!name||!category||!Number.isFinite(price)||price<=0||!Number.isFinite(stock)||stock<0)return toast("Enter valid product details and stock.");
    const addListing=image=>{const product={id:"seller-"+Date.now().toString(36)+Math.random().toString(36).slice(2,7),name,category,price,image,stock,emoji:categories.find(c=>c.name===category)?.icon||"🛍️",tag:"LOCAL SELLER",sellerName:currentUserName||"Local Seller",approved:true,rating:4.2,delivery};sellerProducts.unshift(product);store(STORAGE.sellers,sellerProducts);if(filterSeller&&![...filterSeller.options].some(o=>o.value===product.sellerName)){const opt=document.createElement("option");opt.value=product.sellerName;opt.textContent=product.sellerName;filterSeller.append(opt);}renderSellerProducts();renderProducts();renderAdmin();originalSellerSubmit.reset();$("sellerProductStock").value="10";toast("Product listing added.");};
    if(file){if(file.size>2*1024*1024)return toast("Please use an image smaller than 2 MB.");const reader=new FileReader();reader.onload=()=>addListing(String(reader.result));reader.onerror=()=>toast("Could not read that image file.");reader.readAsDataURL(file);}else addListing(imageUrl);
  },true);
  const oldRenderSellerProducts=renderSellerProducts;
  renderSellerProducts=function(){oldRenderSellerProducts();renderSellerOrders();};
  // Add Edit controls to current seller listings without removing the existing delete action.
  const sellerListObserver=new MutationObserver(()=>{$("sellerProductList")?.querySelectorAll(".seller-listing").forEach(row=>{if(row.querySelector(".seller-edit"))return;const name=row.querySelector(".listing-info strong")?.textContent;const product=sellerProducts.find(p=>p.name===name);if(!product)return;const edit=document.createElement("button");edit.type="button";edit.className="seller-delete seller-edit";edit.style.cssText="border-color:#425b39;background:#1a281b;color:#d9ffb5";edit.textContent="Edit";edit.addEventListener("click",()=>editSellerProduct(product));row.append(edit);});});sellerListObserver.observe($("sellerProductList"),{childList:true,subtree:true});
  // Admin utility buttons
  $("adminExportButton")?.addEventListener("click",()=>{const rows=[["Order","Date","Customer","Phone","Address","Status","Total"],...orders.map(o=>[o.id,o.date,o.customer?.name,o.customer?.phone,o.customer?.address,o.status,o.total])];const csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="localmart-orders-report.csv";a.click();URL.revokeObjectURL(url);toast("Order report exported.");});
  $("adminSettingsButton")?.addEventListener("click",()=>{setFeatureModal("Marketplace settings",`<form id="settingsForm" class="feature-form"><label for="settingCommission">Seller commission (%)</label><input id="settingCommission" type="number" min="0" max="100" value="${Number(marketplaceSettings.commission??5)}" required><label for="settingDelivery">Delivery fee (₹)</label><input id="settingDelivery" type="number" min="0" max="10000" value="${Number(marketplaceSettings.deliveryFee??49)}" required><label for="settingTax">Demo tax (%)</label><input id="settingTax" type="number" min="0" max="28" value="${Number(marketplaceSettings.taxPercent??5)}" required><label for="newCategoryName">Add a category (optional)</label><input id="newCategoryName" maxlength="40" placeholder="e.g. Pet supplies"><label for="newCategoryIcon">Category emoji</label><input id="newCategoryIcon" maxlength="8" placeholder="🐾"><button class="primary full" type="submit">Save settings</button></form>`);$("settingsForm").addEventListener("submit",e=>{e.preventDefault();marketplaceSettings={...marketplaceSettings,commission:Number($("settingCommission").value),deliveryFee:Number($("settingDelivery").value),taxPercent:Number($("settingTax").value)};const newCat=$("newCategoryName").value.trim();if(newCat&&!categories.some(c=>c.name.toLowerCase()===newCat.toLowerCase())){const icon=$("newCategoryIcon").value.trim()||"✦";categories.push({name:newCat,icon});marketplaceSettings.categories=[...(marketplaceSettings.categories||[]),{name:newCat,icon}];const opt=document.createElement("option");opt.value=newCat;opt.textContent=icon+" "+newCat;$("sellerProductCategory").append(opt);renderCategories();}store(ADV.settings,marketplaceSettings);closeFeatureModal();renderAdmin();toast("Marketplace settings saved in this browser.");});});
  $("adminComplaintsButton")?.addEventListener("click",()=>{setFeatureModal("Customer complaints",`<form id="complaintForm" class="feature-form"><label for="complaintOrder">Order ID (optional)</label><input id="complaintOrder" placeholder="LM-..."><label for="complaintText">Complaint / report</label><textarea id="complaintText" required maxlength="1000" rows="4" placeholder="Describe the issue"></textarea><button class="primary full" type="submit">Submit complaint</button></form><h3>Submitted complaints</h3><div class="review-list">${complaints.length?complaints.map(c=>`<article class="review-card"><strong>${escapeHtml(c.id)} · ${escapeHtml(c.status)}</strong><p>${escapeHtml(c.text)}</p><small>${new Date(c.date).toLocaleString()}</small></article>`).join(""):"No complaints submitted."}</div>`);$("complaintForm").addEventListener("submit",e=>{e.preventDefault();complaints.unshift({id:"CMP-"+Date.now().toString(36).toUpperCase(),order:$("complaintOrder").value.trim(),text:$("complaintText").value.trim(),status:"Open",date:new Date().toISOString(),name:currentUserName});store(ADV.complaints,complaints);toast("Complaint recorded in demo storage.");closeFeatureModal();});});
  // User can open complaint form from footer/header by shortcut; also add profile shortcut to header.
  const profileButton=document.createElement("button");profileButton.type="button";profileButton.className="plain-btn";profileButton.id="userProfileButton";profileButton.textContent="My profile";profileButton.hidden=true;$("openCartButton").before(profileButton);profileButton.addEventListener("click",()=>{const p=currentProfile();setFeatureModal("My profile",`<form id="profileEditForm" class="feature-form"><label for="profileName">Name</label><input id="profileName" required maxlength="100" value="${escapeHtml(p.name||"")}"><label for="profilePhone">Phone</label><input id="profilePhone" type="tel" required pattern="[0-9+() -]{7,20}" maxlength="20" value="${escapeHtml(p.phone||"")}"><label for="profileAddress">Delivery address</label><textarea id="profileAddress" required maxlength="300" rows="3">${escapeHtml(p.address||"")}</textarea><button class="primary full" type="submit">Save profile</button></form><button id="profileComplaintButton" class="secondary full" type="button">Report a problem</button>`);$("profileEditForm").addEventListener("submit",e=>{e.preventDefault();const next={name:$("profileName").value.trim(),phone:$("profilePhone").value.trim(),address:$("profileAddress").value.trim()};store("localmartUserProfile",next);currentUserName=next.name;$("sessionInfo").textContent=next.name+" · User";toast("Profile saved.");closeFeatureModal();});$("profileComplaintButton").addEventListener("click",()=>$("adminComplaintsButton").click());});
  // Keep role-only controls hidden from visitors and expose customer tools after user login.
  const originalEnterRole=enterRole;
  enterRole=function(role,displayName){originalEnterRole(role,displayName);const isUser=role==="user";$("userOrdersButton").hidden=!isUser;$("userWalletButton").hidden=!isUser;profileButton.hidden=!isUser;if(role==="admin")renderAdmin();if(role==="seller")renderSellerOrders();};
  const originalLogout=logoutToRoles;
  logoutToRoles=function(){originalLogout();$("userOrdersButton").hidden=true;$("userWalletButton").hidden=true;profileButton.hidden=true;closeFeatureModal();};
  // Update old wallet modal to show top-up and history when opened.
  const originalShowWalletDetails=showWalletDetails;
  showWalletDetails=function(){originalShowWalletDetails();renderWalletHistory();};
  // Add rating and stock metadata defaults to built-in items and migrate old seller listings.
  products.forEach(p=>{if(!p.rating)p.rating=4.2;if(p.stock===undefined)p.stock=99;});sellerProducts.forEach(p=>{if(p.stock===undefined)p.stock=10;if(!p.sellerName)p.sellerName="Local Seller";if(p.approved===undefined)p.approved=true;if(!p.rating)p.rating=4.2;});store(STORAGE.sellers,sellerProducts);
  // Keep order counts and dashboard content synchronized at startup.
  renderWalletHistory();renderProducts();renderSellerProducts();renderAdmin();

  // Three separate role-aware LocalMart assistants. They work locally without an external API key.
  const aiProfiles = {
    user: {name:"NOVA · Shopping Guide",short:"Customer AI",avatar:"🛍️",status:"Customer mode · shopping and account help",welcome:"Hi! I’m NOVA, your customer-side LocalMart guide. I can walk you through product search, categories, filters, your bag, demo wallet, orders, profile and reporting a problem. What would you like to do?",prompts:["Find products","Use filters","Shopping bag & checkout","Wallet help","My orders"],
      answers:[
        {keys:["search","find product","find products","looking for","product"],text:"To find an item, use the search bar at the top. You can also browse the category cards, then refine results with minimum/maximum price, seller, rating, delivery, in-stock, and sorting options. Try a product name or category in search.",actions:[{label:"Go to marketplace",action:"marketplace"},{label:"Show categories",action:"categories"}]},
        {keys:["filter","sort","price","rating","delivery","stock","category","categories"],text:"Browse categories first, then use the marketplace filters: minimum and maximum price, seller, minimum rating, delivery method, in-stock only, and sort order. Use Reset filters if you want to start again.",actions:[{label:"Open filters",action:"filters"},{label:"Browse categories",action:"categories"}]},
        {keys:["bag","cart","checkout","buy","purchase","pay","payment"],text:"Select Add to bag on a product card, then open Bag in the top bar. Review quantities and subtotal, choose Continue to checkout, and follow the demo checkout steps. The built-in wallet is simulated: no real money is moved and no real payment is processed.",actions:[{label:"Open shopping bag",action:"cart"}]},
        {keys:["wallet","balance","top up","top-up","deduct"],text:"Your Team Wallet is a demo balance. Open My wallet in the top bar, review the balance and transaction history, or add demo funds. This is only a simulation—not a bank account or real payment method.",actions:[{label:"Open my wallet",action:"wallet"}]},
        {keys:["order","orders","track","tracking","delivery status"],text:"Use My orders in the top bar to review orders saved by this demo. Order data is currently browser-local in some workflows, so it may not be shared across browsers or devices.",actions:[{label:"View my orders",action:"orders"}]},
        {keys:["profile","address","phone","name","edit details"],text:"Open My profile in the top bar to update your name, phone number and delivery address. Save your changes when finished.",actions:[{label:"Open my profile",action:"profile"}]},
        {keys:["complaint","problem","report","issue","help"],text:"To report a problem, open My profile and choose Report a problem. Describe the issue clearly. The current demo records some complaint data in this browser; it is not yet a fully connected customer support service.",actions:[{label:"Open profile & report",action:"complaint"}]},
        {keys:["favorite","favourite","wishlist","heart"],text:"Use the favourite/heart control on a product card to save an item to your favourites. You can return to the product later and manage your shortlist from the marketplace interface."}
      ]},
    seller: {name:"FORGE · Seller Coach",short:"Seller AI",avatar:"🏪",status:"Seller mode · listings and shop operations",welcome:"Welcome, Seller! I’m FORGE, your dedicated Seller Coach. I can guide you through listing products, images, pricing, stock, shop profile, seller orders and sales. I can open the relevant area for you, but I won’t submit or change listings without your action.",prompts:["Add a product","Edit or remove listing","Stock & images","Manage orders","Shop profile"],
      answers:[
        {keys:["add product","new product","listing","list a product","sell product","create product"],text:"In Seller Studio, use the Add a product form. Enter the product name, category, price, stock quantity, and optionally an image URL or image file, then choose Add listing. Check the listing in Your listings afterwards. In this version listings are browser-local and aren’t published to a shared online marketplace.",actions:[{label:"Open Seller Studio",action:"seller"},{label:"Focus product form",action:"sellerform"}]},
        {keys:["edit","remove","delete","change listing","update product"],text:"Open Seller Studio and find your item under Your listings. Choose Edit to load its details, make your changes and save; use the delete control only when you really want to remove it. Check the name and price carefully before saving.",actions:[{label:"Open your listings",action:"sellerlist"}]},
        {keys:["stock","inventory","quantity","image","photo","picture","price"],text:"When creating or editing a listing, set a sensible price and stock quantity. You can provide an image URL or upload an image file (the demo limits uploaded files to 2 MB). Use a clear, accurate photo and a descriptive product name.",actions:[{label:"Open product form",action:"sellerform"}]},
        {keys:["order","orders","delivery","sales","revenue","status"],text:"In Seller Studio, scroll to Orders for your shop to review matching demo orders and update their delivery status. Demo sales are calculated from locally saved order data; they are not verified financial reports.",actions:[{label:"Open seller orders",action:"sellerorders"}]},
        {keys:["shop profile","profile","shop name","business address","contact phone"],text:"Use the Shop profile form in Seller Studio to enter your shop name, contact phone and business address, then choose Save shop profile. Only enter information you’re comfortable storing in this demo.",actions:[{label:"Open shop profile",action:"sellerprofile"}]},
        {keys:["dashboard","seller studio","features","options","help"],text:"Seller Studio includes product creation, your listings, edit/delete controls, shop profile, orders for your shop, delivery status and demo sales. Some data is still stored in this browser rather than fully synchronized with the backend.",actions:[{label:"Open Seller Studio",action:"seller"}]}
      ]},
    admin: {name:"SENTINEL · Admin Advisor",short:"Admin AI",avatar:"🛡️",status:"Admin mode · marketplace controls",welcome:"Hello, Administrator. I’m SENTINEL, your dedicated admin-side guide. I can explain the product moderation table, order management, user/seller overview, sales summary, CSV export, marketplace settings and complaints. I’ll guide you, not perform sensitive actions automatically.",prompts:["Moderate products","Manage orders","Complaints","Export report","Marketplace settings"],
      answers:[
        {keys:["product","products","moderation","approve","approval","remove listing","seller listing"],text:"Use Marketplace product moderation to review product name, category, price and source/status. The available actions depend on the listing and the current frontend. Review each seller listing before approving or removing it. Note that the current dashboard still contains browser-local data and is not fully synchronized with backend moderation APIs.",actions:[{label:"Open admin dashboard",action:"admin"},{label:"Go to product moderation",action:"adminproducts"}]},
        {keys:["order","orders","delivery status","cancel","refund"],text:"The Order management table is for reviewing demo orders and updating status. Check the order ID and customer details before changing status. Some status changes are still stored locally; the database API foundation exists but the dashboard integration is not complete.",actions:[{label:"Open order management",action:"adminorders"}]},
        {keys:["complaint","complaints","customer issue","report"],text:"Choose Customer complaints to open the complaint tool. You can review complaints saved in this demo and see their status. The browser-local complaint flow is not yet fully connected to the backend complaints API, so don’t treat it as production support tooling.",actions:[{label:"Open complaints",action:"complaints"}]},
        {keys:["export","csv","report","download"],text:"Choose Export report CSV to download a report based on demo orders. Before sharing it, verify the data and remove any personal details that aren’t needed. The report reflects the data currently available to this browser.",actions:[{label:"Export orders report",action:"export"}]},
        {keys:["setting","settings","commission","delivery fee","tax","category"],text:"Marketplace settings lets you adjust demo commission, delivery fee, tax percentage, and add a category. Review the values before saving. These settings are currently saved in this browser and are not global marketplace configuration.",actions:[{label:"Open marketplace settings",action:"settings"}]},
        {keys:["user","users","seller","sellers","sales","summary","dashboard","features","options","help"],text:"The Admin dashboard includes marketplace counts, product moderation, order management, users/sellers, sales summary, CSV export, marketplace settings and complaints. Several views are still based on local demo data; use the backend API docs for the currently available server endpoints.",actions:[{label:"Open admin dashboard",action:"admin"}]}
      ]}
  };
  let aiActiveRole = "user";
  const aiMessagesByRole = {user:[],seller:[],admin:[]};
  function aiRole(){ return ["user","seller","admin"].includes(currentRole) ? currentRole : aiActiveRole; }
  function aiAddMessage(role,text,kind="bot",actions=[]){
    const box=$("lmAiMessages"); if(!box)return;
    const msg=document.createElement("div");msg.className="lm-ai-message"+(kind==="user"?" user":"");msg.textContent=text;
    actions.forEach(item=>{const b=document.createElement("button");b.type="button";b.className="lm-ai-action";b.textContent=item.label;b.addEventListener("click",()=>aiAction(item.action));msg.appendChild(document.createElement("br"));msg.appendChild(b);});
    box.appendChild(msg);box.scrollTop=box.scrollHeight;
    aiMessagesByRole[role].push({text,kind,actions});if(aiMessagesByRole[role].length>40)aiMessagesByRole[role].shift();
  }
  function aiRenderHistory(role){const box=$("lmAiMessages");box.replaceChildren();aiMessagesByRole[role].forEach(m=>{const msg=document.createElement("div");msg.className="lm-ai-message"+(m.kind==="user"?" user":"");msg.textContent=m.text;m.actions.forEach(item=>{const b=document.createElement("button");b.type="button";b.className="lm-ai-action";b.textContent=item.label;b.addEventListener("click",()=>aiAction(item.action));msg.appendChild(document.createElement("br"));msg.appendChild(b);});box.appendChild(msg);});box.scrollTop=box.scrollHeight;}
  function aiSetRole(role,reset=false){
    if(!aiProfiles[role])role="user";aiActiveRole=role;const p=aiProfiles[role];
    $("lmAiName").textContent=p.name;$("lmAiLauncherTitle").textContent=p.short;$("lmAiLauncherSub").textContent="Your feature guide";$("lmAiAvatar").textContent=p.avatar;$("lmAiRoleLabel").textContent=p.short+" · Demo guide";$("lmAiStatusText").textContent=p.status;
    const prompts=$("lmAiQuickPrompts");prompts.replaceChildren();p.prompts.forEach(label=>{const b=document.createElement("button");b.type="button";b.className="lm-ai-prompt";b.textContent=label;b.addEventListener("click",()=>aiAsk(label));prompts.appendChild(b);});
    if(reset||!aiMessagesByRole[role].length){aiMessagesByRole[role]=[];aiAddMessage(role,p.welcome,"bot");}else aiRenderHistory(role);
  }
  function aiAction(action){
    const role=aiRole();
    switch(action){
      case "marketplace":document.getElementById("marketplace").scrollIntoView({behavior:"smooth"});break;
      case "categories":document.getElementById("categories").scrollIntoView({behavior:"smooth"});break;
      case "filters":document.getElementById("marketplace").scrollIntoView({behavior:"smooth"});$("minPrice").focus({preventScroll:true});break;
      case "cart":openCart();break;
      case "wallet":if(role==="user")openWallet();else aiAddMessage(role,"Wallet actions are available in the customer interface. Switch to the customer role to use them.");break;
      case "orders":if(role==="user")$("userOrdersButton").click();else aiAddMessage(role,"My orders is a customer-side feature. Switch to the customer interface to view it.");break;
      case "profile":if(role==="user")$("userProfileButton")?.click();else aiAddMessage(role,"My profile is a customer-side feature.");break;
      case "complaint":if(role==="user")$("userProfileButton")?.click();else $("adminComplaintsButton")?.click();break;
      case "seller":if(role==="seller")openSeller();else {aiAddMessage(role,"Seller Studio requires the seller role. Choose Log out, then select Login as Seller.");}break;
      case "sellerform":case "sellerlist":case "sellerorders":case "sellerprofile":if(role!=="seller"){aiAddMessage(role,"This action requires the seller role. Log out and sign in as Seller first.");break;}openSeller();setTimeout(()=>{const target=action==="sellerform"?$("sellerProductName"):action==="sellerlist"?$("sellerProductList"):action==="sellerorders"?$("sellerOrdersList"):$("shopName");target?.scrollIntoView({behavior:"smooth",block:"center"});target?.focus?.({preventScroll:true});},80);break;
      case "admin":if(role==="admin")openAdmin();else aiAddMessage(role,"The Admin dashboard requires the admin role. Log out, then sign in as Admin.");break;
      case "adminproducts":case "adminorders":if(role!=="admin"){aiAddMessage(role,"This action requires the admin role. Log out and sign in as Admin first.");break;}openAdmin();setTimeout(()=>$(action==="adminproducts"?"adminProductRows":"adminOrderRows").closest(".admin-products")?.scrollIntoView({behavior:"smooth",block:"center"}),80);break;
      case "complaints":if(role==="admin")$("adminComplaintsButton")?.click();else aiAddMessage(role,"Customer complaints are managed from the admin interface.");break;
      case "settings":if(role==="admin")$("adminSettingsButton")?.click();else aiAddMessage(role,"Marketplace settings require the admin role.");break;
      case "export":if(role==="admin")$("adminExportButton")?.click();else aiAddMessage(role,"Report export requires the admin role.");break;
    }
  }
  function aiFindAnswer(role,query){
    const q=query.toLowerCase();const profile=aiProfiles[role];
    for(const item of profile.answers){if(item.keys.some(k=>q.includes(k)))return item;}
    if(/hello|hi\b|hey\b|good morning|good evening/.test(q))return {text:`Hello! I’m ${profile.name}. Ask me about any feature in your ${role} interface, or use one of the suggested questions below.`};
    if(/where|how do i|how can i|show me|open|guide|start/.test(q))return {text:`I can guide you through the ${role} interface. Try asking about ${profile.prompts.join(", ").toLowerCase()}. I can also open the relevant screen using the action buttons shown with my answers.`};
    return {text:`I can help with the features available in the ${role} interface, but I may not understand that wording yet. Try one of these topics: ${profile.prompts.join(" · ")}. This built-in guide works without an external AI service; open-ended generative AI requires connecting a model API.`};
  }
  function aiAsk(raw){const query=String(raw||$("lmAiInput").value).trim();if(!query)return;const role=aiRole();aiAddMessage(role,query,"user");const answer=aiFindAnswer(role,query);aiAddMessage(role,answer.text,"bot",answer.actions||[]);$("lmAiInput").value="";}
  $("lmAiLauncher").addEventListener("click",()=>{const panel=$("lmAiPanel");const opening=panel.hidden;panel.hidden=!opening;$("lmAiLauncher").setAttribute("aria-expanded",String(opening));if(opening){aiSetRole(aiRole());$("lmAiInput").focus();}});
  $("lmAiClose").addEventListener("click",()=>{$("lmAiPanel").hidden=true;$("lmAiLauncher").setAttribute("aria-expanded","false");});
  $("lmAiForm").addEventListener("submit",e=>{e.preventDefault();aiAsk();});
  const aiOriginalEnterRole=enterRole;
  enterRole=function(role,displayName){aiOriginalEnterRole(role,displayName);aiSetRole(role);};
  const aiOriginalLogout=logoutToRoles;
  logoutToRoles=function(){aiOriginalLogout();aiSetRole("user");$("lmAiPanel").hidden=true;$("lmAiLauncher").setAttribute("aria-expanded","false");};
  aiSetRole("user");

  document.addEventListener("keydown", event => { if (event.key === "Escape") { closeCart(); closeSeller(); closeWallet(); if (currentRole === "admin") logoutToRoles(); else closeAdmin(); } });
  fillSellerCategories(); renderCategories(); renderProducts(); renderCart(); renderSellerProducts();
})();
