import { X } from 'lucide-react';

interface PhotoLightboxProps {
  src: string;
  name: string;
  subtitle?: string;
  onClose: () => void;
}

export function PhotoLightbox({ src, name, subtitle, onClose }: PhotoLightboxProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/15 bg-slate-900 p-4 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo preview"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/80"
        >
          <X className="h-4 w-4" />
        </button>

        <img
          src={src}
          alt={name}
          className="mx-auto aspect-square w-full max-w-[320px] rounded-2xl object-cover shadow-lg"
        />

        <div className="mt-3 px-2">
          <div className="text-base font-bold text-white">{name}</div>
          {subtitle && (
            <div className="mt-0.5 text-xs capitalize text-amber-300">{subtitle}</div>
          )}
        </div>
      </div>
    </div>
  );
}
