'use client';

import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { GalleryItem } from '@/data/defaultPortfolio';

interface AdminMediaViewerProps {
  items: GalleryItem[];
  activeIndex: number;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}

export default function AdminMediaViewer({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: AdminMediaViewerProps) {
  const current = items[activeIndex];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && activeIndex > 0) onNavigate(activeIndex - 1);
      if (e.key === 'ArrowRight' && activeIndex < items.length - 1) onNavigate(activeIndex + 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, items.length, onClose, onNavigate]);

  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative bg-[#161b22] border border-[#30363d] rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#30363d]">
          <span className="text-xs font-mono text-[#8b949e]">
            {activeIndex + 1} / {items.length} — {current.alt || 'Gallery image'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8b949e] hover:text-white hover:bg-[#21262d] transition-colors cursor-pointer"
            aria-label="Close viewer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="relative flex-1 min-h-[300px] flex items-center justify-center bg-[#0d1117] p-4 overflow-hidden">
          {activeIndex > 0 && (
            <button
              type="button"
              onClick={() => onNavigate(activeIndex - 1)}
              className="absolute left-3 p-2 rounded-full bg-[#161b22]/90 border border-[#30363d] text-[#c9d1d9] hover:text-white hover:border-[#58a6ff] transition-colors cursor-pointer z-10"
              aria-label="Previous image"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <img
            src={current.src}
            alt={current.alt || 'Gallery preview'}
            className="max-h-[65vh] max-w-full object-contain rounded-lg"
          />
          {activeIndex < items.length - 1 && (
            <button
              type="button"
              onClick={() => onNavigate(activeIndex + 1)}
              className="absolute right-3 p-2 rounded-full bg-[#161b22]/90 border border-[#30363d] text-[#c9d1d9] hover:text-white hover:border-[#58a6ff] transition-colors cursor-pointer z-10"
              aria-label="Next image"
            >
              <ChevronRight size={20} />
            </button>
          )}
        </div>

        {current.caption && (
          <div className="px-6 py-4 border-t border-[#30363d] text-sm text-[#c9d1d9] leading-relaxed">
            {current.caption}
          </div>
        )}
      </div>
    </div>
  );
}
