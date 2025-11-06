'use client';

import { ChangeEvent, DragEvent, useCallback, useRef, useState } from 'react';
import { useVideoStore } from '@/store/useVideoStore';

export default function UploadPanel() {
  const addVideos = useVideoStore((state) => state.addVideos);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = useCallback(
    (fileList: FileList) => {
      const files = Array.from(fileList).filter((file) => file.type.startsWith('video/'));
      if (files.length === 0) {
        setError('Please drop video files only.');
        return;
      }
      setError(null);
      addVideos(files);
    },
    [addVideos]
  );

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;
    handleFiles(event.target.files);
    event.target.value = '';
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files) {
      handleFiles(event.dataTransfer.files);
    }
  };

  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-6 shadow-sm backdrop-blur">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_240px] md:items-center">
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          className={`flex items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 transition ${
            isDragging ? 'border-brand-400 bg-brand-50/60 text-brand-600' : 'border-slate-200 bg-white text-slate-500'
          }`}
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500/10 text-brand-600">
              ⬆️
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-700">
                Drop your raw footage or renders here
              </p>
              <p className="text-xs text-slate-500">
                MP4, MOV, WebM up to 4GB per file. We auto-extract keyframes, transcription, and tone markers.
              </p>
            </div>
            <button
              type="button"
              className="rounded-md border border-brand-200 bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow transition hover:bg-brand-600"
              onClick={() => fileInputRef.current?.click()}
            >
              Browse local library
            </button>
            <input
              ref={fileInputRef}
              className="hidden"
              type="file"
              multiple
              accept="video/*"
              onChange={onInputChange}
            />
          </div>
        </div>
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600 shadow-sm">
          <header className="flex items-center justify-between">
            <span className="font-semibold text-slate-700">Automations</span>
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600">
              Enabled
            </span>
          </header>
          <ul className="space-y-2 text-xs leading-relaxed">
            <li>• Auto chapter detection for long-form recordings</li>
            <li>• AI tone balancing to match template voice</li>
            <li>• Smart cutdown suggestion for reels & shorts</li>
            <li>• Captions + brand-safe emoji overlays pre-rendered</li>
          </ul>
          {error && <p className="rounded-md bg-red-100 px-3 py-2 text-xs font-semibold text-red-600">{error}</p>}
        </div>
      </div>
    </section>
  );
}
