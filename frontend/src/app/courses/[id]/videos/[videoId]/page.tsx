'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

type VideoData = {
  id: number;
  title: string;
  description: string | null;
  video_url: string;
  section_id: number;
  order_index: number;
  last_watched_seconds: number;
  completed: boolean;
};

type NextRes = { next: { id: number; title: string; section_id: number } | null };

const PROGRESS_THROTTLE_MS = 5000;

export default function VideoPage() {
  const router = useRouter();
  const params = useParams();
  const courseId = params?.id as string;
  const videoIdParam = params?.videoId as string;
  const videoId = parseInt(videoIdParam, 10);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [lastSavedSeconds, setLastSavedSeconds] = useState(0);
  const throttleRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: videoData, isLoading, error } = useQuery({
    queryKey: ['video', videoId],
    queryFn: async () => {
      const res = await apiFetch<VideoData>(`/videos/${videoId}`);
      if (res.error || !res.data) throw new Error(res.error || 'Video not found');
      return res.data;
    },
    enabled: !isNaN(videoId),
  });

  const saveProgress = useCallback(
    async (currentTime: number, completed: boolean) => {
      const res = await apiFetch('/progress', {
        method: 'PUT',
        body: JSON.stringify({
          video_id: videoId,
          last_watched_seconds: Math.floor(currentTime),
          completed,
        }),
      });
      if (!res.error) setLastSavedSeconds(Math.floor(currentTime));
    },
    [videoId]
  );

  useEffect(() => {
    if (!videoData || !videoRef.current) return;
    const video = videoRef.current;
    const startAt = videoData.last_watched_seconds;
    const onLoaded = () => {
      if (startAt > 0) video.currentTime = startAt;
    };
    video.addEventListener('loadedmetadata', onLoaded, { once: true });
    video.src = videoData.video_url;
    video.load();
    return () => video.removeEventListener('loadedmetadata', onLoaded);
  }, [videoData]);

  useEffect(() => {
    if (!videoRef.current || !videoData) return;
    const video = videoRef.current;

    const onTimeUpdate = () => {
      const t = video.currentTime;
      if (Math.floor(t) === lastSavedSeconds) return;
      if (throttleRef.current) return;
      throttleRef.current = setTimeout(() => {
        throttleRef.current = null;
        const nearEnd = video.duration > 0 && t >= video.duration - 2;
        saveProgress(t, nearEnd);
      }, PROGRESS_THROTTLE_MS);
    };

    const onEnded = () => {
      saveProgress(video.duration, true);
    };

    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('ended', onEnded);
    return () => {
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('ended', onEnded);
      if (throttleRef.current) clearTimeout(throttleRef.current);
    };
  }, [videoData, saveProgress, lastSavedSeconds]);

  const goToNext = useCallback(async () => {
    const res = await apiFetch<NextRes>(`/videos/next?video_id=${videoId}&section_id=${videoData?.section_id ?? ''}`);
    if (res.data?.next && courseId) {
      router.push(`/courses/${courseId}/videos/${res.data.next.id}`);
    }
  }, [videoId, videoData?.section_id, courseId, router]);

  if (isLoading) {
    return (
      <div className="p-8 flex justify-center">
        <div className="animate-pulse text-slate-500">Loading video…</div>
      </div>
    );
  }
  if (error || !videoData) {
    return (
      <div className="p-8 text-red-600">
        {error instanceof Error ? error.message : 'Video not found'}
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl">
      <div className="aspect-video w-full max-w-4xl rounded-xl overflow-hidden bg-black">
        <video
          ref={videoRef}
          className="w-full h-full"
          controls
          playsInline
          preload="metadata"
          onEnded={goToNext}
        >
          Your browser does not support the video tag.
        </video>
      </div>
      <div className="mt-4">
        <h1 className="text-xl font-bold text-slate-800">{videoData.title}</h1>
        {videoData.description && (
          <p className="mt-2 text-slate-600">{videoData.description}</p>
        )}
      </div>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={goToNext}
          className="px-4 py-2 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover transition"
        >
          Next video
        </button>
        <Link
          href={`/courses/${courseId}`}
          className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-100 transition"
        >
          Back to course
        </Link>
      </div>
    </div>
  );
}
