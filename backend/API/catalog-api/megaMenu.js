const express = require("express");
const { pool } = require("../../DB.js/db");

const router = express.Router();

/**
 * GET /api/catalog/mega-menu
 * Dynamically loads active Categories and their Foreign-Key-linked Subcategories
 * grouped by group_heading for the frontend "Shop by Category" mega-dropdown.
 */
router.get("/", async (_req, res) => {
  try {
    const [categories] = await pool.query(
      `SELECT id, slug, name, tagline, image, icon_key, sort_order
       FROM categories
       WHERE is_active = 1
       ORDER BY sort_order ASC, id ASC`
    );

    const [subcategories] = await pool.query(
      `SELECT s.*, p.price AS product_price, p.name AS product_name
       FROM subcategories s
       LEFT JOIN products p ON p.id = s.featured_product_id
       WHERE s.is_active = 1
       ORDER BY s.sort_order ASC, s.id ASC`
    );

    const subsByCat = subcategories.reduce((acc, sub) => {
      if (!acc[sub.category_id]) acc[sub.category_id] = [];
      acc[sub.category_id].push(sub);
      return acc;
    }, {});

    const menu = categories.map((cat) => {
      const catSubs = subsByCat[cat.id] || [];
      const groupMap = new Map();
      for (const s of catSubs) {
        const heading = s.group_heading || "Featured";
        if (!groupMap.has(heading)) groupMap.set(heading, []);
        groupMap.get(heading).push({
          id: s.id,
          categoryId: s.category_id,
          label: s.name,
          slug: s.slug,
          description: s.description || "",
          href: s.featured_product_id
            ? `/products/${s.featured_product_id}`
            : `/#collection`,
          category: cat.slug,
          badge: s.badge || undefined,
          image: s.image || cat.image,
          price:
            s.price_label ||
            (s.product_price
              ? `₹${Number(s.product_price).toLocaleString("en-IN")}`
              : ""),
          featuredItemId: s.featured_product_id || "",
        });
      }

      const firstSub = catSubs[0];
      return {
        id: cat.slug,
        dbId: cat.id,
        label: cat.name,
        tagline: cat.tagline || "",
        countLabel: `${catSubs.length} item${catSubs.length === 1 ? "" : "s"}`,
        filterCategory: ["cutting", "solutions", "wigs"].includes(cat.slug)
          ? cat.slug
          : "all",
        image: cat.image,
        iconKey: cat.icon_key,
        featuredTitle: firstSub?.name || cat.name,
        featuredSubtitle: firstSub?.description || cat.tagline || "",
        featuredPrice:
          firstSub?.price_label ||
          (firstSub?.product_price
            ? `₹${Number(firstSub.product_price).toLocaleString("en-IN")}`
            : ""),
        featuredItemId: firstSub?.featured_product_id || "",
        groups: Array.from(groupMap.entries()).map(([heading, items]) => ({
          heading,
          items,
        })),
      };
    });

    return res.status(200).json({ success: true, categories: menu });
  } catch (err) {
    console.error("[MEGA-MENU]", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to load dynamic categories." });
  }
});

module.exports = router;
