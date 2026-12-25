const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// Database connection
const { testConnection } = require("./DB.js/db");

// Customer & Storefront API Routers
const authRouter = require("./API/auth-api");
const profileRouter = require("./API/profile-api/profile");
const addressesRouter = require("./API/profile-api/addresses");
const productsRouter = require("./API/catalog-api/products");
const megaMenuRouter = require("./API/catalog-api/megaMenu");
const cartRouter = require("./API/cart-api/cart");
const wishlistRouter = require("./API/wishlist-api/wishlist");
const ordersRouter = require("./API/orders-api/orders");
const notificationsRouter = require("./API/notifications-api/notifications");

// Dedicated Admin Console API Routers
const adminAuthRouter = require("./API/admin-api/auth");
const adminDashboardRouter = require("./API/admin-api/dashboard");
const adminCategoriesRouter = require("./API/admin-api/categories");
const adminMastersRouter = require("./API/admin-api/masters");
const adminProductsRouter = require("./API/admin-api/products");
const adminOrdersRouter = require("./API/admin-api/orders");

const app = express();
const PORT = Number(process.env.PORT || 5000);

// Global middleware
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN
      ? process.env.FRONTEND_ORIGIN.split(",").map((s) => s.trim())
      : true,
    credentials: true,
  })
);
app.use(express.json({ limit: "4mb" }));
app.use(express.urlencoded({ extended: true }));

// Static media storage folders
app.use("/images", express.static(path.join(__dirname, "images")));
app.use("/videos", express.static(path.join(__dirname, "videos")));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    service: "Magical Hair Studio API",
    status: "running",
  });
});

// Storefront & Customer Routes
app.use("/api/auth", authRouter);
app.use("/api/profile", profileRouter);
app.use("/api/profile/addresses", addressesRouter);
app.use("/api/catalog/products", productsRouter);
app.use("/api/catalog/mega-menu", megaMenuRouter);
app.use("/api/cart", cartRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/notifications", notificationsRouter);

// Admin Portal Routes
app.use("/api/admin/auth", adminAuthRouter);
app.use("/api/admin/dashboard", adminDashboardRouter);
app.use("/api/admin/categories", adminCategoriesRouter);
app.use("/api/admin/masters", adminMastersRouter);
app.use("/api/admin/products", adminProductsRouter);
app.use("/api/admin/orders", adminOrdersRouter);

// 404 fallback
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("[SERVER:ERROR]", err);
  res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

app.listen(PORT, async () => {
  console.log(`[SERVER] Magical Hair Studio API running at http://localhost:${PORT}`);
  const ok = await testConnection();
  if (ok && typeof adminAuthRouter.ensureSeedAdmin === "function") {
    await adminAuthRouter.ensureSeedAdmin();
  }
});

module.exports = app;
