function getServerPath(fileName) {
    return window.location.origin + window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/')) + '/' + fileName;
}


let users = JSON.parse(localStorage.getItem("users")) || [];
/* FIX: products is now populated from the database, not localStorage.
   We keep this as a global so addToCart can reference it. */
let products = JSON.parse(localStorage.getItem("products")) || [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function getCurrentUser() {
    return localStorage.getItem("currentUser");
}

/* INIT APPLICATION ON LOAD */
function initApp(){
    loadProducts();
    updateCartCount();
    showProfile();
    
    
    if(window.location.pathname.includes("admin.html")) {
        loadAdmin();
    }
}


function closeAuth(){
    let boxes = document.querySelectorAll(".authBox");
    boxes.forEach(box => box.remove());
}


/* AUTHENTICATION POPUP BOX BUILDER */
function openAuth(type){
    closeAuth();

    let box = document.createElement("div");
    box.className = "authBox";

    if(type === "login"){
        box.innerHTML = `
            <h2>Login</h2>
            <input type="text" class="log-u" placeholder="Username" />
            <input type="password" class="log-p" placeholder="Password" />
            <button type="button" onclick="login(this)">Login</button>
            <button type="button" onclick="forgotPassword()">Forgot Password?</button>
            <button type="button" onclick="closeAuth()">Close</button>
            <br><br>
            <a href="#" onclick="openAuth('register'); return false;">Or register</a>
        `;
    } else if(type === "register") {
        box.innerHTML = `
            <h2>Register</h2>
            <input type="text" id="regUser" placeholder="Username" />
            <input type="password" id="regPass" placeholder="Password" />
            <input type="text" id="regEmail" placeholder="Email" />
            <button type="button" onclick="register()">Register</button>
            <button type="button" onclick="closeAuth()">Close</button>
        `;
        } else if(type === "admin") {
        box.innerHTML = `
            <h2>Admin Login</h2>
            <input type="text" id="directAdminUser" placeholder="Admin Username" style="padding:10px; margin-bottom:5px; width:90%; border-radius:6px; border:1px solid #cbd5e1;" />
            <input type="password" id="directAdminPass" placeholder="Password" style="padding:10px; margin-bottom:5px; width:90%; border-radius:6px; border:1px solid #cbd5e1;" />
            
            <button type="button" onclick="adminLogin()" style="background:#7c3aed; color:white; padding:10px; border:none; border-radius:6px; font-weight:bold; cursor:pointer; width:100%;">Login as Admin</button>
            <button type="button" onclick="closeAuth()" style="margin-top:5px; width:100%;">Close</button>
        `;
    }

    /* FIX: Add a semi-transparent backdrop so user can see the popup clearly */
    let backdrop = document.createElement("div");
    backdrop.className = "authBox-backdrop";
    backdrop.onclick = function(){ closeAuth(); };
    document.body.appendChild(backdrop);

    document.body.appendChild(box);
}

/* ==========================================
   ADMIN LOGIN INTERFACE AND REDIRECTS
   ========================================== */

function openAdminLogin(){
    openAuth("admin");
}

function adminLogin() {
    // Force direct extraction via raw document IDs
    let userField = document.getElementById("directAdminUser");
    let passField = document.getElementById("directAdminPass");

    if (!userField || !passField) {
        alert("Critical Error: Admin input elements were not rendered correctly.");
        return;
    }

    let u = userField.value.trim();
    let p = passField.value.trim();

    if (!u || !p) {
        alert("Please fill all fields");
        return;
    }

    let payload = {
        username: u,
        password: p
    };

    fetch(getServerPath("./login.php"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            if (data.role === "admin") {
                localStorage.setItem("currentUser", data.username);
                localStorage.setItem("role", data.role);
                localStorage.setItem("adminLoggedIn", "yes");
                
                alert("Welcome back, Administrator!");
                closeAuth();
                window.location.href = "admin.html"; 
            } else {
                alert("Access Denied: Your account does not have admin permissions.");
            }
        } else {
            alert("Error: " + data.message); 
        }
    })
    .catch(error => {
        console.error("Admin login connection failure:", error);
        alert("Could not connect to the authentication server.");
    });
} 




/* REGISTER SUBMIT TO DATABASE */
function register() {
    let authBox = document.querySelector(".authBox");
    if (!authBox) {
        alert("Registration form not found.");
        return;
    }

    let u = authBox.querySelector("#regUser").value.trim();
    let p = authBox.querySelector("#regPass").value.trim();
    let email = authBox.querySelector("#regEmail").value.trim();

    if (!u || !p || !email) {
        alert("Fill all fields");
        return;
    }

    let payload = {
        username: u,
        password: p,
        email: email
    };

    fetch(getServerPath("./register.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === "success") {
            alert(data.message);
            closeAuth();
        } else {
            alert("Error: " + data.message);
        }
    })
    .catch(error => {
        console.error("Error during fetch:", error);
        alert("Could not connect to the server.");
    });
}

/* LOGIN SUBMIT */
function login(buttonElement){
    let authBox = buttonElement.closest(".authBox");
    if (!authBox) {
        alert("Login form not found.");
        return;
    }

    let u = authBox.querySelector(".log-u").value.trim();
    let p = authBox.querySelector(".log-p").value.trim();

    if (!u || !p) {
        alert("Fill all fields");
        return;
    }

    let payload = {
        username: u,
        password: p
    };

    fetch(getServerPath("login.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === "success"){
            localStorage.setItem("currentUser", data.username);
            localStorage.setItem("role", data.role);

            if (data.role === "admin") {
                localStorage.setItem("adminLoggedIn", "yes");
            }

            alert("Login successful");
            closeAuth();
            showProfile();
            location.reload(); 
        } else {
            alert(data.message);
        }
    })
    .catch(error => {
        console.error("Error during login fetch:", error);
        alert("Could not connect to the authentication server.");
    });
}

/* FORGOT PASSWORD */
function forgotPassword(){
    window.location.href = "reset.html";
}

/* USER PROFILE SCREEN CARD */
function showProfile(){
    let box = document.getElementById("profile");
    if(!box) return;

    let activeSessionUser = getCurrentUser();

    if(!activeSessionUser || activeSessionUser === "null" || activeSessionUser === "undefined"){
        box.innerHTML = "";
        return;
    }

    box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">
            <h3>&#x1F464; Logged in as: <span style="color:#2563eb;">${activeSessionUser}</span></h3>
            <button onclick="logout()" style="background:#dc2626; color:white; border:none; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer;">Logout</button>
        </div>
    `;
}

function logout(){
    localStorage.removeItem("currentUser");
    localStorage.removeItem("role");
    localStorage.removeItem("adminLoggedIn");
    location.reload();
}


/* RESET PASSWORD FUNCTION */
function resetAccount(){
    let email = document.getElementById("resetEmail").value.trim();
    let newUsername = document.getElementById("newUsername").value.trim();
    let newPassword = document.getElementById("newPassword").value.trim();

    if(!email || !newUsername || !newPassword){
        alert("Fill all fields");
        return;
    }

    let payload = {
        email: email,
        username: newUsername,
        password: newPassword
    };

    /* FIX: Use getServerPath() for consistent URL resolution */
    fetch(getServerPath("reset_password.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === "success"){
            alert(data.message);
            window.location.href = "index.html"; 
        } else {
            alert("Error: " + data.message);
        }
    })
    .catch(error => {
        console.error("Error resetting password:", error);
        alert("Could not connect to the server.");
    });
}

/* AUTHENTICATION ROUTE GUARD */
function requireAuth(callback){
    let user = getCurrentUser();
    if(!user){
        alert("You must login first!");
        openAuth("login");
        return;
    }
    callback();
}

/* PRODUCT UPLOAD TO LIVE DATABASE */
function submitProduct() {
    let name = document.getElementById('prodName')?.value || '';
    let price = document.getElementById('prodPrice')?.value || '';
    let locationInput = document.getElementById('prodLocation')?.value || ''; 
    let desc = document.getElementById('prodDescription')?.value || ''; 
    let sellerContact = document.getElementById('sellerContact')?.value || ''; 
    let base64ImageString = window.currentBase64Image || ''; 

   
    let loggedInUser = localStorage.getItem("currentUser") || "";

    if (!name || !price) {
        alert("Product Name and Price are required.");
        return;
    }

    let payload = {
        name: name,
        price: Number(price),
        location: locationInput,
        description: desc,
        sellerName: loggedInUser, 
        sellerContact: sellerContact,
        owner: loggedInUser,       
        image: base64ImageString
    };

    /* FIX: Use getServerPath() for consistent URL resolution */
    fetch(getServerPath("add_product.php"), { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === "success") {
            alert(data.message);
            window.location.href = "index.html"; 
        } else {
            alert("Error: " + data.message);
        }
    })
    .catch(error => {
        console.error("Error:", error);
        alert("Server transmission failed.");
    });
}


function encodeImageFile(element) {
    let file = element.files[0];
    let reader = new FileReader();
    reader.onloadend = function() {
        window.currentBase64Image = reader.result; 
    }
    if (file) {
        reader.readAsDataURL(file);
    }
}



function loadProducts() {
    let box = document.getElementById("productContainer");
    if (!box) return;

    fetch(getServerPath("get_products.php"))
        .then(res => res.json())
        .then(dbProducts => {
            
            products = dbProducts;
            box.innerHTML = "";

            if (products.length === 0) {
                box.innerHTML = "<p>No products available yet.</p>";
                return;
            }

            let activeSessionUser = localStorage.getItem("currentUser") || "";
            let userRole = (localStorage.getItem("role") || "").toLowerCase().trim();

            products.forEach((p, i) => {
                let displayPrice = p.price !== undefined && p.price !== null ? p.price : "0.00";

                
                let isProductOwner = (p.owner === activeSessionUser || p.sellerName === activeSessionUser);
                let isAuthorizedSeller = (activeSessionUser !== "") && (userRole === "admin" || (userRole === "user" && isProductOwner));

                box.innerHTML += `
                <div class="product">
                    <img src="${p.image || 'placeholder.jpg'}" alt="${p.name}">
                    <h3>${p.name}</h3>
                    
                    <p style="font-weight:bold; color: black; font-size:18px;">R${displayPrice}</p>
                    
                    <p>${p.description || ''}</p>
                    <p><b>Seller: ${p.sellerName || 'Unknown'}</b></p>
                    <p>Contact: ${p.sellerContact || 'N/A'}</p>
                    <p style="color:#64748b; font-size:13px;">&#x1F4CD; ${p.location || 'N/A'}</p>
                    
                    <button onclick="requireAuth(function(){ addToCart(${i}) })">Add To Cart</button>
                    
                    ${isAuthorizedSeller ? `
                        <div style="display:flex; gap:5px; margin-top:5px; width:100%;">
                            <button onclick="editProductPrice(${p.id}, ${displayPrice})" style="background:#eab308; margin-top:0; color:white; border:none; padding:5px; cursor:pointer; border-radius:5px;">&#x270F;&#xFE0F; Edit Price</button>
                            <button onclick="deleteMyProduct(${p.id})" style="background:#dc2626; margin-top:0; color:white; border:none; padding:5px; cursor:pointer; border-radius:5px;">&#x1F5D1;&#xFE0F; Delete</button>
                        </div>
                    ` : ""}
                </div>
                `;
            });
        })
        .catch(error => {
            console.error("Error loading database products:", error);
            box.innerHTML = "<p>Could not load products from database.</p>";
        });
}

function editProductPrice(productId, currentPrice) {
    let newPrice = prompt("Enter a new price value (R):", currentPrice);
    if (newPrice === null) return; 
    newPrice = parseFloat(newPrice);

    if (isNaN(newPrice) || newPrice <= 0) {
        alert("Please enter a valid price greater than zero.");
        return;
    }

    let payload = { id: productId, price: newPrice };

    fetch(getServerPath("update_product.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            alert(data.message);
            loadProducts(); 
        } else {
            alert("Error: " + data.message);
        }
    })
    .catch(err => {
        console.error("Error modifying product data:", err);
        alert("Could not connect to the modify script.");
    });
}

function deleteMyProduct(productId) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }


    let activeSessionUser = localStorage.getItem("currentUser") || "";
    let userRole = (localStorage.getItem("role") || "").toLowerCase().trim();

    let payload = { 
        id: productId,
        username: activeSessionUser,
        role: userRole
    };

    fetch(getServerPath("delete_product.php"), { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            alert(data.message);
            if(window.location.pathname.includes("admin.html")) {
                loadAdmin();
            } else {
                loadProducts();
            }
        } else {
            alert("Security Error: " + data.message);
        }
    })
    .catch(error => {
        console.error("Error deleting product:", error);
        alert("Could not connect to the server.");
    });
}

/* LIVE FIELD KEYWORDS SEARCH FILTER */
function filterMarketplace() {
    let query = document.getElementById("marketSearch")?.value.toLowerCase() || "";
    
    let productCards = document.querySelectorAll(".product");

    productCards.forEach((card) => {
        let productName = card.querySelector("h3")?.innerText.toLowerCase() || "";
        let productDetails = card.innerText.toLowerCase(); 

        if (productName.includes(query) || productDetails.includes(query)) {
            card.style.display = "flex"; 
        } else {
            card.style.display = "none"; 
        }
    });
}


/* SHOPPING CART MANAGER ROW SYSTEM */
function addToCart(i){
    /* FIX: `products` is now populated by loadProducts() from the database.
       This function reads from the global products array correctly. */
    let item = products[i];
    if (!item) {
        alert("Product not found. Please refresh the page.");
        return;
    }

    let found = cart.find(p => p.id === item.id);

    if(found){
        found.qty++;
    }else{
        cart.push({ ...item, qty:1 });
    }
    saveCart();
    updateCartCount();
    renderCart();
}

function toggleCart(){
    document.getElementById("cartPanel").classList.toggle("active");
    renderCart();


    let linksContainer = document.getElementById("navLinks");
    if (linksContainer) {
        linksContainer.classList.remove("show-menu");
    }
}


function renderCart(){
    let box = document.getElementById("cartItems");
    if(!box) return;
    box.innerHTML = "";
    let total = 0;

    cart.forEach((c,i)=>{
        total += c.price * c.qty;
        box.innerHTML += `
        <div style="border-bottom:1px solid #eee; padding:10px 0;">
            <h4>${c.name}</h4>
            <p>R${c.price} x ${c.qty}</p>
            <button onclick="dec(${i})">-</button>
            <button onclick="inc(${i})">+</button>
        </div>
        `;
    });

    let totalBox = document.getElementById("total");
    if(totalBox) totalBox.innerText = "Total: R" + total;
}

function inc(i){
    cart[i].qty++;
    saveCart();
    renderCart();
    updateCartCount();
}

function dec(i){
    cart[i].qty--;
    if(cart[i].qty <= 0){
        cart.splice(i,1);
    }
    saveCart();
    renderCart();
    updateCartCount();
}

function saveCart(){
    localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartCount(){
    let countBox = document.getElementById("cartCount");
    if(countBox) {
        let totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        countBox.innerText = totalItems;
    }
}

function checkout() {
    if (cart.length === 0) {
        alert("Your shopping cart is currently empty!");
        return;
    }

    let payload = {
        buyer: getCurrentUser() || "Anonymous Guest",
        items: cart
    };

    fetch(getServerPath("process_checkout.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            alert("&#x1F389; " + data.message);
            cart = []; 
            localStorage.removeItem("cart"); 
            updateCartCount();
            toggleCart(); 
            location.reload();
        } else {
            alert("Checkout Error: " + data.message);
        }
    })
    .catch(err => {
        console.error("Order processing connection error:", err);
        alert("Could not process checkout order.");
    });
}

/* LIVE TELEMETRY ADMINISTRATIVE METRICS OVERVIEW CONTROL */
function loadAdmin() {
    let usersBox = document.getElementById("usersBox");
    let productsBox = document.getElementById("productsBox");
    let revenueBox = document.getElementById("revenueBox");
    let itemsContainer = document.getElementById("adminProducts");

    fetch(getServerPath("get_admin_stats.php"))
        .then(res => res.json())
        .then(data => {
            if (data.status !== "error") {
                if(usersBox) usersBox.innerHTML = `<h3>Total Users</h3><p style="font-size:24px; font-weight:bold;">${data.total_users}</p>`;
                if(productsBox) productsBox.innerHTML = `<h3>Total Products</h3><p style="font-size:24px; font-weight:bold;">${data.total_products}</p>`;
                if(revenueBox) revenueBox.innerHTML = `<h3>Total Value</h3><p style="font-size:24px; font-weight:bold;">R${data.total_revenue}</p>`;
            }
        })
        .catch(err => console.error("Error loading stats:", err));

    fetch(getServerPath("get_products.php"))
        .then(res => res.json())
        .then(dbProducts => {
            if (!itemsContainer) return;
            itemsContainer.innerHTML = "<h2 style='margin-top:30px;'>Manage Live Store Items</h2>";
            
            let grid = document.createElement("div");
            grid.className = "products"; 

            if (dbProducts.length === 0) {
                itemsContainer.innerHTML += "<p>No listings active right now.</p>";
                return;
            }

            dbProducts.forEach(p => {
                grid.innerHTML += `
                <div class="product" style="background:white; border: 1px solid #e2e8f0;">
                    <img src="${p.image || 'placeholder.jpg'}" alt="${p.name}">
                    <h3>${p.name}</h3>
                    <p style="font-weight:bold; color:#7c3aed;">R${p.price}</p>
                    <p>Seller: ${p.sellerName}</p>
                    <button onclick="deleteMyProduct(${p.id})" style="background:#dc2626; color:white; margin-top:auto;">Force Delete Listing</button>
                </div>
                `;
            });
            itemsContainer.appendChild(grid);
        })
        .catch(err => console.error("Error loading admin products:", err));
}


/* ==========================================
   MOBILE DROPDOWN MENU INTERACTIVE ACTION
   ========================================== */
function toggleMobileMenu() {
    let linksContainer = document.getElementById("navLinks");
    if (!linksContainer) return;
    
    linksContainer.classList.toggle("show-menu");
}

 
/*
function getServerPath(fileName) {
    return window.location.origin + window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/')) + '/' + fileName;
}


let users = JSON.parse(localStorage.getItem("users")) || [];
let products = JSON.parse(localStorage.getItem("products")) || [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function getCurrentUser() {
    return localStorage.getItem("currentUser");
}
*/

/* INIT APPLICATION ON LOAD */
/*function initApp(){
    loadProducts();
    updateCartCount();
    showProfile();
    
    
    if(window.location.pathname.includes("admin.html")) {
        loadAdmin();
    }
}*/


/*function closeAuth(){
    let boxes = document.querySelectorAll(".authBox");
    boxes.forEach(box => box.remove());
}*/


/* AUTHENTICATION POPUP BOX BUILDER */
/*function openAuth(type){
    closeAuth();

    let box = document.createElement("div");
    box.className = "authBox";

    if(type === "login"){
        box.innerHTML = `
            <h2>Login</h2>
            <input type="text" class="log-u" placeholder="Username" />
            <input type="password" class="log-p" placeholder="Password" />
            <button type="button" onclick="login(this)">Login</button>
            <button type="button" onclick="forgotPassword()">Forgot Password?</button>
            <button type="button" onclick="closeAuth()">Close</button>
            <br><br>
            <a href="#" onclick="openAuth('register'); return false;">Or register</a>
        `;
    } else if(type === "register") {
        box.innerHTML = `
            <h2>Register</h2>
            <input type="text" id="regUser" placeholder="Username" />
            <input type="password" id="regPass" placeholder="Password" />
            <input type="text" id="regEmail" placeholder="Email" />
            <button type="button" onclick="register()">Register</button>
            <button type="button" onclick="closeAuth()">Close</button>
        `;
        } else if(type === "admin") {
        box.innerHTML = `
            <h2>Admin Login</h2>
            <!-- 👉 FIX: Ensure these match the exact direct IDs perfectly -->
            <input type="text" id="directAdminUser" placeholder="Admin Username" style="padding:10px; margin-bottom:5px; width:90%; border-radius:6px; border:1px solid #cbd5e1;" />
            <input type="password" id="directAdminPass" placeholder="Password" style="padding:10px; margin-bottom:5px; width:90%; border-radius:6px; border:1px solid #cbd5e1;" />
            
            <button type="button" onclick="adminLogin()" style="background:#7c3aed; color:white; padding:10px; border:none; border-radius:6px; font-weight:bold; cursor:pointer; width:100%;">Login as Admin</button>
            <button type="button" onclick="closeAuth()" style="margin-top:5px; width:100%;">Close</button>
        `;
    }


    document.body.appendChild(box);
}*/

/* ==========================================
   ADMIN LOGIN INTERFACE AND REDIRECTS
   ========================================== */

/*function openAdminLogin(){
    openAuth("admin");
}

function adminLogin() {
    // Force direct extraction via raw document IDs
    let userField = document.getElementById("directAdminUser");
    let passField = document.getElementById("directAdminPass");

    if (!userField || !passField) {
        alert("Critical Error: Admin input elements were not rendered correctly.");
        return;
    }

    let u = userField.value.trim();
    let p = passField.value.trim();

    if (!u || !p) {
        alert("Please fill all fields");
        return;
    }

    let payload = {
        username: u,
        password: p
    };

    fetch(getServerPath ("./login.php"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            if (data.role === "admin") {
                localStorage.setItem("currentUser", data.username);
                localStorage.setItem("role", data.role);
                localStorage.setItem("adminLoggedIn", "yes");
                
                alert("Welcome back, Administrator!");
                closeAuth();
                window.location.href = "admin.html"; 
            } else {
                alert("Access Denied: Your account does not have admin permissions.");
            }
        } else {
            alert("Error: " + data.message); 
        }
    })
    .catch(error => {
        console.error("Admin login connection failure:", error);
        alert("Could not connect to the authentication server.");
    });
} 

*/



/* REGISTER SUBMIT TO DATABASE */
/*function register() {
    let authBox = document.querySelector(".authBox");
    if (!authBox) {
        alert("Registration form not found.");
        return;
    }

    let u = authBox.querySelector("#regUser").value.trim();
    let p = authBox.querySelector("#regPass").value.trim();
    let email = authBox.querySelector("#regEmail").value.trim();

    if (!u || !p || !email) {
        alert("Fill all fields");
        return;
    }

    let payload = {
        username: u,
        password: p,
        email: email
    };

    fetch(getServerPath ("./register.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === "success") {
            alert(data.message);
            closeAuth();
        } else {
            alert("Error: " + data.message);
        }
    })
    .catch(error => {
        console.error("Error during fetch:", error);
        alert("Could not connect to the server.");
    });
}
*/
/* LOGIN SUBMIT */
/*function login(buttonElement){
    let authBox = buttonElement.closest(".authBox");
    if (!authBox) {
        alert("Login form not found.");
        return;
    }

    let u = authBox.querySelector(".log-u").value.trim();
    let p = authBox.querySelector(".log-p").value.trim();

    if (!u || !p) {
        alert("Fill all fields");
        return;
    }

    let payload = {
        username: u,
        password: p
    };

    fetch(getServerPath ("login.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === "success"){
            localStorage.setItem("currentUser", data.username);
            localStorage.setItem("role", data.role);

            if (data.role === "admin") {
                localStorage.setItem("adminLoggedIn", "yes");
            }

            alert("Login successful");
            closeAuth();
            showProfile();
            location.reload(); 
        } else {
            alert(data.message);
        }
    })
    .catch(error => {
        console.error("Error during login fetch:", error);
        alert("Could not connect to the authentication server.");
    });
}
*/
/* FORGOT PASSWORD */
/*function forgotPassword(){
    window.location.href = "reset.html";
}*/

/* USER PROFILE SCREEN CARD */
/*function showProfile(){
    let box = document.getElementById("profile");
    if(!box) return;

    let activeSessionUser = getCurrentUser();

    if(!activeSessionUser || activeSessionUser === "null" || activeSessionUser === "undefined"){
        box.innerHTML = "";
        return;
    }

    box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">
            <h3>👤 Logged in as: <span style="color:#2563eb;">${activeSessionUser}</span></h3>
            <button onclick="logout()" style="background:#dc2626; color:white; border:none; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer;">Logout</button>
        </div>
    `;
}

function logout(){
    localStorage.removeItem("currentUser");
    localStorage.removeItem("role");
    localStorage.removeItem("adminLoggedIn");
    location.reload();
}


/* RESET PASSWORD FUNCTION */
/*function resetAccount(){
    let email = document.getElementById("resetEmail").value.trim();
    let newUsername = document.getElementById("newUsername").value.trim();
    let newPassword = document.getElementById("newPassword").value.trim();

    if(!email || !newUsername || !newPassword){
        alert("Fill all fields");
        return;
    }

    let payload = {
        email: email,
        username: newUsername,
        password: newPassword
    };

    fetch("reset_password.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === "success"){
            alert(data.message);
            window.location.href = "index.html"; 
        } else {
            alert("Error: " + data.message);
        }
    })
    .catch(error => {
        console.error("Error resetting password:", error);
        alert("Could not connect to the server.");
    });
}
*/
/* AUTHENTICATION ROUTE GUARD */
/*function requireAuth(callback){
    let user = getCurrentUser();
    if(!user){
        alert("You must login first!");
        openAuth("login");
        return;
    }
    callback();
}
*/
/* PRODUCT UPLOAD TO LIVE DATABASE */
/*function submitProduct() {
    let name = document.getElementById('prodName')?.value || '';
    let price = document.getElementById('prodPrice')?.value || '';
    let locationInput = document.getElementById('prodLocation')?.value || ''; 
    let desc = document.getElementById('prodDescription')?.value || ''; 
    let sellerContact = document.getElementById('sellerContact')?.value || ''; 
    let base64ImageString = window.currentBase64Image || ''; 

   
    let loggedInUser = localStorage.getItem("currentUser") || "";

    if (!name || !price) {
        alert("Product Name and Price are required.");
        return;
    }

    let payload = {
        name: name,
        price: Number(price),
        location: locationInput,
        description: desc,
        sellerName: loggedInUser, 
        sellerContact: sellerContact,
        owner: loggedInUser,       
        image: base64ImageString
    };

    fetch("add_product.php", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === "success") {
            alert(data.message);
            window.location.href = "index.html"; 
        } else {
            alert("Error: " + data.message);
        }
    })
    .catch(error => {
        console.error("Error:", error);
        alert("Server transmission failed.");
    });
}


function encodeImageFile(element) {
    let file = element.files[0];
    let reader = new FileReader();
    reader.onloadend = function() {
        window.currentBase64Image = reader.result; 
    }
    if (file) {
        reader.readAsDataURL(file);
    }
}*/


/* HOMEPAGE PRODUCTS FETCH AND GRID DRAW */
   /* fetch("get_products.php")
        .then(res => res.json())
        .then(dbProducts => {
            let products = dbProducts; 
            box.innerHTML = "";

            if (products.length === 0) {
                box.innerHTML = "<p>No products available yet.</p>";
                return;
            }

            let userRole = localStorage.getItem("role") || "";

            products.forEach((p, i) => {
                let displayPrice = p.price !== undefined && p.price !== null ? p.price : "0.00";

                
                let isAuthorizedSeller = (activeSessionUser !== "") && (userRole === "seller" || userRole === "admin");

                box.innerHTML += `
                <div class="product">
                    <img src="${p.image || 'placeholder.jpg'}" alt="${p.name}">
                    <h3>${p.name}</h3>
                    
                    <p style="font-weight:bold; color: black; font-size:18px;">R${displayPrice}</p>
                    
                    <p>${p.description || ''}</p>
                    <p><b>Seller: ${p.sellerName || 'Unknown'}</b></p>
                    <p>Contact: ${p.sellerContact || 'N/A'}</p>
                    <p style="color:#64748b; font-size:13px;">📍 ${p.location || 'N/A'}</p>
                    
                    <button onclick="requireAuth(function(){ addToCart(${i}) })">Add To Cart</button>
                    
                    ${isAuthorizedSeller ? `
                        <div style="display:flex; gap:5px; margin-top:5px; width:100%;">
                            <button onclick="editProductPrice(${p.id}, ${displayPrice})" style="background:#eab308; margin-top:0; color:white; border:none; padding:5px; cursor:pointer; border-radius:5px;">✏️ Edit Price</button>
                            <button onclick="deleteMyProduct(${p.id})" style="background:#dc2626; margin-top:0; color:white; border:none; padding:5px; cursor:pointer; border-radius:5px;">🗑️ Delete</button>
                        </div>
                    ` : ""}
                </div>
                `;
            });
        })
        .catch(error => {
            console.error("Error loading database products:", error);
            box.innerHTML = "<p>Could not load products from database.</p>";
        });
function loadProducts() {
    let box = document.getElementById("productContainer");
    if (!box) return;

    fetch("get_products.php")
        .then(res => res.json())
        .then(dbProducts => {
            let products = dbProducts; 
            box.innerHTML = "";

            if (products.length === 0) {
                box.innerHTML = "<p>No products available yet.</p>";
                return;
            }

            let activeSessionUser = localStorage.getItem("currentUser") || "";
            let userRole = localStorage.getItem("role") || "";

            products.forEach((p, i) => {
                let displayPrice = p.price !== undefined && p.price !== null ? p.price : "0.00";

                let isAuthorizedSeller = (activeSessionUser !== "") && (userRole === "seller" || userRole === "admin");

                box.innerHTML += `
                <div class="product">
                    <img src="${p.image || 'placeholder.jpg'}" alt="${p.name}">
                    <h3>${p.name}</h3>
                    
                    <p style="font-weight:bold; color: black; font-size:18px;">R${displayPrice}</p>
                    
                    <p>${p.description || ''}</p>
                    <p><b>Seller: ${p.sellerName || 'Unknown'}</b></p>
                    <p>Contact: ${p.sellerContact || 'N/A'}</p>
                    <p style="color:#64748b; font-size:13px;">📍 ${p.location || 'N/A'}</p>
                    
                    <button onclick="requireAuth(function(){ addToCart(${i}) })">Add To Cart</button>
                    
                    ${isAuthorizedSeller ? `
                        <div style="display:flex; gap:5px; margin-top:5px; width:100%;">
                            <button onclick="editProductPrice(${p.id}, ${displayPrice})" style="background:#eab308; margin-top:0; color:white; border:none; padding:5px; cursor:pointer; border-radius:5px;">✏️ Edit Price</button>
                            <button onclick="deleteMyProduct(${p.id})" style="background:#dc2626; margin-top:0; color:white; border:none; padding:5px; cursor:pointer; border-radius:5px;">🗑️ Delete</button>
                        </div>
                    ` : ""}
                </div>
                `;
            });
        })
        .catch(error => {
            console.error("Error loading database products:", error);
            box.innerHTML = "<p>Could not load products from database.</p>";
        });
}


function editProductPrice(productId, currentPrice) {
    let newPrice = prompt("Enter a new price value (R):", currentPrice);
    if (newPrice === null) return; 
    newPrice = parseFloat(newPrice);

    if (isNaN(newPrice) || newPrice <= 0) {
        alert("Please enter a valid price greater than zero.");
        return;
    }

    let payload = { id: productId, price: newPrice };

    fetch("update_product.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            alert(data.message);
            loadProducts(); 
        } else {
            alert("Error: " + data.message);
        }
    })
    .catch(err => {
        console.error("Error modifying product data:", err);
        alert("Could not connect to the modify script.");
    });
}

function deleteMyProduct(productId) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    let payload = { id: productId };

    fetch("delete_product.php", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            alert(data.message);
            if(window.location.pathname.includes("admin.html")) {
                loadAdmin();
            } else {
                loadProducts();
            }
        } else {
            alert("Error: " + data.message);
        }
    })
    .catch(error => {
        console.error("Error deleting product:", error);
        alert("Could not connect to the server.");
    });
}
*/
/* LIVE FIELD KEYWORDS SEARCH FILTER */
/*function filterMarketplace() {
    let query = document.getElementById("marketSearch")?.value.toLowerCase() || "";
    
    let productCards = document.querySelectorAll(".product");

    productCards.forEach((card) => {
        let productName = card.querySelector("h3")?.innerText.toLowerCase() || "";
        let productDetails = card.innerText.toLowerCase(); 

        if (productName.includes(query) || productDetails.includes(query)) {
            card.style.display = "flex"; 
        } else {
            card.style.display = "none"; 
        }
    });
}
*/

/* SHOPPING CART MANAGER ROW SYSTEM */
/*function addToCart(i){
    let item = products[i];
    let found = cart.find(p => p.id === item.id);

    if(found){
        found.qty++;
    }else{
        cart.push({ ...item, qty:1 });
    }
    saveCart();
    updateCartCount();
    renderCart();
}

function toggleCart(){
    document.getElementById("cartPanel").classList.toggle("active");
    renderCart();


    let linksContainer = document.getElementById("navLinks");
    if (linksContainer) {
        linksContainer.classList.remove("show-menu");
    }
}


function renderCart(){
    let box = document.getElementById("cartItems");
    if(!box) return;
    box.innerHTML = "";
    let total = 0;

    cart.forEach((c,i)=>{
        total += c.price * c.qty;
        box.innerHTML += `
        <div style="border-bottom:1px solid #eee; padding:10px 0;">
            <h4>${c.name}</h4>
            <p>R${c.price} x ${c.qty}</p>
            <button onclick="dec(${i})">-</button>
            <button onclick="inc(${i})">+</button>
        </div>
        `;
    });

    let totalBox = document.getElementById("total");
    if(totalBox) totalBox.innerText = "Total: R" + total;
}

function inc(i){
    cart[i].qty++;
    saveCart();
    renderCart();
    updateCartCount();
}

function dec(i){
    cart[i].qty--;
    if(cart[i].qty <= 0){
        cart.splice(i,1);
    }
    saveCart();
    renderCart();
    updateCartCount();
}

function saveCart(){
    localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartCount(){
    let countBox = document.getElementById("cartCount");
    if(countBox) {
        let totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        countBox.innerText = totalItems;
    }
}

function checkout() {
    if (cart.length === 0) {
        alert("Your shopping cart is currently empty!");
        return;
    }

    let payload = {
        buyer: getCurrentUser() || "Anonymous Guest",
        items: cart
    };

    fetch("process_checkout.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            alert("🎉 " + data.message);
            cart = []; 
            localStorage.removeItem("cart"); 
            updateCartCount();
            toggleCart(); 
            location.reload();
        } else {
            alert("Checkout Error: " + data.message);
        }
    })
    .catch(err => {
        console.error("Order processing connection error:", err);
        alert("Could not process checkout order.");
    });
}
*/
/* LIVE TELEMETRY ADMINISTRATIVE METRICS OVERVIEW CONTROL */
/*function loadAdmin() {
    let usersBox = document.getElementById("usersBox");
    let productsBox = document.getElementById("productsBox");
    let revenueBox = document.getElementById("revenueBox");
    let itemsContainer = document.getElementById("adminProducts");

    fetch("get_admin_stats.php")
        .then(res => res.json())
        .then(data => {
            if (data.status !== "error") {
                if(usersBox) usersBox.innerHTML = `<h3>Total Users</h3><p style="font-size:24px; font-weight:bold;">${data.total_users}</p>`;
                if(productsBox) productsBox.innerHTML = `<h3>Total Products</h3><p style="font-size:24px; font-weight:bold;">${data.total_products}</p>`;
                if(revenueBox) revenueBox.innerHTML = `<h3>Total Value</h3><p style="font-size:24px; font-weight:bold;">R${data.total_revenue}</p>`;
            }
        })
        .catch(err => console.error("Error loading stats:", err));

    fetch("get_products.php")
        .then(res => res.json())
        .then(dbProducts => {
            if (!itemsContainer) return;
            itemsContainer.innerHTML = "<h2 style='margin-top:30px;'>Manage Live Store Items</h2>";
            
            let grid = document.createElement("div");
            grid.className = "products"; 

            if (dbProducts.length === 0) {
                itemsContainer.innerHTML += "<p>No listings active right now.</p>";
                return;
            }

            dbProducts.forEach(p => {
                grid.innerHTML += `
                <div class="product" style="background:white; border: 1px solid #e2e8f0;">
                    <img src="${p.image || 'placeholder.jpg'}" alt="${p.name}">
                    <h3>${p.name}</h3>
                    <p style="font-weight:bold; color:#7c3aed;">R${p.price}</p>
                    <p>Seller: ${p.sellerName}</p>
                    <button onclick="deleteMyProduct(${p.id})" style="background:#dc2626; color:white; margin-top:auto;">Force Delete Listing</button>
                </div>
                `;
            });
            itemsContainer.appendChild(grid);
        })
        .catch(err => console.error("Error loading admin products:", err));
}
*/

/* ==========================================
   MOBILE DROPDOWN MENU INTERACTIVE ACTION
   ========================================== */
/*function toggleMobileMenu() {
    let linksContainer = document.getElementById("navLinks");
    if (!linksContainer) return;
    
    linksContainer.classList.toggle("show-menu");
}
*/








