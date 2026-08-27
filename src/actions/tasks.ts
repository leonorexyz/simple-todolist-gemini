"use server";

import { db } from "@/db";
import { tasks, Task, TaskStatus } from "@/db/schema";
import { eq, like, and, gte, lte, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export interface TaskFilters {
  search?: string;
  date?: string;
  status?: string;
}

export async function getTasks(filters?: TaskFilters): Promise<Task[]> {
  try {
    const conditions = [];

    if (filters?.search && filters.search.trim() !== "") {
      conditions.push(like(tasks.name, `%${filters.search.trim()}%`));
    }

    if (filters?.status && ["todo", "in_progress", "done"].includes(filters.status)) {
      conditions.push(eq(tasks.status, filters.status as TaskStatus));
    }

    if (filters?.date && /^\d{4}-\d{2}-\d{2}$/.test(filters.date)) {
      const [year, month, day] = filters.date.split("-").map(Number);
      // Construct date range for the day in local time
      const startDate = new Date(year, month - 1, day, 0, 0, 0, 0);
      const endDate = new Date(year, month - 1, day, 23, 59, 59, 999);
      conditions.push(gte(tasks.createdAt, startDate));
      conditions.push(lte(tasks.createdAt, endDate));
    }

    let query = db.select().from(tasks).$dynamic();
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const result = await query.orderBy(desc(tasks.createdAt));
    return result;
  } catch (error) {
    console.error("Error fetching tasks:", error);
    throw new Error("Failed to process task");
  }
}

export async function getTask(id: number): Promise<Task | null> {
  try {
    const results = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
    return results[0] || null;
  } catch (error) {
    console.error(`Error fetching task ${id}:`, error);
    throw new Error("Failed to process task");
  }
}

export interface FormState {
  error?: string;
  success?: boolean;
}

export async function createTask(
  prevState: FormState | null,
  formData: FormData
): Promise<FormState> {
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();
  const statusInput = formData.get("status") as string;

  if (!name) {
    return { error: "Task name is required" };
  }

  const validStatuses: TaskStatus[] = ["todo", "in_progress", "done"];
  const status: TaskStatus = validStatuses.includes(statusInput as TaskStatus)
    ? (statusInput as TaskStatus)
    : "todo";

  try {
    await db.insert(tasks).values({
      name,
      description: description || null,
      status,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("Error creating task:", error);
    return { error: "Failed to process task" };
  }

  revalidatePath("/");
  redirect("/");
}

export async function updateTask(
  id: number,
  prevState: FormState | null,
  formData: FormData
): Promise<FormState> {
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();
  const statusInput = formData.get("status") as string;

  if (!name) {
    return { error: "Task name is required" };
  }

  const validStatuses: TaskStatus[] = ["todo", "in_progress", "done"];
  const status: TaskStatus = validStatuses.includes(statusInput as TaskStatus)
    ? (statusInput as TaskStatus)
    : "todo";

  try {
    const existing = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
    if (!existing || existing.length === 0) {
      return { error: "Task not found" };
    }

    await db
      .update(tasks)
      .set({
        name,
        description: description || null,
        status,
      })
      .where(eq(tasks.id, id));
  } catch (error) {
    console.error(`Error updating task ${id}:`, error);
    return { error: "Failed to process task" };
  }

  revalidatePath("/");
  revalidatePath(`/tasks/${id}`);
  return { success: true };
}

export async function deleteTask(id: number): Promise<void> {
  try {
    const existing = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
    if (!existing || existing.length === 0) {
      throw new Error("Task not found");
    }

    await db.delete(tasks).where(eq(tasks.id, id));
  } catch (error) {
    console.error(`Error deleting task ${id}:`, error);
    throw new Error("Failed to process task");
  }

  revalidatePath("/");
  redirect("/");
}
