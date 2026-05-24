const express = require("express");
const router = express.Router();
const { query, run } = require("../db/database");

// ── DECKS ─────────────────────────────────────────────────────────────────────

router.get("/decks", (req, res) => {
  const decks = query(`
    SELECT d.*, COUNT(c.id) as card_count
    FROM decks d
    LEFT JOIN cards c ON c.deck_id = d.id
    GROUP BY d.id
    ORDER BY d.created_at DESC
  `);
  res.json(decks);
});

router.post("/decks", (req, res) => {
  const { name, description = "" } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Deck name is required" });
  }
  try {
    const id = run(
      "INSERT INTO decks (name, description) VALUES (?, ?)",
      [name.trim(), description.trim()]
    );
    const deck = query("SELECT * FROM decks WHERE id = ?", [id])[0];
    res.status(201).json(deck);
  } catch (e) {
    if (e.message.includes("UNIQUE")) {
      return res.status(409).json({ error: "A deck with that name already exists" });
    }
    res.status(500).json({ error: e.message });
  }
});

router.put("/decks/:id", (req, res) => {
  const { name, description } = req.body;
  const deck = query("SELECT * FROM decks WHERE id = ?", [req.params.id])[0];
  if (!deck) return res.status(404).json({ error: "Deck not found" });
  try {
    run(
      "UPDATE decks SET name = ?, description = ? WHERE id = ?",
      [name?.trim() ?? deck.name, description?.trim() ?? deck.description, req.params.id]
    );
    res.json(query("SELECT * FROM decks WHERE id = ?", [req.params.id])[0]);
  } catch (e) {
    if (e.message.includes("UNIQUE")) {
      return res.status(409).json({ error: "A deck with that name already exists" });
    }
    res.status(500).json({ error: e.message });
  }
});

router.delete("/decks/:id", (req, res) => {
  const deck = query("SELECT * FROM decks WHERE id = ?", [req.params.id])[0];
  if (!deck) return res.status(404).json({ error: "Deck not found" });
  run("DELETE FROM decks WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
});

// ── CARDS ─────────────────────────────────────────────────────────────────────

router.get("/decks/:id/cards", (req, res) => {
  const deck = query("SELECT * FROM decks WHERE id = ?", [req.params.id])[0];
  if (!deck) return res.status(404).json({ error: "Deck not found" });
  const cards = query("SELECT * FROM cards WHERE deck_id = ? ORDER BY created_at DESC", [req.params.id]);
  res.json(cards);
});

router.post("/decks/:id/cards", (req, res) => {
  const { front, back } = req.body;
  if (!front?.trim() || !back?.trim()) {
    return res.status(400).json({ error: "Both front and back are required" });
  }
  const deck = query("SELECT * FROM decks WHERE id = ?", [req.params.id])[0];
  if (!deck) return res.status(404).json({ error: "Deck not found" });

  const cardId = run(
    "INSERT INTO cards (deck_id, front, back) VALUES (?, ?, ?)",
    [req.params.id, front.trim(), back.trim()]
  );
  res.status(201).json(query("SELECT * FROM cards WHERE id = ?", [cardId])[0]);
});

router.put("/cards/:id", (req, res) => {
  const card = query("SELECT * FROM cards WHERE id = ?", [req.params.id])[0];
  if (!card) return res.status(404).json({ error: "Card not found" });
  const { front, back } = req.body;
  run(
    "UPDATE cards SET front = ?, back = ?, updated_at = strftime('%s', 'now') WHERE id = ?",
    [front?.trim() ?? card.front, back?.trim() ?? card.back, req.params.id]
  );
  res.json(query("SELECT * FROM cards WHERE id = ?", [req.params.id])[0]);
});

router.delete("/cards/:id", (req, res) => {
  const card = query("SELECT * FROM cards WHERE id = ?", [req.params.id])[0];
  if (!card) return res.status(404).json({ error: "Card not found" });
  run("DELETE FROM cards WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
});

// ── SPACED REPETITION ─────────────────────────────────────────────────────────

// Get cards due for review in a deck
router.get("/decks/:id/due", (req, res) => {
  const now = Math.floor(Date.now() / 1000);
  const cards = query(
    "SELECT * FROM cards WHERE deck_id = ? AND due_date <= ? ORDER BY due_date ASC",
    [req.params.id, now]
  );
  res.json(cards);
});

// Submit a review answer: rating 1 (forgot), 2 (hard), 3 (easy)
router.post("/cards/:id/review", (req, res) => {
  const { rating } = req.body; // 1, 2, or 3
  if (![1, 2, 3].includes(rating)) {
    return res.status(400).json({ error: "Rating must be 1 (forgot), 2 (hard), or 3 (easy)" });
  }

  const card = query("SELECT * FROM cards WHERE id = ?", [req.params.id])[0];
  if (!card) return res.status(404).json({ error: "Card not found" });

  // SM-2-inspired algorithm (simplified)
  let { interval, ease_factor, repetitions } = card;
  ease_factor = parseFloat(ease_factor);

  if (rating === 1) {
    // Forgot — reset
    repetitions = 0;
    interval = 1;
    ease_factor = Math.max(1.3, ease_factor - 0.2);
  } else {
    // Adjust ease based on difficulty
    if (rating === 2) ease_factor = Math.max(1.3, ease_factor - 0.15);
    else ease_factor = Math.min(4.0, ease_factor + 0.1);

    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.round(interval * ease_factor);

    repetitions += 1;
  }

  const now = Math.floor(Date.now() / 1000);
  const due_date = now + interval * 86400; // days → seconds

  run(
    `UPDATE cards SET interval = ?, ease_factor = ?, repetitions = ?, due_date = ?,
     updated_at = strftime('%s', 'now') WHERE id = ?`,
    [interval, ease_factor, repetitions, due_date, req.params.id]
  );

  res.json({ interval, ease_factor, repetitions, due_date });
});

module.exports = router;



