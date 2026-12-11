import "dotenv/config"; // load .env before anything else
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first, then start listening for requests.
const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 UniReserve API listening on http://localhost:${PORT}`);
  });
};

start();
