import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100">
      <h1 className="text-4xl font-bold text-slate-800 mb-2">LMS</h1>
      <p className="text-slate-600 mb-8">Learn at your own pace</p>
      <div className="flex gap-4">
        <Link
          href="/login"
          className="px-6 py-3 rounded-lg bg-slate-200 text-slate-800 font-medium hover:bg-slate-300 transition"
        >
          Log in
        </Link>
        <Link
          href="/register"
          className="px-6 py-3 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover transition"
        >
          Sign up
        </Link>
        <Link
          href="/dashboard"
          className="px-6 py-3 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-100 transition"
        >
          Dashboard
        </Link>
      </div>
    </div>
  );
}
