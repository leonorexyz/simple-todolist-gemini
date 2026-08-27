import Link from "next/link";
import { getTasks } from "@/actions/tasks";
import { TaskList } from "@/components/task-list";
import { TaskSearch } from "@/components/task-search";
import { TaskFilter } from "@/components/task-filter";

interface HomePageProps {
  searchParams: Promise<{
    search?: string;
    date?: string;
    status?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams = await searchParams;
  const tasks = await getTasks({
    search: resolvedParams.search,
    date: resolvedParams.date,
    status: resolvedParams.status,
  });

  return (
    <main className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Todo List
        </h1>
        <Link
          href="/tasks/new"
          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-colors shadow-sm"
        >
          Create Task
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <TaskSearch />
        <TaskFilter />
      </div>

      <hr className="border-slate-200" />

      {/* Task List */}
      <div>
        <TaskList tasks={tasks} />
      </div>

      <hr className="border-slate-200" />

      {/* Bottom Action */}
      <div className="pt-2">
        <Link
          href="/tasks/new"
          className="w-full inline-flex items-center justify-center px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-colors shadow-sm"
        >
          Create Task
        </Link>
      </div>
    </main>
  );
}
