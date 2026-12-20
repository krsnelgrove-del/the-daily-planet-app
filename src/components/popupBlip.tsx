import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'

interface PopupBlipProps {
  mesh: THREE.Object3D | null
  camera: THREE.Camera
  contentID?: string
}

// Reused every frame instead of allocating new vectors
const worldPos = new THREE.Vector3()
const toCamera = new THREE.Vector3()

const GAP_PX = 12 // space between mwarker and popup

const popupStyle =
  'bg-slate-800 text-white p-2 rounded-md shadow-lg text-center w-32 ' +
  '[--SLIDE-X:-100%] animate-[slideAndFadeFromLeft_0.3s_ease-out] will-change-[transform,opacity]'

export default function PopupBlip({ mesh, camera, contentID }: PopupBlipProps) {
  const divRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = divRef.current
    if (!mesh || !el) return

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
      el.style.transform = `translate(${x}px, ${y - GAP_PX}px) translate(-50%, -100%)`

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

  if (!mesh) return null

  return (
    <div
      ref={divRef}
      className="fixed top-0 left-0 z-50 pointer-events-none will-change-transform"
    >
      <div className={popupStyle}>
        {contentID ? <BlipContent contentID={contentID} /> : <BlipLoading />}
      </div>
    </div>
  )
}

function BlipLoading() {
  return (
    <>
      <h2 className="text-lg font-bold mb-1">Loading...</h2>
      <p className="text-sm">Please wait while the data loads.</p>
    </>
  )
}

function BlipContent({ contentID }: { contentID: string }) {
  // look up / fetch content by contentID here
  return (
    <>
      <h2 className="text-lg font-bold mb-1">Content Name</h2>
      <p className="text-sm">Content description goes here.</p>
    </>
  )
}