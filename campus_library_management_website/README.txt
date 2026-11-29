# Campus Library Management Website

## Files
- `index.html` — page structure
- `styles.css` — responsive styling
- `app.js` — interactions and browser-side data handling

## Run it
1. Extract the ZIP file.
2. Keep all three files in the same folder.
3. Double-click `index.html` to open it in a modern browser. No server or installation is needed.

## Demo logins
- Librarian admin: `admin@library.com` / `admin123`
- Student: `student@college.com` / `student123`

## Included features
- 50 starter book titles; add/edit/delete books, with a 50-title limit.
- Search by title, author, category, and ISBN; category and availability filters.
- Student registration, login, profile updates, and password changes.
- Admin issue/return workflow with configurable overdue fine per day.
- Borrow history with issue date, due date, return status, and live overdue fine calculation.
- Year/semester study material filters and admin upload/download (files up to 2 MB).
- Data saved to browser `localStorage`.

## Important limitations
This is a working frontend prototype for learning/demo use. It stores account passwords and records in the browser and does not provide secure authentication, server-side validation, shared multi-device data, or backups. Do not use real personal data or deploy it as a production library system without adding a backend/database and proper authentication. The fine is calculated for unreturned overdue books; returned loans show as closed and their fine is no longer outstanding.
