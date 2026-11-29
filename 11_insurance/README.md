# InsureEasy — Online Insurance Management (UI/UX Prototype)

A front-end prototype written in plain HTML, CSS and JavaScript. Open `index.html` in a browser. It needs no server or build step.
All data is saved in the browser's `localStorage`, so every action you take (approving agents, adding customers, paying premiums, sending SMS) is kept between page reloads.

## Pages

| File | Who | What it covers |
|---|---|---|
| `index.html` | Public | Landing page, policy comparison (Health / Auto / Home), features, role overview |
| `login.html` | All | One login page with Customer / Agent / Admin tabs |
| `register.html` | Agent | Agent sign-up. New accounts start as **pending** until the admin approves them |
| `admin.html` | Admin | Dashboard, **Approve agent logins**, **View all agent details** (with customers, policies and commission) |
| `agent.html` | Agent | Dashboard with due-premium alerts and commission, **Create / manage customers**, **Manage policy details**, **Send SMS alerts** (templates, phone preview, bulk "send all due reminders", sent log) |
| `user.html` | Policyholder | Dashboard, **Manage policy details** (nominee, mobile, auto-debit), pay premiums, file claims, **SMS alert inbox** |

## Demo logins

| Role | Username / Email | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Agent | `ravi@insureeasy.com` | `agent123` |
| Agent (pending: approve it as admin first) | `karthik@insureeasy.com` | `agent123` |
| Customer | `priya@mail.com` | `user123` |

Use **"Reset demo data"** at the bottom of the login page to restore the sample data.

## Structure

```
css/style.css   design system (colour tokens, components, responsive layout)
js/core.js      icons, data store (localStorage), session, helpers (modal, toast, SMS templates)
*.html          pages; each page's own logic is inline at the bottom
```
