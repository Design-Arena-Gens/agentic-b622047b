'use client';

import { useMemo } from 'react';
import { useVideoStore, VideoStatus } from '@/store/useVideoStore';

const stages: { status: VideoStatus; label: string; accent: string }[] = [
  { status: 'draft', label: 'Draft', accent: 'bg-slate-200 text-slate-700' },
  { status: 'processing', label: 'Rendering', accent: 'bg-amber-200 text-amber-700' },
  { status: 'review', label: 'Brand Review', accent: 'bg-sky-200 text-sky-800' },
  { status: 'scheduled', label: 'Scheduled', accent: 'bg-emerald-200 text-emerald-700' },
  { status: 'published', label: 'Published', accent: 'bg-purple-200 text-purple-700' }
];

export default function PipelineBoard() {
  const videos = useVideoStore((state) => state.videos);
  const selectedIds = useVideoStore((state) => state.selectedIds);

  const stats = useMemo(() => {
    const totals: Record<VideoStatus, number> = {
      draft: 0,
      processing: 0,
      review: 0,
      scheduled: 0,
      published: 0
    };

    videos.forEach((video) => {
      totals[video.status] += 1;
    });

    const totalVideos = videos.length || 1;

    return stages.map((stage) => ({
      ...stage,
      count: totals[stage.status],
      percent: Math.round((totals[stage.status] / totalVideos) * 100)
    }));
  }, [videos]);

  const runningRenders = videos.filter((video) => video.status === 'processing').length;
  const avgProgress =
    videos.filter((video) => video.status === 'processing').reduce((sum, video) => sum + video.progress, 0) /
    Math.max(1, runningRenders);

  return (
    <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {stats.map((stage) => (
          <div key={stage.status} className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 shadow-inner">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
              <span>{stage.label}</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${stage.accent}`}>{stage.count}</span>
            </div>
            <div className="mt-3 text-3xl font-semibold text-slate-900">{stage.percent}%</div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white shadow-inner">
              <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${stage.percent}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-gradient-to-br from-brand-500 via-brand-500/90 to-brand-700 p-5 text-white shadow-lg">
        <div className="flex items-center justify-between text-xs uppercase tracking-wide text-white/80">
          <span>Render Queue</span>
          <span>{runningRenders} active</span>
        </div>
        <div className="mt-4">
          <p className="text-4xl font-semibold">{Number.isFinite(avgProgress) ? Math.round(avgProgress) : 0}%</p>
          <p className="text-sm text-white/80">Average render completion</p>
        </div>
        <div className="mt-6 rounded-lg bg-white/10 p-4 text-sm">
          <p>{selectedIds.length > 0 ? `${selectedIds.length} videos armed for bulk actions.` : 'Drag videos into a campaign to kick off production.'}</p>
          <p className="text-xs text-white/80">GPU cluster auto-scales when queue exceeds ten renders.</p>
        </div>
      </div>
    </section>
  );
}
