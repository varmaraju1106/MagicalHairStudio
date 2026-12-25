const express = require("express");
const { pool } = require("../../DB.js/db");
const { verifyAdmin } = require("../../middleware/auth");

const router = express.Router();
router.use(verifyAdmin);

const MASTER_CONFIG = {
  brands: { table: "master_brands", extraCol: "code" },
  "hair-types": { table: "master_hair_types", extraCol: "description" },
  units: { table: "master_units", extraCol: "symbol" },
  tags: { table: "master_tags", extraCol: "color" },
  taxes: { table: "master_taxes", extraCol: "rate_percent" },
};

// GET /api/admin/masters — return ALL 5 product master tables together (for product creation dropdowns)
router.get("/", async (_req, res) => {
  try {
    const [brands] = await pool.query("SELECT * FROM master_brands ORDER BY id ASC");
    const [hairTypes] = await pool.query("SELECT * FROM master_hair_types ORDER BY id ASC");
    const [units] = await pool.query("SELECT * FROM master_units ORDER BY id ASC");
    const [tags] = await pool.query("SELECT * FROM master_tags ORDER BY id ASC");
    const [taxes] = await pool.query("SELECT * FROM master_taxes ORDER BY id ASC");
    return res.status(200).json({
      success: true,
      brands,
      hairTypes,
      units,
      tags,
      taxes,
    });
  } catch (err) {
    console.error("[ADMIN:masters:all]", err);
    return res.status(500).json({ success: false, message: "Failed to load masters." });
  }
});

// POST /api/admin/masters/:type
router.post("/:type", async (req, res) => {
  const cfg = MASTER_CONFIG[req.params.type];
  if (!cfg) {
    return res.status(400).json({ success: false, message: "Unknown master type." });
  }

  try {
    const name = String(req.body?.name || "").trim();
    const extraVal = req.body?.extraValue ?? "";
    if (!name) {
      return res.status(400).json({ success: false, message: "Name is required." });
    }

    const formattedExtra =
      cfg.extraCol === "rate_percent" ? Number(extraVal) || 0 : String(extraVal).trim();

    const [result] = await pool.query(
      `INSERT INTO ${cfg.table} (name, ${cfg.extraCol}, is_active) VALUES (?, ?, 1)`,
      [name, formattedExtra]
    );
    return res.status(201).json({
      success: true,
      message: "Master entry created.",
      id: result.insertId,
    });
  } catch (err) {
    console.error("[ADMIN:masters:create]", err);
    return res.status(500).json({
      success: false,
      message: err.code === "ER_DUP_ENTRY" ? "Entry already exists." : "Failed to create entry.",
    });
  }
});

// PUT /api/admin/masters/:type/:id
router.put("/:type/:id", async (req, res) => {
  const cfg = MASTER_CONFIG[req.params.type];
  if (!cfg) return res.status(400).json({ success: false, message: "Unknown master type." });

  try {
    const name = String(req.body?.name || "").trim();
    const extraVal = req.body?.extraValue ?? "";
    const isActive = req.body?.isActive === false ? 0 : 1;
    const formattedExtra =
      cfg.extraCol === "rate_percent" ? Number(extraVal) || 0 : String(extraVal).trim();

    await pool.query(
      `UPDATE ${cfg.table} SET name = ?, ${cfg.extraCol} = ?, is_active = ? WHERE id = ?`,
      [name, formattedExtra, isActive, Number(req.params.id)]
    );
    return res.status(200).json({ success: true, message: "Master entry updated." });
  } catch (err) {
    console.error("[ADMIN:masters:update]", err);
    return res.status(500).json({ success: false, message: "Failed to update entry." });
  }
});

// DELETE /api/admin/masters/:type/:id
router.delete("/:type/:id", async (req, res) => {
  const cfg = MASTER_CONFIG[req.params.type];
  if (!cfg) return res.status(400).json({ success: false, message: "Unknown master type." });

  try {
    await pool.query(`DELETE FROM ${cfg.table} WHERE id = ?`, [Number(req.params.id)]);
    return res.status(200).json({ success: true, message: "Master entry deleted." });
  } catch (err) {
    console.error("[ADMIN:masters:delete]", err);
    return res.status(500).json({ success: false, message: "Failed to delete entry." });
  }
});

module.exports = router;
