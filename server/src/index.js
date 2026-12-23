import express from "express";

const app = express();
app.use(express.json()); // lets the server read JSON sent to it

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));