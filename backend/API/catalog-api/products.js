const express = require("express");
const { pool } = require("../../DB.js/db");

const router = express.Router();

function parseJsonField(val, fallback) {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function formatProduct(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    categoryLabel: row.category_label,
    description: row.description,
    longDescription: row.long_description,
    price: Number(row.price),
    originalPrice: row.original_price !== null ? Number(row.original_price) : undefined,
    badge: row.badge || undefined,
    durationOrSize: row.duration_or_size,
    image: row.image,
    gallery: parseJsonField(row.gallery_json, [row.image]),
    rating: Number(row.rating),
    reviewsCount: Number(row.reviews_count),
    highlights: parseJsonField(row.highlights_json, []),
    included: parseJsonField(row.included_json, []),
    careNote: row.care_note,
    stylists: parseJsonField(row.stylists_json, []),
    faqs: parseJsonField(row.faqs_json, []),
  };
}

// GET /api/catalog/products?category=cutting|solutions|wigs
router.get("/", async (req, res) => {
  try {
    const category = req.query.category ? String(req.query.category).trim().toLowerCase() : "all";
    let query = "SELECT * FROM products WHERE is_active = 1";
    const params = [];

    if (category && category !== "all") {
      query += " AND category = ?";
      params.push(category);
    }

    query += " ORDER BY created_at ASC";
    const [rows] = await pool.query(query, params);

    return res.status(200).json({
      success: true,
      products: rows.map(formatProduct),
    });
  } catch (err) {
    console.error("[CATALOG:list]", err);
    return res.status(500).json({ success: false, message: "Failed to load products." });
  }
});

// GET /api/catalog/products/:id
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM products WHERE id = ? AND is_active = 1 LIMIT 1",
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }

    return res.status(200).json({
      success: true,
      product: formatProduct(rows[0]),
    });
  } catch (err) {
    console.error("[CATALOG:detail]", err);
    return res.status(500).json({ success: false, message: "Failed to load product details." });
  }
});

module.exports = router;
