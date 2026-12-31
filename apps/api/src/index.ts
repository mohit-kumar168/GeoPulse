import express from "express";

const app = express();
const PORT = 3001;

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "geopulse-api",
  });
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`GeoPulse API is running at http://localhost:${PORT}`);
});
