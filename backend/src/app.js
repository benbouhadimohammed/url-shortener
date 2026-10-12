import express from "express";
import cors from "cors";
import urlRoutes from './routes/urlroutes.js';

const app = express();

app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json());

app.use("/api", urlRoutes);

app.get("/", (req, res) => {
  res.send("API is running...");
});

export default app;