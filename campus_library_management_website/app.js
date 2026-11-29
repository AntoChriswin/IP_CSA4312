/* Campus Library Management — browser-only demo.
   Data is stored in localStorage. This is not a secure production authentication system. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = "campusLibraryData_v1";
  const sessionKey = "campusLibrarySession_v1";
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
  const addDays = (date, days) => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate()+Number(days)); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
  const dateFmt = (v) => v ? new Date(`${v}T12:00:00`).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}) : "—";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2,7)}`;
  const starterBooks = [
    ["The C Programming Language","Brian W. Kernighan & Dennis Ritchie","9780131103627","Programming",1988,"A classic introduction to the C programming language and its core concepts."],
    ["Clean Code","Robert C. Martin","9780132350884","Programming",2008,"Practical principles and patterns for writing maintainable software."],
    ["Introduction to Algorithms","Thomas H. Cormen et al.","9780262046305","Computer Science",2022,"A comprehensive textbook covering algorithms and their analysis."],
    ["Database System Concepts","Abraham Silberschatz et al.","9780078022159","Computer Science",2019,"Core concepts of database design, management, and transactions."],
    ["Operating System Concepts","Abraham Silberschatz et al.","9781119800361","Computer Science",2021,"Processes, memory, storage, and operating-system design."],
    ["Computer Networks","Andrew S. Tanenbaum","9780132126953","Networking",2010,"Foundations of modern computer networks and protocols."],
    ["Artificial Intelligence: A Modern Approach","Stuart Russell & Peter Norvig","9780134610993","Artificial Intelligence",2021,"A broad introduction to artificial intelligence methods."],
    ["Data Communications and Networking","Behrouz A. Forouzan","9780073376226","Networking",2012,"An introduction to data communication and networking."],
    ["Head First Java","Kathy Sierra & Bert Bates","9780596009205","Programming",2005,"A visual, approachable introduction to Java programming."],
    ["Python Crash Course","Eric Matthes","9781718502703","Programming",2023,"A hands-on introduction to Python with practical projects."],
    ["Eloquent JavaScript","Marijn Haverbeke","9781593279509","Programming",2018,"Modern JavaScript explained through examples and exercises."],
    ["Learning SQL","Alan Beaulieu","9781492057611","Database",2020,"Learn to query and work with relational databases."],
    ["Computer Organization and Design","David A. Patterson & John L. Hennessy","9780128201091","Computer Science",2020,"The hardware-software interface and computer architecture."],
    ["Digital Design","M. Morris Mano","9780134549897","Electronics",2017,"Principles of digital logic design and sequential circuits."],
    ["Microprocessor Architecture","Ramesh S. Gaonkar","9788173717970","Electronics",2013,"Architecture, programming, and interfacing of microprocessors."],
    ["Engineering Mathematics","B. S. Grewal","9788174091955","Mathematics",2017,"A wide-ranging reference for engineering mathematics."],
    ["Higher Engineering Mathematics","B. V. Ramana","9780070532463","Mathematics",2007,"Mathematical methods used across engineering disciplines."],
    ["Discrete Mathematics and Its Applications","Kenneth H. Rosen","9781259676512","Mathematics",2018,"Logic, sets, combinatorics, graph theory, and more."],
    ["Linear Algebra and Its Applications","David C. Lay","9780321982384","Mathematics",2015,"Linear algebra concepts with practical applications."],
    ["Calculus","James Stewart","9781285741550","Mathematics",2015,"A student-focused introduction to differential and integral calculus."],
    ["Fundamentals of Physics","David Halliday, Robert Resnick & Jearl Walker","9781119773518","Physics",2021,"Conceptual and quantitative foundations of physics."],
    ["Concepts of Modern Physics","Arthur Beiser","9780072448481","Physics",2002,"An introduction to quantum, atomic, and nuclear physics."],
    ["Engineering Chemistry","P. C. Jain & Monika Jain","9788121903597","Chemistry",2008,"Chemistry concepts relevant to engineering applications."],
    ["Organic Chemistry","Paula Yurkanis Bruice","9780134042282","Chemistry",2016,"Structure, reactions, and mechanisms in organic chemistry."],
    ["Environmental Science","Benny Joseph","9780070648135","Environment",2005,"Environmental systems, sustainability, and pollution."],
    ["Principles of Economics","N. Gregory Mankiw","9780357722718","Economics",2020,"An accessible overview of microeconomics and macroeconomics."],
    ["Financial Accounting","Jerry J. Weygandt et al.","9781119607517","Commerce",2020,"Accounting concepts and financial statement preparation."],
    ["Marketing Management","Philip Kotler & Kevin Lane Keller","9780133856460","Management",2015,"Core principles of marketing strategy and management."],
    ["Human Resource Management","Gary Dessler","9780134235455","Management",2017,"Recruitment, development, compensation, and employee relations."],
    ["Principles of Management","Stephen P. Robbins & Mary Coulter","9780134527604","Management",2017,"Planning, organizing, leading, and controlling organizations."],
    ["The Lean Startup","Eric Ries","9780307887894","Business",2011,"A framework for testing ideas and building sustainable ventures."],
    ["Atomic Habits","James Clear","9780735211292","Self Development",2018,"Practical methods for building good habits and breaking bad ones."],
    ["Deep Work","Cal Newport","9781455586691","Self Development",2016,"Strategies for focused, distraction-free professional work."],
    ["The Psychology of Money","Morgan Housel","9780857197689","Finance",2020,"Timeless lessons about wealth, behavior, and financial decisions."],
    ["Wings of Fire","A. P. J. Abdul Kalam & Arun Tiwari","9788173711466","Biography",1999,"The autobiography of scientist and former Indian president A. P. J. Abdul Kalam."],
    ["India After Gandhi","Ramachandra Guha","9780330505543","History",2007,"A history of India since independence."],
    ["The Discovery of India","Jawaharlal Nehru","9780143031031","History",1946,"Reflections on Indian history, culture, and civilization."],
    ["To Kill a Mockingbird","Harper Lee","9780061120084","Literature",1960,"A novel exploring justice, empathy, and childhood in the American South."],
    ["1984","George Orwell","9780451524935","Literature",1949,"A dystopian novel about surveillance, power, and individual freedom."],
    ["Pride and Prejudice","Jane Austen","9780141439518","Literature",1813,"A classic novel of manners, family, and relationships."],
    ["The Alchemist","Paulo Coelho","9780062315007","Fiction",1988,"A philosophical story about pursuing dreams and finding meaning."],
    ["The Great Gatsby","F. Scott Fitzgerald","9780743273565","Literature",1925,"A novel of ambition, wealth, and the American Dream."],
    ["A Brief History of Time","Stephen Hawking","9780553380163","Science",1988,"An accessible exploration of cosmology and the nature of time."],
    ["Cosmos","Carl Sagan","9780345539434","Science",1980,"A journey through the universe, science, and human curiosity."],
    ["The Selfish Gene","Richard Dawkins","9780198788607","Biology",1976,"An influential explanation of evolution from a gene-centered perspective."],
    ["Campbell Biology","Lisa A. Urry et al.","9780135188743","Biology",2020,"A comprehensive introduction to modern biology."],
    ["Fundamentals of Electric Circuits","Charles K. Alexander & Matthew N. O. Sadiku","9780078028229","Electrical Engineering",2016,"Analysis techniques for electric circuits and networks."],
    ["Power System Analysis","Hadi Saadat","9780984543828","Electrical Engineering",2010,"Methods for analyzing electrical power systems."],
    ["Strength of Materials","R. K. Bansal","9788131808146","Mechanical Engineering",2010,"Stress, strain, and mechanical behavior of engineering materials."],
    ["Engineering Mechanics","R. C. Hibbeler","9780133918922","Mechanical Engineering",2016,"Statics and dynamics principles for engineering students."]
  ];
  function seedData(){
    const books = starterBooks.map((b,i)=>({id:`b${i+1}`,title:b[0],author:b[1],isbn:b[2],category:b[3],year:b[4],description:b[5],copies:i<10?4:3,createdAt:i}));
    return {
      users:[
        {id:"u-admin",name:"Library Administrator",email:"admin@library.com",password:"admin123",role:"admin"},
        {id:"u-student",name:"Demo Student",email:"student@college.com",password:"student123",role:"student"}
      ],
      books,
      loans:[],
      materials:[
        {id:"m1",title:"Data Structures — Unit Notes",subject:"Computer Science",year:"2nd Year",semester:"Semester 3",fileName:"",dataUrl:"",addedAt:1},
        {id:"m2",title:"Engineering Mathematics — Formula Sheet",subject:"Mathematics",year:"1st Year",semester:"Semester 2",fileName:"",dataUrl:"",addedAt:2},
        {id:"m3",title:"Database Systems Revision Guide",subject:"Computer Science",year:"2nd Year",semester:"Semester 4",fileName:"",dataUrl:"",addedAt:3}
      ],
      fineRate:5
    };
  }
  function loadData(){
    try { const raw=localStorage.getItem(STORAGE_KEY); if(raw){const d=JSON.parse(raw); if(d&&Array.isArray(d.books)&&Array.isArray(d.users)) return d;} } catch(e){}
    const d=seedData(); localStorage.setItem(STORAGE_KEY,JSON.stringify(d)); return d;
  }
  let db=loadData(), currentUser=null, toastTimer=null;
  function save(){ try{localStorage.setItem(STORAGE_KEY,JSON.stringify(db));}catch(e){notify("Browser storage is full. Try a smaller study-material file.");} }
  function notify(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),3000);}
  function userById(id){return db.users.find(u=>u.id===id);}
  function bookById(id){return db.books.find(b=>b.id===id);}
  function userLoans(id){return db.loans.filter(l=>l.userId===id);}
  function overdueDays(loan){if(loan.returned)return 0;return Math.max(0,Math.floor((new Date(`${todayISO()}T12:00:00`)-new Date(`${loan.dueDate}T12:00:00`))/86400000));}
  function loanFine(loan){return overdueDays(loan)*Number(db.fineRate||0);}
  function activeLoansForBook(bookId){return db.loans.filter(l=>l.bookId===bookId&&!l.returned).length;}
  function availableCopies(book){return Math.max(0,Number(book.copies||0)-activeLoansForBook(book.id));}
  function userFine(userId){return db.loans.filter(l=>l.userId===userId&&!l.returned).reduce((sum,l)=>sum+loanFine(l),0);}
  function isAdmin(){return currentUser?.role==="admin";}
  function activatePortal(user){
    currentUser=user;sessionStorage.setItem(sessionKey,user.id);$("authScreen").classList.add("hidden");$("portal").classList.remove("hidden");$("logoutBtn").classList.remove("hidden");$("sessionBadge").textContent=`${user.name} · ${user.role==="admin"?"Administrator":"Student"}`;$("welcomeTitle").textContent=`Welcome, ${user.name.split(" ")[0]}`;document.body.classList.toggle("admin-mode",isAdmin());document.querySelectorAll(".admin-only").forEach(el=>el.style.display=isAdmin()?"flex":"none");document.querySelectorAll(".admin-view").forEach(el=>el.classList.toggle("hidden",!isAdmin()));goView("dashboard");renderAll();
  }
  function logout(){currentUser=null;sessionStorage.removeItem(sessionKey);$("portal").classList.add("hidden");$("authScreen").classList.remove("hidden");$("logoutBtn").classList.add("hidden");$("sessionBadge").textContent="Not signed in";document.body.classList.remove("admin-mode");document.querySelectorAll(".nav-link").forEach(n=>n.classList.remove("active"));notify("You have signed out.");}
  function goView(view){
    if(!currentUser)return;
    const allowed=["dashboard","catalog","myborrows","materials","profile",...(isAdmin()?["managebooks","circulation","manageusers","managematerials"]:[])];
    if(!allowed.includes(view))view="dashboard";
    document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));$(view+"View").classList.remove("hidden");
    document.querySelectorAll(".nav-link").forEach(n=>n.classList.toggle("active",n.dataset.view===view));
    const titles={dashboard:"Dashboard",catalog:"Book catalog",myborrows:"My borrow history",materials:"Study materials",profile:"My profile",managebooks:"Manage books",circulation:"Issue & return desk",manageusers:"Manage users",managematerials:"Manage study materials"};$("pageTitle").textContent=titles[view]||"Dashboard";
    if(view==="catalog")renderCatalog();if(view==="myborrows")renderMyBorrows();if(view==="materials")renderMaterials();if(view==="profile")renderProfile();if(view==="managebooks")renderAdminBooks();if(view==="circulation")renderCirculation();if(view==="manageusers")renderUsers();if(view==="managematerials")renderAdminMaterials();
  }
  function renderAll(){renderDashboard();renderCatalog();renderMyBorrows();renderMaterials();renderProfile();if(isAdmin()){renderAdminBooks();renderCirculation();renderUsers();renderAdminMaterials();}}
  function renderDashboard(){
    const loans=currentUser.role==="admin"?db.loans:userLoans(currentUser.id);
    const active=loans.filter(l=>!l.returned), fines=loans.reduce((s,l)=>s+loanFine(l),0);
    const stats=currentUser.role==="admin"?[
      ["▤","blue",db.books.length,"Book titles"],["↔","green",db.loans.filter(l=>!l.returned).length,"Books on loan"],["♙","gold",db.users.filter(u=>u.role==="student").length,"Student accounts"],["₹","pink",`₹${db.loans.reduce((s,l)=>s+loanFine(l),0)}`,"Current overdue fines"]
    ]:[
      ["▤","blue",db.books.length,"Book titles"],["↔","green",active.length,"My active loans"],["✓","gold",loans.filter(l=>l.returned).length,"Books returned"],["₹","pink",`₹${fines}`,"Outstanding fines"]
    ];
    $("statsGrid").innerHTML=stats.map(s=>`<div class="stat-card"><div class="stat-icon ${s[1]}">${s[0]}</div><div><div class="stat-value">${s[2]}</div><div class="stat-label">${s[3]}</div></div></div>`).join("");
    $("recentBooks").innerHTML=db.books.slice().sort((a,b)=>b.createdAt-a.createdAt).slice(0,4).map(b=>`<div class="book-row"><div class="book-cover">📘</div><div class="book-row-info"><strong>${esc(b.title)}</strong><span>${esc(b.author)}</span></div><span class="pill ${availableCopies(b)?"available":"issued"}">${availableCopies(b)?availableCopies(b)+" available":"All issued"}</span></div>`).join("");
    const due=loans.filter(l=>!l.returned).sort((a,b)=>a.dueDate.localeCompare(b.dueDate)).slice(0,4);
    $("dueList").innerHTML=due.length?due.map(l=>{const b=bookById(l.bookId);const days=overdueDays(l);return `<div class="due-item"><div class="due-date">${esc(new Date(`${l.dueDate}T12:00:00`).toLocaleDateString(undefined,{month:"short",day:"numeric"}))}</div><div><strong>${esc(b?.title||"Deleted book")}</strong><small>${days?`Overdue by ${days} day(s) · Fine ₹${loanFine(l)}`:`Due ${dateFmt(l.dueDate)}`}</small></div></div>`;}).join(""):`<p class="empty-inline">${isAdmin()?"No active loans at the moment.":"No upcoming due dates. You're all caught up!"}</p>`;
  }
  function renderCatalog(){
    if(!$("catalogGrid"))return;
    const q=($("bookSearch")?.value||"").trim().toLowerCase(), cat=$("categoryFilter")?.value||"", avail=$("availabilityFilter")?.value||"";
    const cats=[...new Set(db.books.map(b=>b.category).filter(Boolean))].sort(), select=$("categoryFilter"), old=select.value;
    if([...select.options].length!==cats.length+1){select.innerHTML='<option value="">All categories</option>'+cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");select.value=cats.includes(old)?old:"";}
    const filtered=db.books.filter(b=>`${b.title} ${b.author} ${b.category} ${b.isbn}`.toLowerCase().includes(q)&&(!cat||b.category===cat)&&(!avail||(avail==="available"?availableCopies(b)>0:availableCopies(b)===0)));
    $("catalogGrid").innerHTML=filtered.map(b=>{const available=availableCopies(b);return `<article class="catalog-card"><div class="large-cover">📘</div><div class="catalog-card-top"><span class="category-tag">${esc(b.category)}</span><span class="pill ${available?"available":"issued"}">${available?"Available":"Issued"}</span></div><h3>${esc(b.title)}</h3><p class="author">by ${esc(b.author)}</p><p class="description">${esc(b.description||"No description available.")}</p><div class="catalog-card-bottom"><small>${available} of ${b.copies} copies</small><button class="mini-button" data-detail="${esc(b.id)}">Details</button></div></article>`;}).join("");
    $("catalogEmpty").classList.toggle("hidden",filtered.length>0);
  }
  function renderMyBorrows(){
    const rows=userLoans(currentUser.id).slice().sort((a,b)=>b.issueDate.localeCompare(a.issueDate));
    $("myBorrowRows").innerHTML=rows.length?rows.map(l=>{const b=bookById(l.bookId);return `<tr><td><strong>${esc(b?.title||"Deleted book")}</strong></td><td>${dateFmt(l.issueDate)}</td><td>${dateFmt(l.dueDate)}</td><td>${l.returned?dateFmt(l.returnDate):"—"}</td><td>₹${loanFine(l)}</td><td><span class="pill ${l.returned?"returned":overdueDays(l)?"overdue":"issued"}">${l.returned?"Returned":overdueDays(l)?"Overdue":"On loan"}</span></td></tr>`;}).join(""):`<tr><td colspan="6" class="empty-inline">You have no borrowing history yet.</td></tr>`;
  }
  function renderMaterials(){
    const y=$("materialYearFilter"), s=$("materialSemesterFilter");
    const years=[...new Set(db.materials.map(m=>m.year))].sort(), sems=[...new Set(db.materials.map(m=>m.semester))].sort();
    const oldY=y.value,oldS=s.value;
    y.innerHTML='<option value="">All years</option>'+years.map(v=>`<option>${esc(v)}</option>`).join("");s.innerHTML='<option value="">All semesters</option>'+sems.map(v=>`<option>${esc(v)}</option>`).join("");y.value=years.includes(oldY)?oldY:"";s.value=sems.includes(oldS)?oldS:"";
    const q=($("materialSearch").value||"").toLowerCase(), filtered=db.materials.filter(m=>(!y.value||m.year===y.value)&&(!s.value||m.semester===s.value)&&`${m.title} ${m.subject}`.toLowerCase().includes(q));
    $("materialsGrid").innerHTML=filtered.map(m=>`<article class="material-card"><div class="material-icon">▤</div><h3>${esc(m.title)}</h3><p>${esc(m.subject)}</p><div class="material-meta"><span>${esc(m.year)}</span><span>${esc(m.semester)}</span></div>${m.dataUrl?`<button class="btn btn-primary" data-download-material="${esc(m.id)}">Download file</button>`:`<button class="btn btn-secondary" disabled>No file attached</button>`}</article>`).join("");
    $("materialsEmpty").classList.toggle("hidden",filtered.length>0);
  }
  function renderProfile(){
    $("profileName").value=currentUser.name;$("profileEmail").value=currentUser.email;$("profileAvatar").textContent=(currentUser.name||"S").trim().charAt(0).toUpperCase();
    $("fineSummary").textContent=`Your current outstanding fine is ₹${userFine(currentUser.id)}. Fines accrue at ₹${db.fineRate} per overdue day on unreturned books.`;
  }
  function renderAdminBooks(){
    const q=($("adminBookSearch").value||"").toLowerCase(), list=db.books.filter(b=>`${b.title} ${b.author} ${b.isbn} ${b.category}`.toLowerCase().includes(q));
    $("bookCount").textContent=`${db.books.length} / 50 books`;
    $("adminBookRows").innerHTML=list.map(b=>`<tr><td><div class="table-book"><span class="tiny-cover">📘</span><div><strong>${esc(b.title)}</strong><br><small>${esc(b.author)}</small></div></div></td><td>${esc(b.isbn||"—")}</td><td>${esc(b.category)}</td><td>${b.copies}</td><td>${availableCopies(b)}</td><td><div class="table-actions"><button class="action-link" data-edit-book="${esc(b.id)}">Edit</button><button class="action-link danger" data-delete-book="${esc(b.id)}">Delete</button></div></td></tr>`).join("")||'<tr><td colspan="6" class="empty-inline">No matching books.</td></tr>';
  }
  function renderCirculation(){
    const userSelect=$("issueUser"), bookSelect=$("issueBook"), prevU=userSelect.value,prevB=bookSelect.value;
    const students=db.users.filter(u=>u.role==="student");
    userSelect.innerHTML=students.map(u=>`<option value="${esc(u.id)}">${esc(u.name)} (${esc(u.email)})</option>`).join("");
    const available=db.books.filter(b=>availableCopies(b)>0);
    bookSelect.innerHTML=available.map(b=>`<option value="${esc(b.id)}">${esc(b.title)} — ${availableCopies(b)} available</option>`).join("");
    if(students.some(u=>u.id===prevU))userSelect.value=prevU;if(available.some(b=>b.id===prevB))bookSelect.value=prevB;
    $("fineRate").value=db.fineRate;
    const filter=$("loanStatusFilter").value;
    const loans=db.loans.slice().sort((a,b)=>b.issueDate.localeCompare(a.issueDate)).filter(l=>!filter||(filter==="active"?!l.returned:l.returned));
    $("loanRows").innerHTML=loans.map(l=>{const u=userById(l.userId),b=bookById(l.bookId);return `<tr><td>${esc(u?.name||"Removed user")}</td><td>${esc(b?.title||"Deleted book")}</td><td>${dateFmt(l.issueDate)}</td><td>${dateFmt(l.dueDate)}</td><td>${l.returned?dateFmt(l.returnDate):"—"}</td><td>₹${loanFine(l)}</td><td>${l.returned?'<span class="pill returned">Closed</span>':`<button class="action-link" data-return-loan="${esc(l.id)}">Mark returned</button>`}</td></tr>`;}).join("")||'<tr><td colspan="7" class="empty-inline">No loans found.</td></tr>';
  }
  function renderUsers(){
    $("userRows").innerHTML=db.users.filter(u=>u.role==="student").map(u=>`<tr><td><strong>${esc(u.name)}</strong></td><td>${esc(u.email)}</td><td><span class="pill neutral">Student</span></td><td>${userLoans(u.id).filter(l=>!l.returned).length}</td><td>₹${userFine(u.id)}</td></tr>`).join("")||'<tr><td colspan="5" class="empty-inline">No student accounts yet.</td></tr>';
  }
  function renderAdminMaterials(){
    $("materialCount").textContent=`${db.materials.length} materials`;
    $("adminMaterialRows").innerHTML=db.materials.map(m=>`<tr><td><strong>${esc(m.title)}</strong></td><td>${esc(m.subject)}</td><td>${esc(m.year)}</td><td>${esc(m.semester)}</td><td>${esc(m.fileName||"No file")}</td><td><button class="action-link danger" data-delete-material="${esc(m.id)}">Delete</button></td></tr>`).join("")||'<tr><td colspan="6" class="empty-inline">No materials uploaded yet.</td></tr>';
  }
  function openBookDialog(book=null){
    $("bookForm").reset();$("editBookId").value=book?.id||"";$("bookDialogTitle").textContent=book?"Edit book":"Add a book";
    if(book){$("bookTitle").value=book.title;$("bookAuthor").value=book.author;$("bookIsbn").value=book.isbn||"";$("bookCategory").value=book.category;$("bookYear").value=book.year||"";$("bookCopies").value=book.copies;$("bookDescription").value=book.description||"";}
    $("bookDialog").showModal();
  }
  function showBookDetail(id){
    const b=bookById(id);if(!b)return;const available=availableCopies(b);
    $("bookDetailContent").innerHTML=`<div class="detail-cover">📘</div><span class="category-tag">${esc(b.category)}</span><h2 style="margin-top:12px">${esc(b.title)}</h2><p class="detail-author">by ${esc(b.author)}</p><p class="detail-description">${esc(b.description||"No description available.")}</p><div class="detail-meta"><div><small>ISBN</small><strong>${esc(b.isbn||"Not provided")}</strong></div><div><small>Publication year</small><strong>${esc(b.year||"—")}</strong></div><div><small>Availability</small><strong>${available} / ${b.copies} copies</strong></div><div><small>Category</small><strong>${esc(b.category)}</strong></div></div><p class="muted">${isAdmin()?"Use the Issue / return desk to issue this book to a student.":"To borrow a book, ask the library administrator to issue it to your account."}</p>`;
    $("bookDetailDialog").showModal();
  }
  $("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric",year:"numeric"});
  document.querySelectorAll(".nav-link").forEach(n=>n.addEventListener("click",()=>goView(n.dataset.view)));
  document.querySelectorAll("[data-go]").forEach(n=>n.addEventListener("click",()=>goView(n.dataset.go)));
  $("logoutBtn").addEventListener("click",logout);
  document.querySelectorAll(".auth-tab").forEach(tab=>tab.addEventListener("click",()=>{document.querySelectorAll(".auth-tab").forEach(t=>t.classList.toggle("active",t===tab));$("loginForm").classList.toggle("hidden",tab.dataset.auth!=="login");$("registerForm").classList.toggle("hidden",tab.dataset.auth!=="register");}));
  $("loginForm").addEventListener("submit",e=>{e.preventDefault();const email=$("loginEmail").value.trim().toLowerCase(),pass=$("loginPassword").value;const u=db.users.find(x=>x.email.toLowerCase()===email&&x.password===pass);if(!u){notify("Email or password is incorrect.");return;}activatePortal(u);});
  $("registerForm").addEventListener("submit",e=>{e.preventDefault();const name=$("regName").value.trim(),email=$("regEmail").value.trim().toLowerCase(),password=$("regPassword").value;if(db.users.some(u=>u.email.toLowerCase()===email)){notify("An account with this email already exists.");return;}const u={id:uid(),name,email,password,role:"student"};db.users.push(u);save();activatePortal(u);notify("Your student account has been created.");});
  $("bookSearch").addEventListener("input",renderCatalog);$("categoryFilter").addEventListener("change",renderCatalog);$("availabilityFilter").addEventListener("change",renderCatalog);
  $("adminBookSearch").addEventListener("input",renderAdminBooks);
  $("addBookBtn").addEventListener("click",()=>{if(db.books.length>=50){notify("The demo catalog limit is 50 book titles.");return;}openBookDialog();});
  $("closeBookDialog").addEventListener("click",()=>$("bookDialog").close());$("cancelBook").addEventListener("click",()=>$("bookDialog").close());$("closeDetail").addEventListener("click",()=>$("bookDetailDialog").close());
  $("bookForm").addEventListener("submit",e=>{e.preventDefault();const id=$("editBookId").value,existing=bookById(id),title=$("bookTitle").value.trim(),author=$("bookAuthor").value.trim(),isbn=$("bookIsbn").value.trim(),category=$("bookCategory").value.trim(),year=Number($("bookYear").value)||"",copies=Number($("bookCopies").value),description=$("bookDescription").value.trim();if(!existing&&db.books.length>=50){notify("The demo catalog limit is 50 book titles.");return;}if(copies<activeLoansForBook(id)||copies<1){notify("Total copies cannot be less than the number of books currently on loan.");return;}if(isbn&&db.books.some(b=>b.isbn===isbn&&b.id!==id)){notify("That ISBN is already in the catalog.");return;}const b={id:id||uid(),title,author,isbn,category,year,copies,description,createdAt:existing?existing.createdAt:Date.now()};if(existing)db.books[db.books.findIndex(x=>x.id===id)]=b;else db.books.push(b);save();$("bookDialog").close();renderAll();notify(existing?"Book updated successfully.":"Book added to catalog.");});
  document.addEventListener("click",e=>{
    const detail=e.target.closest("[data-detail]");if(detail)showBookDetail(detail.dataset.detail);
    const edit=e.target.closest("[data-edit-book]");if(edit){const b=bookById(edit.dataset.editBook);if(b)openBookDialog(b);}
    const del=e.target.closest("[data-delete-book]");if(del){const b=bookById(del.dataset.deleteBook);if(!b)return;if(db.loans.some(l=>l.bookId===b.id&&!l.returned)){notify("Return all copies on loan before deleting this book.");return;}if(confirm(`Delete "${b.title}" from the catalog?`)){db.books=db.books.filter(x=>x.id!==b.id);save();renderAll();notify("Book deleted.");}}
    const ret=e.target.closest("[data-return-loan]");if(ret){const l=db.loans.find(x=>x.id===ret.dataset.returnLoan);if(l&&!l.returned){l.returned=true;l.returnDate=todayISO();l.fineAtReturn=loanFine(l);save();renderAll();notify(`Book returned. Overdue fine: ₹${l.fineAtReturn}.`);}}
    const dm=e.target.closest("[data-delete-material]");if(dm&&confirm("Delete this study material?")){db.materials=db.materials.filter(m=>m.id!==dm.dataset.deleteMaterial);save();renderAll();notify("Material deleted.");}
    const download=e.target.closest("[data-download-material]");if(download){const m=db.materials.find(x=>x.id===download.dataset.downloadMaterial);if(m?.dataUrl){const a=document.createElement("a");a.href=m.dataUrl;a.download=m.fileName||m.title;a.click();}else notify("This material does not have an attached file.");}
  });
  $("issueForm").addEventListener("submit",e=>{e.preventDefault();const userId=$("issueUser").value,bookId=$("issueBook").value,b=bookById(bookId);if(!userById(userId)||!b){notify("Choose a student and an available book.");return;}if(availableCopies(b)<1){notify("No copies of this book are available.");return;}db.loans.push({id:uid(),userId,bookId,issueDate:todayISO(),dueDate:addDays(todayISO(),$("loanDays").value),returned:false,returnDate:null});save();renderAll();notify("Book issued successfully.");});
  $("loanStatusFilter").addEventListener("change",renderCirculation);
  $("saveFineRate").addEventListener("click",()=>{const v=Number($("fineRate").value);if(!Number.isFinite(v)||v<0){notify("Enter a valid non-negative fine rate.");return;}db.fineRate=v;save();renderAll();notify(`Fine rate set to ₹${v} per day.`);});
  $("profileForm").addEventListener("submit",e=>{e.preventDefault();const name=$("profileName").value.trim(),password=$("profilePassword").value;if(!name){notify("Please enter your name.");return;}if(password&&password.length<6){notify("New password must be at least 6 characters.");return;}currentUser.name=name;if(password)currentUser.password=password;const idx=db.users.findIndex(u=>u.id===currentUser.id);db.users[idx]=currentUser;save();$("profilePassword").value="";$("sessionBadge").textContent=`${name} · ${currentUser.role==="admin"?"Administrator":"Student"}`;$("welcomeTitle").textContent=`Welcome, ${name.split(" ")[0]}`;renderAll();notify("Profile updated.");});
  $("materialYearFilter").addEventListener("change",renderMaterials);$("materialSemesterFilter").addEventListener("change",renderMaterials);$("materialSearch").addEventListener("input",renderMaterials);
  $("materialForm").addEventListener("submit",async e=>{e.preventDefault();const file=$("matFile").files[0];if(file&&file.size>2*1024*1024){notify("Please use a file smaller than 2 MB for browser storage.");return;}let dataUrl="";if(file){dataUrl=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});}db.materials.push({id:uid(),title:$("matTitle").value.trim(),subject:$("matSubject").value.trim(),year:$("matYear").value,semester:$("matSemester").value,fileName:file?.name||"",dataUrl,addedAt:Date.now()});save();$("materialForm").reset();renderAll();notify("Study material added.");});
  window.addEventListener("storage",e=>{if(e.key===STORAGE_KEY){db=loadData();renderAll();}});
  const savedSession=sessionStorage.getItem(sessionKey);if(savedSession){const u=userById(savedSession);if(u)activatePortal(u);else logout();}
})();