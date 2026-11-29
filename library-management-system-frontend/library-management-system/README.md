# Campus Library Management System — Frontend Demo

A responsive, college-project-style Library Management System UI built with plain HTML, CSS, and JavaScript. It includes student and librarian views, sample data, client-side validation, and interactive demo workflows.

## Included features

### Student
- Login screen and student registration modal
- Search and filter book catalog by title, author, ISBN, category, and availability
- Book detail modal
- Borrow history with issue date, due date, status, and fine
- Check fines
- Search study materials by academic year and semester
- Profile editing
- Contact form

### Librarian Admin
- Admin login role selection
- Dashboard and sample statistics
- Add and update books with required-field, ISBN-format, duplicate-ISBN, and copy-count checks
- Issue books to students and set a due date
- Mark a book as returned and update availability
- Manage fines and mark fines paid
- Add study-material metadata and validate file type/size
- View student records and contact messages

## Run locally

1. Download and extract the ZIP.
2. Open the `library-management-system` folder.
3. Double-click `index.html`, or use VS Code with the Live Server extension.
4. Choose **Student** or **Librarian Admin** on the login screen.
5. Enter any valid email address and a password of at least six characters.

No package installation or build step is required.

## Important: frontend-only limitations

This is a UI prototype. It uses in-memory sample data, so changes reset when the page is refreshed. The login form demonstrates client-side validation and role-based navigation only; it is **not secure authentication**. It does not connect to Flask or MySQL. The material upload control records metadata in the current page session but does not upload or persist the file. The download buttons show an integration message because actual files are not included.

Do not deploy this demo as a real library system without a backend, authorization checks, persistent storage, and secure file handling.

## Suggested Flask + MySQL integration

Suggested project structure when you add the backend:

```text
library-management-system/
├── frontend/
│   ├── index.html
│   ├── css/styles.css
│   └── js/app.js
└── backend/
    ├── app.py
    ├── config.py
    ├── requirements.txt
    ├── routes/
    │   ├── auth.py
    │   ├── books.py
    │   ├── borrowing.py
    │   ├── fines.py
    │   ├── materials.py
    │   └── users.py
    └── schema.sql
```

Recommended API routes:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a student |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/logout` | End the session |
| GET | `/api/books` | Search/filter catalog |
| POST | `/api/books` | Add a book (admin only) |
| PUT | `/api/books/<id>` | Update a book (admin only) |
| DELETE | `/api/books/<id>` | Delete a book (admin only) |
| POST | `/api/borrowings` | Issue a book (admin only) |
| PATCH | `/api/borrowings/<id>/return` | Record a return (admin only) |
| GET | `/api/borrowings/me` | Current student's borrow history |
| GET | `/api/fines/me` | Current student's fines |
| PATCH | `/api/fines/<id>` | Update payment status (admin only) |
| GET | `/api/materials` | Filter study materials |
| POST | `/api/materials` | Upload material (admin only) |
| GET | `/api/materials/<id>/download` | Authorized material download |
| GET | `/api/users` | List students (admin only) |
| POST | `/api/contact` | Submit a contact message |

### Backend security requirements

- Store passwords with a secure password-hashing function; never store plaintext passwords.
- Enforce roles on every protected Flask route. Hiding UI controls is not authorization.
- Use parameterized SQL queries or an ORM.
- Use secure session cookies or a carefully designed token flow; enable CSRF protection for cookie-based sessions.
- Validate input on the server, not just in JavaScript.
- Use database transactions for book issue/return and stock updates.
- Validate uploaded file type, size, and content; store files outside public static directories and authorize downloads.
- Configure secrets through environment variables, not source code.
- Use HTTPS in production.

## Fine calculation rule (sample)

The demo displays a sample policy of ₹5 per overdue day. A real backend should calculate the fine from the configured policy and actual return date, avoid double-charging, and store fine/payment records in MySQL.

## Files

- `index.html` — page layout and authentication shell
- `css/styles.css` — responsive styles
- `js/app.js` — demo data, UI navigation, validation, and interactions
