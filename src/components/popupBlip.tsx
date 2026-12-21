import { Post } from '@/hooks/useDatabase'
import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'

interface PopupBlipProps {
  mesh: THREE.Object3D
  camera: THREE.Camera
  post: Post
  interactive?: boolean // pinned popups take clicks; hover previews don't
  onReadMore?: () => void
  onClose?: () => void
}

// Reused every frame instead of allocating new vectors
const worldPos = new THREE.Vector3()
const toCamera = new THREE.Vector3()

const GAP_PIXELS = 12 // space between marker and popup

const popupStyle =
  'bg-slate-800 text-white p-3 rounded-md shadow-lg text-left w-64 ' +
  '[--SLIDE-X:-100%] animate-[slideAndFadeFromLeft_0.3s_ease-out] will-change-[transform,opacity]'

export default function PopupBlip({ mesh, camera, post, interactive = false, onReadMore, onClose }: PopupBlipProps) {
  const divRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = divRef.current
    if (!el) return

    let frameId = 0
    let lastVisible: boolean | null = null

    const update = () => {
      mesh.getWorldPosition(worldPos)

      // Hide when the marker is on the far side of the globe (earth at origin)
      toCamera.subVectors(camera.position, worldPos)
      const facingCamera = worldPos.dot(toCamera) > 0

      worldPos.project(camera)
      const x = (worldPos.x * 0.5 + 0.5) * window.innerWidth
      const y = (-worldPos.y * 0.5 + 0.5) * window.innerHeight

      // Anchor the popup's bottom-centre just above the marker
      el.style.transform = `translate(${x}px, ${y - GAP_PIXELS}px) translate(-50%, -100%)`

      const visible = facingCamera && worldPos.z < 1
      if (visible !== lastVisible) {
        el.style.visibility = visible ? 'visible' : 'hidden'
        lastVisible = visible
      }

      frameId = requestAnimationFrame(update)
    }

    update()
    return () => cancelAnimationFrame(frameId)
  }, [mesh, camera])

  return (
    <div
      ref={divRef}
      className={`fixed top-0 left-0 z-50 will-change-transform ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      <div className={popupStyle}>
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className="text-[10px] uppercase tracking-wide text-slate-400">
            {post.source.name} · {timeAgo(post.published_at)}
          </span>
          {interactive && onClose && (
            <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-white leading-none">×</button>
          )}
        </div>

        <h2 className="text-sm font-bold mb-1 line-clamp-2">{post.title}</h2>
        <p className="text-xs text-slate-300 line-clamp-3">{post.meta_description}</p>

        {interactive ? (
          <button
            onClick={onReadMore}
            className="mt-2 text-xs font-semibold text-sky-400 hover:text-sky-300"
          >
            Read more →
          </button>
        ) : (
          <p className="mt-2 text-[10px] text-slate-500">Click the marker to open</p>
        )}
      </div>
    </div>
  )
}

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 60) return `${Math.max(mins, 1)}m ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.round(hrs / 24)}d ago`
}