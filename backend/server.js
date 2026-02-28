require("dotenv").config();

const app = require("./src/app");
const { initDB, bootstrapAdmin } = require("./src/config/db");

const PORT = process.env.PORT || 5000;

async function start() {
  await initDB();
  await bootstrapAdmin();
  app.listen(PORT, () => {
    console.log("🚀 Server running on http://localhost:" + PORT);
    console.log("📋 API docs: http://localhost:" + PORT + "/api/health");
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
