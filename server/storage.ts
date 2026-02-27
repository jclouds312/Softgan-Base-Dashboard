import { users, type User, type InsertUser, graficas, type Grafica, type InsertGrafica } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Graficas
  getGraficas(userId: string): Promise<Grafica[]>;
  createGrafica(grafica: InsertGrafica): Promise<Grafica>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getGraficas(userId: string): Promise<Grafica[]> {
    return await db.select().from(graficas).where(eq(graficas.userId, userId));
  }

  async createGrafica(insertGrafica: InsertGrafica): Promise<Grafica> {
    const [grafica] = await db.insert(graficas).values(insertGrafica).returning();
    return grafica;
  }
}

export const storage = new DatabaseStorage();
