"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Task, TaskStatus } from "@/db/schema";
import { FormState } from "@/actions/tasks";
import { formatDate } from "@/lib/utils";

interface TaskFormProps {
  task?: Task;
  action: (prevState: FormState | null, formData: FormData) => Promise<FormState>;
  onCancelHref?: string;
  onSuccess?: () => void;
}

export function TaskForm({
  task,
  action,
  onCancelHref = "/",
  onSuccess,
}: TaskFormProps) {
  const isEditing = !!task;

  const [state, formAction, isPending] = useActionState(
    async (prevState: FormState | null, formData: FormData) => {
      const result = await action(prevState, formData);
      if (result?.success && onSuccess) {
        onSuccess();
      }
      return result;
    },
    null
  );

  return (
    <form action={formAction} className="space-y-6">
      {state?.error && (
        <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {state.error}
        </div>
      )}

      {/* Task Name */}
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Task Name <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={task?.name || ""}
          placeholder="Enter task name"
          required
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={task?.description || ""}
          placeholder="Enter task description (optional)"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>

      {/* Status */}
      <div>
        <label
          htmlFor="status"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Status <span className="text-red-500">*</span>
        </label>
        <select
          id="status"
          name="status"
          defaultValue={task?.status || "todo"}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          <option value="todo">Todo</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* Created Date (Read-only for Edit mode) */}
      {isEditing && task && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Created Date
          </label>
          <div className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 text-sm">
            {formatDate(task.createdAt)}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium text-sm rounded-lg transition-colors shadow-sm cursor-pointer"
        >
          {isPending ? "Saving..." : "Save"}
        </button>
        <Link
          href={onCancelHref}
          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-lg transition-colors inline-block text-center"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
