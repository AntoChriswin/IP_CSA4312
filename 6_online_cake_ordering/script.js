const initialProducts = [
 {id:1,name:"Strawberry Daydream",category:"Celebration",flavour:"Strawberry",price:950,rating:4.9,badge:"Bestseller",desc:"Vanilla sponge, fresh berries & whipped cream.",img:"https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=85",occasion:"Birthday"},
 {id:2,name:"Midnight Chocolate",category:"Chocolate",flavour:"Chocolate",price:1100,rating:5.0,badge:"Customer favourite",desc:"Rich cocoa layers with silky chocolate ganache.",img:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=85",occasion:"Birthday"},
 {id:3,name:"Rosewater Velvet",category:"Celebration",flavour:"Red Velvet",price:1250,rating:4.8,badge:"Made for moments",desc:"Soft red velvet with a delicate cream cheese frosting.",img:"https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=800&q=85",occasion:"Wedding"},
 {id:4,name:"Vanilla Cloud",category:"Classic",flavour:"Vanilla",price:750,rating:4.8,badge:"A classic",desc:"Light vanilla sponge, fresh cream & a hint of citrus.",img:"https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=800&q=85",occasion:"Everyday"},
 {id:5,name:"Choco Hazelnut Hug",category:"Chocolate",flavour:"Chocolate",price:1450,rating:4.9,badge:"Extra indulgent",desc:"Chocolate praline, toasted hazelnuts and soft ganache.",img:"https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=800&q=85",occasion:"Birthday"},
 {id:6,name:"Lemon Garden",category:"Vegan",flavour:"Vanilla",price:850,rating:4.7,badge:"Plant based",desc:"Bright lemon sponge with smooth, dairy-free frosting.",img:"https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=800&q=85",occasion:"Everyday"}
];
const readStore=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let products=readStore("cb_products",initialProducts);
let cart=readStore("cb_cart",[]);
let orders=readStore("cb_orders",[]);
let favorites=readStore("cb_favorites",[]);
let authMode="login", currentUser=readStore("cb_user",null), activeOccasion="";
const $=id=>document.getElementById(id);
const money=n=>"₹"+Number(n).toLocaleString("en-IN");
const save=()=>{localStorage.setItem("cb_products",JSON.stringify(products));localStorage.setItem("cb_cart",JSON.stringify(cart));localStorage.setItem("cb_orders",JSON.stringify(orders));localStorage.setItem("cb_favorites",JSON.stringify(favorites));};
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2500)}
function selectedValues(name){return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(x=>x.value)}
function renderProducts(){
 let list=[...products], q=$("searchInput").value.trim().toLowerCase(), cats=selectedValues("category"), flavors=selectedValues("flavour"), max=+$("priceRange").value;
 list=list.filter(p=>(!q||(p.name+" "+p.desc+" "+p.flavour+" "+p.category).toLowerCase().includes(q))&&(!cats.length||cats.includes(p.category))&&(!flavors.length||flavors.includes(p.flavour))&&p.price<=max&&(!activeOccasion||p.occasion===activeOccasion));
 const sort=$("sortSelect").value;if(sort==="low")list.sort((a,b)=>a.price-b.price);if(sort==="high")list.sort((a,b)=>b.price-a.price);if(sort==="rating")list.sort((a,b)=>b.rating-a.rating);
 $("resultsCount").textContent=`Showing ${list.length} lovely cake${list.length===1?"":"s"}`;
 $("productGrid").innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-photo"><img src="${p.img}" alt="${p.name}" loading="lazy"><span class="product-badge">${p.badge||p.category}</span><button class="favorite-btn ${favorites.includes(p.id)?"active":""}" data-fav="${p.id}" aria-label="Save ${p.name}">${favorites.includes(p.id)?"♥":"♡"}</button></div><div class="product-info"><span class="product-category">${p.category} · ${p.flavour}</span><div class="product-name-row"><h3 class="product-name">${p.name}</h3><span class="product-rating">★ ${p.rating.toFixed(1)}</span></div><p class="product-desc">${p.desc}</p><div class="product-buy"><span class="product-price">${money(p.price)} <small>/ cake</small></span><button class="add-btn" data-add="${p.id}" aria-label="Add ${p.name} to bag">+</button></div></div></article>`).join(""):`<div class="empty-results"><strong>No cakes found just yet.</strong>Try another flavour, category or price range.</div>`;
}
function renderCart(){
 const count=cart.reduce((s,i)=>s+i.qty,0),subtotal=cart.reduce((s,i)=>s+i.price*i.qty,0);
 $("cartCount").textContent=count;$("drawerCount").textContent=`(${count})`;$("cartSubtotal").textContent=money(subtotal);$("checkoutTotal").textContent=money(subtotal);
 $("cartItems").innerHTML=cart.length?cart.map(i=>`<div class="cart-row"><img src="${i.img}" alt="${i.name}"><div><h4>${i.name}</h4><p>${money(i.price)} each</p><div class="qty-controls"><button data-qty="${i.id}" data-delta="-1" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button data-qty="${i.id}" data-delta="1" aria-label="Increase quantity">+</button></div><button class="remove-item" data-remove="${i.id}">Remove</button></div><strong>${money(i.price*i.qty)}</strong></div>`).join(""):`<div class="empty-results" style="margin-top:25px"><strong>Your bag is taking a nap.</strong>Add a cake and make its day.</div>`;
}
function openLayer(el){$("overlay").classList.add("open");el.classList.add("open");document.body.style.overflow="hidden"}
function closeLayers(){document.querySelectorAll(".drawer.open,.modal.open,.admin-panel.open").forEach(x=>x.classList.remove("open"));$("overlay").classList.remove("open");document.body.style.overflow=""}
function addToCart(id){const p=products.find(x=>x.id===+id);if(!p)return;const found=cart.find(x=>x.id===p.id);found?found.qty++:cart.push({...p,qty:1});save();renderCart();toast(`${p.name} added to your bag`)}
function updateAdmin(){
 $("adminOrderCount").textContent=orders.length;$("adminProductCount").textContent=products.length;$("adminRevenue").textContent=money(orders.reduce((s,o)=>s+o.total,0));
 $("adminOrdersBody").innerHTML=orders.length?[...orders].reverse().map(o=>`<tr><td><strong>${o.id}</strong></td><td>${o.customer}</td><td>${o.date}</td><td>${money(o.total)}</td><td><select data-status="${o.id}">${["Order received","Preparing","Out for delivery","Delivered","Cancelled"].map(s=>`<option ${o.status===s?"selected":""}>${s}</option>`).join("")}</select></td></tr>`).join(""):`<tr><td colspan="5" style="padding:30px;text-align:center;color:#9b8a80">No orders yet. Place a demo order to see it here.</td></tr>`;
 $("adminProductsBody").innerHTML=products.map(p=>`<tr><td><strong>${p.name}</strong></td><td>${p.category}</td><td>${money(p.price)}</td><td><span class="status-pill">Listed</span></td></tr>`).join("");
}
function openAccount(){if(currentUser){toast(`Signed in as ${currentUser.name||currentUser.email}`);return}authMode="login";updateAuthView();openLayer($("accountModal"))}
function updateAuthView(){const reg=authMode==="register";$("accountTitle").textContent=reg?"Come on in, lovely.":"Hello, lovely.";$("accountSubtitle").textContent=reg?"Create an account to keep your cake plans in one place.":"Sign in to see your orders and save your favourites.";$("nameField").classList.toggle("hidden",!reg);$("accountName").required=reg;$("accountSubmit").innerHTML=reg?'Create account <span>→</span>':'Sign in <span>→</span>';$("switchText").textContent=reg?"Already have an account?":"New around here?";$("switchAuth").textContent=reg?"Sign in":"Create an account"}
document.addEventListener("click",e=>{
 const add=e.target.closest("[data-add]");if(add)addToCart(add.dataset.add);
 const fav=e.target.closest("[data-fav]");if(fav){const id=+fav.dataset.fav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];save();renderProducts();toast(favorites.includes(id)?"Saved to your favourites":"Removed from favourites")}
 const qty=e.target.closest("[data-qty]");if(qty){const item=cart.find(i=>i.id===+qty.dataset.qty);if(item){item.qty+=+qty.dataset.delta;if(item.qty<=0)cart=cart.filter(i=>i.id!==item.id);save();renderCart()}}
 const rem=e.target.closest("[data-remove]");if(rem){cart=cart.filter(i=>i.id!==+rem.dataset.remove);save();renderCart()}
 const close=e.target.closest("[data-close]");if(close)closeLayers();
 const occ=e.target.closest("[data-occasion]");if(occ){activeOccasion=occ.dataset.occasion;document.querySelectorAll("[name=category],[name=flavour]").forEach(x=>x.checked=false);renderProducts();$("shop").scrollIntoView({behavior:"smooth"})}
 const tab=e.target.closest("[data-tab]");if(tab){document.querySelectorAll(".admin-tabs button").forEach(b=>b.classList.toggle("active",b===tab));$("adminOrdersView").classList.toggle("hidden",tab.dataset.tab!=="orders");$("adminProductsView").classList.toggle("hidden",tab.dataset.tab!=="products")}
});
$("overlay").addEventListener("click",closeLayers);
$("cartBtn").addEventListener("click",()=>{renderCart();openLayer($("cartDrawer"))});
$("accountBtn").addEventListener("click",openAccount);
$("switchAuth").addEventListener("click",()=>{authMode=authMode==="login"?"register":"login";updateAuthView()});
$("accountForm").addEventListener("submit",e=>{e.preventDefault();const email=$("accountEmail").value.trim();if(authMode==="register"&&$("accountPassword").value.length<6)return toast("Please use at least 6 characters for your password.");currentUser={name:authMode==="register"?$("accountName").value.trim():email.split("@")[0],email};localStorage.setItem("cb_user",JSON.stringify(currentUser));closeLayers();toast(`Welcome, ${currentUser.name}!`)});
$("checkoutBtn").addEventListener("click",()=>{if(!cart.length)return toast("Your bag is empty — add a cake first.");closeLayers();if(currentUser)$("shipName").value=currentUser.name;openLayer($("checkoutModal"))});
$("checkoutForm").addEventListener("submit",e=>{e.preventDefault();if(!cart.length)return toast("Your bag is empty.");const total=cart.reduce((s,i)=>s+i.price*i.qty,0);const order={id:"CB"+Date.now().toString().slice(-7),customer:$("shipName").value.trim(),phone:$("shipPhone").value.trim(),address:$("shipAddress").value.trim()+", "+$("shipCity").value.trim()+" - "+$("shipPin").value.trim(),message:$("cakeMessage").value.trim(),payment:$("paymentMethod").value,items:cart.map(i=>({id:i.id,name:i.name,qty:i.qty,price:i.price})),total,status:"Order received",date:new Date().toLocaleDateString("en-IN")};orders.push(order);cart=[];save();renderCart();updateAdmin();closeLayers();$("successText").textContent=`Thanks, ${order.customer}! Your order has been received. We'll keep your cake journey sweet.`;$("successOrder").textContent=`ORDER NUMBER  ·  ${order.id}`;openLayer($("successModal"));$("checkoutForm").reset()});
$("adminOpen").addEventListener("click",()=>{updateAdmin();openLayer($("adminPanel"))});
document.addEventListener("change",e=>{if(e.target.matches("[name=category],[name=flavour],#sortSelect")){activeOccasion="";renderProducts()}if(e.target.matches("[data-status]")){const order=orders.find(o=>o.id===e.target.dataset.status);if(order){order.status=e.target.value;save();toast(`Order ${order.id} updated`);updateAdmin()}}});
$("searchInput").addEventListener("input",()=>{activeOccasion="";renderProducts()});
$("priceRange").addEventListener("input",()=>{$("priceValue").textContent=(+$("priceRange").value).toLocaleString("en-IN");renderProducts()});
$("resetFilters").addEventListener("click",()=>{document.querySelectorAll("[name=category],[name=flavour]").forEach(x=>x.checked=false);$("searchInput").value="";$("priceRange").value=2000;$("priceValue").textContent="2,000";$("sortSelect").value="featured";activeOccasion="";renderProducts()});
$("clearFilters").addEventListener("click",e=>{e.preventDefault();$("resetFilters").click()});
$("menuToggle").addEventListener("click",()=>$("mainNav").classList.toggle("open"));
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>$("mainNav").classList.remove("open")));
$("addProductBtn").addEventListener("click",()=>$("addProductForm").classList.toggle("hidden"));
$("addProductForm").addEventListener("submit",e=>{e.preventDefault();const name=$("newCakeName").value.trim(),price=+$("newCakePrice").value,flavour=$("newCakeFlavour").value,category=$("newCakeCategory").value;if(!name||price<100)return;products.push({id:Date.now(),name,price,flavour,category,rating:4.8,badge:"New arrival",desc:`Freshly baked ${flavour.toLowerCase()} cake, made with care.`,img:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=85",occasion:"Everyday"});save();renderProducts();updateAdmin();$("addProductForm").reset();$("addProductForm").classList.add("hidden");toast(`${name} added to the storefront`)});
renderProducts();renderCart();updateAdmin();
/* --- UI/UX enhancements --- */
(function(){
 const path=$("dripPath");if(path){let d="M0,0 V28",x=0,w=1440/14;[40,95,60,120,50,105,70,85,45,110,65,90,55,100].forEach(h=>{d+=` C${x+w*.15},28 ${x+w*.18},${28+h} ${x+w*.5},${28+h} S${x+w*.85},28 ${x+w},28`;x+=w});path.setAttribute("d",d+" V0 Z")}
 const hdr=document.querySelector(".site-header");addEventListener("scroll",()=>hdr.classList.toggle("scrolled",scrollY>20),{passive:true});
 const art=$("heroArt");if(art&&matchMedia("(pointer:fine)").matches)document.querySelector(".hero").addEventListener("mousemove",e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;art.querySelectorAll("[data-depth]").forEach(el=>{const d=+el.dataset.depth;el.style.transform=`translate(${x*d}px,${y*d}px)`});art.querySelector(".hero-image").style.transform=`scale(1.01) translate(${x*-8}px,${y*-8}px)`});
 document.querySelectorAll(".category-card").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".category-card").forEach(x=>x.classList.toggle("active",x===b))}));
 $("resetFilters").addEventListener("click",()=>document.querySelectorAll(".category-card").forEach((x,i)=>x.classList.toggle("active",i===0)));
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.15});document.querySelectorAll(".reveal").forEach(el=>io.observe(el));
 const cb=$("cartBtn");new MutationObserver(()=>{cb.classList.remove("bump");void cb.offsetWidth;cb.classList.add("bump")}).observe($("cartCount"),{childList:true});
 addEventListener("keydown",e=>{if(e.key==="Escape")closeLayers()});
})();
