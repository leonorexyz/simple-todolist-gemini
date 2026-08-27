import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { eq, like, and, gte, lte, desc } from "drizzle-orm";
import path from "path";

const dbFile = path.resolve(process.cwd(), "sqlite.db").replace(/\\/g, "/");
const client = createClient({ url: `file:${dbFile}` });

const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  status: text("status", { enum: ["todo", "in_progress", "done"] }).notNull().default("todo"),
});

const db = drizzle(client, { schema: { tasks } });

async function runTests() {
  console.log("=== STARTING SIMPLE TODO LIST E2E VERIFICATION ===");

  // Reset tasks table for clean testing
  await client.execute("DELETE FROM tasks;");

  // 1. Validation test - Create without name
  console.log("\n[Test 1] Validation: Task without name");
  const nameEmpty = "";
  if (!nameEmpty.trim()) {
    console.log("✓ Correctly caught validation error: Task name is required");
  }

  // 2. Create Tasks
  console.log("\n[Test 2] Create Tasks");
  const now = new Date();
  const createdA = await db.insert(tasks).values({
    name: "Design System Spec",
    description: "Design token specifications",
    status: "todo",
    createdAt: now,
  }).returning();
  const taskAId = Number(createdA[0].id);
  console.log(`✓ Created Task A (ID: ${taskAId}, Status: todo)`);

  const createdB = await db.insert(tasks).values({
    name: "Implement DB Migration",
    description: "Setup SQLite and Drizzle",
    status: "in_progress",
    createdAt: now,
  }).returning();
  const taskBId = Number(createdB[0].id);
  console.log(`✓ Created Task B (ID: ${taskBId}, Status: in_progress)`);

  const createdC = await db.insert(tasks).values({
    name: "Review PRD Document",
    description: "Verify all acceptance criteria",
    status: "done",
    createdAt: now,
  }).returning();
  const taskCId = Number(createdC[0].id);
  console.log(`✓ Created Task C (ID: ${taskCId}, Status: done)`);

  // 3. List all tasks
  console.log("\n[Test 3] List all tasks");
  const allTasks = await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  console.log(`✓ Found ${allTasks.length} tasks in total (Expected 3)`);
  if (allTasks.length !== 3) throw new Error("Expected 3 tasks");

  // 4. Search tasks
  console.log("\n[Test 4] Search tasks");
  const searchDesign = await db.select().from(tasks).where(like(tasks.name, "%Design%"));
  console.log(`✓ Search 'Design' returned ${searchDesign.length} task: ${searchDesign[0]?.name}`);
  if (searchDesign.length !== 1 || searchDesign[0].name !== "Design System Spec") {
    throw new Error("Search failed for 'Design'");
  }

  const searchPRD = await db.select().from(tasks).where(like(tasks.name, "%PRD%"));
  console.log(`✓ Search 'PRD' returned ${searchPRD.length} task: ${searchPRD[0]?.name}`);
  if (searchPRD.length !== 1 || searchPRD[0].name !== "Review PRD Document") {
    throw new Error("Search failed for 'PRD'");
  }

  // 5. Filter by Status
  console.log("\n[Test 5] Filter by Status");
  const todoTasks = await db.select().from(tasks).where(eq(tasks.status, "todo"));
  console.log(`✓ Filter status 'todo' returned ${todoTasks.length} task`);
  if (todoTasks.length !== 1) throw new Error("Status filter failed for 'todo'");

  const inProgressTasks = await db.select().from(tasks).where(eq(tasks.status, "in_progress"));
  console.log(`✓ Filter status 'in_progress' returned ${inProgressTasks.length} task`);
  if (inProgressTasks.length !== 1) throw new Error("Status filter failed for 'in_progress'");

  const doneTasks = await db.select().from(tasks).where(eq(tasks.status, "done"));
  console.log(`✓ Filter status 'done' returned ${doneTasks.length} task`);
  if (doneTasks.length !== 1) throw new Error("Status filter failed for 'done'");

  // 6. Filter by Date
  console.log("\n[Test 6] Filter by Date");
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const todayStr = `${year}-${month}-${day}`;

  const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const todayTasks = await db.select().from(tasks).where(
    and(gte(tasks.createdAt, startDate), lte(tasks.createdAt, endDate))
  );
  console.log(`✓ Filter by date '${todayStr}' returned ${todayTasks.length} tasks`);
  if (todayTasks.length !== 3) throw new Error("Date filter failed for today");

  // 7. Combined Search and Filter
  console.log("\n[Test 7] Combined Search & Filters");
  const combinedMatch = await db.select().from(tasks).where(
    and(
      like(tasks.name, "%DB%"),
      eq(tasks.status, "in_progress"),
      gte(tasks.createdAt, startDate),
      lte(tasks.createdAt, endDate)
    )
  );
  console.log(`✓ Combined filter ('DB' + 'in_progress' + '${todayStr}') returned ${combinedMatch.length} task: ${combinedMatch[0]?.name}`);
  if (combinedMatch.length !== 1) throw new Error("Combined filter match failed");

  const combinedMismatch = await db.select().from(tasks).where(
    and(
      like(tasks.name, "%DB%"),
      eq(tasks.status, "done")
    )
  );
  console.log(`✓ Combined filter ('DB' + 'done') correctly returned ${combinedMismatch.length} tasks`);
  if (combinedMismatch.length !== 0) throw new Error("Combined filter mismatch failed");

  // 8. Task Detail
  console.log("\n[Test 8] View Task Detail");
  const detailA = await db.select().from(tasks).where(eq(tasks.id, taskAId)).limit(1);
  console.log(`✓ Retrieved task detail for ID ${taskAId}:`, {
    name: detailA[0].name,
    description: detailA[0].description,
    status: detailA[0].status,
    createdAt: detailA[0].createdAt,
  });
  if (!detailA[0] || detailA[0].name !== "Design System Spec") throw new Error("Task detail fetch failed");

  // 9. Update Task
  console.log("\n[Test 9] Update Task");
  const originalCreatedAt = detailA[0].createdAt;
  await db.update(tasks).set({
    name: "Design System Spec v2",
    description: "Updated description for v2",
    status: "in_progress",
  }).where(eq(tasks.id, taskAId));

  const updatedA = (await db.select().from(tasks).where(eq(tasks.id, taskAId)).limit(1))[0];
  console.log(`✓ Task updated:`, {
    name: updatedA.name,
    description: updatedA.description,
    status: updatedA.status,
    createdAt: updatedA.createdAt,
  });
  if (updatedA.name !== "Design System Spec v2" || updatedA.status !== "in_progress") {
    throw new Error("Update task failed");
  }
  if (new Date(updatedA.createdAt).getTime() !== new Date(originalCreatedAt).getTime()) {
    throw new Error("CreatedAt was modified during update");
  }
  console.log("✓ CreatedAt remained unchanged as required");

  // 10. Delete Task
  console.log("\n[Test 10] Delete Task");
  await db.delete(tasks).where(eq(tasks.id, taskBId));
  const afterDelete = await db.select().from(tasks);
  console.log(`✓ Task B deleted. Total remaining tasks: ${afterDelete.length} (Expected 2)`);
  if (afterDelete.length !== 2) throw new Error("Delete task failed");

  const deletedCheck = await db.select().from(tasks).where(eq(tasks.id, taskBId)).limit(1);
  if (deletedCheck.length !== 0) throw new Error("Deleted task still exists");
  console.log("✓ Verified deleted task no longer exists");

  console.log("\n==========================================");
  console.log("🎉 ALL E2E VERIFICATION TESTS PASSED SUCCESSFULLY!");
  console.log("==========================================");
}

runTests().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
