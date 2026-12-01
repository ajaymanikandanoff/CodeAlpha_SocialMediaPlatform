import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

type Props = { images: string[]; index: number | null; onClose: () => void };

export function ImageViewer({ images, index, onClose }: Props) {
  const [current, setCurrent] = useState(index ?? 0);

  useEffect(() => { if (index !== null) setCurrent(index); }, [index]);
  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') setCurrent((value) => (value + 1) % images.length);
      if (event.key === 'ArrowLeft') setCurrent((value) => (value - 1 + images.length) % images.length);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [index, images.length, onClose]);

  return (
    <AnimatePresence>
      {index !== null && images.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/95 p-4 backdrop-blur-xl"
          onClick={onClose}
        >
          <button onClick={onClose} className="absolute right-5 top-5 rounded-2xl bg-white/10 p-2.5 text-white transition hover:bg-white/20" aria-label="Close image viewer">
            <X size={20} />
          </button>
          {images.length > 1 && (
            <>
              <button
                onClick={(event) => { event.stopPropagation(); setCurrent((value) => (value - 1 + images.length) % images.length); }}
                className="absolute left-4 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 sm:left-8"
                aria-label="Previous image"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                onClick={(event) => { event.stopPropagation(); setCurrent((value) => (value + 1) % images.length); }}
                className="absolute right-4 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 sm:right-8"
                aria-label="Next image"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}
          <motion.img
            key={current}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            src={images[current]}
            alt={`Post image ${current + 1}`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[88vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
          <p className="absolute bottom-6 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-white">
            {current + 1} / {images.length}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
