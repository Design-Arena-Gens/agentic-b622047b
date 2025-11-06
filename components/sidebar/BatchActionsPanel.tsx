'use client';

import { FormEvent, useMemo, useState } from 'react';
import { ChannelOption, VideoStatus, useVideoStore } from '@/store/useVideoStore';

const channelOptions: ChannelOption[] = ['YouTube', 'TikTok', 'Instagram Reels', 'LinkedIn', 'Facebook', 'Custom'];
const moodOptions = ['Bold', 'Calm', 'Playful', 'Corporate'] as const;
const priorityOptions = ['High', 'Medium', 'Low'] as const;

export default function BatchActionsPanel() {
  const selectedIds = useVideoStore((state) => state.selectedIds);
  const applyBatchUpdate = useVideoStore((state) => state.applyBatchUpdate);
  const startProcessing = useVideoStore((state) => state.startProcessing);
  const clearSelection = useVideoStore((state) => state.clearSelection);
  const updateVideo = useVideoStore((state) => state.updateVideo);
  const videos = useVideoStore((state) => state.videos);

  const [channel, setChannel] = useState<ChannelOption | ''>('');
  const [tagInput, setTagInput] = useState('');
  const [publishDate, setPublishDate] = useState('');
  const [priority, setPriority] = useState<typeof priorityOptions[number] | ''>('');
  const [mood, setMood] = useState<typeof moodOptions[number] | ''>('');
  const [status, setStatus] = useState<VideoStatus | ''>('');

  const disabled = selectedIds.length === 0;

  const selectedPreview = useMemo(() => {
    if (selectedIds.length === 0) return 'No videos selected';
    const durations = selectedIds.map((id) => videos.find((video) => video.id === id)?.duration ?? 0);
    const totalMinutes = durations.reduce((sum, duration) => sum + duration, 0) / 60;
    return `${selectedIds.length} selected • ${totalMinutes.toFixed(1)} min total runtime`;
  }, [selectedIds, videos]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;

    const nextTags = tagInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    applyBatchUpdate({
      channel: channel || undefined,
      publishDate: publishDate ? new Date(publishDate).toISOString() : undefined,
      priority: priority || undefined,
      mood: mood || undefined,
      status: status || undefined,
      tags: nextTags.length > 0 ? nextTags : undefined
    });
  };

  const handleProcessing = () => {
    if (disabled) return;
    startProcessing(selectedIds);
  };

  const handleQuickPublish = () => {
    if (disabled) return;
    selectedIds.forEach((id) =>
      updateVideo(id, {
        status: 'published',
        progress: 100,
        publishDate: new Date().toISOString(),
        notes: 'Published via bulk action'
      })
    );
    clearSelection();
  };

  return (
    <section className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5">
      <header className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Bulk Actions</p>
        <h2 className="text-lg font-semibold text-slate-900">Distribute at scale</h2>
        <span className="text-xs text-slate-500">{selectedPreview}</span>
      </header>

      <form className="flex flex-col gap-3" onSubmit={onSubmit}>
        <div className="grid grid-cols-2 gap-2">
          <select
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={channel}
            onChange={(event) => setChannel(event.target.value as ChannelOption | '')}
          >
            <option value="">Target channel</option>
            {channelOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <input
            type="date"
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={publishDate}
            onChange={(event) => setPublishDate(event.target.value)}
          />
        </div>

        <input
          className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          placeholder="Comma separated tags"
          value={tagInput}
          onChange={(event) => setTagInput(event.target.value)}
        />

        <div className="grid grid-cols-2 gap-2">
          <select
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={priority}
            onChange={(event) => setPriority(event.target.value as typeof priorityOptions[number] | '')}
          >
            <option value="">Priority</option>
            {priorityOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <select
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={mood}
            onChange={(event) => setMood(event.target.value as typeof moodOptions[number] | '')}
          >
            <option value="">Creative mood</option>
            {moodOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <select
          className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          value={status}
          onChange={(event) => setStatus(event.target.value as VideoStatus | '')}
        >
          <option value="">Leave status unchanged</option>
          <option value="draft">Mark as draft</option>
          <option value="processing">Send to processing</option>
          <option value="review">Ready for review</option>
          <option value="scheduled">Schedule</option>
          <option value="published">Publish</option>
        </select>

        <button
          type="submit"
          disabled={disabled}
          className="rounded-md border border-transparent bg-brand-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-200"
        >
          Apply preset
        </button>
      </form>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <button
          disabled={disabled}
          onClick={handleProcessing}
          className="rounded-md border border-slate-200 bg-white px-3 py-2 font-semibold text-brand-600 shadow-sm transition hover:border-brand-400 hover:bg-brand-50 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          Start renders
        </button>
        <button
          disabled={disabled}
          onClick={handleQuickPublish}
          className="rounded-md border border-slate-200 bg-white px-3 py-2 font-semibold text-green-600 shadow-sm transition hover:border-green-400 hover:bg-green-50 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          Publish now
        </button>
      </div>
    </section>
  );
}
