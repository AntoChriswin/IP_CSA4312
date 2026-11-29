(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const state = {
    role: "student", page: "dashboard", user: null, registeredUsers: [],
    books: [
      {id:"BK-1001",title:"The Pragmatic Programmer",author:"David Thomas, Andrew Hunt",category:"Programming",isbn:"9780135957059",copies:8,available:5,cover:"blue",year:"2024"},
      {id:"BK-1002",title:"Clean Code",author:"Robert C. Martin",category:"Programming",isbn:"9780132350884",copies:6,available:2,cover:"green",year:"2023"},
      {id:"BK-1003",title:"Database System Concepts",author:"Abraham Silberschatz",category:"Database",isbn:"9780073523323",copies:10,available:7,cover:"gold",year:"2022"},
      {id:"BK-1004",title:"Introduction to Algorithms",author:"Thomas H. Cormen",category:"Computer Science",isbn:"9780262046305",copies:5,available:0,cover:"pink",year:"2024"},
      {id:"BK-1005",title:"Python Crash Course",author:"Eric Matthes",category:"Programming",isbn:"9781718502703",copies:7,available:4,cover:"purple",year:"2025"},
      {id:"BK-1006",title:"Computer Networks",author:"Andrew S. Tanenbaum",category:"Networking",isbn:"9780132126953",copies:4,available:3,cover:"blue",year:"2021"}
    ],
    users: [
      {id:"STU-2401",name:"Ananya Sharma",email:"ananya@college.edu",department:"Computer Science",year:"III Year",role:"student"},
      {id:"STU-2402",name:"Rahul Kumar",email:"rahul@college.edu",department:"Information Technology",year:"II Year",role:"student"},
      {id:"STU-2403",name:"Meera Joseph",email:"meera@college.edu",department:"Computer Science",year:"IV Year",role:"student"}
    ],
    borrows: [
      {id:"BR-501",userId:"STU-2401",userName:"Ananya Sharma",bookId:"BK-1001",bookTitle:"The Pragmatic Programmer",issue:"2026-10-03",due:"2026-10-17",returned:"",status:"Issued",fine:0},
      {id:"BR-502",userId:"STU-2402",userName:"Rahul Kumar",bookId:"BK-1004",bookTitle:"Introduction to Algorithms",issue:"2026-09-18",due:"2026-10-02",returned:"",status:"Overdue",fine:65},
      {id:"BR-503",userId:"STU-2403",userName:"Meera Joseph",bookId:"BK-1003",bookTitle:"Database System Concepts",issue:"2026-09-10",due:"2026-09-24",returned:"2026-09-23",status:"Returned",fine:0},
      {id:"BR-504",userId:"STU-2401",userName:"Ananya Sharma",bookId:"BK-1005",bookTitle:"Python Crash Course",issue:"2026-10-10",due:"2026-10-24",returned:"",status:"Issued",fine:0}
    ],
    materials: [
      {id:"MAT-01",title:"Data Structures – Unit Notes",year:"II Year",semester:"Semester 3",subject:"Data Structures",type:"PDF",size:"1.8 MB"},
      {id:"MAT-02",title:"Database Management Systems",year:"II Year",semester:"Semester 4",subject:"DBMS",type:"PDF",size:"2.4 MB"},
      {id:"MAT-03",title:"Machine Learning Question Bank",year:"III Year",semester:"Semester 5",subject:"Machine Learning",type:"PDF",size:"950 KB"},
      {id:"MAT-04",title:"Computer Networks – Revision Notes",year:"III Year",semester:"Semester 6",subject:"Networks",type:"PDF",size:"1.2 MB"}
    ],
    fines: [{id:"FN-201",borrowId:"BR-502",student:"Rahul Kumar",amount:65,status:"Unpaid",reason:"Overdue return"}],
    contacts: []
  };
  const navByRole = {
    student: [
      ["dashboard","▦","Dashboard"],["catalog","⌕","Search Books"],["my-borrows","▤","My Borrow History"],["fines","₹","Check Fine"],["materials","▧","Study Materials"],["profile","◉","My Profile"],["contact","✉","Contact Library"]
    ],
    admin: [
      ["dashboard","▦","Dashboard"],["catalog","⌕","Book Catalog"],["manage-books","＋","Manage Books"],["issue-return","⇄","Issue / Return"],["admin-fines","₹","Manage Fines"],["materials","▧","Study Materials"],["users","♙","Manage Students"],["contact","✉","Contact Messages"]
    ]
  };
  const pageNames = {
    dashboard:"Dashboard",catalog:"Book Catalog","my-borrows":"My Borrow History",fines:"Check Fine",materials:"Study Materials",profile:"My Profile",contact:"Contact Library","manage-books":"Manage Books","issue-return":"Issue / Return","admin-fines":"Manage Fines",users:"Manage Students"
  };
  function toast(message, error=false) {
    const el=$("#toast"); el.textContent=message; el.className="toast show"+(error?" error":"");
    clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.className="toast",3000);
  }
  function initials(name="Student") { return name.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase(); }
  function escapeHTML(v="") { return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function today() { return new Date().toISOString().slice(0,10); }
  function fmtDate(date) { if(!date)return "—"; return new Date(date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}); }
  function currency(n) { return "₹"+Number(n||0).toLocaleString("en-IN"); }
  function statusPill(s) { const cls=({"Available":"available","Issued":"issued","Overdue":"overdue","Returned":"returned","Paid":"paid","Unpaid":"unpaid","Pending":"pending"})[s]||"neutral";return `<span class="pill ${cls}">${escapeHTML(s)}</span>`; }
  function requireAdmin() { if(state.role!=="admin"){toast("This action is available to librarian administrators only.",true);return false;}return true; }
  function showAuth() { $("#authScreen").classList.remove("hidden");$("#appScreen").classList.add("hidden"); }
  function showApp() {
    $("#authScreen").classList.add("hidden");$("#appScreen").classList.remove("hidden");
    const name=state.user.name; $("#sideName").textContent=name;$("#sideRole").textContent=state.role==="admin"?"Librarian administrator":"Student account";
    $("#sideAvatar").textContent=initials(name);$("#topAvatar").textContent=initials(name);
    renderNav(); navigate("dashboard");
  }
  function renderNav() {
    $("#navMenu").innerHTML=navByRole[state.role].map(([page,icon,label])=>`<button class="nav-item ${state.page===page?"active":""}" type="button" data-page="${page}"><span class="nav-icon">${icon}</span><span>${label}</span></button>`).join("");
  }
  function navigate(page) {
    const allowed=navByRole[state.role].some(x=>x[0]===page);
    if(!allowed){toast("You do not have permission to open that page.",true);return;}
    state.page=page;$("#pageBreadcrumb").textContent=pageNames[page]||"Dashboard";
    renderNav();$("#sidebar").classList.remove("open");renderPage();
  }
  function heading(title,subtitle,actions="") { return `<div class="page-heading"><div><h2>${title}</h2><p>${subtitle}</p></div><div class="heading-actions">${actions}</div></div>`; }
  function stat(label,value,icon,trend="Updated today") { return `<div class="stat-card"><div class="stat-top"><span class="stat-icon">${icon}</span><span class="stat-trend">${trend}</span></div><div class="stat-value">${value}</div><div class="stat-label">${label}</div></div>`; }
  function panel(title,body,action="") { return `<section class="panel"><div class="panel-header"><h3>${title}</h3>${action}</div>${body}</section>`; }
  function bookTable(books) {
    if(!books.length)return `<div class="empty-state"><strong>No books found</strong>Try a different search term or filter.</div>`;
    return `<div class="table-wrap"><table class="data-table"><thead><tr><th>Book details</th><th>Category</th><th>ISBN</th><th>Availability</th><th>Action</th></tr></thead><tbody>${books.map(b=>`<tr><td><div class="book-cell"><div class="book-cover ${b.cover}">▤</div><div><strong>${escapeHTML(b.title)}</strong><small>${escapeHTML(b.author)}</small></div></div></td><td>${escapeHTML(b.category)}</td><td>${escapeHTML(b.isbn)}</td><td>${b.available>0?statusPill("Available"):`<span class="pill overdue">Out of stock</span>`}<small style="display:block;margin-top:5px;color:#8b97a9">${b.available} of ${b.copies} copies</small></td><td>${state.role==="admin"?`<button class="small-action" data-edit-book="${b.id}">Edit</button>`:`<button class="small-action" data-view-book="${b.id}">Details</button>`}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function borrowTable(records,admin=false) {
    if(!records.length)return `<div class="empty-state"><strong>No borrowing records</strong>Borrowing activity will appear here.</div>`;
    return `<div class="table-wrap"><table class="data-table"><thead><tr>${admin?"<th>Student</th>":""}<th>Book</th><th>Issue date</th><th>Due date</th><th>Status</th><th>${admin?"Action":"Fine"}</th></tr></thead><tbody>${records.map(r=>`<tr>${admin?`<td><strong>${escapeHTML(r.userName)}</strong><small style="display:block;margin-top:4px">${escapeHTML(r.userId)}</small></td>`:""}<td><strong>${escapeHTML(r.bookTitle)}</strong><small style="display:block;margin-top:4px">${r.id}</small></td><td>${fmtDate(r.issue)}</td><td>${fmtDate(r.due)}</td><td>${statusPill(r.status)}</td><td>${admin&&r.status!=="Returned"?`<button class="small-action" data-return="${r.id}">Mark returned</button>`:currency(r.fine)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function dashboard() {
    const admin=state.role==="admin";
    const own=state.borrows.filter(b=>b.userId===state.user.id);
    const active=state.borrows.filter(b=>b.status==="Issued"||b.status==="Overdue");
    const totalCopies=state.books.reduce((n,b)=>n+b.copies,0);
    const cards=admin?[stat("Total book titles",state.books.length,"▤"),stat("Total copies",totalCopies,"▣"),stat("Books currently issued",active.length,"⇄"),stat("Registered students",state.users.length,"♙")]:[stat("Books borrowed",own.length,"▤"),stat("Currently issued",own.filter(b=>b.status==="Issued").length,"⇄"),stat("Overdue books",own.filter(b=>b.status==="Overdue").length,"!","Needs attention"),stat("Outstanding fine",currency(own.reduce((n,b)=>n+b.fine,0)),"₹")];
    const recent=admin?state.borrows.slice(0,4):own;
    const activity=recent.length?recent.map(b=>`<div class="activity"><div class="activity-icon">${b.status==="Returned"?"✓":"▤"}</div><div><strong>${escapeHTML(b.bookTitle)}</strong><span>${admin?escapeHTML(b.userName)+" · ":""}${b.status} · Due ${fmtDate(b.due)}</span></div></div>`).join(""):`<div class="empty-state">No recent activity yet.</div>`;
    const quick=admin?[["manage-books","＋","Add a book","Update your catalog"],["issue-return","⇄","Issue / return","Manage transactions"],["materials","▧","Study materials","Upload learning files"],["users","♙","Student directory","View registered users"]]:[["catalog","⌕","Find a book","Search the catalog"],["my-borrows","▤","Borrow history","Review due dates"],["materials","▧","Study materials","Find course notes"],["profile","◉","My profile","Update your details"]];
    return `${heading(`Good ${new Date().getHours()<12?"morning":new Date().getHours()<17?"afternoon":"evening"}, ${escapeHTML(state.user.name.split(" ")[0])} 👋`,"Here is a quick overview of your library activity.",admin?'<button class="btn btn-primary" data-page="manage-books">＋ Add new book</button>':'<button class="btn btn-primary" data-page="catalog">⌕ Search books</button>')}<div class="grid stats-grid">${cards.join("")}</div><div class="grid dashboard-grid"><div>${panel(admin?"Borrowing activity":"Your borrowing history",`<div class="chart-legend"><span><i class="legend-dot"></i>Issued</span><span><i class="legend-dot green"></i>Returned</span></div><div class="bar-chart">${[["Jun",48,33],["Jul",66,45],["Aug",57,72],["Sep",78,51],["Oct",62,37],["Nov",35,28]].map(([m,a,b])=>`<div class="bar-group"><div class="bar" style="height:${a}%"></div><div class="bar alt" style="height:${b}%"></div></div>`).join("")}</div><div class="bar-months"><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span></div>`)}${panel("Recent borrowing",`<div class="activity-list">${activity}</div>`,`<button class="inline-link" data-page="${admin?"issue-return":"my-borrows"}">View all</button>`)}</div><div>${panel("Quick actions",`<div class="quick-actions">${quick.map(([page,icon,title,desc])=>`<button class="quick-action" data-page="${page}"><span>${icon}</span><strong>${title}</strong><small>${desc}</small></button>`).join("")}</div>`)}${panel("Library notice",`<div class="activity"><div class="activity-icon">i</div><div><strong>Keep your borrowing record up to date</strong><span>Please return books by the due date. Overdue items may attract a fine based on library policy.</span></div></div>`)}</div></div>`;
  }
  function catalogPage() {
    const admin=state.role==="admin";
    return `${heading(admin?"Book catalog":"Find your next book","Search the library collection and check availability.",admin?'<button class="btn btn-primary" data-page="manage-books">＋ Add book</button>':"")}<div class="toolbar"><div class="search-wrap"><span>⌕</span><input id="bookSearch" placeholder="Search by title, author, ISBN..." aria-label="Search books"></div><select id="categoryFilter" aria-label="Filter by category"><option value="">All categories</option>${[...new Set(state.books.map(b=>b.category))].map(c=>`<option>${escapeHTML(c)}</option>`).join("")}</select><select id="availabilityFilter" aria-label="Filter availability"><option value="">Any availability</option><option value="available">Available now</option><option value="unavailable">Out of stock</option></select></div><div id="catalogResults">${bookTable(state.books)}</div>`;
  }
  function manageBooks() {
    if(!requireAdmin())return dashboard();
    return `${heading("Manage books","Add new titles or maintain the existing catalog.",'<button class="btn btn-secondary" data-page="catalog">View catalog</button>')}<div class="form-layout"><form id="bookForm" class="form-card" novalidate><h3 id="bookFormTitle">Add a new book</h3><p class="muted">Fields marked * are required.</p><input type="hidden" id="bookId"><div class="form-grid"><div class="span-2"><label for="bookTitle">Book title *</label><input id="bookTitle" required maxlength="120" placeholder="e.g. Operating System Concepts"></div><div><label for="bookAuthor">Author *</label><input id="bookAuthor" required maxlength="100" placeholder="Author name"></div><div><label for="bookCategory">Category *</label><select id="bookCategory" required><option value="">Select category</option><option>Programming</option><option>Computer Science</option><option>Database</option><option>Networking</option><option>Mathematics</option><option>Other</option></select></div><div><label for="bookIsbn">ISBN *</label><input id="bookIsbn" required pattern="[0-9Xx-]{10,17}" placeholder="ISBN-10 or ISBN-13"></div><div><label for="bookCopies">Total copies *</label><input id="bookCopies" type="number" min="1" max="500" required value="1"></div><div class="span-2"><label for="bookYear">Publication year</label><input id="bookYear" type="number" min="1900" max="2026" placeholder="e.g. 2024"></div></div><div class="form-actions"><button class="btn btn-secondary" type="reset" id="resetBook">Clear</button><button class="btn btn-primary" type="submit">Save book</button></div></form><div><div class="helper-card"><h4>Inventory guidance</h4><p>Keep the ISBN unique for each book edition and update the copy count when inventory changes.</p><ul><li>Book title and author are required.</li><li>Available copies cannot exceed total copies.</li><li>Deleting a book with active loans should be blocked by the backend.</li></ul></div><div class="helper-card"><h4>Current catalog</h4><p><strong>${state.books.length}</strong> titles · <strong>${state.books.reduce((n,b)=>n+b.copies,0)}</strong> total copies · <strong>${state.books.reduce((n,b)=>n+b.available,0)}</strong> available copies</p></div></div></div>${panel("Existing inventory",bookTable(state.books))}`;
  }
  function issueReturnPage() {
    if(!requireAdmin())return dashboard();
    return `${heading("Issue / return books","Create a borrowing transaction and record returned books.",'<button class="btn btn-primary" data-open-modal="issue">＋ Issue a book</button>')}${panel("Borrowing transactions",borrowTable(state.borrows,true))}`;
  }
  function myBorrows() {
    const records=state.borrows.filter(b=>b.userId===state.user.id);
    return `${heading("My borrow history","Review current loans, due dates and returned books.")}<div class="grid stats-grid">${stat("Total transactions",records.length,"▤")}${stat("Currently borrowed",records.filter(b=>b.status==="Issued").length,"⇄")}${stat("Overdue",records.filter(b=>b.status==="Overdue").length,"!")}${stat("Total outstanding",currency(records.reduce((n,b)=>n+b.fine,0)),"₹")}</div>${panel("Borrowing history",borrowTable(records))}`;
  }
  function finesPage(admin=false) {
    if(admin&&!requireAdmin())return dashboard();
    const rows=admin?state.fines:state.fines.filter(f=>f.student===state.user.name);
    const total=rows.filter(f=>f.status==="Unpaid").reduce((n,f)=>n+f.amount,0);
    return `${heading(admin?"Manage fines":"My fines",admin?"Review overdue fines and record payment status.":"Check any outstanding library fines.")}<div class="grid stats-grid">${stat("Total fine records",rows.length,"₹")}${stat("Unpaid amount",currency(total),"!","Review balance")}${stat("Paid records",rows.filter(f=>f.status==="Paid").length,"✓")}${stat("Fine per overdue day",currency(5),"▦","Sample policy")}</div>${panel("Fine records",rows.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Student</th><th>Borrow ID</th><th>Reason</th><th>Amount</th><th>Status</th>${admin?"<th>Action</th>":""}</tr></thead><tbody>${rows.map(f=>`<tr><td><strong>${escapeHTML(f.student)}</strong></td><td>${f.borrowId}</td><td>${escapeHTML(f.reason)}</td><td><strong>${currency(f.amount)}</strong></td><td>${statusPill(f.status)}</td>${admin?`<td>${f.status==="Unpaid"?`<button class="small-action" data-paid="${f.id}">Mark paid</button>`:"—"}</td>`:""}</tr>`).join("")}</tbody></table></div>`:`<div class="empty-state"><strong>No fines recorded</strong>You do not have any fine records in this demo account.</div>`)}<div class="fine-total"><span>Outstanding amount</span><strong>${currency(total)}</strong><span style="margin-top:5px">Sample rate: ₹5 per overdue day. Actual rates should be configured by the library.</span></div>`;
  }
  function materialsPage() {
    const admin=state.role==="admin";
    return `${heading("Study materials",admin?"Upload and organize learning resources by academic year and semester.":"Find and download learning materials for your course.",admin?'<button class="btn btn-primary" data-open-modal="material">＋ Add material</button>':"")}<div class="toolbar"><div class="search-wrap"><span>⌕</span><input id="materialSearch" placeholder="Search by title or subject..." aria-label="Search materials"></div><select id="yearFilter"><option value="">All academic years</option>${["I Year","II Year","III Year","IV Year"].map(y=>`<option>${y}</option>`).join("")}</select><select id="semesterFilter"><option value="">All semesters</option>${[1,2,3,4,5,6,7,8].map(n=>`<option>Semester ${n}</option>`).join("")}</select></div><div id="materialsResults" class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px">${materialCards(state.materials)}</div>${admin?`<p class="muted" style="font-size:11px;margin-top:15px">Demo note: material entries are in-memory metadata. File upload and secure download require a backend endpoint.</p>`:""}`;
  }
  function materialCards(items) {
    if(!items.length)return `<div class="empty-state"><strong>No materials found</strong>Try another year, semester or search term.</div>`;
    return items.map(m=>`<div class="material-card"><div class="file-icon">${escapeHTML(m.type)}</div><div><h4>${escapeHTML(m.title)}</h4><p>${escapeHTML(m.subject)} · ${escapeHTML(m.year)} · ${escapeHTML(m.semester)}</p><p style="margin-top:5px">${escapeHTML(m.size)}</p></div><button class="btn btn-secondary btn-small" data-download="${m.id}">Download</button></div>`).join("");
  }
  function usersPage() {
    if(!requireAdmin())return dashboard();
    return `${heading("Manage students","Review student accounts registered with the library.")}<div class="toolbar"><div class="search-wrap"><span>⌕</span><input id="userSearch" placeholder="Search name, email or student ID..." aria-label="Search students"></div></div><div id="usersResults">${usersTable(state.users)}</div>`;
  }
  function usersTable(users) {
    if(!users.length)return `<div class="empty-state"><strong>No students found</strong>Try a different search.</div>`;
    return `<div class="panel"><div class="table-wrap"><table class="data-table"><thead><tr><th>Student</th><th>Student ID</th><th>Department</th><th>Year</th><th>Active loans</th><th>Action</th></tr></thead><tbody>${users.map(u=>`<tr><td><div class="book-cell"><div class="avatar">${initials(u.name)}</div><div><strong>${escapeHTML(u.name)}</strong><small>${escapeHTML(u.email)}</small></div></div></td><td>${u.id}</td><td>${escapeHTML(u.department)}</td><td>${escapeHTML(u.year)}</td><td>${state.borrows.filter(b=>b.userId===u.id&&(b.status==="Issued"||b.status==="Overdue")).length}</td><td><button class="small-action" data-view-user="${u.id}">View</button></td></tr>`).join("")}</tbody></table></div></div>`;
  }
  function profilePage() {
    const u=state.user;
    return `${heading("My profile","View and update your account information.")}<div class="form-card" style="max-width:780px"><div class="profile-head"><div class="profile-avatar">${initials(u.name)}</div><div><h3>${escapeHTML(u.name)}</h3><p>${state.role==="admin"?"Librarian administrator":"Student member"} · ${escapeHTML(u.email)}</p></div></div><form id="profileForm" novalidate><div class="form-grid"><div><label for="profileName">Full name *</label><input id="profileName" required maxlength="80" value="${escapeHTML(u.name)}"></div><div><label for="profileEmail">Email address *</label><input id="profileEmail" type="email" required value="${escapeHTML(u.email)}"></div><div><label for="profileDepartment">Department</label><input id="profileDepartment" value="${escapeHTML(u.department||"")}"></div><div><label for="profileYear">Academic year</label><select id="profileYear"><option value="">Select year</option>${["I Year","II Year","III Year","IV Year"].map(y=>`<option ${u.year===y?"selected":""}>${y}</option>`).join("")}</select></div></div><div class="form-actions"><button class="btn btn-primary" type="submit">Save changes</button></div></form></div>`;
  }
  function contactPage() {
    const admin=state.role==="admin";
    if(admin)return `${heading("Contact messages","Messages submitted by students through the contact form.")}${panel("Inbox",state.contacts.length?`<div class="activity-list">${state.contacts.map(m=>`<div class="activity"><div class="activity-icon">✉</div><div><strong>${escapeHTML(m.subject)} · ${escapeHTML(m.name)}</strong><span>${escapeHTML(m.email)} · ${escapeHTML(m.message)}</span></div></div>`).join("")}</div>`:`<div class="empty-state"><strong>Your inbox is clear</strong>Contact form submissions will appear here.</div>`)}`;
    return `${heading("Contact the library","Have a question about books, borrowing or study materials? Send us a message.")}<div class="grid contact-grid"><form id="contactForm" class="form-card" novalidate><h3>Send a message</h3><label for="contactName">Your name *</label><input id="contactName" required maxlength="80" value="${escapeHTML(state.user.name)}"><label for="contactEmail">Email address *</label><input id="contactEmail" type="email" required value="${escapeHTML(state.user.email)}"><label for="contactSubject">Subject *</label><select id="contactSubject" required><option value="">Choose a subject</option><option>Book availability</option><option>Borrowing and returns</option><option>Fine query</option><option>Study materials</option><option>Other</option></select><label for="contactMessage">Message *</label><textarea id="contactMessage" required minlength="10" maxlength="1000" rows="5" placeholder="Tell us how we can help (at least 10 characters)..."></textarea><div class="form-actions"><button class="btn btn-primary" type="submit">Send message</button></div></form><div class="form-card"><h3>Library information</h3><p class="muted">Visit or contact the library team during working hours.</p><div class="contact-method"><div class="stat-icon">⌖</div><div><strong>Location</strong><p>Central Library, College Campus</p></div></div><div class="contact-method"><div class="stat-icon">◷</div><div><strong>Opening hours</strong><p>Monday – Friday · 9:00 AM – 5:00 PM</p></div></div><div class="contact-method"><div class="stat-icon">✉</div><div><strong>Email</strong><p>library@college.edu</p></div></div></div></div>`;
  }
  function renderPage() {
    const root=$("#pageRoot");
    const pages={dashboard,catalog:catalogPage,"manage-books":manageBooks,"issue-return":issueReturnPage,"my-borrows":myBorrows,fines:()=>finesPage(false),"admin-fines":()=>finesPage(true),materials:materialsPage,users:usersPage,profile:profilePage,contact:contactPage};
    root.innerHTML=(pages[state.page]||dashboard)();
  }
  function openModal(kind, data=null) {
    let title="",body="",submitText="Save";
    if(kind==="issue"){
      title="Issue a book";
      body=`<form id="issueForm" novalidate><label for="issueStudent">Student *</label><select id="issueStudent" required><option value="">Select student</option>${state.users.map(u=>`<option value="${u.id}">${escapeHTML(u.name)} (${u.id})</option>`).join("")}</select><label for="issueBook">Book *</label><select id="issueBook" required><option value="">Select available book</option>${state.books.filter(b=>b.available>0).map(b=>`<option value="${b.id}">${escapeHTML(b.title)} — ${b.available} available</option>`).join("")}</select><label for="issueDue">Due date *</label><input type="date" id="issueDue" required min="${today()}" value="${new Date(Date.now()+14*86400000).toISOString().slice(0,10)}"></form>`;submitText="Issue book";
    } else if(kind==="material") {
      title="Add study material";
      body=`<form id="materialForm" novalidate><label for="matTitle">Material title *</label><input id="matTitle" required maxlength="120" placeholder="e.g. Semester 4 DBMS Notes"><label for="matSubject">Subject *</label><input id="matSubject" required maxlength="80" placeholder="Subject name"><div class="form-grid"><div><label for="matYear">Academic year *</label><select id="matYear" required><option value="">Select year</option>${["I Year","II Year","III Year","IV Year"].map(y=>`<option>${y}</option>`).join("")}</select></div><div><label for="matSemester">Semester *</label><select id="matSemester" required><option value="">Select semester</option>${[1,2,3,4,5,6,7,8].map(n=>`<option>Semester ${n}</option>`).join("")}</select></div></div><label for="matFile">Material file (PDF, DOCX, PPTX) *</label><input type="file" id="matFile" accept=".pdf,.doc,.docx,.ppt,.pptx" required><small class="muted">Demo only: file metadata is recorded in the current page session.</small></form>`;submitText="Add material";
    } else if(kind==="book-details") {
      title=data.title; body=`<div class="book-cell" style="margin-bottom:18px"><div class="book-cover ${data.cover}" style="height:70px;width:55px">▤</div><div><strong>${escapeHTML(data.author)}</strong><small>${escapeHTML(data.category)}</small></div></div><p><strong>Book ID:</strong> ${data.id}</p><p><strong>ISBN:</strong> ${escapeHTML(data.isbn)}</p><p><strong>Publication year:</strong> ${escapeHTML(data.year||"—")}</p><p><strong>Availability:</strong> ${data.available} of ${data.copies} copies</p>${data.available?'<p class="muted">Please contact the librarian to request an issue. Online reservation is not enabled in this frontend demo.</p>':'<p class="muted">All copies are currently issued. Please check again later.</p>'}`;submitText="Close";
    } else if(kind==="user-details") {
      title=data.name;const loans=state.borrows.filter(b=>b.userId===data.id);
      body=`<p><strong>Student ID:</strong> ${data.id}</p><p><strong>Email:</strong> ${escapeHTML(data.email)}</p><p><strong>Department:</strong> ${escapeHTML(data.department)}</p><p><strong>Academic year:</strong> ${escapeHTML(data.year)}</p><p><strong>Borrowing records:</strong> ${loans.length}</p>`;submitText="Close";
    }
    const modal=document.createElement("div");modal.className="modal-backdrop";modal.id="activeModal";
    modal.innerHTML=`<section class="modal" role="dialog" aria-modal="true" aria-label="${escapeHTML(title)}"><div class="modal-header"><h3>${escapeHTML(title)}</h3><button class="close-modal" type="button" aria-label="Close">×</button></div><div class="modal-body">${body}</div><div class="modal-actions"><button class="btn btn-secondary close-modal" type="button">Cancel</button><button class="btn btn-primary" id="modalSubmit" type="button">${submitText}</button></div></section>`;
    document.body.appendChild(modal);
    $$(".close-modal",modal).forEach(b=>b.addEventListener("click",()=>modal.remove()));
    modal.addEventListener("click",e=>{if(e.target===modal)modal.remove();});
    $("#modalSubmit",modal).addEventListener("click",()=> {
      if(kind==="book-details"||kind==="user-details"){modal.remove();return;}
      if(kind==="issue") {
        const form=$("#issueForm",modal); if(!form.reportValidity())return;
        const student=state.users.find(u=>u.id===$("#issueStudent",modal).value),book=state.books.find(b=>b.id===$("#issueBook",modal).value);
        if(!student||!book||book.available<1){toast("Selected book is no longer available.",true);return;}
        const due=$("#issueDue",modal).value;if(due<today()){toast("Due date cannot be in the past.",true);return;}
        const id="BR-"+(505+state.borrows.length);
        state.borrows.unshift({id,userId:student.id,userName:student.name,bookId:book.id,bookTitle:book.title,issue:today(),due,returned:"",status:"Issued",fine:0});book.available--;modal.remove();navigate("issue-return");toast("Book issue recorded in demo data.");
      }
      if(kind==="material") {
        const form=$("#materialForm",modal);if(!form.reportValidity())return;
        const file=$("#matFile",modal).files[0];if(!file)return;
        if(file.size>10*1024*1024){toast("File must be 10 MB or smaller.",true);return;}
        const ext=file.name.split(".").pop().toLowerCase();if(!["pdf","doc","docx","ppt","pptx"].includes(ext)){toast("Unsupported file type.",true);return;}
        state.materials.unshift({id:"MAT-"+String(state.materials.length+1).padStart(2,"0"),title:$("#matTitle",modal).value.trim(),subject:$("#matSubject",modal).value.trim(),year:$("#matYear",modal).value,semester:$("#matSemester",modal).value,type:ext.toUpperCase(),size:file.size>1024*1024?(file.size/1024/1024).toFixed(1)+" MB":Math.max(1,Math.round(file.size/1024))+" KB",fileName:file.name});
        modal.remove();navigate("materials");toast("Material metadata added for this session. File is not uploaded to a server.");
      }
    });
  }
  function updateCatalog() {
    const q=($("#bookSearch")?.value||"").trim().toLowerCase(),cat=$("#categoryFilter")?.value||"",avail=$("#availabilityFilter")?.value||"";
    const filtered=state.books.filter(b=>(`${b.title} ${b.author} ${b.isbn} ${b.category}`.toLowerCase().includes(q))&&(!cat||b.category===cat)&&(!avail||(avail==="available"?b.available>0:b.available===0)));
    $("#catalogResults").innerHTML=bookTable(filtered);
  }
  function updateMaterials() {
    const q=($("#materialSearch")?.value||"").toLowerCase(),year=$("#yearFilter")?.value||"",sem=$("#semesterFilter")?.value||"";
    $("#materialsResults").innerHTML=materialCards(state.materials.filter(m=>(m.title+" "+m.subject).toLowerCase().includes(q)&&(!year||m.year===year)&&(!sem||m.semester===sem)));
  }
  function resetBookForm() { const f=$("#bookForm");if(!f)return;f.reset();$("#bookId").value="";$("#bookFormTitle").textContent="Add a new book";$("#bookCopies").value=1; }
  function editBook(id) {
    if(!requireAdmin())return;const b=state.books.find(x=>x.id===id);if(!b)return;
    navigate("manage-books");$("#bookId").value=b.id;$("#bookTitle").value=b.title;$("#bookAuthor").value=b.author;$("#bookCategory").value=b.category;$("#bookIsbn").value=b.isbn;$("#bookCopies").value=b.copies;$("#bookYear").value=b.year;$("#bookFormTitle").textContent="Update book details";$("#bookTitle").focus();window.scrollTo({top:0,behavior:"smooth"});
  }
  $("#loginForm").addEventListener("submit",e=>{
    e.preventDefault();$("#emailError").textContent="";$("#passwordError").textContent="";
    const email=$("#loginEmail").value.trim(),password=$("#loginPassword").value;
    let ok=true;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ $("#emailError").textContent="Enter a valid email address.";ok=false;}
    if(password.length<6){$("#passwordError").textContent="Password must be at least 6 characters.";ok=false;}
    if(!ok)return;
    const existing=state.registeredUsers.find(u=>u.email.toLowerCase()===email.toLowerCase()&&u.role===state.role);
    const studentMatch=state.users.find(u=>u.email.toLowerCase()===email.toLowerCase());
    const name=existing?.name||studentMatch?.name||(state.role==="admin"?"Library Admin":email.split("@")[0].replace(/[._-]/g," ").replace(/\b\w/g,c=>c.toUpperCase()));
    state.user={id:studentMatch?.id||existing?.id||(state.role==="admin"?"LIB-001":"STU-DEMO"),name,email,department:studentMatch?.department||"",year:studentMatch?.year||"",role:state.role};
    showApp();toast(`Welcome, ${name}. Demo session started.`);
  });
  $$(".role-option").forEach(b=>b.addEventListener("click",()=>{state.role=b.dataset.role;$$(".role-option").forEach(x=>x.classList.toggle("active",x===b));$("#authTitle").textContent=state.role==="admin"?"Librarian sign in":"Sign in to your account";$("#authSubtitle").textContent=state.role==="admin"?"Manage books, borrowing and learning materials.":"Enter your details to continue.";$("#registerPrompt").classList.toggle("hidden",state.role==="admin");}));
  $("#togglePassword").addEventListener("click",()=>{const p=$("#loginPassword");p.type=p.type==="password"?"text":"password";$("#togglePassword").textContent=p.type==="password"?"Show":"Hide";});
  $("#showRegister").addEventListener("click",()=>{
    const modal=document.createElement("div");modal.className="modal-backdrop";modal.innerHTML=`<section class="modal" role="dialog" aria-modal="true" aria-label="Create account"><div class="modal-header"><h3>Create a student account</h3><button class="close-modal" type="button">×</button></div><div class="modal-body"><form id="registerForm" novalidate><label for="regName">Full name *</label><input id="regName" required maxlength="80" placeholder="Your full name"><label for="regEmail">College email *</label><input id="regEmail" type="email" required placeholder="you@college.edu"><label for="regPassword">Password *</label><input id="regPassword" type="password" required minlength="6" placeholder="At least 6 characters"><label for="regDepartment">Department</label><input id="regDepartment" placeholder="e.g. Computer Science"><label for="regYear">Academic year</label><select id="regYear"><option value="">Select year</option>${["I Year","II Year","III Year","IV Year"].map(y=>`<option>${y}</option>`).join("")}</select></form></div><div class="modal-actions"><button class="btn btn-secondary close-modal" type="button">Cancel</button><button class="btn btn-primary" id="registerSubmit" type="button">Create account</button></div></section>`;document.body.appendChild(modal);
    $$(".close-modal",modal).forEach(b=>b.addEventListener("click",()=>modal.remove()));
    $("#registerSubmit",modal).addEventListener("click",()=>{
      const f=$("#registerForm",modal);if(!f.reportValidity())return;const email=$("#regEmail",modal).value.trim();
      if(state.users.some(u=>u.email.toLowerCase()===email.toLowerCase())||state.registeredUsers.some(u=>u.email.toLowerCase()===email.toLowerCase())){toast("An account with this email already exists.",true);return;}
      const u={id:"STU-"+String(2404+state.registeredUsers.length),name:$("#regName",modal).value.trim(),email,department:$("#regDepartment",modal).value.trim(),year:$("#regYear",modal).value,role:"student"};
      state.registeredUsers.push({...u,password:$("#regPassword",modal).value});state.users.push(u);modal.remove();$("#loginEmail").value=email;$("#loginPassword").value="";toast("Demo account created. Sign in with your email and password.");
    });
  });
  $("#logoutButton").addEventListener("click",()=>{state.user=null;showAuth();$("#loginPassword").value="";toast("You have signed out.");});
  $("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
  document.addEventListener("click",e=>{
    const page=e.target.closest("[data-page]");if(page){navigate(page.dataset.page);return;}
    const view=e.target.closest("[data-view-book]");if(view){const b=state.books.find(x=>x.id===view.dataset.viewBook);if(b)openModal("book-details",b);return;}
    const edit=e.target.closest("[data-edit-book]");if(edit){editBook(edit.dataset.editBook);return;}
    const ret=e.target.closest("[data-return]");if(ret){if(!requireAdmin())return;const r=state.borrows.find(b=>b.id===ret.dataset.return);if(r&&r.status!=="Returned"){r.status="Returned";r.returned=today();const b=state.books.find(x=>x.id===r.bookId);if(b)b.available=Math.min(b.copies,b.available+1);const fine=state.fines.find(f=>f.borrowId===r.id);if(r.fine>0&&!fine)state.fines.push({id:"FN-"+(201+state.fines.length),borrowId:r.id,student:r.userName,amount:r.fine,status:"Unpaid",reason:"Overdue return"});navigate("issue-return");toast("Return recorded in demo data.");}return;}
    const paid=e.target.closest("[data-paid]");if(paid){if(!requireAdmin())return;const f=state.fines.find(x=>x.id===paid.dataset.paid);if(f)f.status="Paid";renderPage();toast("Fine marked as paid in demo data.");return;}
    const dl=e.target.closest("[data-download]");if(dl){const m=state.materials.find(x=>x.id===dl.dataset.download);toast(m?.fileName?`Original file "${m.fileName}" is not stored in this demo.`:"No downloadable file is attached. Connect a backend file-storage endpoint.",true);return;}
    const usr=e.target.closest("[data-view-user]");if(usr){const u=state.users.find(x=>x.id===usr.dataset.viewUser);if(u)openModal("user-details",u);return;}
    const open=e.target.closest("[data-open-modal]");if(open){if(state.role!=="admin"){toast("Admin permission required.",true);return;}openModal(open.dataset.openModal);return;}
  });
  document.addEventListener("input",e=>{
    if(e.target.id==="bookSearch"||e.target.id==="categoryFilter"||e.target.id==="availabilityFilter")updateCatalog();
    if(e.target.id==="materialSearch"||e.target.id==="yearFilter"||e.target.id==="semesterFilter")updateMaterials();
    if(e.target.id==="userSearch")$("#usersResults").innerHTML=usersTable(state.users.filter(u=>(u.name+" "+u.email+" "+u.id).toLowerCase().includes(e.target.value.toLowerCase())));
  });
  document.addEventListener("change",e=>{
    if(["categoryFilter","availabilityFilter"].includes(e.target.id))updateCatalog();
    if(["yearFilter","semesterFilter"].includes(e.target.id))updateMaterials();
  });
  document.addEventListener("submit",e=>{
    if(e.target.id==="bookForm"){
      e.preventDefault();if(!requireAdmin())return;if(!e.target.reportValidity())return;
      const id=$("#bookId").value,title=$("#bookTitle").value.trim(),author=$("#bookAuthor").value.trim(),isbn=$("#bookIsbn").value.trim();
      if(state.books.some(b=>b.isbn.toLowerCase()===isbn.toLowerCase()&&b.id!==id)){toast("A book with this ISBN already exists.",true);return;}
      const copies=Number($("#bookCopies").value);if(!Number.isInteger(copies)||copies<1){toast("Total copies must be a positive whole number.",true);return;}
      if(id){const b=state.books.find(x=>x.id===id);const issued=b.copies-b.available;if(copies<issued){toast("Total copies cannot be less than the number currently issued.",true);return;}b.title=title;b.author=author;b.category=$("#bookCategory").value;b.isbn=isbn;b.copies=copies;b.available=copies-issued;b.year=$("#bookYear").value;toast("Book updated in demo data.");}
      else {state.books.unshift({id:"BK-"+(1007+state.books.length),title,author,category:$("#bookCategory").value,isbn,copies,available:copies,cover:["blue","green","gold","pink","purple"][state.books.length%5],year:$("#bookYear").value});toast("Book added to demo catalog.");}
      navigate("manage-books");
    }
    if(e.target.id==="profileForm"){
      e.preventDefault();if(!e.target.reportValidity())return;const email=$("#profileEmail").value.trim();
      if([...state.users,...state.registeredUsers].some(u=>u.email.toLowerCase()===email.toLowerCase()&&u.id!==state.user.id)){toast("That email is already associated with another account.",true);return;}
      state.user.name=$("#profileName").value.trim();state.user.email=email;state.user.department=$("#profileDepartment").value.trim();state.user.year=$("#profileYear").value;$("#sideName").textContent=state.user.name;$("#sideAvatar").textContent=initials(state.user.name);$("#topAvatar").textContent=initials(state.user.name);renderPage();toast("Profile updated for this demo session.");
    }
    if(e.target.id==="contactForm"){
      e.preventDefault();if(!e.target.reportValidity())return;state.contacts.unshift({name:$("#contactName").value.trim(),email:$("#contactEmail").value.trim(),subject:$("#contactSubject").value,message:$("#contactMessage").value.trim()});e.target.reset();$("#contactName").value=state.user.name;$("#contactEmail").value=state.user.email;toast("Message saved in demo inbox. No email was sent.");
    }
  });
  document.addEventListener("reset",e=>{if(e.target.id==="bookForm")setTimeout(resetBookForm,0);});
  showAuth();
})();