import { type User, type InsertUser } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getGuestUsage(ip: string): Promise<{ count: number } | null>;
  incrementGuestUsage(ip: string): Promise<number>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private guestUsage: Map<string, number>;

  constructor() {
    this.users = new Map();
    this.guestUsage = new Map();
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
}

export const storage = new MemStorage();
