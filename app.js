const API = "/api";
const fallbackProducts = [
 {id:"p1",name:"Everyday Ceramic Coffee Set",category:"Home",price:1299,oldPrice:1799,rating:4.8,reviews:124,badge:"BESTSELLER",image:"https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=700",stock:18},
 {id:"p2",name:"Studio Wireless Headphones",category:"Electronics",price:2499,oldPrice:3499,rating:4.6,reviews:89,badge:"POPULAR",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",stock:12},
 {id:"p3",name:"Minimal Leather Everyday Bag",category:"Fashion",price:1899,oldPrice:2599,rating:4.7,reviews:76,badge:"NEW",image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700",stock:9},
 {id:"p4",name:"Soft Knit Throw Blanket",category:"Home",price:1599,oldPrice:1999,rating:4.5,reviews:52,badge:"",image:"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700",stock:20},
 {id:"p5",name:"Classic Analog Wrist Watch",category:"Fashion",price:3299,oldPrice:4499,rating:4.9,reviews:210,badge:"TOP RATED",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700",stock:7},
 {id:"p6",name:"Portable Bluetooth Speaker",category:"Electronics",price:1999,oldPrice:2799,rating:4.4,reviews:63,badge:"",image:"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700",stock:15},
 {id:"p7",name:"Botanical Skincare Gift Box",category:"Beauty",price:999,oldPrice:1399,rating:4.6,reviews:98,badge:"GIFT PICK",image:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700",stock:24},
 {id:"p8",name:"Modern Desk Lamp",category:"Home",price:2199,oldPrice:2899,rating:4.7,reviews:44,badge:"",image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700",stock:10},
 {id:"p9",name:"Everyday Running Sneakers",category:"Fashion",price:2799,oldPrice:3699,rating:4.5,reviews:132,badge:"",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",stock:14}
];
let products = [], cart = JSON.parse(localStorage.getItem("mm_cart") || "[]"), user = JSON.parse(localStorage.getItem("mm_user") || "null");
let orders = JSON.parse(localStorage.getItem("mm_orders") || "[]"), selectedCategory = "all", maxPrice = 20000, authMode = "login";
const $ = s => document.querySelector(s);
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const safe = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(path, options={}) {
  const res = await fetch(API + path, {headers:{"Content-Type":"application/json",...(options.headers||{})},...options});
  const data = await res.json().catch(()=>({message:"Unexpected server response"}));
  if(!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
async function loadProducts(){
  try { products = await api("/products"); }
  catch { products = fallbackProducts; }
  buildCategories(); renderProducts();
}
function buildCategories(){
  const cats = [...new Set(products.map(p=>p.category))];
  $("#categorySearch").innerHTML = '<option value="all">All</option>' + cats.map(c=>`<option>${safe(c)}</option>`).join("");
  $("#categoryFilters").innerHTML = `<label class="filter-option"><input type="radio" name="category" value="all" checked> All products</label>` + cats.map(c=>`<label class="filter-option"><input type="radio" name="category" value="${safe(c)}"> ${safe(c)}</label>`).join("");
  $("#categoryFilters").querySelectorAll("input").forEach(el=>el.addEventListener("change",()=>{selectedCategory=el.value;renderProducts()}));
}
function filteredProducts(){
 let list = products.filter(p => (selectedCategory==="all"||p.category===selectedCategory) && Number(p.price)<=maxPrice && (!$("#inStockOnly").checked||p.stock>0));
 const term=$("#searchInput").value.trim().toLowerCase();
 if(term) list=list.filter(p=>`${p.name} ${p.category} ${p.description||""}`.toLowerCase().includes(term));
 const sort=$("#sortSelect").value;
 if(sort==="price-low")list.sort((a,b)=>a.price-b.price);
 if(sort==="price-high")list.sort((a,b)=>b.price-a.price);
 if(sort==="rating")list.sort((a,b)=>b.rating-a.rating);
 if(sort==="newest")list.sort((a,b)=>String(b.createdAt||"").localeCompare(String(a.createdAt||"")));
 return list;
}
function renderProducts(){
 const list=filteredProducts(); $("#resultCount").textContent=`Showing ${list.length} of ${products.length} products`;
 $("#productGrid").innerHTML=list.map(p=>`<article class="product-card">
 <div class="product-image-wrap"><img src="${safe(p.image)}" alt="${safe(p.name)}" loading="lazy" onerror="this.src='https://placehold.co/600x600/eee8df/76513b?text=Mahogany+Mart'">${p.badge?`<span class="product-badge">${safe(p.badge)}</span>`:""}<button class="wishlist" data-wish="${safe(p.id)}" aria-label="Add to wishlist">♡</button></div>
 <div class="product-info"><span class="product-category">${safe(p.category)}</span><h3>${safe(p.name)}</h3><div class="rating">★ ${Number(p.rating||0).toFixed(1)} <span>(${Number(p.reviews||0)} reviews)</span></div><div class="price-row"><span class="price">${money(p.price)}</span>${p.oldPrice?`<span class="old-price">${money(p.oldPrice)}</span><span class="discount">${Math.round((1-p.price/p.oldPrice)*100)}% off</span>`:""}</div><button class="add-button" data-add="${safe(p.id)}" ${p.stock<=0?"disabled":""}>${p.stock<=0?"Out of stock":"Add to cart +"}</button></div></article>`).join("");
 $("#emptyState").classList.toggle("hidden",list.length!==0);
}
function persistCart(){localStorage.setItem("mm_cart",JSON.stringify(cart));renderCartCount()}
function renderCartCount(){let count=cart.reduce((s,i)=>s+i.qty,0);$("#cartCount").textContent=count;$("#drawerCartCount").textContent=`(${count})`}
function addToCart(id){const p=products.find(x=>x.id===id);if(!p)return;const item=cart.find(x=>x.id===id);if(item)item.qty=Math.min(item.qty+1,p.stock);else cart.push({id,qty:1});persistCart();renderCart();toast("Added to your cart");}
function renderCart(){
 const lines=cart.map(i=>({...i,product:products.find(p=>p.id===i.id)})).filter(i=>i.product);
 $("#cartItems").innerHTML=lines.length?lines.map(i=>`<div class="cart-line"><img src="${safe(i.product.image)}" alt=""><div><h4>${safe(i.product.name)}</h4><p>${money(i.product.price)}</p><div class="qty-control"><button data-qty="${i.id}" data-delta="-1">−</button><span>${i.qty}</span><button data-qty="${i.id}" data-delta="1">+</button></div></div><button class="remove-item" data-remove="${i.id}">Remove</button></div>`).join(""):`<div class="empty-state"><span>♧</span><h3>Your cart is waiting</h3><p>Add something lovely to get started.</p></div>`;
 const total=lines.reduce((s,i)=>s+i.product.price*i.qty,0);$("#cartSubtotal").textContent=money(total);$("#checkoutTotal").textContent=money(total);renderCartCount();
}
function openPanel(id){$("#overlay").classList.remove("hidden");$(id).classList.remove("hidden")}
function closePanels(){$("#overlay").classList.add("hidden");document.querySelectorAll(".drawer,.modal").forEach(x=>x.classList.add("hidden"))}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2400)}
function openAuth(mode="login"){authMode=mode;$("#authTitle").textContent=mode==="login"?"Sign in":"Create account";$("#authIntro").textContent=mode==="login"?"Sign in to view your orders and save your details.":"Create an account to make checkout easier.";$("#authName").parentElement.classList.toggle("hidden",mode==="login");$("#authName").required=mode==="register";$("#authSubmit").textContent=mode==="login"?"Sign in ↗":"Create account ↗";$("#switchText").textContent=mode==="login"?"New here?":"Already have an account?";$("#switchAuth").textContent=mode==="login"?"Create an account":"Sign in";openPanel("#authModal")}
async function showOrders(){
 if(!user){openAuth();toast("Sign in to view your orders");return}
 try{orders=await api("/orders/mine",{headers:{"x-user-email":user.email}});localStorage.setItem("mm_orders",JSON.stringify(orders))}catch{}
 $("#ordersList").innerHTML=orders.length?orders.map(o=>`<div class="order-card"><div class="order-card-head"><b>Order #${safe(o.id)}</b><b>${safe(o.status||"Placed")}</b></div><p>${new Date(o.createdAt).toLocaleString("en-IN")} · ${money(o.total)}</p><div class="order-items">${o.items.map(i=>`${safe(i.name)} × ${i.qty}`).join("<br>")}</div></div>`).join(""):'<p class="muted">No orders yet. Your purchases will appear here.</p>';
 openPanel("#ordersModal");
}
document.addEventListener("click",async e=>{
 const add=e.target.closest("[data-add]");if(add){addToCart(add.dataset.add);return}
 const qty=e.target.closest("[data-qty]");if(qty){const i=cart.find(x=>x.id===qty.dataset.qty);if(i){i.qty+=Number(qty.dataset.delta);if(i.qty<=0)cart=cart.filter(x=>x!==i);else{const p=products.find(x=>x.id===i.id);if(p)i.qty=Math.min(i.qty,p.stock)}persistCart();renderCart()}return}
 const rem=e.target.closest("[data-remove]");if(rem){cart=cart.filter(x=>x.id!==rem.dataset.remove);persistCart();renderCart();return}
 const wish=e.target.closest("[data-wish]");if(wish){wish.textContent=wish.textContent==="♡"?"♥":"♡";wish.style.color=wish.textContent==="♥"?"#9b4e43":"";toast("Wishlist is a visual demo");return}
 if(e.target.matches("[data-close]")||e.target===$("#overlay"))closePanels();
});
$("#cartBtn").onclick=()=>{renderCart();openPanel("#cartDrawer")};
$("#accountBtn").onclick=()=>user?(toast(`Signed in as ${user.email}`)):openAuth();
$("#ordersBtn").onclick=showOrders;$("#footerOrders").onclick=e=>{e.preventDefault();showOrders()};
$("#switchAuth").onclick=()=>openAuth(authMode==="login"?"register":"login");
$("#authForm").onsubmit=async e=>{e.preventDefault();const payload={name:$("#authName").value,email:$("#authEmail").value,password:$("#authPassword").value};try{const result=await api(authMode==="login"?"/auth/login":"/auth/register",{method:"POST",body:JSON.stringify(payload)});user=result.user;localStorage.setItem("mm_user",JSON.stringify(user));closePanels();toast("Welcome to Mahogany Mart")}catch(err){toast(err.message)}};
$("#searchForm").onsubmit=e=>{e.preventDefault();renderProducts();$("#products").scrollIntoView({behavior:"smooth"})};
$("#categorySearch").onchange=e=>{selectedCategory=e.target.value;const radio=document.querySelector(`#categoryFilters input[value="${CSS.escape(selectedCategory)}"]`);if(radio)radio.checked=true;renderProducts()};
$("#searchInput").oninput=renderProducts;$("#sortSelect").onchange=renderProducts;$("#inStockOnly").onchange=renderProducts;
$("#priceRange").oninput=e=>{maxPrice=Number(e.target.value);$("#priceValue").textContent=money(maxPrice);renderProducts()};
function resetFilters(){selectedCategory="all";maxPrice=20000;$("#priceRange").value=maxPrice;$("#priceValue").textContent=money(maxPrice);$("#inStockOnly").checked=false;$("#searchInput").value="";$("#sortSelect").value="featured";$("#categorySearch").value="all";const r=document.querySelector('#categoryFilters input[value="all"]');if(r)r.checked=true;renderProducts()}
$("#resetFilters").onclick=resetFilters;$("#clearFilters").onclick=resetFilters;$("#menuBtn").onclick=()=>{$("#products").scrollIntoView({behavior:"smooth"});};
$("#checkoutBtn").onclick=()=>{if(!cart.length){toast("Your cart is empty");return}if(!user){closePanels();openAuth();toast("Sign in before checkout");return}$("#checkoutTotal").textContent=$("#cartSubtotal").textContent;openPanel("#checkoutModal")};
$("#checkoutForm").onsubmit=async e=>{e.preventDefault();const form=Object.fromEntries(new FormData(e.target));const items=cart.map(i=>({productId:i.id,qty:i.qty}));try{const result=await api("/orders",{method:"POST",headers:{"x-user-email":user.email},body:JSON.stringify({...form,items})});orders.unshift(result.order);localStorage.setItem("mm_orders",JSON.stringify(orders));cart=[];persistCart();renderCart();closePanels();e.target.reset();toast("Order placed successfully!")}catch(err){toast(err.message)}};
$("#newsletterForm").onsubmit=e=>{e.preventDefault();toast("Thanks for subscribing!");e.target.reset()};
loadProducts().then(()=>{renderCart();if(user)$("#accountBtn").innerHTML=`<span class="action-icon">♙</span><span><small>Welcome back</small><b>${safe(user.name||"Account")}</b></span>`});
