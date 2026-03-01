'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

type Video = { id: number; title: string; order_index: number };
type Section = { id: number; name: string; order_index: number; videos: Video[] };
type CourseRes = { course: { id: number; name: string; sections: Section[] } };

export function CourseSidebar({ courseId }: { courseId: string }) {
  const pathname = usePathname();
  const id = parseInt(courseId, 10);
  const { data, isLoading } = useQuery({
    queryKey: ['course', id],
    queryFn: async () => {
      const res = await apiFetch<CourseRes>(`/courses/${id}`);
      if (res.error || !res.data) throw new Error(res.error || 'Failed to load course');
      return res.data;
    },
    enabled: !isNaN(id),
  });

  const currentVideoId = pathname.match(/\/videos\/(\d+)/)?.[1];

  if (isLoading || !data) {
    return (
      <aside className="w-64 border-r border-slate-200 bg-white p-4">
        <div className="animate-pulse text-slate-400 text-sm">Loading…</div>
      </aside>
    );
  }

  const { course } = data;

  return (
    <aside className="w-64 border-r border-slate-200 bg-white flex flex-col overflow-hidden">
      <div className="p-4 border-b border-slate-100">
        <Link href={`/courses/${course.id}`} className="font-semibold text-slate-800 hover:text-accent">
          {course.name}
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto p-2">
        {course.sections.map((section) => (
            <div key={section.id} className="mb-2">
              <div className="px-2 py-1 text-xs font-medium text-slate-500 uppercase tracking-wide">
                {section.name}
              </div>
              <ul className="space-y-0.5">
                {section.videos.map((video) => {
                  const isActive = currentVideoId === String(video.id);
                  return (
                    <li key={video.id}>
                      <Link
                        href={`/courses/${course.id}/videos/${video.id}`}
                        className={`block px-3 py-2 rounded-lg text-sm transition ${
                          isActive
                            ? 'bg-accent/10 text-accent font-medium'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {video.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
        ))}
      </nav>
    </aside>
  );
}
