# Magical Hair Studio — Node.js + MySQL Backend

## Folder Structure
```text
backend/
  app.js                        # Router-based Express entry point
  package.json
  package-lock.json
  .env                          # DB IP/credentials, JWT secret & SMTP config
  .env.example
  schema.sql                    # MySQL tables + seed products
  DB.js/
    db.js                       # MySQL2 connection pool
  API/
    auth-api/                   # Email OTP login & signup APIs
      index.js
      sendOtp.js
      verifyOtp.js
      me.js
    profile-api/                # Profile & shipping address + geolocation APIs
      profile.js
      addresses.js
    catalog-api/                # Dynamic products & services APIs
      products.js
    orders-api/                 # Booking & order persistence APIs
      orders.js
    notifications-api/          # User notification APIs
      notifications.js
  middleware/
    auth.js                     # JWT verification middleware
  utils/
    mailer.js                   # Nodemailer Email OTP helper
  images/                       # Stored image assets (/images/*)
  videos/                       # Stored video assets (/videos/*)
```

## Setup
1. Import `schema.sql` into MySQL:
   ```sql
   SOURCE schema.sql;
   ```
2. Update `backend/.env` with your MySQL IP (`DB_HOST`), `DB_USER`, `DB_PASSWORD`, and optional SMTP settings for real OTP emails.
3. Start the backend server:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   API runs at `http://localhost:5000/api`.
