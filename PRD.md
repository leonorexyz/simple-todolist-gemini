# Product Requirements Document — Simple Todo List

## 1. Overview

### Product Name
Simple Todo List

### Objective
Membuat aplikasi Todo List sederhana sebagai kebutuhan demo menggunakan:

- Next.js 16
- App Router
- Drizzle ORM
- SQLite

Aplikasi memungkinkan user untuk melihat daftar task, mencari dan memfilter task, melihat detail task, serta melakukan operasi CRUD terhadap task.

Implementasi harus mengikuti scope yang ditentukan dan **tidak menambahkan fitur di luar requirement**.

---

# 2. Scope

## 2.1 In Scope

Aplikasi memiliki dua area utama:

1. Task List
2. Task Detail

Fitur yang tersedia:

- List Task
- Create Task
- View Task Detail
- Update Task
- Delete Task
- Search Task
- Filter berdasarkan tanggal
- Filter berdasarkan status

---

## 2.2 Out of Scope

Untuk menjaga aplikasi tetap sederhana sebagai demo, fitur berikut **tidak boleh ditambahkan**:

- Authentication
- User management
- Task ownership
- Priority
- Category
- Tags
- Due date
- Reminder
- Notification
- Attachment
- Comments
- Subtask
- Sorting tambahan
- Pagination
- Dashboard
- Analytics
- Activity history
- Audit trail
- Dark mode
- Drag-and-drop
- External API integration
- Real-time update

---

# 3. Functional Requirements

## FR-01 — Task List

User dapat melihat seluruh task yang tersimpan.

Informasi yang ditampilkan pada list:

- Task Name
- Created Date
- Status

Task dapat dipilih untuk membuka halaman detail.

---

## FR-02 — Create Task

User dapat membuat task baru.

Field:

| Field | Type | Required |
|---|---|---:|
| Task Name | Text | Yes |
| Description | Text | No |
| Status | Status | Yes |

Created Date dibuat otomatis oleh sistem ketika task dibuat.

Default status:

`todo`

---

## FR-03 — Task Detail

User dapat membuka detail suatu task.

Informasi yang tersedia hanya:

- Task Name
- Description
- Created Date
- Status

Tidak boleh menampilkan metadata tambahan.

---

## FR-04 — Update Task

User dapat mengubah:

- Task Name
- Description
- Status

Created Date tidak dapat diubah.

---

## FR-05 — Delete Task

User dapat menghapus task.

Setelah task berhasil dihapus, user kembali ke halaman Task List.

---

## FR-06 — Search Task

User dapat mencari task berdasarkan:

`Task Name`

Search dilakukan terhadap task yang tersimpan.

Tidak diperlukan full-text search atau search engine tambahan.

---

## FR-07 — Date Filter

User dapat memfilter task berdasarkan:

`Created Date`

Filter menggunakan tanggal pembuatan task.

---

## FR-08 — Status Filter

User dapat memfilter task berdasarkan status.

Status yang tersedia:

- Todo
- In Progress
- Done

Representasi nilai database:

```text
todo
in_progress
done
```

---

# 4. User Flow

## Task List

```text
Open Application
      |
      v
Task List
      |
      +--> Search Task
      |
      +--> Filter by Date
      |
      +--> Filter by Status
      |
      +--> Create Task
      |
      +--> Select Task
                |
                v
           Task Detail
```

## Task Detail

```text
Task Detail
    |
    +--> Update Task
    |
    +--> Delete Task
    |
    +--> Back to Task List
```

---

# 5. Architecture Plan

## 5.1 Architecture

Aplikasi menggunakan single Next.js application.

```text
Browser
   |
   v
Next.js 16
App Router
   |
   +----------------------+
   |                      |
   v                      v
Server Components    Server Actions
                          |
                          v
                     Task Service
                          |
                          v
                     Drizzle ORM
                          |
                          v
                        SQLite
```

Tidak diperlukan backend service terpisah.

---

# 6. Application Structure

Struktur aplikasi:

```text
src/
├── app/
│   ├── page.tsx
│   │
│   └── tasks/
│       ├── new/
│       │   └── page.tsx
│       │
│       └── [id]/
│           └── page.tsx
│
├── components/
│   ├── task-list.tsx
│   ├── task-form.tsx
│   ├── task-search.tsx
│   └── task-filter.tsx
│
├── db/
│   ├── index.ts
│   └── schema.ts
│
└── actions/
    └── tasks.ts
```

Responsibility:

### `app/page.tsx`

Task List page.

Menangani:

- task listing
- search
- date filter
- status filter

### `app/tasks/new/page.tsx`

Create Task page.

### `app/tasks/[id]/page.tsx`

Task Detail page.

Menangani:

- view detail
- update
- delete

### `actions/tasks.ts`

Menangani operasi:

```text
createTask
getTasks
getTask
updateTask
deleteTask
```

---

# 7. Database Schema

## Table: `tasks`

| Column | Type | Constraint |
|---|---|---|
| id | INTEGER | Primary Key, Auto Increment |
| name | TEXT | NOT NULL |
| description | TEXT | Nullable |
| created_at | INTEGER / Timestamp | NOT NULL |
| status | TEXT | NOT NULL |

Drizzle schema concept:

```typescript
export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  name: text("name").notNull(),

  description: text("description"),

  createdAt: integer("created_at", {
    mode: "timestamp",
  }).notNull(),

  status: text("status", {
    enum: ["todo", "in_progress", "done"],
  }).notNull(),
});
```

Tidak terdapat tabel lain.

---

# 8. Data Model

```text
Task
────────────────────────

id
name
description
createdAt
status
```

Relationship:

```text
None
```

Seluruh task berdiri sendiri.

---

# 9. Query Requirements

## List Task

Basic query:

```sql
SELECT *
FROM tasks;
```

---

## Search

Search berdasarkan Task Name:

```sql
WHERE name LIKE '%keyword%'
```

---

## Status Filter

```sql
WHERE status = ?
```

---

## Date Filter

```sql
WHERE DATE(created_at) = ?
```

---

## Combined Filter

Search dan filter harus dapat digunakan bersamaan.

Concept:

```text
WHERE
    name matches search
AND created_at matches date
AND status matches status
```

Condition hanya digunakan ketika nilai filter diberikan.

---

# 10. UI Requirements

## 10.1 Task List Page

Halaman utama memiliki:

```text
Todo List

[ Search Task ]

[ Date ] [ Status ]

--------------------------------

Task A
Created: 28 Aug 2026
Status: Todo

Task B
Created: 28 Aug 2026
Status: Done

--------------------------------

[ Create Task ]
```

Tidak diperlukan informasi tambahan.

---

# 11. Create Task Page

Form:

```text
Task Name
[________________]

Description
[________________]
[________________]

Status
[ Todo          ]

[ Save ]
```

---

# 12. Task Detail Page

```text
Task Name

Description

Created Date

Status

[ Edit ]
[ Delete ]
```

Saat Edit:

```text
Task Name
[________________]

Description
[________________]
[________________]

Status
[________________]

Created Date
28 Aug 2026

[ Save ]
```

Created Date bersifat read-only.

---

# 13. Validation

## Task Name

Required.

Tidak boleh menyimpan task tanpa Task Name.

---

## Description

Optional.

---

## Status

Required.

Hanya menerima:

```text
todo
in_progress
done
```

---

# 14. Error Handling

Aplikasi hanya perlu menangani error dasar.

### Task tidak ditemukan

Jika ID task tidak ditemukan:

```text
Task not found
```

### Validation failure

Jika Task Name kosong:

```text
Task name is required
```

### Database operation failure

Jika operasi database gagal:

```text
Failed to process task
```

Tidak diperlukan custom error management system.

---

# 15. Implementation Process

Implementasi dilakukan dalam dua fase.

---

# Phase 1 — Architecture & Schema

## Step 1 — Initialize Application

Setup:

```text
Next.js 16
TypeScript
App Router
```

Dependencies:

```text
drizzle-orm
drizzle-kit
better-sqlite3
```

---

## Step 2 — Database Setup

Create:

```text
SQLite database
Drizzle configuration
Database connection
```

---

## Step 3 — Schema

Create table:

```text
tasks
```

Columns:

```text
id
name
description
created_at
status
```

Generate dan jalankan migration.

---

## Step 4 — Application Route Design

Routes:

```text
/
```

Task List.

```text
/tasks/new
```

Create Task.

```text
/tasks/[id]
```

Task Detail / Update / Delete.

---

## Step 5 — Task Actions

Implement:

```text
getTasks()
getTask(id)
createTask(data)
updateTask(id, data)
deleteTask(id)
```

---

# Phase 2 — Implementation

## Step 1 — Task List

Implement:

- get tasks
- render task list
- link to task detail

---

## Step 2 — Create Task

Implement:

- create form
- validation
- database insert
- redirect to task list

---

## Step 3 — Task Detail

Implement:

- get task by ID
- render task detail

---

## Step 4 — Update Task

Implement:

- edit task
- validation
- database update

---

## Step 5 — Delete Task

Implement:

- delete task
- redirect to task list

---

## Step 6 — Search

Implement Task Name search.

Example URL:

```text
/?search=meeting
```

---

## Step 7 — Status Filter

Example:

```text
/?status=todo
```

---

## Step 8 — Date Filter

Example:

```text
/?date=2026-08-28
```

---

## Step 9 — Combined Query

Example:

```text
/?search=meeting&status=todo&date=2026-08-28
```

Server membaca query parameter dan membangun Drizzle query berdasarkan filter yang tersedia.

---

# 16. Acceptance Criteria

Aplikasi dianggap selesai ketika:

### CRUD

- User dapat membuat task.
- User dapat melihat semua task.
- User dapat membuka detail task.
- User dapat mengubah task.
- User dapat menghapus task.

### Search

- User dapat mencari task berdasarkan Task Name.

### Filter

- User dapat memfilter task berdasarkan Created Date.
- User dapat memfilter task berdasarkan Status.
- Search, Date Filter, dan Status Filter dapat digunakan bersamaan.

### Task Model

Setiap task hanya memiliki:

```text
Task Name
Description
Created Date
Status
```

### Technical

Aplikasi menggunakan:

```text
Next.js 16
App Router
Drizzle ORM
SQLite
```

Tidak terdapat service backend terpisah.

---

# 17. Definition of Done

Demo dinyatakan selesai apabila flow berikut berhasil dijalankan:

```text
Create Task
    ↓
Task muncul di List
    ↓
Search Task
    ↓
Filter Task
    ↓
Open Task Detail
    ↓
Update Task
    ↓
Delete Task
```

Tanpa fitur tambahan di luar scope PRD.