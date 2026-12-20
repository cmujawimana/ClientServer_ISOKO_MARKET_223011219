# Isoko Marketplace (React + Node.js + Express + MongoDB)

A second-hand goods marketplace built with React, Node.js, Express, and MongoDB.

## Project Structure

```
isoko-marketplace-react/
├── backend/
│   ├── server.js              # Express app entry point
│   ├── .env.example           # Environment variables template
│   ├── package.json           # Backend dependencies
│   ├── models/
│   │   ├── User.js            # MongoDB user model (buyer/seller/admin)
│   │   ├── Listing.js         # Marketplace listing model
│   │   └── Message.js         # Conversation message model
│   ├── routes/
│   │   ├── auth.js            # Login, signup, logout, me
│   │   ├── listings.js        # CRUD for listings + my-listings + categories
│   │   ├── messages.js        # Contact seller + inbox
│   │   ├── admin.js           # Admin dashboard stats, users, listings, messages
│   │   └── sellers.js         # Public seller directory
│   └── middleware/
│       └── auth.js            # JWT authentication + role-based access
└── frontend/
    ├── index.html
    ├── vite.config.js         # Vite dev server with API proxy to :5000
    ├── package.json           # Frontend dependencies
    ├── src/
    │   ├── main.jsx           # React entry point
    │   ├── App.jsx            # Routing + AuthProvider
    │   ├── index.css          # Global styles
    │   ├── context/AuthContext.jsx  # Auth state (token, user, login, logout)
    │   ├── services/api.js    # Axios instance with JWT interceptor
    │   ├── components/
    │   │   ├── Header.jsx     # Top nav with role-based links
    │   │   ├── ListingCard.jsx
    │   │   ├── ListingForm.jsx
    │   │   ├── States.jsx     # Loading/Empty/Error/Notice
    │   │   └── ...
    │   └── pages/
    │       ├── Home.jsx       # Browse listings (public)
    │       ├── Login.jsx      # Sign up / Log in
    │       ├── Sell.jsx       # Post a listing (seller only)
    │       ├── MyListings.jsx # Manage own listings (seller only)
    │       ├── ListingDetail.jsx + contact seller
    │       ├── Messages.jsx   # Inbox (logged-in users)
    │       ├── Dashboard.jsx  # Admin stats + all sellers (admin only)
    │       └── Sellers.jsx    # Seller directory (logged-in users)
    └── public/images/         # Sample listing photos
```

## Features

- **Public browsing**: Anyone can view listings, search, and filter by category
- **Authentication**: Email/password signup & login via JWT (stored in localStorage + cookie)
- **Roles**: `buyer`, `seller`, `admin`
- **Sellers**: Post, edit, delete, mark sold their own listings
- **Buyers**: Contact sellers via in-app messaging
- **Admin dashboard**: Stats (users by role, active/sold listings, messages), view all users, all listings, all messages
- **Seller directory**: Logged-in users can view all sellers and contact them via email

## Setup

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MONGODB_URI, JWT_SECRET, etc.
npm install
npm run dev   # or npm start
```

The API runs on `http://localhost:5000`.

### Frontend

```bash
cd frontend
npm install
npm run dev   # runs on http://localhost:3000
```

Vite proxies `/api` requests to `http://localhost:5000`.

For a deployed frontend, set the Vite environment variable `VITE_API_URL` to the backend's public API base URL, ending in `/api` (for example, `https://your-backend.example.com/api`), then rebuild and redeploy. Also set the backend's `CLIENT_URL` to the deployed frontend origin. The local Vite proxy is only active during development.

### MongoDB

Make sure MongoDB is running locally on `mongodb://localhost:27017`, or set `MONGODB_URI` in `.env` to your MongoDB connection string (e.g., MongoDB Atlas).

## Creating an Admin

1. Sign up through the frontend at `/login`
2. In MongoDB, update your user's role:
   ```js
   db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
   ```
3. Log out and log back in — the **Admin dashboard** link will appear in the header.

## API Endpoints

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/signup` | Public | Create account |
| POST | `/api/auth/login` | Public | Log in |
| POST | `/api/auth/logout` | Authenticated | Log out |
| GET | `/api/auth/me` | Authenticated | Get current user |
| GET | `/api/listings/` | Public | Browse listings (paginated, search, filter) |
| POST | `/api/listings/` | Seller | Create listing |
| GET | `/api/listings/:id` | Public | Get listing detail |
| PATCH | `/api/listings/:id` | Seller (owner) | Edit listing |
| DELETE | `/api/listings/:id` | Seller (owner) | Delete listing |
| GET | `/api/listings/my/listings/` | Seller | My listings |
| GET | `/api/listings/categories` | Public | List categories |
| POST | `/api/messages/:listingId` | Buyer | Contact seller |
| GET | `/api/messages/` | Authenticated | Inbox |
| GET | `/api/admin/dashboard/` | Admin | Dashboard stats |
| GET | `/api/admin/users/` | Admin | All users |
| GET | `/api/admin/listings/` | Admin | All listings |
| GET | `/api/admin/messages/` | Admin | All messages |
| GET | `/api/sellers/` | Authenticated | Seller directory |
