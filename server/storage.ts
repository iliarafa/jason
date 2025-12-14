import { type User, type InsertUser } from "@shared/schema";
import { randomUUID } from "crypto";

export interface ModeUsage {
  dataCount: number;
  creativeCount: number;
}

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getGuestUsage(ip: string): Promise<{ count: number } | null>;
  incrementGuestUsage(ip: string): Promise<number>;
  getModeUsage(ip: string): Promise<ModeUsage>;
  incrementModeUsage(ip: string, mode: "data" | "creative"): Promise<ModeUsage>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private guestUsage: Map<string, number>;
  private modeUsage: Map<string, ModeUsage>;

  constructor() {
    this.users = new Map();
    this.guestUsage = new Map();
    this.modeUsage = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getGuestUsage(ip: string): Promise<{ count: number } | null> {
    const count = this.guestUsage.get(ip);
    return count !== undefined ? { count } : null;
  }

  async incrementGuestUsage(ip: string): Promise<number> {
    const currentCount = this.guestUsage.get(ip) || 0;
    const newCount = currentCount + 1;
    this.guestUsage.set(ip, newCount);
    return newCount;
  }

  async getModeUsage(ip: string): Promise<ModeUsage> {
    return this.modeUsage.get(ip) || { dataCount: 0, creativeCount: 0 };
  }

  async incrementModeUsage(ip: string, mode: "data" | "creative"): Promise<ModeUsage> {
    const current = await this.getModeUsage(ip);
    if (mode === "data") {
      current.dataCount += 1;
    } else {
      current.creativeCount += 1;
    }
    this.modeUsage.set(ip, current);
    return current;
  }
}

export const storage = new MemStorage();
