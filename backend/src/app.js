import express from "express";
import cors from "cors";
import urlRoutes from './routes/urlroutes.js';
import { redirectUrl } from './controllers/urlController.js'; // adapte selon ton fichier

const app = express();

app.use(cors({
  origin: ['http://localhost:5173', process.env.FRONTEND_URL].filter(Boolean)
}));

app.use(express.json());

app.use("/api", urlRoutes);

app.get("/", (req, res) => {
  res.send("API is running...");
});

app.get("/:code", redirectUrl);

export default app;