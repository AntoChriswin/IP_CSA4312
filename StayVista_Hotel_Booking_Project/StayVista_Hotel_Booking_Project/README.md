# StayVista Hotel Booking Website

A simple, responsive hotel booking college project built with **HTML, CSS, and vanilla JavaScript**. It does not use MySQL, SQL, Flask, PHP, or any backend server.

## Features

### Guest
- Register, sign in, and edit profile
- Search room availability by check-in/check-out dates and guest count
- Book one or more rooms and see a simulated booking confirmation
- View booking history
- Modify or cancel bookings until **3 days before check-in**
- Submit a room review and rating
- Browse room types, contact information, FAQs, local travel guide, About, and Privacy Policy

### Administrator
- Demo admin sign-in
- Change room quantities and nightly prices for all four room types
- View, edit, and cancel any booking
- Edit guest account details
- Edit About, Contact, Local Guide, FAQ, and Privacy Policy text

## Run it

1. Extract the ZIP file.
2. Open `index.html` in Chrome, Edge, or Firefox.
3. For the smoothest experience, use VS Code and the **Live Server** extension, then select **Open with Live Server**.

No package installation or database setup is needed.

## Demo administrator credentials

- Username: `admin`
- Password: `admin123`

Guest accounts can be created from the Sign in button.

## How storage works

The app stores data in your browser's `localStorage`. This means:
- Data remains in the same browser on the same device after refresh.
- It does not sync between devices or browsers.
- Clearing site/browser data removes the demo accounts and bookings.
- This is not secure authentication; passwords are stored locally for demonstration only.

Use fake/demo credentials only.

## Important demo limitations

- HTML and CSS provide the structure and styling; **JavaScript is required** for localStorage, login state, availability calculations, booking rules, and admin interactions.
- Payment processing is simulated. No payment gateway or actual charge is made.
- Confirmation emails are not sent because there is no backend/email service.
- This is a front-end college demonstration, not a production booking platform.
- Room photos load from Unsplash and require an internet connection. If offline, the cards still work but remote photos may not appear.

## Reset the demo

Open browser developer tools → Application/Storage → Local Storage and remove the key `stayvista_demo_v1`, then refresh. This resets the local demo data.
