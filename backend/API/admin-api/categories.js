const express = require("express");
const { pool } = require("../../DB.js/db");
const { verifyAdmin } = require("../../middleware/auth");

const router = express.Router();
router.use(verifyAdmin);

function toSlug(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// ---------- CATEGORIES ----------
router.get("/", async (_req, res) => {
  try {
    const [categories] = await pool.query(
      `SELECT c.*, (SELECT COUNT(*) FROM subcategories s WHERE s.category_id = c.id) AS subcategory_count
       FROM categories c
       ORDER BY c.sort_order ASC, c.id ASC`
    );
    const [subcategories] = await pool.query(
      `SELECT s.*, c.name AS category_name
       FROM subcategories s
       JOIN categories c ON c.id = s.category_id
       ORDER BY c.sort_order ASC, s.sort_order ASC, s.id ASC`
    );
    return res.status(200).json({ success: true, categories, subcategories });
  } catch (err) {
    console.error("[ADMIN:categories:list]", err);
    return res.status(500).json({ success: false, message: "Failed to load categories." });
  }
});

router.post("/", async (req, res) => {
  try {
    const {
      name,
      slug,
      tagline = "",
      image = "/images/banner-cutting.jpg",
      iconKey = "cutting",
      sortOrder = 0,
      isActive = true,
    } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: "Category name is required." });
    }

    const finalSlug = toSlug(slug || name);
    const [result] = await pool.query(
      `INSERT INTO categories (slug, name, tagline, image, icon_key, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [finalSlug, String(name).trim(), tagline, image, iconKey, Number(sortOrder) || 0, isActive ? 1 : 0]
    );
    return res.status(201).json({
      success: true,
      message: "Category created.",
      id: result.insertId,
    });
  } catch (err) {
    console.error("[ADMIN:categories:create]", err);
    return res.status(500).json({ success: false, message: err.code === "ER_DUP_ENTRY" ? "Category slug already exists." : "Failed to create category." });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, slug, tagline = "", image, iconKey = "cutting", sortOrder = 0, isActive = true } = req.body || {};
    await pool.query(
      `UPDATE categories SET name = ?, slug = ?, tagline = ?, image = ?, icon_key = ?, sort_order = ?, is_active = ? WHERE id = ?`,
      [String(name).trim(), toSlug(slug || name), tagline, image, iconKey, Number(sortOrder) || 0, isActive ? 1 : 0, Number(req.params.id)]
    );
    return res.status(200).json({ success: true, message: "Category updated." });
  } catch (err) {
    console.error("[ADMIN:categories:update]", err);
    return res.status(500).json({ success: false, message: "Failed to update category." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM categories WHERE id = ?", [Number(req.params.id)]);
    return res.status(200).json({ success: true, message: "Category deleted (linked subcategories cascaded)." });
  } catch (err) {
    console.error("[ADMIN:categories:delete]", err);
    return res.status(500).json({ success: false, message: "Failed to delete category." });
  }
});

// ---------- SUBCATEGORIES (Foreign Key -> categories.id) ----------
router.post("/subcategories", async (req, res) => {
  try {
    const {
      categoryId,
      groupHeading = "Signature Selection",
      name,
      slug,
      description = "",
      image = "/images/banner-cutting.jpg",
      badge = null,
      priceLabel = "",
      featuredProductId = null,
      sortOrder = 0,
      isActive = true,
    } = req.body || {};

    if (!categoryId || !name) {
      return res.status(400).json({
        success: false,
        message: "Parent category (foreign key) and subcategory name are required.",
      });
    }

    const finalSlug = toSlug(slug || name);
    const [result] = await pool.query(
      `INSERT INTO subcategories
        (category_id, group_heading, slug, name, description, image, badge, price_label, featured_product_id, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(categoryId),
        groupHeading,
        finalSlug,
        String(name).trim(),
        description,
        image,
        badge || null,
        priceLabel,
        featuredProductId || null,
        Number(sortOrder) || 0,
        isActive ? 1 : 0,
      ]
    );
    return res.status(201).json({
      success: true,
      message: "Subcategory created and linked to category.",
      id: result.insertId,
    });
  } catch (err) {
    console.error("[ADMIN:subcategories:create]", err);
    return res.status(500).json({ success: false, message: err.code === "ER_DUP_ENTRY" ? "Subcategory slug already exists." : "Failed to create subcategory." });
  }
});

router.put("/subcategories/:id", async (req, res) => {
  try {
    const {
      categoryId,
      groupHeading = "Signature Selection",
      name,
      slug,
      description = "",
      image,
      badge = null,
      priceLabel = "",
      featuredProductId = null,
      sortOrder = 0,
      isActive = true,
    } = req.body || {};

    await pool.query(
      `UPDATE subcategories
       SET category_id = ?, group_heading = ?, slug = ?, name = ?, description = ?,
           image = ?, badge = ?, price_label = ?, featured_product_id = ?, sort_order = ?, is_active = ?
       WHERE id = ?`,
      [
        Number(categoryId),
        groupHeading,
        toSlug(slug || name),
        String(name).trim(),
        description,
        image,
        badge || null,
        priceLabel,
        featuredProductId || null,
        Number(sortOrder) || 0,
        isActive ? 1 : 0,
        Number(req.params.id),
      ]
    );
    return res.status(200).json({ success: true, message: "Subcategory updated." });
  } catch (err) {
    console.error("[ADMIN:subcategories:update]", err);
    return res.status(500).json({ success: false, message: "Failed to update subcategory." });
  }
});

router.delete("/subcategories/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM subcategories WHERE id = ?", [Number(req.params.id)]);
    return res.status(200).json({ success: true, message: "Subcategory deleted." });
  } catch (err) {
    console.error("[ADMIN:subcategories:delete]", err);
    return res.status(500).json({ success: false, message: "Failed to delete subcategory." });
  }
});

module.exports = router;
