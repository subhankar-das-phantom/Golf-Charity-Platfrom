# Golf Charity Platform — Backend API Documentation

> **Base URL:** `http://localhost:5000/api`
> **Auth:** Bearer token in `Authorization` header for protected routes.
> **Response format:** Every response follows `{ success, message, data }`.

---

## 🔐 Authentication

### Register
```
POST /auth/register
```
**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass",
  "selectedCharity": "<charityId>",         // required — ObjectId
  "charityContributionPercent": 15          // optional, default 10, min 10
}
```
**Response (201):**
```json
{
  "success": true,
  "message": "Registration successful.",
  "data": {
    "token": "eyJhbGci...",
    "user": { "id", "name", "email", "role", "subscriptionStatus" }
  }
}
```

### Login
```
POST /auth/login
```
**Body:** `{ "email", "password" }`
**Response (200):** Same shape as register — returns `token` + `user`.

### Get Current User
```
GET /auth/me        🔒 Token
```
**Response:** `{ user }` with populated `selectedCharity: { _id, name }`.

---

## 💳 Subscription

### Create Checkout Session
```
POST /subscription/checkout        🔒 Token
```
**Body:** `{ "plan": "monthly" | "yearly" }`
**Response:** `{ sessionId, url }` — redirect user to `url` for Stripe Checkout.

### Get Subscription Status
```
GET /subscription/status           🔒 Token
```
**Response:** `{ subscriptionStatus, subscriptionPlan }`

**Subscription statuses:** `none` | `active` | `cancelled` | `lapsed`

### Webhook (internal)
```
POST /subscription/webhook         ⚡ Stripe signature
```
Handled server-side. Frontend does **not** call this.

**What happens on each event:**
| Event | Effect |
|-------|--------|
| `checkout.session.completed` | User → `active` |
| `invoice.paid` | Stay `active` + auto charity donation created |
| `customer.subscription.deleted` | User → `cancelled` |
| `invoice.payment_failed` | User → `lapsed` |

---

## ⛳ Scores

### Submit Score
```
POST /scores                       🔒 Token + Active Subscription
```
**Body:** `{ "value": 1-45, "date": "2026-03-24" }` (date optional, defaults to now)
**Response (201):** `{ scores: [...] }` — the updated array (max 5, newest first).
> If 5 scores exist, the oldest is automatically evicted.

### Get My Scores
```
GET /scores                        🔒 Token + Active Subscription
```
**Response:** `{ scores: [{ _id, value, date }, ...] }` — sorted newest first.

### Admin: Edit Score
```
PUT /scores/:userId/:scoreId       🔒 Admin
```
**Body:** `{ "value": 1-45, "date": "2026-03-24" }` (date optional)
**Response:** `{ scores: [...] }`

---

## 🎰 Draws

### Simulate (Dry Run)
```
POST /draws/simulate               🔒 Admin
```
**Body:** `{ "mode": "random" | "algorithmic" }`
**Response:** Preview with `drawnNumbers`, `results` (winners only), `allParticipants`, `prizePool`.
> **No data saved.** Use this to preview before publishing.

### Publish (Official)
```
POST /draws/publish                🔒 Admin
```
**Body:** `{ "mode": "random" | "algorithmic" }`
**Response (201):** `{ drawId, month, year, drawnNumbers, winnersCount, prizePool }`
> ⚠️ **Blocked** if a draw already exists for the current month.

### Draw History
```
GET /draws?page=1&limit=10         🔒 Token
```
**Response:** `{ draws: [...], total, page, pages }`

### Single Draw
```
GET /draws/:id                     🔒 Token
```
**Response:** Full draw with `results` populated (`user.name`, `user.email`).

---

## 🏆 Prize Pool

### Get Current Pool
```
GET /prizes/pool                   🔒 Token
```
**Response:**
```json
{
  "totalPool": 50000,
  "basePool": 40000,
  "jackpotRollover": 10000,
  "activeSubscribers": { "monthly": 150, "yearly": 50 }
}
```
> All amounts in **cents**. Divide by 100 for display.

---

## 🏥 Charities

### List Active Charities
```
GET /charities                     🌐 Public
```
**Response:** `{ charities: [{ _id, name, description, website, totalReceived }] }`
> Use this to populate the charity selector at registration.

### Admin: Create Charity
```
POST /charities                    🔒 Admin
```
**Body:** `{ "name", "description", "website" }`

### Admin: Update Charity
```
PUT /charities/:id                 🔒 Admin
```
**Body:** `{ "name", "description", "website", "isActive" }`

### Admin: Delete (Deactivate) Charity
```
DELETE /charities/:id              🔒 Admin
```

### Independent Donation
```
POST /charities/donate             🔒 Token
```
**Body:** `{ "charityId": "<id>", "amount": 500 }` (amount in cents)

### Admin: Charity Stats
```
GET /charities/stats               🔒 Admin
```
**Response:** `{ charities: [...], totalDonated }`

---

## 🏅 Winner Verification

### My Wins
```
GET /winners/me                    🔒 Token
```
**Response:** `{ wins: [{ draw, tier, prizeAmount, verificationStatus, paymentStatus, ... }] }`

### Upload Proof
```
POST /winners/:verificationId/proof   🔒 Token (winner only)
```
**Body:** `multipart/form-data` with field `proof` (JPEG/PNG/WebP, max 5MB)
**Processing:** Image is resized to max 800px width, converted to JPEG at quality 60, stored as base64 data URI in MongoDB.
**Response:** `{ verificationId, proofUploaded: true }`

### Admin: Pending Verifications
```
GET /winners/pending               🔒 Admin
```

### Admin: Review Winner
```
PUT /winners/:id/review            🔒 Admin
```
**Body:** `{ "status": "approved" | "rejected", "adminNotes": "..." }`

### Admin: Mark Paid
```
PUT /winners/:id/pay               🔒 Admin
```
> Only works if `verificationStatus === 'approved'`.

---

## 📊 Admin

### User Management
```
GET    /admin/users                🔒 Admin     (paginated: ?page=1&limit=20)
GET    /admin/users/:id            🔒 Admin
PUT    /admin/users/:id            🔒 Admin
```
**Editable fields:** `name`, `role`, `subscriptionStatus`, `subscriptionPlan`, `selectedCharity`, `charityContributionPercent`

### Analytics Dashboard
```
GET /admin/analytics               🔒 Admin
```
**Response:**
```json
{
  "totalUsers": 500,
  "activeSubscribers": { "monthly": 300, "yearly": 100, "total": 400 },
  "totalDraws": 12,
  "recentDraws": [...],
  "charityStats": { "charities": [...], "totalDonated": 500000 },
  "pendingVerifications": 3
}
```

---

## 🔁 Auth Flow for Frontend

```
1. User registers → receives JWT → store in localStorage/cookie
2. Attach to every request: Authorization: Bearer <token>
3. Call GET /auth/me on app load to check session validity
4. If 401 → redirect to login
5. After login → check subscriptionStatus from /subscription/status
6. If not active → redirect to subscription/checkout page
7. On checkout → POST /subscription/checkout → redirect to Stripe URL
8. On return from Stripe success → poll /subscription/status until active
```

## 📋 Data Models Quick Reference

| Model | Key Fields |
|-------|-----------|
| **User** | name, email, role, subscriptionStatus/Plan, stripeCustomerId, selectedCharity, charityContributionPercent |
| **Score** | user (ref), scores: [{ value: 1-45, date }] (max 5) |
| **Draw** | month, year, mode, drawnNumbers, status, results: [{ user, matchCount, tier, prizeAmount }], prizePool |
| **DrawConfig** | jackpotRollover, lastDrawMonth, lastDrawYear (singleton) |
| **Charity** | name, description, website, isActive, totalReceived |
| **WinnerVerification** | draw, user, tier, prizeAmount, proofImage (base64 data URI), verificationStatus, paymentStatus |
| **Donation** | user, charity, amount, type (subscription\|independent), stripePaymentId |

## ⚡ Error Response Format

All errors follow the same shape:
```json
{
  "success": false,
  "message": "Descriptive error message",
  "data": null
}
```

| Status | Meaning |
|--------|---------|
| `400` | Validation error |
| `401` | Missing/invalid token |
| `403` | Insufficient permissions or inactive subscription |
| `404` | Resource not found |
| `409` | Conflict (duplicate email, duplicate draw) |
| `500` | Server error |
