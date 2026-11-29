"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, Film } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getYouTubeEmbedUrl } from "@/lib/format";

interface VideoTeaserModalProps {
  videoUrl: string;
  quote: string;
  title?: string;
}

export function VideoTeaserModal({
  videoUrl,
  quote,
  title = "HorizonEscape Archipelago Film",
}: VideoTeaserModalProps) {
  const { videoModalOpen, setVideoModalOpen } = useAppStore();
  const embedUrl = getYouTubeEmbedUrl(videoUrl);

  return (
    <AnimatePresence>
      {videoModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 sm:p-6"
          onClick={() => setVideoModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-3xl bg-slate-900 border border-white/10 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 text-white">
              <div className="flex items-center gap-2.5">
                <Film className="w-4 h-4 text-[#D3453B]" />
                <span className="text-sm font-semibold tracking-wide">
                  {title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                aria-label="Tutup video"
                className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <video
                  src={videoUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {quote && (
              <div className="px-6 py-4 bg-slate-950/60 text-center">
                <p className="text-sm italic text-slate-300 font-serif">
                  {quote}
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
