'use client';

import { useVideoStore } from '@/store/useVideoStore';
import { useMemo } from 'react';

export default function TemplateLibrary() {
  const templates = useVideoStore((state) => state.templates);
  const selectedIds = useVideoStore((state) => state.selectedIds);
  const applyBatchUpdate = useVideoStore((state) => state.applyBatchUpdate);
  const videos = useVideoStore((state) => state.videos);

  const selectionPreview = useMemo(() => {
    if (selectedIds.length === 0) {
      return 'Select videos to apply a template.';
    }
    const channelSpread = selectedIds.reduce<Record<string, number>>((accumulator, videoId) => {
      const video = videos.find((item) => item.id === videoId);
      if (!video) return accumulator;
      const key = video.channel ?? 'Not assigned';
      accumulator[key] = (accumulator[key] || 0) + 1;
      return accumulator;
    }, {});
    return Object.entries(channelSpread)
      .map(([channel, count]) => `${count} × ${channel}`)
      .join(', ');
  }, [selectedIds, videos]);

  return (
    <section className="border-b border-slate-200 bg-white px-6 py-5">
      <header className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Templates</p>
        <h2 className="text-lg font-semibold text-slate-900">Creative blueprints</h2>
        <p className="text-xs text-slate-500">{selectionPreview}</p>
      </header>
      <div className="flex flex-col gap-3">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() =>
              applyBatchUpdate({
                templateId: template.id,
                channel: template.primaryChannel,
                notes: `Aligned with ${template.name} blueprint`,
                tags: [`${template.tone.toLowerCase()} tone`, template.primaryChannel.toLowerCase()]
              } as any)
            }
            className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-left transition hover:border-brand-400 hover:bg-brand-50"
          >
            <div
              className="mt-1 h-10 w-10 flex-shrink-0 rounded-lg text-sm font-semibold text-white shadow"
              style={{ backgroundColor: template.color }}
            >
              <div className="flex h-full w-full items-center justify-center uppercase">
                {template.name
                  .split(' ')
                  .map((word) => word[0])
                  .slice(0, 2)
                  .join('')}
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-800">{template.name}</p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-brand-600 shadow-sm">
                  {template.durationRange}
                </span>
              </div>
              <p className="text-xs text-slate-500">{template.description}</p>
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span className="rounded-md bg-white px-2 py-0.5 text-brand-600 shadow-sm">
                  {template.primaryChannel}
                </span>
                <span className="rounded-md bg-white px-2 py-0.5 capitalize text-slate-600 shadow-sm">
                  {template.tone.toLowerCase()} tone
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
