import { useEffect } from 'react'
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react'
import { useState } from 'react'

export default function ImagePreview({ images, currentIndex, onClose, onPrev, onNext }) {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && onPrev) onPrev()
      if (e.key === 'ArrowRight' && onNext) onNext()
    }
    window.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [onClose, onPrev, onNext])

  useEffect(() => {
    setScale(1)
  }, [currentIndex])

  if (!images || images.length === 0 || currentIndex === null) return null

  const current = images[currentIndex]
  const fileUrl = current.url || current.preview

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center" onClick={onClose}>
      <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setScale(s => Math.max(0.2, s - 0.2)) }}
          className="p-2 text-white hover:bg-white hover:bg-opacity-20 rounded-lg"
        >
          <ZoomOut size={20} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setScale(s => Math.min(5, s + 0.2)) }}
          className="p-2 text-white hover:bg-white hover:bg-opacity-20 rounded-lg"
        >
          <ZoomIn size={20} />
        </button>
        <button
          type="button"
          onClick={onClose}
          className="p-2 text-white hover:bg-white hover:bg-opacity-20 rounded-lg"
        >
          <X size={20} />
        </button>
      </div>

      {images.length > 1 && currentIndex > 0 && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onPrev && onPrev() }}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-3 text-white hover:bg-white hover:bg-opacity-20 rounded-full z-10"
        >
          <ChevronLeft size={28} />
        </button>
      )}

      {images.length > 1 && currentIndex < images.length - 1 && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onNext && onNext() }}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-3 text-white hover:bg-white hover:bg-opacity-20 rounded-full z-10"
        >
          <ChevronRight size={28} />
        </button>
      )}

      <div className="max-w-[90vw] max-h-[90vh] flex flex-col items-center" onClick={e => e.stopPropagation()}>
        <div className="mb-3 text-white text-sm">{current.originalName || `图片 ${currentIndex + 1} / ${images.length}`}</div>
        <img
          src={fileUrl}
          alt={current.originalName || 'preview'}
          className="max-w-[85vw] max-h-[80vh] object-contain transition-transform duration-200 select-none"
          style={{ transform: `scale(${scale})` }}
          draggable={false}
        />
        {images.length > 1 && (
          <div className="mt-4 flex items-center gap-2 overflow-x-auto max-w-[80vw] pb-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => { e.stopPropagation(); }}
                className={`flex-shrink-0 w-16 h-16 rounded border-2 overflow-hidden ${idx === currentIndex ? 'border-white' : 'border-transparent opacity-60'}`}
              >
                <img
                  src={img.url || img.preview}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
