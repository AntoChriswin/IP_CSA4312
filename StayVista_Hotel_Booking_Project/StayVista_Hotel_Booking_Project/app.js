/* StayVista demo: HTML/CSS/JavaScript + browser localStorage. No server or SQL database. */
const STORAGE_KEY = "stayvista_demo_v1";
const DEFAULT_ROOMS = [
  {id:"standard",name:"Standard Room",price:2800,quantity:12,capacity:2,tag:"ESSENTIAL COMFORT",description:"A calm, well-appointed room for an easy city stay.",amenities:"Queen bed · Wi-Fi · Work desk",image:"https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80"},
  {id:"deluxe",name:"Deluxe Room",price:4200,quantity:8,capacity:3,tag:"GUEST FAVOURITE",description:"More room to unwind, with thoughtful modern touches.",amenities:"King bed · Wi-Fi · City view",image:"https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80"},
  {id:"suite",name:"Executive Suite",price:6500,quantity:5,capacity:4,tag:"EXTRA SPACE",description:"A spacious suite for longer visits and special trips.",amenities:"Separate lounge · Mini fridge · King bed",image:"https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=80"},
  {id:"family",name:"Family Room",price:7800,quantity:4,capacity:6,tag:"ROOM FOR EVERYONE",description:"Flexible space for family holidays and group stays.",amenities:"Two beds · Lounge area · Wi-Fi",image:"https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80"}
];
const DEFAULT_CONTENT = {
  about:"StayVista is a hotel booking demo designed to make choosing and managing a room simple. Our focus is clear room information, a straightforward booking flow, and helpful guest support.",
  contactEmail:"hello@stayvista.example",contactPhone:"+91 44 4000 2020",contactAddress:"12 Marina View Road, Chennai",
  guide:"Getting around: Use registered taxis or trusted ride-hailing services for convenient local travel. Ask the front desk for current public transport routes and estimated journey times.\n\nNearby essentials: Keep a digital copy of your booking confirmation. Check local attraction opening hours before travelling. For airport or railway transfers, arrange transport in advance.\n\nCheck-in and check-out: Present a valid ID at check-in. Contact the property team early if your arrival time changes.",
  faq:"Q: What time can I check in?\nA: Standard check-in is from 2:00 PM and check-out is by 11:00 AM. Confirm special requests with the property.\n\nQ: Can I change or cancel a reservation?\nA: In this demo, guests can modify or cancel a booking until 3 days before its check-in date.\n\nQ: Is online payment enabled?\nA: No real payment gateway is connected. The checkout confirmation is a demonstration only.\n\nQ: How do I get help?\nA: Use the contact details on this page.",
  privacy:"This is a student demonstration website. Account details, bookings, and reviews are stored in localStorage in the current browser only. They are not sent to a server, and they will not automatically appear on another device or browser. Do not enter real passwords, payment details, or sensitive personal information. Clear this browser's site data to remove the demo records."
};
let db = loadDB();
let currentUser = null;
let currentPage = "home";
let searchState = null;
let activeAdminTab = "rooms";
let toastTimer;

function loadDB(){
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if(saved && saved.rooms && saved.users && saved.bookings && saved.content) return saved;
  } catch(e) {}
  const fresh = {rooms:structuredClone(DEFAULT_ROOMS),users:[],bookings:[],reviews:[],content:structuredClone(DEFAULT_CONTENT),nextBooking:1001};
  localStorage.setItem(STORAGE_KEY,JSON.stringify(fresh));
  return fresh;
}
function saveDB(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(db)); }
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function money(value){return "₹"+Number(value).toLocaleString("en-IN");}
function localDate(date){const d=new Date(date);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);}
function addDays(n){const d=new Date();d.setDate(d.getDate()+n);return localDate(d);}
function dateLabel(s){if(!s)return "";return new Date(s+"T12:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});}
function nightsBetween(a,b){return Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/86400000);}
function canChange(booking){return booking.status!=="Cancelled" && nightsUntil(booking.checkIn)>=3;}
function nightsUntil(date){return nightsBetween(localDate(new Date()),date);}
function roomById(id){return db.rooms.find(r=>r.id===id);}
function activeBookings(){return db.bookings.filter(b=>b.status!=="Cancelled");}
function showToast(message){const el=document.getElementById("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2800);}
function setPage(page){
  currentPage=page;
  document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));
  const el=document.getElementById(page+"Page"); if(el)el.classList.remove("hidden");
  document.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("active",a.dataset.page===page));
  document.getElementById("mainNav").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
  if(page==="home")renderHomeRooms();
  if(page==="rooms")renderAllRooms();
  if(page==="guide")renderGuide();
  if(page==="contact")renderContact();
  if(page==="account")renderAccount();
  if(page==="admin")renderAdmin();
}
function updateHeader(){
  document.getElementById("accountBtn").textContent=currentUser?(currentUser.role==="admin"?"Admin panel":"My account"):"Sign in";
  document.getElementById("logoutBtn").classList.toggle("hidden",!currentUser);
  document.getElementById("accountBtn").classList.toggle("hidden",!!currentUser && currentUser.role==="admin");
}
function roomCard(room){
  const reviews=db.reviews.filter(r=>r.roomId===room.id);
  const average=reviews.length?(reviews.reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1):"New";
  return `<article class="room-card"><div class="room-image" style="background-image:url('${room.image}')"><span class="room-tag">${escapeHTML(room.tag)}</span></div><div class="room-body"><h3>${escapeHTML(room.name)}</h3><p class="room-desc">${escapeHTML(room.description)}</p><div class="room-meta"><span>♙ Up to ${room.capacity} guests</span><span>★ ${average}</span><span>${room.quantity} rooms</span></div><div class="room-price-row"><div class="room-price">${money(room.price)}<small>per room / night</small></div><button class="btn btn-primary" onclick="startBooking('${room.id}')">Book room ↗</button></div></div></article>`;
}
function renderHomeRooms(){document.getElementById("homeRoomGrid").innerHTML=db.rooms.map(roomCard).join("");}
function renderAllRooms(){document.getElementById("allRoomGrid").innerHTML=db.rooms.map(roomCard).join("");}
function renderGuide(){document.getElementById("guideContent").textContent=db.content.guide;document.getElementById("faqContent").textContent=db.content.faq;document.getElementById("privacyContent").textContent=db.content.privacy;}
function renderContact(){document.getElementById("contactEmail").textContent=db.content.contactEmail;document.getElementById("contactPhone").textContent=db.content.contactPhone;document.getElementById("contactAddress").textContent=db.content.contactAddress;document.getElementById("aboutContent").textContent=db.content.about;}
function modal(title,body,wide=false){
 document.getElementById("modalRoot").innerHTML=`<div class="modal-backdrop" id="modalBackdrop"><div class="modal" style="${wide?"width:min(760px,100%)":""}"><div class="modal-header"><h2>${title}</h2><button class="modal-close" onclick="closeModal()" aria-label="Close">×</button></div>${body}</div></div>`;
 document.getElementById("modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal();});
}
function closeModal(){document.getElementById("modalRoot").innerHTML="";}
function openAuth(mode="login"){
 const isRegister=mode==="register";
 modal(isRegister?"Create your account":"Welcome back",`<div class="tabs"><button class="tab-btn ${!isRegister?"active":""}" onclick="openAuth('login')">Sign in</button><button class="tab-btn ${isRegister?"active":""}" onclick="openAuth('register')">Create account</button></div>
 <form class="stack-form" id="authForm">
 ${isRegister?'<label>Full name<input class="field" name="name" required maxlength="70" placeholder="Your name"></label>':''}
 <label>Email address<input class="field" type="email" name="email" required placeholder="you@example.com"></label>
 <label>Password<input class="field" type="password" name="password" required minlength="4" placeholder="At least 4 characters"></label>
 ${isRegister?'<label>Phone number<input class="field" name="phone" required placeholder="+91..."></label>':''}
 <button class="btn btn-primary" type="submit">${isRegister?"Create account":"Sign in"} →</button></form>
 <p class="form-hint">Demo only: use a sample password. Do not enter a real password.</p>`);
 document.getElementById("authForm").onsubmit=e=>{
   e.preventDefault();const f=new FormData(e.target);const email=String(f.get("email")).trim().toLowerCase();const password=String(f.get("password"));
   if(isRegister){
     if(db.users.some(u=>u.email===email)){showToast("An account with this email already exists.");return;}
     const user={id:"u"+Date.now(),name:String(f.get("name")).trim(),email,phone:String(f.get("phone")).trim(),password,role:"user"};
     db.users.push(user);saveDB();currentUser=user;updateHeader();closeModal();showToast("Account created. Welcome to StayVista!");setPage("account");
   }else{
     const user=db.users.find(u=>u.email===email&&u.password===password);
     if(!user){showToast("Email or password not found.");return;}
     currentUser=user;updateHeader();closeModal();showToast("Signed in successfully.");setPage(user.role==="admin"?"admin":"account");
   }
 };
}
function requireUser(){if(!currentUser){openAuth("login");return false;}if(currentUser.role==="admin"){showToast("Please sign in with a guest account to book.");return false;}return true;}
function availableCount(roomId,checkIn,checkOut,excludeId=null){
 const room=roomById(roomId);if(!room)return 0;
 let maxBooked=0;
 const start=new Date(checkIn+"T12:00:00"),end=new Date(checkOut+"T12:00:00");
 for(let day=new Date(start);day<end;day.setDate(day.getDate()+1)){
   const key=localDate(day);
   const booked=db.bookings.filter(b=>b.roomId===roomId&&b.status!=="Cancelled"&&b.id!==excludeId&&b.checkIn<=key&&b.checkOut>key).reduce((sum,b)=>sum+Number(b.rooms||1),0);
   maxBooked=Math.max(maxBooked,booked);
 }
 return Math.max(0,room.quantity-maxBooked);
}
function searchRooms(e){
 e.preventDefault();
 const checkIn=document.getElementById("checkIn").value,checkOut=document.getElementById("checkOut").value;
 if(!checkIn||!checkOut||checkIn<addDays(0)||nightsBetween(checkIn,checkOut)<1){showToast("Choose a valid check-in and a check-out at least one day later.");return;}
 searchState={destination:document.getElementById("destination").value.trim(),checkIn,checkOut,guests:Number(document.getElementById("guests").value)};
 const results=db.rooms.filter(r=>r.capacity>=searchState.guests&&availableCount(r.id,checkIn,checkOut)>0);
 modal("Rooms available for your dates",`<div class="modal-note">${escapeHTML(searchState.destination||"StayVista City Hotel")} · ${dateLabel(checkIn)} – ${dateLabel(checkOut)} · ${searchState.guests} guest(s) · ${nightsBetween(checkIn,checkOut)} night(s)</div>
 ${results.length?results.map(r=>`<div class="booking-card"><div><h4>${escapeHTML(r.name)}</h4><p>${escapeHTML(r.amenities)}</p><p>${availableCount(r.id,checkIn,checkOut)} room(s) available</p><strong>${money(r.price*nightsBetween(checkIn,checkOut))}</strong> <span class="subtle">total per room</span></div><div class="booking-actions"><button class="btn btn-primary" onclick="startBooking('${r.id}')">Choose room</button></div></div>`).join(""):'<div class="empty-state">No rooms match these dates and guest count. Try different dates or fewer guests.</div>'}`);
}
function startBooking(roomId,existingBooking=null){
 if(!requireUser())return;
 const room=roomById(roomId);if(!room)return;
 const old=existingBooking?db.bookings.find(b=>b.id===existingBooking):null;
 const defaults=old?{checkIn:old.checkIn,checkOut:old.checkOut,guests:old.guests,rooms:old.rooms}:searchState||{checkIn:addDays(7),checkOut:addDays(9),guests:Math.min(2,room.capacity),rooms:1};
 const today=addDays(0);
 modal(old?"Modify booking":"Book your stay",`<div class="modal-note">${escapeHTML(room.name)} · ${money(room.price)} per room / night. ${old?"Update the dates or room count.":"Your reservation will be saved in this browser."}</div>
 <form class="stack-form" id="bookingForm">
 <label>Room type<select class="select-field" name="roomId">${db.rooms.map(r=>`<option value="${r.id}" ${r.id===roomId?"selected":""}>${escapeHTML(r.name)} — ${money(r.price)}/night</option>`).join("")}</select></label>
 <div class="two-col"><label>Check-in<input class="field" type="date" name="checkIn" min="${today}" required value="${defaults.checkIn}"></label><label>Check-out<input class="field" type="date" name="checkOut" min="${today}" required value="${defaults.checkOut}"></label></div>
 <div class="two-col"><label>Guests<select class="select-field" name="guests">${[1,2,3,4,5,6].map(n=>`<option ${Number(defaults.guests)===n?"selected":""}>${n}</option>`).join("")}</select></label><label>Number of rooms<select class="select-field" name="rooms">${[1,2,3,4].map(n=>`<option ${Number(defaults.rooms)===n?"selected":""}>${n}</option>`).join("")}</select></label></div>
 <label>Special requests (optional)<textarea class="text-area" name="notes" rows="2" maxlength="250" placeholder="Any requests?">${escapeHTML(old?.notes||"")}</textarea></label>
 <div class="modal-note" id="bookingEstimate">Total will be calculated after you choose dates.</div>
 <button class="btn btn-primary" type="submit">${old?"Save changes":"Confirm demo booking"} →</button></form>
 <p class="form-hint">No real payment is collected. Confirmation is simulated for this college project.</p>`,true);
 const form=document.getElementById("bookingForm");
 const estimate=()=>{const f=new FormData(form);const rid=f.get("roomId"),r=roomById(rid);const n=nightsBetween(f.get("checkIn"),f.get("checkOut"));document.getElementById("bookingEstimate").textContent=n>0&&r?`${n} night(s) × ${Number(f.get("rooms"))} room(s) × ${money(r.price)} = ${money(n*Number(f.get("rooms"))*r.price)}`:"Select valid dates to calculate the total.";};
 form.querySelectorAll("input,select").forEach(el=>el.addEventListener("change",estimate));estimate();
 form.onsubmit=e=>{
   e.preventDefault();const f=new FormData(form);const rid=f.get("roomId"),r=roomById(rid),ci=f.get("checkIn"),co=f.get("checkOut"),guests=Number(f.get("guests")),rooms=Number(f.get("rooms"));
   if(!r||ci<addDays(0)||nightsBetween(ci,co)<1){showToast("Please select valid dates.");return;}
   if(guests>r.capacity){showToast(`This room accommodates up to ${r.capacity} guests.`);return;}
   if(availableCount(rid,ci,co,old?.id)<rooms){showToast("Not enough rooms are available for those dates.");return;}
   if(old&&!canChange(old)){showToast("Changes are only allowed until 3 days before check-in.");return;}
   const total=nightsBetween(ci,co)*r.price*rooms;
   if(old){Object.assign(old,{roomId:rid,checkIn:ci,checkOut:co,guests,rooms,notes:f.get("notes"),total});}
   else db.bookings.push({id:"SV"+db.nextBooking++,userId:currentUser.id,roomId:rid,checkIn:ci,checkOut:co,guests,rooms,notes:f.get("notes"),total,status:"Confirmed",createdAt:new Date().toISOString()});
   saveDB();closeModal();showToast(old?"Booking updated.":"Booking confirmed! No payment was charged.");setPage("account");
 };
}
function cancelBooking(id,admin=false){
 const b=db.bookings.find(x=>x.id===id);if(!b||b.status==="Cancelled")return;
 if(!admin&&!canChange(b)){showToast("Cancellation is only allowed until 3 days before check-in.");return;}
 if(!confirm(`Cancel booking ${b.id}?`))return;
 b.status="Cancelled";b.cancelledAt=new Date().toISOString();saveDB();showToast("Booking cancelled.");admin?renderAdmin():renderAccount();
}
function renderAccount(){
 if(!currentUser||currentUser.role!=="user"){document.getElementById("accountContent").innerHTML='<div class="panel"><h2>Sign in to continue</h2><p class="subtle">Sign in or create an account to manage your StayVista bookings.</p><button class="btn btn-primary" onclick="openAuth()">Sign in →</button></div>';return;}
 const user=currentUser;const bookings=db.bookings.filter(b=>b.userId===user.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
 document.getElementById("accountHeading").textContent=`Hello, ${user.name.split(" ")[0]}.`;
 document.getElementById("accountContent").innerHTML=`<div class="account-columns"><aside><div class="panel"><div class="profile-avatar">${escapeHTML(user.name.charAt(0).toUpperCase())}</div><h3>${escapeHTML(user.name)}</h3><p class="subtle">${escapeHTML(user.email)}</p><button class="btn btn-soft" onclick="editProfile()">Edit profile</button></div><div class="panel"><h3>Need a hand?</h3><p class="subtle">For booking questions, contact ${escapeHTML(db.content.contactEmail)}.</p><button class="btn btn-outline" onclick="setPage('contact')">Contact support</button></div></aside><div><div class="panel"><h2>Your bookings <span class="subtle">(${bookings.length})</span></h2>${bookings.length?bookings.map(bookingCard).join(""):'<div class="empty-state">No bookings yet. Find your first stay in our room collection.</div>'}<button class="btn btn-primary" onclick="setPage('rooms')">Explore rooms →</button></div></div></div>`;
}
function bookingCard(b){
 const room=roomById(b.roomId)||{name:"Room removed"};const can=canChange(b);
 return `<div class="booking-card"><div><h4>${escapeHTML(room.name)} <span class="subtle">· ${escapeHTML(b.id)}</span></h4><p>${dateLabel(b.checkIn)} – ${dateLabel(b.checkOut)} · ${nightsBetween(b.checkIn,b.checkOut)} night(s) · ${b.guests} guest(s) · ${b.rooms} room(s)</p><p>Total: <strong>${money(b.total)}</strong></p>${b.notes?`<p>Request: ${escapeHTML(b.notes)}</p>`:""}<span class="status ${b.status==="Cancelled"?"cancelled":""}">${escapeHTML(b.status)}</span>${!can&&b.status!=="Cancelled"?'<p class="subtle">Change/cancel window closed (less than 3 days to check-in).</p>':""}</div><div class="booking-actions">${can?`<button class="btn btn-soft" onclick="startBooking('${b.roomId}','${b.id}')">Modify</button><button class="btn btn-danger" onclick="cancelBooking('${b.id}')">Cancel</button>`:""}${b.status!=="Cancelled"?`<button class="btn btn-outline" onclick="reviewBooking('${b.id}')">Review</button>`:""}</div></div>`;
}
function editProfile(){
 modal("Edit profile",`<form class="stack-form" id="profileForm"><label>Full name<input class="field" name="name" required value="${escapeHTML(currentUser.name)}"></label><label>Email address<input class="field" type="email" name="email" required value="${escapeHTML(currentUser.email)}"></label><label>Phone number<input class="field" name="phone" value="${escapeHTML(currentUser.phone||"")}"></label><button class="btn btn-primary">Save profile</button></form>`);
 document.getElementById("profileForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),email=String(f.get("email")).trim().toLowerCase();if(db.users.some(u=>u.email===email&&u.id!==currentUser.id)){showToast("That email is already used.");return;}Object.assign(currentUser,{name:String(f.get("name")).trim(),email,phone:String(f.get("phone")).trim()});saveDB();closeModal();renderAccount();updateHeader();showToast("Profile updated.");};
}
function reviewBooking(id){
 const b=db.bookings.find(x=>x.id===id),r=roomById(b.roomId);
 modal("Share your feedback",`<p class="subtle">How was your experience with ${escapeHTML(r.name)}?</p><form class="stack-form" id="reviewForm"><label>Rating<select class="select-field" name="rating"><option value="5">★★★★★ — Excellent</option><option value="4">★★★★☆ — Very good</option><option value="3">★★★☆☆ — Good</option><option value="2">★★☆☆☆ — Fair</option><option value="1">★☆☆☆☆ — Poor</option></select></label><label>Your review<textarea class="text-area" name="comment" rows="3" required maxlength="400" placeholder="Tell other guests about your stay"></textarea></label><button class="btn btn-primary">Submit review</button></form>`);
 document.getElementById("reviewForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);db.reviews.push({id:"rev"+Date.now(),bookingId:id,roomId:b.roomId,userId:currentUser.id,rating:Number(f.get("rating")),comment:String(f.get("comment")).trim(),createdAt:new Date().toISOString()});saveDB();closeModal();showToast("Thank you for your review.");renderAccount();};
}
function openAdminLogin(){
 modal("Administrator sign in",`<div class="modal-note">Demo credentials: <strong>admin</strong> / <strong>admin123</strong>. Change these in app.js before any classroom demo if needed.</div><form class="stack-form" id="adminLoginForm"><label>Username<input class="field" name="username" required value="admin"></label><label>Password<input class="field" name="password" type="password" required placeholder="Enter admin password"></label><button class="btn btn-primary">Open admin panel →</button></form>`);
 document.getElementById("adminLoginForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(f.get("username")!=="admin"||f.get("password")!=="admin123"){showToast("Incorrect admin credentials.");return;}currentUser={id:"admin",name:"Administrator",email:"admin@stayvista.local",role:"admin"};updateHeader();closeModal();setPage("admin");};
}
function renderAdmin(){
 if(!currentUser||currentUser.role!=="admin"){document.getElementById("adminContent").innerHTML='<div class="panel"><h2>Administrator access</h2><p class="subtle">Sign in to manage room inventory, bookings, and website content.</p><button class="btn btn-primary" onclick="openAdminLogin()">Admin sign in →</button></div>';return;}
 const confirmed=activeBookings().length,users=db.users.length;
 document.getElementById("adminContent").innerHTML=`<div class="admin-stats"><div class="stat-card"><span>ACTIVE BOOKINGS</span><strong>${confirmed}</strong></div><div class="stat-card"><span>REGISTERED GUESTS</span><strong>${users}</strong></div><div class="stat-card"><span>ROOM CATEGORIES</span><strong>${db.rooms.length}</strong></div></div><div class="tabs"><button class="tab-btn ${activeAdminTab==="rooms"?"active":""}" onclick="activeAdminTab='rooms';renderAdmin()">Room inventory</button><button class="tab-btn ${activeAdminTab==="bookings"?"active":""}" onclick="activeAdminTab='bookings';renderAdmin()">Bookings</button><button class="tab-btn ${activeAdminTab==="pages"?"active":""}" onclick="activeAdminTab='pages';renderAdmin()">Website content</button><button class="tab-btn ${activeAdminTab==="users"?"active":""}" onclick="activeAdminTab='users';renderAdmin()">Guest accounts</button></div><div id="adminTabContent">${adminTabHTML()}</div>`;
}
function adminTabHTML(){
 if(activeAdminTab==="rooms")return `<div class="panel"><h2>Room inventory & pricing</h2><p class="subtle">Update the total room quantity and nightly price for each room category.</p>${db.rooms.map(r=>`<form class="room-admin-row" onsubmit="saveRoom(event,'${r.id}')"><div><strong>${escapeHTML(r.name)}</strong><small>Capacity: ${r.capacity} guests</small></div><label class="field-label">Quantity<input class="field" type="number" min="0" max="500" name="quantity" value="${r.quantity}" required></label><label class="field-label">Price / night<input class="field" type="number" min="1" max="1000000" name="price" value="${r.price}" required></label><div><button class="btn btn-primary">Save</button></div></form>`).join("")}</div>`;
 if(activeAdminTab==="bookings")return `<div class="panel"><h2>All reservations</h2><div class="table-wrap"><table><thead><tr><th>Booking</th><th>Guest</th><th>Room / Dates</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead><tbody>${db.bookings.length?db.bookings.map(b=>{const u=db.users.find(x=>x.id===b.userId)||{name:"Unknown",email:""};const r=roomById(b.roomId)||{name:"Removed room"};return `<tr><td><strong>${escapeHTML(b.id)}</strong></td><td>${escapeHTML(u.name)}<br><span class="subtle">${escapeHTML(u.email)}</span></td><td>${escapeHTML(r.name)}<br>${dateLabel(b.checkIn)} – ${dateLabel(b.checkOut)}</td><td>${money(b.total)}</td><td><span class="status ${b.status==="Cancelled"?"cancelled":""}">${b.status}</span></td><td><button class="btn btn-soft" onclick="adminEditBooking('${b.id}')">Edit</button>${b.status!=="Cancelled"?`<button class="btn btn-danger" onclick="cancelBooking('${b.id}',true)">Cancel</button>`:""}</td></tr>`}).join(""):'<tr><td colspan="6">No bookings yet.</td></tr>'}</tbody></table></div></div>`;
 if(activeAdminTab==="pages")return `<div class="panel"><h2>Static website content</h2><p class="subtle">Edit the text displayed on the About, Contact, Local Guide, FAQ, and Privacy Policy sections.</p><form id="contentForm" class="stack-form"><label>About us<textarea class="text-area" name="about" rows="3">${escapeHTML(db.content.about)}</textarea></label><div class="two-col"><label>Contact email<input class="field" name="contactEmail" value="${escapeHTML(db.content.contactEmail)}"></label><label>Contact phone<input class="field" name="contactPhone" value="${escapeHTML(db.content.contactPhone)}"></label></div><label>Contact address<input class="field" name="contactAddress" value="${escapeHTML(db.content.contactAddress)}"></label><label>Local travel guide<textarea class="text-area" name="guide" rows="4">${escapeHTML(db.content.guide)}</textarea></label><label>Customer service Q&amp;A<textarea class="text-area" name="faq" rows="5">${escapeHTML(db.content.faq)}</textarea></label><label>Privacy policy<textarea class="text-area" name="privacy" rows="4">${escapeHTML(db.content.privacy)}</textarea></label><button class="btn btn-primary">Save website content</button></form></div>`;
 return `<div class="panel"><h2>Registered guest accounts</h2><div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Bookings</th><th>Actions</th></tr></thead><tbody>${db.users.length?db.users.map(u=>`<tr><td>${escapeHTML(u.name)}</td><td>${escapeHTML(u.email)}</td><td>${escapeHTML(u.phone||"—")}</td><td>${db.bookings.filter(b=>b.userId===u.id).length}</td><td><button class="btn btn-outline" onclick="adminEditUser('${u.id}')">Edit</button></td></tr>`).join(""):'<tr><td colspan="5">No registered guests yet.</td></tr>'}</tbody></table></div></div>`;
}
function saveRoom(e,id){e.preventDefault();const f=new FormData(e.target),r=roomById(id);r.quantity=Math.max(0,Number(f.get("quantity")));r.price=Math.max(1,Number(f.get("price")));saveDB();renderAdmin();showToast("Room inventory updated.");}
function adminEditBooking(id){
 const b=db.bookings.find(x=>x.id===id);if(!b)return;
 modal("Edit booking · "+escapeHTML(b.id),`<form class="stack-form" id="adminBookingForm"><label>Status<select class="select-field" name="status"><option ${b.status==="Confirmed"?"selected":""}>Confirmed</option><option ${b.status==="Cancelled"?"selected":""}>Cancelled</option></select></label><label>Room type<select class="select-field" name="roomId">${db.rooms.map(r=>`<option value="${r.id}" ${b.roomId===r.id?"selected":""}>${escapeHTML(r.name)}</option>`).join("")}</select></label><div class="two-col"><label>Check-in<input class="field" type="date" name="checkIn" value="${b.checkIn}" required></label><label>Check-out<input class="field" type="date" name="checkOut" value="${b.checkOut}" required></label></div><div class="two-col"><label>Guests<input class="field" type="number" min="1" max="10" name="guests" value="${b.guests}" required></label><label>Rooms<input class="field" type="number" min="1" max="10" name="rooms" value="${b.rooms}" required></label></div><label>Special requests<textarea class="text-area" name="notes" rows="2">${escapeHTML(b.notes||"")}</textarea></label><button class="btn btn-primary">Save booking</button></form>`);
 document.getElementById("adminBookingForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),rid=f.get("roomId"),ci=f.get("checkIn"),co=f.get("checkOut"),r=roomById(rid),rooms=Number(f.get("rooms"));if(nightsBetween(ci,co)<1){showToast("Check-out must be after check-in.");return;}if(availableCount(rid,ci,co,b.id)<rooms&&f.get("status")!=="Cancelled"){showToast("Not enough rooms available for those dates.");return;}Object.assign(b,{roomId:rid,checkIn:ci,checkOut:co,guests:Number(f.get("guests")),rooms,notes:f.get("notes"),status:f.get("status"),total:nightsBetween(ci,co)*r.price*rooms});saveDB();closeModal();renderAdmin();showToast("Booking details updated.");};
}
function adminEditUser(id){
 const u=db.users.find(x=>x.id===id);if(!u)return;
 modal("Edit guest account",`<form class="stack-form" id="adminUserForm"><label>Full name<input class="field" name="name" value="${escapeHTML(u.name)}" required></label><label>Email<input class="field" type="email" name="email" value="${escapeHTML(u.email)}" required></label><label>Phone<input class="field" name="phone" value="${escapeHTML(u.phone||"")}"></label><button class="btn btn-primary">Save guest details</button></form>`);
 document.getElementById("adminUserForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),email=String(f.get("email")).toLowerCase().trim();if(db.users.some(x=>x.email===email&&x.id!==u.id)){showToast("Email is already used.");return;}Object.assign(u,{name:String(f.get("name")).trim(),email,phone:String(f.get("phone")).trim()});if(currentUser?.id===u.id)currentUser=u;saveDB();closeModal();renderAdmin();showToast("Guest details updated.");};
}
function resetDemo(){
 if(!confirm("Reset all StayVista demo data in this browser? This removes guest accounts, bookings, and reviews."))return;
 localStorage.removeItem(STORAGE_KEY);db=loadDB();currentUser=null;updateHeader();setPage("home");showToast("Demo data reset.");
}
document.querySelectorAll("[data-page]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();setPage(a.dataset.page);}));
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
document.getElementById("accountBtn").addEventListener("click",()=>{if(currentUser?.role==="admin")setPage("admin");else if(currentUser)setPage("account");else openAuth("login");});
document.getElementById("logoutBtn").addEventListener("click",()=>{currentUser=null;updateHeader();setPage("home");showToast("Signed out.");});
document.getElementById("searchForm").addEventListener("submit",searchRooms);
document.getElementById("adminLink").addEventListener("click",e=>{e.preventDefault();if(currentUser?.role==="admin")setPage("admin");else openAdminLogin();});
document.getElementById("year").textContent=new Date().getFullYear();
document.getElementById("checkIn").min=addDays(0);document.getElementById("checkIn").value=addDays(7);
document.getElementById("checkOut").min=addDays(1);document.getElementById("checkOut").value=addDays(9);
document.getElementById("checkIn").addEventListener("change",()=>{const ci=document.getElementById("checkIn").value;document.getElementById("checkOut").min=localDate(new Date(new Date(ci+"T12:00:00").getTime()+86400000));if(document.getElementById("checkOut").value<=ci)document.getElementById("checkOut").value=localDate(new Date(new Date(ci+"T12:00:00").getTime()+2*86400000));});
renderHomeRooms();updateHeader();
