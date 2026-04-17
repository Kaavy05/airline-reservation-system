# ✈ ABC Airlines Reservation System
## Full Stack Project — React + Node.js + Oracle DB

---

## 📁 Project Structure

```
airline/
├── backend/
│   ├── db/
│   │   ├── connection.js   ← Oracle pool setup
│   │   └── setup.sql       ← Run this once in Oracle to create tables + seed data
│   ├── routes/
│   │   ├── airports.js
│   │   ├── planes.js
│   │   ├── passengers.js
│   │   ├── flights.js
│   │   ├── reservations.js
│   │   ├── employees.js
│   │   ├── staff.js
│   │   └── dashboard.js
│   ├── server.js           ← Main Express server
│   ├── package.json
│   └── .env                ← YOUR DATABASE CREDENTIALS GO HERE
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── api/index.js    ← All API calls
    │   ├── pages/          ← One file per page
    │   ├── App.js          ← Router + sidebar
    │   ├── index.js
    │   └── index.css       ← All styles
    └── package.json
```

---

## 🚀 STEP-BY-STEP SETUP

### STEP 1 — Install Node.js
Download from https://nodejs.org (choose LTS version).
After installing, open a terminal and verify:
```
node --version    ← should print v18.x.x or higher
npm --version     ← should print 9.x.x or higher
```

---

### STEP 2 — Set up Oracle Database

You have two options:

**Option A — Oracle Free Tier (Cloud, recommended)**
1. Go to https://www.oracle.com/cloud/free and sign up
2. Create an "Autonomous Database" (free)
3. Download the Wallet (connection credentials)
4. Note your username (usually ADMIN) and the password you set

**Option B — Oracle XE (Local)**
1. Download Oracle XE from https://www.oracle.com/database/technologies/xe-downloads.html
2. Install it and note the password you set for SYSTEM/SYS
3. Your connect string will be: `localhost:1521/XEPDB1`

---

### STEP 3 — Run the SQL Setup Script

Open Oracle SQL Developer (free download from Oracle) or SQLcl.

Connect to your database, then open `backend/db/setup.sql` and run it.

This will:
- Create all 7 tables (AIRPORT, PLANE, PASSENGER, EMPLOYEE, AIRLINE_STAFF, FLIGHT, RESERVATION)
- Create sequences and triggers for auto-incrementing IDs
- Insert sample data (5 airports, 4 planes, 6 passengers, 3 employees, 3 staff, 8 flights, 8 reservations)

✅ You should see "Commit complete" at the end.

---

### STEP 4 — Configure Backend (.env file)

Open `backend/.env` and fill in your Oracle credentials:

**For Oracle XE (local):**
```
DB_USER=system
DB_PASSWORD=your_password_here
DB_CONNECT_STRING=localhost:1521/XEPDB1
PORT=5000
```

**For Oracle Cloud (Autonomous DB with wallet):**
```
DB_USER=ADMIN
DB_PASSWORD=your_password_here
DB_CONNECT_STRING=(description=(retry_count=20)(retry_delay=3)(address=(protocol=tcps)(port=1521)(host=YOUR_HOST.oraclecloud.com))(connect_data=(service_name=YOUR_SERVICE_NAME_low.adb.oraclecloud.com))(security=(ssl_server_dn_match=yes)))
PORT=5000
```
The connect string is inside the wallet's `tnsnames.ora` file.

---

### STEP 5 — Install & Start the Backend

Open a terminal (Command Prompt or PowerShell on Windows, Terminal on Mac/Linux):

```bash
cd airline/backend
npm install
npm run dev
```

You should see:
```
✅ Oracle DB connection pool created successfully
🚀 Server running at http://localhost:5000
```

Test it by opening http://localhost:5000/api/health in your browser.
You should see: `{"status":"ok","message":"ABC Airlines API is running"}`

---

### STEP 6 — Install & Start the Frontend

Open a **second terminal window** (keep the backend running):

```bash
cd airline/frontend
npm install
npm start
```

Your browser will automatically open http://localhost:3000

---

### STEP 7 — Use the Application!

The website has 8 sections in the left sidebar:

| Page | What you can do |
|------|----------------|
| Dashboard | See stats, recent bookings, revenue |
| Flights | Search flights, add new flights, delete |
| Reservations | Book a flight, cancel, filter by status |
| Passengers | Register passengers, search, delete |
| Airports | Add/delete airports |
| Aircraft Fleet | Add/delete planes |
| Employees | Add employees assigned to airports |
| Airline Staff | Add booking agents |

---

## ❓ Common Errors & Fixes

**"Cannot connect to Oracle"**
- Double-check .env credentials
- Make sure Oracle is running (for local XE: check Windows Services)
- For Cloud: make sure your wallet path is correct in connection.js

**"Module not found"**
- Run `npm install` again in both backend and frontend folders

**"Port 5000 already in use"**
- Change PORT=5001 in .env and restart backend

**"CORS error" in browser**
- Make sure backend is running on port 5000
- The frontend package.json has `"proxy": "http://localhost:5000"` which handles this

**Oracle ORA-01017: invalid username/password**
- Your DB_USER or DB_PASSWORD in .env is wrong

---

## 🔑 API Endpoints Reference

| Method | URL | What it does |
|--------|-----|-------------|
| GET | /api/health | Check if server is running |
| GET | /api/dashboard/stats | Get all statistics |
| GET | /api/flights | List all flights |
| GET | /api/flights/search?from=Delhi&to=Mumbai | Search flights |
| POST | /api/flights | Add new flight |
| DELETE | /api/flights/:id | Delete flight |
| GET | /api/reservations | List all reservations |
| POST | /api/reservations | Book a flight |
| PATCH | /api/reservations/:id/cancel | Cancel reservation |
| GET | /api/passengers | List passengers |
| POST | /api/passengers | Add passenger |
| GET | /api/airports | List airports |
| POST | /api/airports | Add airport |
| GET | /api/planes | List planes |
| POST | /api/planes | Add plane |
| GET | /api/employees | List employees |
| POST | /api/employees | Add employee |
| GET | /api/staff | List airline staff |
| POST | /api/staff | Add staff |
