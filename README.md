# ⛳ Golf Charity Platform

A premium, MERN-stack subscription platform where golf enthusiasts can play, track their scores, and win big—all while driving measurable charitable impact.

## 🌟 Overview

The **Golf Charity Platform** is designed to bridge the gap between competitive golf and humanitarian giving. By subscribing, players gain entry into monthly prize draws based on their Stableford scores, with a portion of every subscription fee going directly to a charity of their choosing.

### 🎨 Design System
The platform follows a strict **Premium Dark Green** aesthetic:
- **Background:** `#0a0f0a` (Near-black with a subtle forest tint)
- **Primary Accent:** `#16a34a` (Deep vibrant green)
- **Secondary Accent:** `#22c55e` (Highlight green)
- **Prize Elements:** `#fbbf24` (Gold)
- **Visuals:** Pure CSS animations, Glassmorphism navbars, and Aceternity UI scroll effects. **Zero golf clichés.**

---

## 🚀 Core Features

### 🌍 Public Visitors
- **Immersive Landing Page:** Experience high-fidelity scroll animations and live-updating prize pool counters.
- **Charity Transparency:** Explore the full directory of partner charities and their impact.
- **How It Works:** Understand the 3-step lifecycle: *Subscribe → Play → Win & Give.*

### 🏌️ Registered Subscribers
- **Mock Payment Gateway:** A seamless, internal 2-step subscription flow (Monthly/Yearly) with no external Stripe dependency.
- **Score Management:** Enter and track your last 5 Stableford scores as draw entries.
- **Charity Affinity:** Select and manage which global cause your subscription supports.
- **Winnings & Proof:** View prize history and upload documentation (ID/Scorecards) for winner verification.

### 👑 Administrators
- **Command Center:** Global analytics and user management.
- **Draw Engine:** Run cryptographically secure or variance-optimized (algorithmic) monthly draws.
- **Winner Verification:** Review submitted proof from winners and approve payouts.
- **Charity Management:** Full CRUD capabilities for adding and featuring charity partners.

---

## 🛠️ Tech Stack

**Frontend:**
- React 19 + Vite
- Tailwind CSS (Premium Dark Theme)
- Framer Motion & Aceternity UI
- Lucide React (Iconography)
- Axios (API Client)

**Backend:**
- Node.js & Express
- MongoDB + Mongoose
- JSON Web Tokens (JWT) & BcryptJS
- Multer (File Uploads)
- Helmet & CORS (Security)

---

## ⚙️ Setup & Installation

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas)

### 2. Environment Configuration

**Server (`/server/.env`):**
```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
MONTHLY_PRICE=999
YEARLY_PRICE=9999
POOL_CONTRIBUTION_RATE=0.10
```

**Client (`/client/.env`):**
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Installation
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 4. Seeding the Database
To quickly populate the platform with an Admin and test Subscribers:
```bash
cd server
node seed.js
```
**Test Credentials:**
- **Admin:** `admin@golfcharity.com` / `admin123`
- **User:** `user@golfcharity.com` / `sub123`

> [!NOTE]
> **Understanding the Prize Pool Numbers:**
> Upon seeding, the Prize Pool will appear low (e.g., ₹2.56). This is because the platform dynamically calculates the pool based on **10% of active monthly subscription revenue**. With only 2 seeded subscribers (one at ₹9.99/mo and one at ₹99.99/yr), the 10% contribution + the seeded ₹0.73 jackpot rollover equals exactly ₹2.56. In a production environment with thousands of players, this pool scales automatically into the thousands.

### 5. Running the App
```bash
# Start backend (from /server)
npm run dev

# Start frontend (from /client)
npm run dev
```

---

## 📐 Architecture
The project follows a modular, RESTful API architecture:
- **`Auth`**: JWT-based login, registration, and role-based permissions.
- **`Subscription`**: Internal logic handling plan activation and silent donation creation.
- **`DrawEngine`**: Handles number generation and matching logic for prize tiers.
- **`PrizeCalculator`**: Dynamically calculates pools based on subscription volume and contribution rates.
- **`WinnerSystem`**: Dual-sided verification flow between subscribers and admins.
