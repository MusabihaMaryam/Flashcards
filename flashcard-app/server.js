const express = require("express");
const path = require("path");
const { getDb } = require("./db/database");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Initialize DB before mounting routes
getDb().then(() => {
  const api = require("./routes/api");
  app.use("/api", api);

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
  });

  app.listen(PORT, () => {
    console.log(`\n✦ Flashcard App running at http://localhost:${PORT}\n`);
  });
}).catch(err => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
