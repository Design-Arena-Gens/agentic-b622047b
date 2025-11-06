'use client';

import { useEffect } from 'react';
import { useVideoStore } from '@/store/useVideoStore';

export default function ProcessingManager() {
  const videos = useVideoStore((state) => state.videos);

  const processingActive = videos.some((video) => video.status === 'processing' && video.progress < 100);

  useEffect(() => {
    if (!processingActive) return;

    const interval = setInterval(() => {
      const state = useVideoStore.getState();
      state.videos.forEach((video) => {
        if (video.status !== 'processing') return;
        if (video.progress >= 100) {
          state.completeProcessing(video.id);
          return;
        }
        const increment = Math.floor(Math.random() * 12) + 4;
        if (video.progress + increment >= 100) {
          state.completeProcessing(video.id);
        } else {
          state.incrementProgress(video.id, increment);
        }
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [processingActive]);

  return null;
}
