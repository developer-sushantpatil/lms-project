'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

type Video = { id: number; title: string; order_index: number };
type Section = { id: number; name: string; order_index: number; videos: Video[] };
type CourseRes = { course: { id: number; name: string; description: string | null; enrolled: boolean; sections: Section[] } };

export default function CoursePage({ params }: { params: { id: string } }) {
  const courseId = parseInt(params.id, 10);
  const queryClient = useQueryClient();
  const [enrolling, setEnrolling] = useState(false);
  const { data, isLoading, error } = useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      const res = await apiFetch<CourseRes>(`/courses/${courseId}`);
      if (res.error || !res.data) throw new Error(res.error || 'Failed to load course');
      return res.data;
    },
    enabled: !isNaN(courseId),
  });

  if (isLoading) {
    return (
      <div className="p-8 flex justify-center">
        <div className="animate-pulse text-slate-500">Loading course…</div>
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className="p-8 text-red-600">
        {error instanceof Error ? error.message : 'Course not found'}
      </div>
    );
  }

  const { course } = data;
  const firstVideo = course.sections[0]?.videos[0];

  async function handleEnroll() {
    setEnrolling(true);
    await apiFetch('/enrollments', {
      method: 'POST',
      body: JSON.stringify({ subject_id: course.id }),
    });
    queryClient.invalidateQueries({ queryKey: ['course', courseId] });
    queryClient.invalidateQueries({ queryKey: ['courses'] });
    setEnrolling(false);
  }

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{course.name}</h1>
          {course.description && (
            <p className="mt-2 text-slate-600">{course.description}</p>
          )}
        </div>
        {!course.enrolled && (
          <button
            type="button"
            onClick={handleEnroll}
            disabled={enrolling}
            className="shrink-0 px-4 py-2 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover disabled:opacity-50 transition"
          >
            {enrolling ? 'Enrolling…' : 'Enroll'}
          </button>
        )}
      </div>
      <div className="mt-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-3">Path to learn</h2>
        <ul className="space-y-4">
          {course.sections.map((section) => (
            <li key={section.id}>
              <div className="text-sm font-medium text-slate-500 uppercase tracking-wide">
                {section.name}
              </div>
              <ul className="mt-1 space-y-1">
                {section.videos.map((video) => (
                  <li key={video.id}>
                    <Link
                      href={`/courses/${course.id}/videos/${video.id}`}
                      className="text-accent hover:underline"
                    >
                      {video.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
      {firstVideo && (
        <Link
          href={`/courses/${course.id}/videos/${firstVideo.id}`}
          className="inline-block mt-6 px-4 py-2 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover transition"
        >
          Start first video
        </Link>
      )}
    </div>
  );
}
