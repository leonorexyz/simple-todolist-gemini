import Link from "next/link";
import { createTask } from "@/actions/tasks";
import { TaskForm } from "@/components/task-form";

export default function NewTaskPage() {
  return (
    <main className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Create Task
        </h1>
        <Link
          href="/"
          className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          &larr; Back to Task List
        </Link>
      </div>

      {/* Form Container */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <TaskForm action={createTask} onCancelHref="/" />
      </div>
    </main>
  );
}
