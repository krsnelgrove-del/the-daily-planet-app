import { Post } from '@/hooks/useDatabase'
import { useEffect } from 'react'

interface ExpandedCardProps {
  post: Post
  onClose: () => void
}

export default function ExpandedCard({ post, onClose }: ExpandedCardProps) {
  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const published = new Date(post.published_at).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 pointer-events-auto"
      onClick={onClose}
    >
      <article
        role="dialog"
        aria-modal="true"
        aria-labelledby="expanded-card-title"
        className="w-full max-w-xl max-h-[85dvh] overflow-y-auto rounded-lg bg-slate-900 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {post.media.image_url && (
          // Plain <img>: next/image would need every news domain in remotePatterns
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.media.image_url} alt="" className="w-full aspect-video object-cover rounded-t-lg" />
        )}

        <div className="p-5">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
            {post.source.icon_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.source.icon_url} alt="" className="w-4 h-4 rounded-sm" />
            )}
            <span>{post.source.name}</span>
            <span>·</span>
            <time dateTime={post.published_at}>{published}</time>
          </div>

          <h2 id="expanded-card-title" className="text-xl font-bold mb-1">{post.title}</h2>
          {post.creator?.length > 0 && (
            <p className="text-xs text-slate-400 mb-3">By {post.creator.join(', ')}</p>
          )}

          <p className="text-sm leading-relaxed text-slate-200 whitespace-pre-line">{post.content}</p>

          {post.category?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-4">
              {post.category.map((c) => (
                <span key={c} className="text-[10px] uppercase tracking-wide bg-slate-800 rounded px-2 py-0.5">{c}</span>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 mt-5">
            <button onClick={onClose} className="px-3 py-1.5 text-sm rounded bg-slate-800 hover:bg-slate-700">
              Close
            </button>
            <a
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 text-sm rounded bg-sky-600 hover:bg-sky-500 font-semibold"
            >
              Read on {post.source.name} ↗
            </a>
          </div>
        </div>
      </article>
    </div>
  )
}