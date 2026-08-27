"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Task } from "@/db/schema";
import { deleteTask, updateTask } from "@/actions/tasks";
import { formatDate, getStatusBadgeClass, getStatusLabel } from "@/lib/utils";
import { TaskForm } from "./task-form";

interface TaskDetailClientProps {
  task: Task;
}

export function TaskDetailClient({ task }: TaskDetailClientProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, startDeleteTransition] = useTransition();
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleUpdateAction = updateTask.bind(null, task.id);

  function handleDelete() {
    if (confirm("Are you sure you want to delete this task?")) {
      startDeleteTransition(async () => {
        try {
          await deleteTask(task.id);
        } catch (err) {
          console.error(err);
          setDeleteError("Failed to delete task");
        }
      });
    }
  }

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
      {deleteError && (
        <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {deleteError}
        </div>
      )}

      {isEditing ? (
        <div>
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-800">Edit Task</h2>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              Cancel Edit
            </button>
          </div>
          <TaskForm
            task={task}
            action={handleUpdateAction}
            onCancelHref="#"
            onSuccess={() => setIsEditing(false)}
          />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Task Name */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Task Name
            </h2>
            <p className="text-xl font-bold text-slate-900">{task.name}</p>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Description
            </h2>
            <p className="text-base text-slate-700 whitespace-pre-wrap">
              {task.description || (
                <span className="text-slate-400 italic">No description</span>
              )}
            </p>
          </div>

          {/* Created Date */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Created Date
            </h2>
            <p className="text-base text-slate-700">
              {formatDate(task.createdAt)}
            </p>
          </div>

          {/* Status */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Status
            </h2>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadgeClass(
                task.status
              )}`}
            >
              {getStatusLabel(task.status)}
            </span>
          </div>

          <hr className="border-slate-100" />

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-colors shadow-sm"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-medium text-sm rounded-lg border border-red-200 transition-colors disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
            <Link
              href="/"
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-lg transition-colors"
            >
              Back to Task List
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
