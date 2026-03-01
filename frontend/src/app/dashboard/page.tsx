'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

type Course = {
  id: number;
  name: string;
  description: string | null;
  enrolled: boolean;
};

type CoursesRes = { courses: Course[] };

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      const res = await apiFetch<CoursesRes>('/courses');
      if (res.error || !res.data) throw new Error(res.error || 'Failed to load courses');
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="p-8 flex justify-center">
        <div className="animate-pulse text-slate-500">Loading courses…</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-red-600">
        {error instanceof Error ? error.message : 'Failed to load courses'}
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Courses</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {data.courses.map((course) => (
          <Link
            key={course.id}
            href={`/courses/${course.id}`}
            className="block p-5 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-accent/30 transition"
          >
            <h2 className="font-semibold text-slate-800">{course.name}</h2>
            {course.description && (
              <p className="mt-1 text-sm text-slate-600 line-clamp-2">{course.description}</p>
            )}
            {course.enrolled && (
              <span className="inline-block mt-2 text-xs font-medium text-accent">Enrolled</span>
            )}
          </Link>
        ))}
      </div>
      {data.courses.length === 0 && (
        <p className="text-slate-500">No courses yet.</p>
      )}
    </div>
  );
}
