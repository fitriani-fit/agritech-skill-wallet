# AgriTech – Empowering Farmers through Digital Technology

A MERN (MongoDB, Express, React, Node.js) web application for farmers. Farmers manage farms and crops, check the weather, read crop information, buy farm resources, and run their **Farm Business Book** (ledger with profit/loss and cost per kg, debt book, input calculator). Admins manage users, products and orders.

## Requirements
- Node.js 18 or newer (Node 20 LTS recommended) – check with `node -v`
- MongoDB: local MongoDB Community **or** a free MongoDB Atlas cluster
- A free OpenWeatherMap API key (for the Weather page)

## Setup

### 1. Server
```bash
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env: set MONGO_URI and JWT_SECRET
npm run seed                # loads crops, sample products and creates the admin account
npm run dev                 # API on http://localhost:5000
```
Default admin (from `.env`): `admin@agritech.com` / `Admin@123` – change it in `.env` before seeding.

### 2. Client
```bash
cd client
npm install
cp .env.example .env        # put your OpenWeatherMap key in VITE_OPENWEATHER_API_KEY
npm run dev                 # app on http://localhost:5173
```
Register a new account to use the farmer side, or log in as the admin.

### 3. Tests
```bash
cd server
npm test                    # unit tests for the calculator, ledger summary and growth progress
```

## Folder structure
```
agritech/
├── server/
│   ├── index.js            # starts the server after connecting to MongoDB
│   ├── app.js              # Express app, middleware, routes
│   ├── db/                 # config.js (connection), crops.json, seed scripts
│   ├── models/             # Mongoose schemas (User, Farm, Crop, CropInfo, Product, Order, Transaction, Debt)
│   ├── controllers/        # business logic per resource
│   ├── routes/index.js     # REST endpoints under /api
│   ├── middleware/auth.js  # JWT protect, role check, error handler
│   ├── utils/              # farmMath.js (pure functions), helpers.js
│   └── tests/              # node:test unit tests
└── client/
    └── src/
        ├── api.js          # Axios instance with JWT header
        ├── context/        # AuthContext
        ├── components/     # Navbar, ProtectedRoute, shared UI
        ├── hooks/          # useFetch
        └── pages/          # public, farmer/ and admin/ pages
```

## API overview (prefix `/api`)
| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET/PUT /auth/me` |
| Farms | `GET/POST /farms`, `GET/PUT/DELETE /farms/:id` |
| Crops | `GET/POST /crops`, `PUT/DELETE /crops/:id`, `GET /crops/info`, `GET /crops/info/:id` |
| Products | `GET /products`, `GET /products/:id`, admin: `POST/PUT/DELETE` |
| Orders | `POST /orders`, `GET /orders/my`, `PUT /orders/:id/cancel`, admin: `GET /orders`, `PUT /orders/:id/status` |
| Ledger | `GET/POST /ledger`, `PUT/DELETE /ledger/:id`, `GET /ledger/summary` |
| Debts | `GET/POST /debts`, `PUT/DELETE /debts/:id`, `POST /debts/:id/pay`, `GET /debts/summary` |
| Calculator | `POST /calculator` |
| Admin | `GET /admin/users`, `PUT /admin/users/:id/status`, `DELETE /admin/users/:id`, `GET /admin/stats` |

All routes except register and login require `Authorization: Bearer <token>`.

## Notes
- Crop dosage values in `server/db/crops.json` are indicative reference values; farmers should confirm with a local agricultural extension officer.
- Amounts are shown in Indonesian Rupiah (Rp).
