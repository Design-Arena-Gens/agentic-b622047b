import { create } from "zustand";

export type VideoStatus = "draft" | "processing" | "review" | "scheduled" | "published";

export type ChannelOption =
  | "YouTube"
  | "TikTok"
  | "Instagram Reels"
  | "LinkedIn"
  | "Facebook"
  | "Custom";

export interface VideoTemplate {
  id: string;
  name: string;
  description: string;
  durationRange: string;
  primaryChannel: ChannelOption;
  tone: "Product" | "Educational" | "Announcement" | "Lifestyle";
  color: string;
}

export interface VideoItem {
  id: string;
  filename: string;
  title: string;
  size: number;
  duration: number;
  uploadedAt: string;
  status: VideoStatus;
  progress: number;
  channel: ChannelOption | null;
  tags: string[];
  templateId: string | null;
  publishDate: string | null;
  priority: "High" | "Medium" | "Low";
  mood: "Bold" | "Calm" | "Playful" | "Corporate";
  notes: string;
  color: string;
}

const TEMPLATE_LIBRARY: VideoTemplate[] = [
  {
    id: "product-launch",
    name: "Product Launch Teaser",
    description: "30s hook, product hero shots, CTA outro",
    durationRange: "0:30 - 0:45",
    primaryChannel: "YouTube",
    tone: "Announcement",
    color: "#2563eb"
  },
  {
    id: "educational-deep-dive",
    name: "Educational Deep Dive",
    description: "Explain the 'why', feature demo, testimonial clip",
    durationRange: "2:00 - 3:00",
    primaryChannel: "LinkedIn",
    tone: "Educational",
    color: "#0f172a"
  },
  {
    id: "short-reel",
    name: "Short-form Reel",
    description: "Punchy intro, 3 fast tips, branded outro bumper",
    durationRange: "0:12 - 0:25",
    primaryChannel: "Instagram Reels",
    tone: "Lifestyle",
    color: "#d946ef"
  },
  {
    id: "founder-update",
    name: "Founder Update",
    description: "Founder cold open, roadmap highlights, community CTA",
    durationRange: "1:00 - 1:30",
    primaryChannel: "TikTok",
    tone: "Product",
    color: "#16a34a"
  }
];

const colorPalette = ["#2563eb", "#f97316", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899"];

const randomDuration = () => {
  const min = 20;
  const max = 220;
  return Math.floor(Math.random() * (max - min + 1) + min);
};

const fileSizeToReadable = (size: number) => Math.round(size / (1024 * 1024));

interface VideoFilters {
  status: VideoStatus | "all";
  channel: ChannelOption | "all";
  search: string;
}

interface VideoState {
  videos: VideoItem[];
  templates: VideoTemplate[];
  selectedIds: string[];
  filters: VideoFilters;
  addVideos: (files: File[]) => void;
  toggleSelect: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
  updateVideo: (id: string, payload: Partial<VideoItem>) => void;
  applyBatchUpdate: (payload: Partial<Pick<VideoItem, "tags" | "channel" | "templateId" | "publishDate" | "priority" | "mood" | "status" | "notes">>) => void;
  removeVideo: (id: string) => void;
  setFilters: (filters: Partial<VideoFilters>) => void;
  startProcessing: (ids: string[]) => void;
  incrementProgress: (id: string, amount: number) => void;
  completeProcessing: (id: string) => void;
}

export const useVideoStore = create<VideoState>((set, get) => ({
  videos: TEMPLATE_LIBRARY.slice(0, 2).map((template, index) => ({
    id: crypto.randomUUID(),
    filename: `${template.name.replace(/\s+/g, "-").toLowerCase()}-${index + 1}.mp4`,
    title: template.name,
    size: 420 + index * 55,
    duration: 75 + index * 24,
    uploadedAt: new Date(Date.now() - index * 7200000).toISOString(),
    status: index === 0 ? "review" : "scheduled",
    progress: index === 0 ? 100 : 100,
    channel: template.primaryChannel,
    tags: ["Q2 campaign", template.tone.toLowerCase()],
    templateId: template.id,
    publishDate: index === 0 ? null : new Date(Date.now() + 86400000 * (index + 2)).toISOString(),
    priority: index === 0 ? "High" : "Medium",
    mood: index === 0 ? "Bold" : "Calm",
    notes: index === 0 ? "Need final brand review" : "Scheduled with localized captions",
    color: colorPalette[index % colorPalette.length]
  })),
  templates: TEMPLATE_LIBRARY,
  selectedIds: [],
  filters: {
    status: "all",
    channel: "all",
    search: ""
  },
  addVideos: (files) =>
    set((state) => {
      const nextVideos = files.map((file, fileIndex) => ({
        id: crypto.randomUUID(),
        filename: file.name,
        title: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
        size: fileSizeToReadable(file.size || 320 * 1024 * 1024),
        duration: randomDuration(),
        uploadedAt: new Date().toISOString(),
        status: "draft" as VideoStatus,
        progress: 0,
        channel: null,
        tags: [],
        templateId: null,
        publishDate: null,
        priority: "Medium" as const,
        mood: "Bold" as const,
        notes: "",
        color: colorPalette[(state.videos.length + fileIndex) % colorPalette.length]
      }));
      return {
        videos: [...nextVideos, ...state.videos],
        selectedIds: nextVideos.map((video) => video.id)
      };
    }),
  toggleSelect: (id) =>
    set((state) => ({
      selectedIds: state.selectedIds.includes(id)
        ? state.selectedIds.filter((selected) => selected !== id)
        : [...state.selectedIds, id]
    })),
  selectAll: () =>
    set((state) => ({
      selectedIds: state.videos
        .filter((video) => {
          const { status, channel, search } = state.filters;
          const matchesStatus = status === "all" || video.status === status;
          const matchesChannel = channel === "all" || video.channel === channel;
          const matchesSearch =
            search.trim().length === 0 ||
            video.title.toLowerCase().includes(search.toLowerCase()) ||
            video.filename.toLowerCase().includes(search.toLowerCase());
          return matchesStatus && matchesChannel && matchesSearch;
        })
        .map((video) => video.id)
    })),
  clearSelection: () => set({ selectedIds: [] }),
  updateVideo: (id, payload) =>
    set((state) => ({
      videos: state.videos.map((video) => (video.id === id ? { ...video, ...payload } : video))
    })),
  applyBatchUpdate: (payload) =>
    set((state) => ({
      videos: state.videos.map((video) => {
        if (!state.selectedIds.includes(video.id)) return video;
        const sanitizedEntries = Object.entries(payload).filter(([, value]) => value !== undefined);
        const sanitizedPayload = Object.fromEntries(sanitizedEntries) as Partial<VideoItem>;
        return { ...video, ...sanitizedPayload };
      })
    })),
  removeVideo: (id) =>
    set((state) => ({
      videos: state.videos.filter((video) => video.id !== id),
      selectedIds: state.selectedIds.filter((selected) => selected !== id)
    })),
  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters }
    })),
  startProcessing: (ids) =>
    set((state) => ({
      videos: state.videos.map((video) =>
        ids.includes(video.id)
          ? {
              ...video,
              status: "processing",
              progress: video.progress > 0 ? video.progress : 8,
              notes: video.notes || "Auto-processing initiated"
            }
          : video
      )
    })),
  incrementProgress: (id, amount) =>
    set((state) => ({
      videos: state.videos.map((video) =>
        video.id === id
          ? { ...video, progress: Math.min(100, video.progress + amount) }
          : video
      )
    })),
  completeProcessing: (id) =>
    set((state) => ({
      videos: state.videos.map((video) =>
        video.id === id
          ? {
              ...video,
              status: "review",
              progress: 100,
              notes: video.notes || "Ready for brand review"
            }
          : video
      )
    }))
}));

export const selectFilteredVideos = (status: VideoStatus | "all", channel: ChannelOption | "all", search: string) => {
  const trimmedSearch = search.toLowerCase().trim();
  return (video: VideoItem) => {
    const matchesStatus = status === "all" || video.status === status;
    const matchesChannel = channel === "all" || video.channel === channel;
    const matchesSearch =
      trimmedSearch.length === 0 ||
      video.title.toLowerCase().includes(trimmedSearch) ||
      video.filename.toLowerCase().includes(trimmedSearch) ||
      video.tags.some((tag) => tag.toLowerCase().includes(trimmedSearch));
    return matchesStatus && matchesChannel && matchesSearch;
  };
};
