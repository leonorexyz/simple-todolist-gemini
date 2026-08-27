import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm text-center space-y-4 my-8">
      <h2 className="text-xl font-bold text-slate-800">Task not found</h2>
      <p className="text-sm text-slate-500">
        The task you are looking for does not exist or has been deleted.
      </p>
      <div className="pt-2">
        <Link
          href="/"
          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-colors shadow-sm"
        >
          Back to Task List
        </Link>
      </div>
    </div>
  );
}
