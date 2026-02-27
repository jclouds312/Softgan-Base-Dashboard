import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGraficaSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/graficas", async (req, res) => {
    // Note: In a real app, get userId from session
    const userId = "placeholder-user-id"; 
    const data = await storage.getGraficas(userId);
    res.json(data);
  });

  app.post("/api/graficas", async (req, res) => {
    const parsed = insertGraficaSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error });
    }
    const grafica = await storage.createGrafica(parsed.data);
    res.json(grafica);
  });

  return httpServer;
}
