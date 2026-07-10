# Phonebook App — Backend

REST API for a phonebook system with authentication, user management, and contact sharing.

## Stack

- **Runtime:** Node.js 20+ (ES Modules)
- **Framework:** Express 4
- **Database:** MongoDB via Mongoose (active) · MySQL/Sequelize (commented out — same schema)
- **Auth:** JWT (jsonwebtoken) · bcryptjs
- **Email:** Brevo (transactional email API)
- **Photos:** Cloudinary
- **Testing:** Jest + Supertest + mongodb-memory-server

---

## Getting Started

### Prerequisites

- Node.js ≥ 20
- MongoDB Atlas (or local MongoDB)

### Install

```bash
cd backend
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 3000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWTs |
| `JWT_EXPIRES_IN` | JWT expiry (e.g. `7d`) |
| `BREVO_API_KEY` | API key from [brevo.com](https://app.brevo.com/) |
| `EMAIL_FROM` | Verified sender address in Brevo (e.g. `you@example.com`) |
| `EMAIL_FROM_NAME` | Display name shown to recipients (e.g. `Phonebook`) |
| `FRONTEND_URL` | Frontend URL for password reset links (no trailing slash) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

### Run (development)

```bash
npm run dev
```

### Run (production)

```bash
npm start
```

On startup you should see:
```
MongoDB connected
Roles seeded
Server running on port 3000
```

### Run Tests

```bash
npm test
```

---

## API Reference

Base URL: `/api`

### Auth — public

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register a new user (status: `pending`) |
| POST | `/auth/login` | Login — returns JWT (active users only) |
| POST | `/auth/forgot-password` | Send password reset email |
| POST | `/auth/reset-password/:token` | Reset password with token |

**Signup body:**
```json
{
  "firstName": "Jan",
  "lastName": "Michael",
  "email": "jan@example.com",
  "password": "secret123"
}
```

**Login response:**
```json
{
  "token": "<jwt>",
  "user": { "_id": "...", "firstName": "Jan", "role": "user", "status": "active" }
}
```

> New users start as `pending`. An admin must approve them before they can log in.

---

### Users — requires JWT · admin/super_admin

All requests need `Authorization: Bearer <token>`.

| Method | Endpoint | Role required | Description |
|---|---|---|---|
| GET | `/users` | admin, super_admin | List all users (filter by `?status=` or `?role=`) |
| GET | `/users/:id` | any authenticated | Get user by ID |
| POST | `/users` | admin, super_admin | Create user (status: active) |
| PUT | `/users/:id` | admin, super_admin | Update user |
| DELETE | `/users/:id` | **super_admin only** | Delete user |
| PATCH | `/users/:id/approve` | admin, super_admin | Approve pending user |
| PATCH | `/users/:id/deactivate` | admin, super_admin | Deactivate user |
| GET | `/users/activity-logs` | **super_admin only** | Last 100 activity logs |

---

### Contacts — requires JWT · any authenticated user

| Method | Endpoint | Description |
|---|---|---|
| GET | `/contacts` | Own contacts + contacts shared to me |
| GET | `/contacts/:id` | Get contact (owner or shared) |
| POST | `/contacts` | Create contact (multipart/form-data for photo) |
| PUT | `/contacts/:id` | Update contact — owner only |
| DELETE | `/contacts/:id` | Delete contact — owner only |
| POST | `/contacts/:id/share` | Share contact to a user by email |
| DELETE | `/contacts/:id/share/:userId` | Unshare contact |

**Create/update contact** (multipart/form-data):

| Field | Type | Required |
|---|---|---|
| `firstName` | string | yes |
| `lastName` | string | yes |
| `contactNumber` | string | yes |
| `email` | string | no |
| `profilePhoto` | file (image) | no |

**Share contact body:**
```json
{ "email": "friend@example.com" }
```

---

## Role Permissions

| Action | user | admin | super_admin |
|---|---|---|---|
| Sign up / login | ✅ | ✅ | ✅ |
| Approve users | ❌ | ✅ | ✅ |
| Deactivate users | ❌ | ✅ | ✅ |
| Delete users | ❌ | ❌ | ✅ |
| View all users | ❌ | ✅ | ✅ |
| CRUD own contacts | ✅ | ✅ | ✅ |
| Share contacts | ✅ | ✅ | ✅ |
| View activity logs | ❌ | ❌ | ✅ |

---

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── db.js               MongoDB connect (+ MySQL commented)
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   └── contact.controller.js
│   ├── middleware/
│   │   ├── auth.js             JWT protect middleware
│   │   ├── role.js             checkRole() factory
│   │   ├── upload.js           Multer + Cloudinary
│   │   └── errorHandler.js     Global error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Contact.js
│   │   ├── ContactShare.js
│   │   ├── PasswordResetToken.js
│   │   ├── ActivityLog.js
│   │   └── Role.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   └── contact.routes.js
│   ├── lib/
│   │   ├── token.js            JWT + reset token helpers
│   │   ├── email.js            Brevo email wrapper
│   │   ├── activityLog.js      Fire-and-forget logger
│   │   └── cloudinary.js       Photo upload helper
│   ├── seeds/
│   │   └── roles.js            Seeds roles on startup
│   ├── app.js
│   └── server.js
├── tests/
│   ├── setup.js                mongodb-memory-server config
│   ├── health.test.js
│   ├── models.test.js
│   ├── middleware.test.js
│   ├── auth.test.js
│   ├── auth.reset.test.js
│   ├── users.test.js
│   ├── contacts.test.js
│   ├── activityLogs.test.js
│   └── errorHandler.test.js
├── .env.example
├── jest.config.js
├── package.json
└── render.yaml
```

---

## Deployment (Render)

1. Push repo to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Connect your repo and set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add all environment variables from the table above (do **not** set `PORT` — Render injects it)
5. In MongoDB Atlas → **Network Access**, allow `0.0.0.0/0` so Render can connect
6. Deploy — check logs for `MongoDB connected` and `Roles seeded`
7. Health check: `GET https://<your-app>.onrender.com/api/health` → `{ "status": "ok" }`

---

## Notes on Dual-Database Design

Every Mongoose model and controller query has the MySQL/Sequelize equivalent written out and commented directly below it, marked with `// ── MySQL equivalent ──`. To switch to MySQL:

1. Set up MySQL credentials in `.env`
2. Uncomment `src/config/dbMySQL.js` and call `connectMySQL()` in `server.js`
3. Swap the active queries in each controller (comment out Mongoose, uncomment MySQL)
