import { db } from "./db";
import { customers, deals, tasks, type Customer, type InsertCustomer, type Deal, type InsertDeal, type Task, type InsertTask } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: number): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  
  getDeals(): Promise<Deal[]>;
  createDeal(deal: InsertDeal): Promise<Deal>;
  updateDeal(id: number, updates: Partial<InsertDeal>): Promise<Deal>;
  
  getTasks(): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, updates: Partial<InsertTask>): Promise<Task>;
  
  getDashboardSummary(): Promise<{
    totalCustomers: number;
    totalDeals: number;
    totalRevenue: number;
    openTasks: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getCustomers(): Promise<Customer[]> {
    return await db.select().from(customers);
  }

  async getCustomer(id: number): Promise<Customer | undefined> {
    const result = await db.select().from(customers).where(eq(customers.id, id));
    return result[0];
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async getDeals(): Promise<Deal[]> {
    return await db.select().from(deals);
  }

  async createDeal(deal: InsertDeal): Promise<Deal> {
    const [newDeal] = await db.insert(deals).values(deal).returning();
    return newDeal;
  }

  async updateDeal(id: number, updates: Partial<InsertDeal>): Promise<Deal> {
    const [updated] = await db.update(deals)
      .set(updates)
      .where(eq(deals.id, id))
      .returning();
    return updated;
  }

  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks);
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async updateTask(id: number, updates: Partial<InsertTask>): Promise<Task> {
    const [updated] = await db.update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return updated;
  }

  async getDashboardSummary(): Promise<{
    totalCustomers: number;
    totalDeals: number;
    totalRevenue: number;
    openTasks: number;
  }> {
    const allCustomers = await this.getCustomers();
    const allDeals = await this.getDeals();
    const allTasks = await this.getTasks();

    const totalRevenue = allDeals.reduce((sum, deal) => {
      if (deal.stage === 'won') {
        return sum + Number(deal.value);
      }
      return sum;
    }, 0);

    const openTasks = allTasks.filter(task => !task.completed).length;

    return {
      totalCustomers: allCustomers.length,
      totalDeals: allDeals.length,
      totalRevenue,
      openTasks,
    };
  }
}

export const storage = new DatabaseStorage();
