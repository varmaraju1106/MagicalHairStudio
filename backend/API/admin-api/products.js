const express = require("express");
const { pool } = require("../../DB.js/db");
const { verifyAdmin } = require("../../middleware/auth");

const router = express.Router();
router.use(verifyAdmin);

function toJson(val, fallback = []) {
  if (Array.isArray(val)) return JSON.stringify(val);
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (trimmed.startsWith("[")) return trimmed;
    return JSON.stringify(trimmed.split(",").map((s) => s.trim()).filter(Boolean));
  }
  return JSON.stringify(fallback);
}

// GET /api/admin/products — full enriched product list with joined Master labels
router.get("/", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*,
              c.name AS category_name,
              s.name AS subcategory_name,
              b.name AS brand_name,
              h.name AS hair_type_name,
              u.name AS unit_name,
              t.name AS tag_name,
              tx.name AS tax_name,
              tx.rate_percent AS tax_rate
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       LEFT JOIN subcategories s ON s.id = p.subcategory_id
       LEFT JOIN master_brands b ON b.id = p.brand_id
       LEFT JOIN master_hair_types h ON h.id = p.hair_type_id
       LEFT JOIN master_units u ON u.id = p.unit_id
       LEFT JOIN master_tags t ON t.id = p.tag_id
       LEFT JOIN master_taxes tx ON tx.id = p.tax_id
       ORDER BY p.created_at DESC`
    );
    return res.status(200).json({ success: true, products: rows });
  } catch (err) {
    console.error("[ADMIN:products:list]", err);
    return res.status(500).json({ success: false, message: "Failed to load products." });
  }
});

// POST /api/admin/products — create product mapped to Category, Subcategory & all Masters
router.post("/", async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.name || !b.price) {
      return res.status(400).json({ success: false, message: "Product name and price are required." });
    }

    const id =
      String(b.id || b.name)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Math.floor(100 + Math.random() * 900);

    const image = b.image || "/images/banner-cutting.jpg";
    await pool.query(
      `INSERT INTO products (
        id, sku, name, category, category_id, subcategory_id,
        brand_id, hair_type_id, unit_id, tag_id, tax_id,
        category_label, description, long_description, price, original_price,
        stock_qty, badge, duration_or_size, image, gallery_json,
        rating, reviews_count, highlights_json, included_json, care_note, stylists_json, faqs_json, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 4.9, 1, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        b.sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
        String(b.name).trim(),
        b.category || "cutting",
        b.categoryId ? Number(b.categoryId) : null,
        b.subcategoryId ? Number(b.subcategoryId) : null,
        b.brandId ? Number(b.brandId) : null,
        b.hairTypeId ? Number(b.hairTypeId) : null,
        b.unitId ? Number(b.unitId) : null,
        b.tagId ? Number(b.tagId) : null,
        b.taxId ? Number(b.taxId) : null,
        b.categoryLabel || "Studio Service",
        b.description || "",
        b.longDescription || b.description || "",
        Number(b.price),
        b.originalPrice ? Number(b.originalPrice) : null,
        Number(b.stockQty ?? 25),
        b.badge || null,
        b.durationOrSize || "60 min session",
        image,
        toJson(b.gallery || [image], [image]),
        toJson(b.highlights || ["Premium Studio Care"]),
        toJson(b.included || ["Consultation included"]),
        b.careNote || "Available in-studio and via Home Service (+₹500).",
        toJson(b.stylists || ["Ananya Rao", "Meera Nair"]),
        toJson(b.faqs || []),
        b.isActive === false ? 0 : 1,
      ]
    );

    return res.status(201).json({ success: true, message: "Product created.", id });
  } catch (err) {
    console.error("[ADMIN:products:create]", err);
    return res.status(500).json({ success: false, message: "Failed to create product." });
  }
});

// PUT /api/admin/products/:id
router.put("/:id", async (req, res) => {
  try {
    const b = req.body || {};
    const image = b.image || "/images/banner-cutting.jpg";
    await pool.query(
      `UPDATE products SET
        sku = ?, name = ?, category = ?, category_id = ?, subcategory_id = ?,
        brand_id = ?, hair_type_id = ?, unit_id = ?, tag_id = ?, tax_id = ?,
        category_label = ?, description = ?, long_description = ?, price = ?,
        original_price = ?, stock_qty = ?, badge = ?, duration_or_size = ?,
        image = ?, is_active = ?
       WHERE id = ?`,
      [
        b.sku || null,
        String(b.name).trim(),
        b.category || "cutting",
        b.categoryId ? Number(b.categoryId) : null,
        b.subcategoryId ? Number(b.subcategoryId) : null,
        b.brandId ? Number(b.brandId) : null,
        b.hairTypeId ? Number(b.hairTypeId) : null,
        b.unitId ? Number(b.unitId) : null,
        b.tagId ? Number(b.tagId) : null,
        b.taxId ? Number(b.taxId) : null,
        b.categoryLabel || "Studio Service",
        b.description || "",
        b.longDescription || b.description || "",
        Number(b.price),
        b.originalPrice ? Number(b.originalPrice) : null,
        Number(b.stockQty ?? 25),
        b.badge || null,
        b.durationOrSize || "60 min session",
        image,
        b.isActive === false ? 0 : 1,
        req.params.id,
      ]
    );
    return res.status(200).json({ success: true, message: "Product updated." });
  } catch (err) {
    console.error("[ADMIN:products:update]", err);
    return res.status(500).json({ success: false, message: "Failed to update product." });
  }
});

// DELETE /api/admin/products/:id
router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM products WHERE id = ?", [req.params.id]);
    return res.status(200).json({ success: true, message: "Product deleted." });
  } catch (err) {
    console.error("[ADMIN:products:delete]", err);
    return res.status(500).json({ success: false, message: "Failed to delete product." });
  }
});

module.exports = router;
