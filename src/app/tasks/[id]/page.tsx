import Link from "next/link";
import { notFound } from "next/navigation";
import { getTask } from "@/actions/tasks";
import { TaskDetailClient } from "@/components/task-detail-client";

interface TaskDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function TaskDetailPage({ params }: TaskDetailPageProps) {
  const { id } = await params;
  const taskId = parseInt(id, 10);

  if (isNaN(taskId)) {
    notFound();
  }

  const task = await getTask(taskId);
  if (!task) {
    notFound();
  }

  return (
    <main className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Task Detail
        </h1>
        <Link
          href="/"
          className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          &larr; Back to Task List
        </Link>
      </div>

      <TaskDetailClient task={task} />
    </main>
  );
}
