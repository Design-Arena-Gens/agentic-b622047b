'use client';

import { useMemo, useState } from 'react';
import { useVideoStore, selectFilteredVideos } from '@/store/useVideoStore';
import UploadPanel from '@/components/panels/UploadPanel';
import VideoTable from '@/components/video/VideoTable';
import TemplateLibrary from '@/components/sidebar/TemplateLibrary';
import BatchActionsPanel from '@/components/sidebar/BatchActionsPanel';
import PipelineBoard from '@/components/dashboard/PipelineBoard';
import ProcessingManager from '@/components/process/ProcessingManager';

export default function Workspace() {
  const filters = useVideoStore((state) => state.filters);
  const videos = useVideoStore((state) => state.videos);
  const setFilters = useVideoStore((state) => state.setFilters);
  const selectAll = useVideoStore((state) => state.selectAll);
  const clearSelection = useVideoStore((state) => state.clearSelection);
  const selectedIds = useVideoStore((state) => state.selectedIds);
  const filteredVideos = useMemo(
    () => videos.filter(selectFilteredVideos(filters.status, filters.channel, filters.search)),
    [videos, filters]
  );
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="grid min-h-screen grid-cols-1 bg-slate-100 text-slate-900 lg:grid-cols-[360px_minmax(0,1fr)]">
      <aside className={`flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ${isSidebarCollapsed ? '-ml-[360px]' : ''}`}>
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-500">Campaign HQ</span>
            <h1 className="text-xl font-semibold text-slate-900">Bulk Video Builder</h1>
          </div>
          <button
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-sm text-slate-600 transition hover:border-brand-500 hover:text-brand-500 lg:hidden"
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
          >
            ☰
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <TemplateLibrary />
          <BatchActionsPanel />
        </div>
      </aside>
      <main className="flex min-h-screen flex-col">
        <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-6 py-4">
          <button
            className="hidden rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition hover:border-brand-500 hover:text-brand-500 lg:inline-flex"
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
          >
            {isSidebarCollapsed ? 'Show Controls' : 'Hide Controls'}
          </button>
          <div className="flex flex-1 items-center gap-3">
            <input
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-inner outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              placeholder="Search videos, tags, campaigns..."
              value={filters.search}
              onChange={(event) => setFilters({ search: event.target.value })}
            />
            <select
              className="hidden rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-inner transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 md:block"
              value={filters.status}
              onChange={(event) => setFilters({ status: event.target.value as typeof filters.status })}
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="processing">Processing</option>
              <option value="review">In Review</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
            </select>
            <select
              className="hidden rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-inner transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 xl:block"
              value={filters.channel}
              onChange={(event) => setFilters({ channel: event.target.value as typeof filters.channel })}
            >
              <option value="all">All Channels</option>
              <option value="YouTube">YouTube</option>
              <option value="TikTok">TikTok</option>
              <option value="Instagram Reels">Instagram Reels</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Facebook">Facebook</option>
              <option value="Custom">Custom</option>
            </select>
          </div>
          <div className="hidden items-center gap-2 text-xs font-medium text-slate-500 md:flex">
            <button className="rounded-md border border-slate-200 px-3 py-1.5 transition hover:border-red-400 hover:text-red-500" onClick={clearSelection}>
              Clear Selection
            </button>
            <button className="rounded-md border border-slate-200 px-3 py-1.5 transition hover:border-brand-400 hover:text-brand-500" onClick={selectAll}>
              Select Visible
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
            <PipelineBoard />
            <UploadPanel />
            <VideoTable videos={filteredVideos} totalCount={videos.length} selectedCount={selectedIds.length} />
          </div>
        </div>
      </main>
      <ProcessingManager />
    </div>
  );
}
