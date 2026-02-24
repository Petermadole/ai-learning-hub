"use client";

import { useState } from "react";
import { Play, VideoOff } from "lucide-react";

interface YouTubeEmbedProps {
  videoId: string | null;
  title: string | null;
}

export function YouTubeEmbed({ videoId, title }: YouTubeEmbedProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (!videoId) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
        <VideoOff className="size-4 shrink-0" />
        <span>No video available for this step</span>
      </div>
    );
  }

  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

  if (!isPlaying) {
    return (
      <button
        type="button"
        onClick={() => setIsPlaying(true)}
        className="group relative block w-full overflow-hidden rounded-lg border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`Play video: ${title ?? "YouTube video"}`}
      >
        <div className="relative aspect-video w-full">
          <img
            src={thumbnailUrl}
            alt={title ?? "YouTube video thumbnail"}
            className="size-full object-cover transition-opacity group-hover:opacity-80"
            loading="lazy"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-black/70 text-white shadow-lg transition-transform group-hover:scale-110">
              <Play className="size-7 fill-current" />
            </div>
          </div>
        </div>
        {title && (
          <div className="px-3 py-2 text-left text-sm font-medium text-muted-foreground">
            {title}
          </div>
        )}
      </button>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <div className="relative aspect-video w-full">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title ?? "YouTube video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          className="absolute inset-0 size-full"
        />
      </div>
      {title && (
        <div className="px-3 py-2 text-sm font-medium text-muted-foreground">
          {title}
        </div>
      )}
    </div>
  );
}
