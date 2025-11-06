'use client';

import { useMemo } from 'react';
import { VideoItem, useVideoStore } from '@/store/useVideoStore';
import clsx from 'clsx';

interface VideoTableProps {
  videos: VideoItem[];
  totalCount: number;
  selectedCount: number;
}

const statusBadge: Record<VideoItem['status'], string> = {
  draft: 'bg-slate-100 text-slate-700 border border-slate-200',
  processing: 'bg-amber-100 text-amber-700 border border-amber-200',
  review: 'bg-sky-100 text-sky-700 border border-sky-200',
  scheduled: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
  published: 'bg-purple-100 text-purple-700 border border-purple-200'
};

const statusLabel: Record<VideoItem['status'], string> = {
  draft: 'Draft',
  processing: 'Processing',
  review: 'In review',
  scheduled: 'Scheduled',
  published: 'Published'
};

export default function VideoTable({ videos, totalCount, selectedCount }: VideoTableProps) {
  const toggleSelect = useVideoStore((state) => state.toggleSelect);
  const removeVideo = useVideoStore((state) => state.removeVideo);
  const updateVideo = useVideoStore((state) => state.updateVideo);
  const selectedIds = useVideoStore((state) => state.selectedIds);

  const emptyState = videos.length === 0;

  const grouped = useMemo(() => {
    return videos.reduce<Record<VideoItem['status'], VideoItem[]>>(
      (accumulator, video) => {
        accumulator[video.status].push(video);
        return accumulator;
      },
      {
        draft: [],
        processing: [],
        review: [],
        scheduled: [],
        published: []
      }
    );
  }, [videos]);

  if (emptyState) {
    return (
      <section className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white/60 p-12 text-center shadow-sm">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500/10 text-3xl">🎬</div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-slate-900">Drop footage to build your batch</h3>
          <p className="text-sm text-slate-500">
            Upload multiple cuts, apply a template, and spin up renders in parallel. Your queue will appear here.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-2 pb-4 text-sm text-slate-500">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700">{videos.length}</span>
          <span>of</span>
          <span className="font-semibold text-slate-700">{totalCount}</span>
          <span>videos visible</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full bg-brand-50 px-2 py-0.5 font-medium text-brand-600">
            {selectedCount} selected
          </span>
        </div>
      </header>
      <div className="space-y-6">
        {Object.entries(grouped).map(([status, items]) => {
          if (items.length === 0) return null;
          return (
            <article key={status} className="space-y-3">
              <header className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-400">
                <span>{statusLabel[status as VideoItem['status']]}</span>
                <span>{items.length} items</span>
              </header>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3 text-left">Video</th>
                      <th className="px-4 py-3">Template</th>
                      <th className="px-4 py-3">Progress</th>
                      <th className="px-4 py-3">Channel</th>
                      <th className="px-4 py-3">Priority</th>
                      <th className="px-4 py-3">Publish</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((video) => (
                      <tr key={video.id} className="hover:bg-slate-50/80 transition">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => toggleSelect(video.id)}
                              className={clsx(
                                'flex h-5 w-5 items-center justify-center rounded border text-xs font-semibold transition',
                                selectedIds.includes(video.id)
                                  ? 'border-brand-500 bg-brand-500 text-white'
                                  : 'border-slate-300 bg-white text-slate-400 hover:border-brand-400 hover:text-brand-500'
                              )}
                            >
                              ✓
                            </button>
                            <div
                              className="h-10 w-10 flex-shrink-0 rounded-lg shadow-inner"
                              style={{ background: `linear-gradient(135deg, ${video.color}, #fff)` }}
                            />
                            <div>
                              <p className="font-semibold text-slate-800">{video.title}</p>
                              <p className="text-xs text-slate-500">
                                {video.filename} • {video.duration}s • {video.size} MB
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center text-xs text-slate-500">
                          {video.templateId ? (
                            <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold uppercase">
                              {video.templateId.replace(/-/g, ' ')}
                            </span>
                          ) : (
                            <button
                              onClick={() =>
                                updateVideo(video.id, {
                                  templateId: 'product-launch',
                                  notes: 'Ad-hoc template from table'
                                })
                              }
                              className="rounded-md border border-dashed border-brand-300 px-3 py-1 text-[11px] font-semibold uppercase text-brand-600"
                            >
                              Auto assign
                            </button>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-full rounded-full bg-slate-100">
                              <div
                                className={clsx(
                                  'h-full rounded-full transition-all duration-500',
                                  video.status === 'processing'
                                    ? 'bg-amber-500'
                                    : video.status === 'published'
                                    ? 'bg-purple-500'
                                    : 'bg-brand-500'
                                )}
                                style={{ width: `${video.progress}%` }}
                              />
                            </div>
                            <span className="w-14 text-right text-xs text-slate-500">{video.progress}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600">
                            {video.channel ?? 'TBD'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={clsx(
                              'rounded-md px-2 py-1 text-xs font-semibold uppercase',
                              video.priority === 'High'
                                ? 'bg-red-100 text-red-600'
                                : video.priority === 'Medium'
                                ? 'bg-amber-100 text-amber-600'
                                : 'bg-emerald-100 text-emerald-600'
                            )}
                          >
                            {video.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-xs text-slate-500">
                          {video.publishDate ? new Date(video.publishDate).toLocaleString() : 'Not scheduled'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2 text-xs">
                            <span className={`rounded-full px-2 py-0.5 font-semibold ${statusBadge[video.status]}`}>
                              {statusLabel[video.status]}
                            </span>
                            <button
                              onClick={() => removeVideo(video.id)}
                              className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-500 transition hover:border-red-400 hover:text-red-500"
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
