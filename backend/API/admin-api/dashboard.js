const express = require("express");
const { pool } = require("../../DB.js/db");
const { verifyAdmin } = require("../../middleware/auth");

const router = express.Router();

// GET /api/admin/dashboard — KPI stats, pie charts & revenue graphs
router.get("/", verifyAdmin, async (_req, res) => {
  try {
    const [[orderTotals]] = await pool.query(
      `SELECT
         COUNT(*) AS totalOrders,
         COALESCE(SUM(total_amount), 0) AS totalRevenue,
         COALESCE(SUM(home_service_fee), 0) AS homeServiceRevenue
       FROM orders
       WHERE fulfillment_status <> 'Cancelled'`
    );

    const [[counts]] = await pool.query(
      `SELECT
         (SELECT COUNT(*) FROM products WHERE is_active = 1) AS totalProducts,
         (SELECT COUNT(*) FROM categories WHERE is_active = 1) AS totalCategories,
         (SELECT COUNT(*) FROM subcategories WHERE is_active = 1) AS totalSubcategories,
         (SELECT COUNT(*) FROM users) AS totalCustomers,
         (SELECT COUNT(*) FROM cart_items) AS pendingCartItems,
         (SELECT COUNT(*) FROM wishlist_items) AS pendingWishlistItems,
         (SELECT COUNT(*) FROM orders WHERE return_status IN ('Requested', 'Approved')) AS activeReturns`
    );

    const [fulfillmentDist] = await pool.query(
      `SELECT fulfillment_status AS status, COUNT(*) AS count
       FROM orders
       GROUP BY fulfillment_status
       ORDER BY count DESC`
    );

    const [revenueByCategory] = await pool.query(
      `SELECT COALESCE(p.category_label, 'Studio Services') AS category,
              COALESCE(SUM(oi.unit_price * oi.quantity), 0) AS revenue,
              SUM(oi.quantity) AS units
       FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       GROUP BY COALESCE(p.category_label, 'Studio Services')
       ORDER BY revenue DESC`
    );

    const [dailyTrend] = await pool.query(
      `SELECT DATE_FORMAT(created_at, '%d %b') AS label,
              COUNT(*) AS orders,
              COALESCE(SUM(total_amount), 0) AS revenue
       FROM orders
       WHERE created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 7 DAY)
       GROUP BY DATE(created_at), DATE_FORMAT(created_at, '%d %b')
       ORDER BY DATE(created_at) ASC`
    );

    const [recentOrders] = await pool.query(
      `SELECT id, order_ref, customer_name, total_amount, fulfillment_status, return_status, service_mode, created_at
       FROM orders
       ORDER BY created_at DESC
       LIMIT 6`
    );

    return res.status(200).json({
      success: true,
      kpis: {
        totalRevenue: Number(orderTotals.totalRevenue || 0),
        homeServiceRevenue: Number(orderTotals.homeServiceRevenue || 0),
        totalOrders: Number(orderTotals.totalOrders || 0),
        totalProducts: Number(counts.totalProducts || 0),
        totalCategories: Number(counts.totalCategories || 0),
        totalSubcategories: Number(counts.totalSubcategories || 0),
        totalCustomers: Number(counts.totalCustomers || 0),
        pendingCartItems: Number(counts.pendingCartItems || 0),
        pendingWishlistItems: Number(counts.pendingWishlistItems || 0),
        activeReturns: Number(counts.activeReturns || 0),
      },
      charts: {
        fulfillmentDistribution: fulfillmentDist.map((r) => ({
          label: r.status,
          value: Number(r.count),
        })),
        revenueByCategory: revenueByCategory.map((r) => ({
          label: r.category,
          value: Number(r.revenue),
          units: Number(r.units),
        })),
        dailyTrend: dailyTrend.map((r) => ({
          label: r.label,
          orders: Number(r.orders),
          revenue: Number(r.revenue),
        })),
      },
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        orderRef: o.order_ref,
        customerName: o.customer_name,
        totalAmount: Number(o.total_amount),
        fulfillmentStatus: o.fulfillment_status,
        returnStatus: o.return_status,
        serviceMode: o.service_mode,
        createdAt: o.created_at,
      })),
    });
  } catch (err) {
    console.error("[ADMIN:dashboard]", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to load dashboard analytics." });
  }
});

module.exports = router;
