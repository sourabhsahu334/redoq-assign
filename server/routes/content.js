const express = require("express");
const router = express.Router();
const Content = require("../models/Content");

// GET /api/content — list all
router.get("/", async (req, res) => {
  try {
    const items = await Content.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/content — create
router.post("/", async (req, res) => {
  try {
    const { title, body } = req.body;
    if (!title || !body)
      return res.status(400).json({ error: "title and body are required" });

    const item = await Content.create({
      title,
      body,
      status: "review1",
      history: [{ action: "Created → submitted for Review 1" }],
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/content/:id — edit (any status except review1/review2 in progress; approved allowed — resets to review1)
router.put("/:id", async (req, res) => {
  try {
    const item = await Content.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });

    const prevStatus = item.status;
    const { title, body } = req.body;
    if (title) item.title = title;
    if (body) item.body = body;

    item.status = "review1";
    item.history.push({
      action: `Edited (was ${prevStatus}) — reset to Review 1`,
    });

    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/content/:id/approve
router.post("/:id/approve", async (req, res) => {
  try {
    const item = await Content.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });

    if (item.status === "review1") {
      item.status = "review2";
      item.history.push({ action: "Approved at review1 → moved to review2" });
    } else if (item.status === "review2") {
      item.status = "approved";
      item.history.push({ action: "Approved at review2 → approved" });
    } else {
      return res
        .status(400)
        .json({ error: `Cannot approve from status: ${item.status}` });
    }

    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/content/:id/reject
router.post("/:id/reject", async (req, res) => {
  try {
    const item = await Content.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });

    if (item.status === "approved")
      return res.status(400).json({ error: "Approved content cannot be rejected" });

    const { comment } = req.body;
    item.status = "rejected";
    item.history.push({
      action: `Rejected${comment ? `: ${comment}` : ""}`,
    });

    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
