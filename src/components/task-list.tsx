import Link from "next/link";
import { Task } from "@/db/schema";
import { formatDate, getStatusBadgeClass, getStatusLabel } from "@/lib/utils";

interface TaskListProps {
  tasks: Task[];
}

export function TaskList({ tasks }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="py-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
        <p className="text-base font-medium">No tasks found</p>
        <p className="text-sm text-slate-400 mt-1">
          Create a new task or adjust your search / filters.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <Link
          key={task.id}
          href={`/tasks/${task.id}`}
          className="block p-4 bg-white rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-sm transition-all duration-150 group"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h2 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 truncate transition-colors">
                {task.name}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Created: {formatDate(task.createdAt)}
              </p>
            </div>
            <div className="flex-shrink-0">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeClass(
                  task.status
                )}`}
              >
                {getStatusLabel(task.status)}
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
