import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedDatabase() {
  const existingCustomers = await storage.getCustomers();
  
  if (existingCustomers.length === 0) {
    const customer1 = await storage.createCustomer({
      name: "Acme Corporation",
      email: "contact@acme.com",
      phone: "+1 (555) 123-4567",
      company: "Acme Corp",
    });

    const customer2 = await storage.createCustomer({
      name: "TechStart Inc",
      email: "hello@techstart.io",
      phone: "+1 (555) 987-6543",
      company: "TechStart",
    });

    const customer3 = await storage.createCustomer({
      name: "Global Solutions",
      email: "info@globalsolutions.com",
      phone: "+1 (555) 456-7890",
      company: "Global Solutions Ltd",
    });

    await storage.createDeal({
      title: "Website Redesign Project",
      value: "15000",
      stage: "proposal",
      customerId: customer1.id,
    });

    await storage.createDeal({
      title: "CRM Implementation",
      value: "50000",
      stage: "negotiation",
      customerId: customer2.id,
    });

    await storage.createDeal({
      title: "Marketing Campaign",
      value: "8000",
      stage: "lead",
      customerId: customer3.id,
    });

    const deal1 = await storage.createDeal({
      title: "Annual Support Contract",
      value: "25000",
      stage: "won",
      customerId: customer1.id,
    });

    await storage.createTask({
      title: "Follow up with Acme Corp",
      dueDate: new Date(Date.now() + 86400000 * 2),
      completed: false,
      dealId: deal1.id,
    });

    await storage.createTask({
      title: "Prepare proposal for TechStart",
      dueDate: new Date(Date.now() + 86400000 * 5),
      completed: false,
      dealId: null,
    });

    await storage.createTask({
      title: "Schedule demo with Global Solutions",
      dueDate: new Date(Date.now() + 86400000),
      completed: false,
      dealId: null,
    });

    console.log("✅ Database seeded with sample data");
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await seedDatabase();

  app.get(api.customers.list.path, async (req, res) => {
    const customers = await storage.getCustomers();
    res.json(customers);
  });

  app.get(api.customers.get.path, async (req, res) => {
    const customer = await storage.getCustomer(Number(req.params.id));
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(customer);
  });

  app.post(api.customers.create.path, async (req, res) => {
    try {
      const input = api.customers.create.input.parse(req.body);
      const customer = await storage.createCustomer(input);
      res.status(201).json(customer);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.deals.list.path, async (req, res) => {
    const deals = await storage.getDeals();
    res.json(deals);
  });

  app.post(api.deals.create.path, async (req, res) => {
    try {
      const bodySchema = api.deals.create.input.extend({
        value: z.coerce.number(),
        customerId: z.coerce.number().optional(),
      });
      const input = bodySchema.parse(req.body);
      const deal = await storage.createDeal({
        ...input,
        value: String(input.value),
      });
      res.status(201).json(deal);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.deals.update.path, async (req, res) => {
    try {
      const bodySchema = api.deals.update.input.extend({
        value: z.coerce.number().optional(),
        customerId: z.coerce.number().optional(),
      });
      const input = bodySchema.parse(req.body);
      const updates: any = { ...input };
      if (input.value !== undefined) {
        updates.value = String(input.value);
      }
      const deal = await storage.updateDeal(Number(req.params.id), updates);
      res.json(deal);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.tasks.list.path, async (req, res) => {
    const tasks = await storage.getTasks();
    res.json(tasks);
  });

  app.post(api.tasks.create.path, async (req, res) => {
    try {
      const bodySchema = api.tasks.create.input.extend({
        dealId: z.coerce.number().nullable().optional(),
      });
      const input = bodySchema.parse(req.body);
      const task = await storage.createTask(input);
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.tasks.update.path, async (req, res) => {
    try {
      const bodySchema = api.tasks.update.input.extend({
        dealId: z.coerce.number().nullable().optional(),
      });
      const input = bodySchema.parse(req.body);
      const task = await storage.updateTask(Number(req.params.id), input);
      res.json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.dashboard.summary.path, async (req, res) => {
    const summary = await storage.getDashboardSummary();
    res.json(summary);
  });

  return httpServer;
}
