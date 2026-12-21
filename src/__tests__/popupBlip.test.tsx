// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as THREE from 'three'
import PopupBlip from '@/components/popupBlip'
import { makePost } from './fixtures'

// Camera on +Z looking at the globe at the origin; viewport 1000×800
function makeCamera() {
  const camera = new THREE.PerspectiveCamera(25, 1000 / 800, 0.1, 100)
  camera.position.set(0, 0, 10)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  return camera
}

function makeMarker(x: number, y: number, z: number) {
  const mesh = new THREE.Object3D()
  mesh.position.set(x, y, z)
  mesh.updateMatrixWorld()
  return mesh
}

// The outer div is the one PopupBlip moves around
const wrapperOf = (title: string) =>
  screen.getByText(title).closest('.fixed') as HTMLDivElement

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-17T23:30:00.000Z')) // 2h after the fixture was published
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1000 })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 })
  // Run only the first frame synchronously; stop the rAF loop after that
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1)
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('PopupBlip', () => {
  it('shows the title, description, source and how long ago it was posted', () => {
    const post = makePost()
    render(<PopupBlip mesh={makeMarker(0, 0, 2)} camera={makeCamera()} post={post} />)

    expect(screen.getByRole('heading', { name: post.title })).toBeInTheDocument()
    expect(screen.getByText(post.meta_description)).toBeInTheDocument()
    expect(screen.getByText('Sample Wire · 2h ago')).toBeInTheDocument()
  })

  it.each([
    ['2026-12-17T23:29:30.000Z', '1m ago'],
    ['2026-12-17T23:00:00.000Z', '30m ago'],
    ['2026-12-17T18:30:00.000Z', '5h ago'],
    ['2026-12-14T23:30:00.000Z', '3d ago'],
  ])('formats a post from %s as "%s"', (published_at, label) => {
    render(<PopupBlip mesh={makeMarker(0, 0, 2)} camera={makeCamera()} post={makePost({ published_at })} />)
    expect(screen.getByText(`Sample Wire · ${label}`)).toBeInTheDocument()
  })

  it('hover preview ignores the pointer and shows a hint instead of buttons', () => {
    const post = makePost()
    render(<PopupBlip mesh={makeMarker(0, 0, 2)} camera={makeCamera()} post={post} />)

    expect(wrapperOf(post.title)).toHaveClass('pointer-events-none')
    expect(screen.getByText('Click the marker to open')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('pinned popup takes clicks and calls onReadMore and onClose', async () => {
    const user = userEvent.setup()
    const post = makePost()
    const onReadMore = vi.fn()
    const onClose = vi.fn()
    render(
      <PopupBlip
        mesh={makeMarker(0, 0, 2)}
        camera={makeCamera()}
        post={post}
        interactive
        onReadMore={onReadMore}
        onClose={onClose}
      />,
    )

    expect(wrapperOf(post.title)).toHaveClass('pointer-events-auto')
    await user.click(screen.getByRole('button', { name: /read more/i }))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onReadMore).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('hides the close button when no onClose is given', () => {
    render(<PopupBlip mesh={makeMarker(0, 0, 2)} camera={makeCamera()} post={makePost()} interactive />)
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
  })

  it('anchors above the marker on screen', () => {
    const post = makePost()
    // A marker at the origin projects to the centre of the 1000×800 viewport
    render(<PopupBlip mesh={makeMarker(0, 0, 0)} camera={makeCamera()} post={post} />)

    expect(wrapperOf(post.title).style.transform).toBe(
      'translate(500px, 388px) translate(-50%, -100%)', // 400 - 12px gap
    )
  })

  it('is visible when the marker faces the camera', () => {
    const post = makePost()
    render(<PopupBlip mesh={makeMarker(0, 0, 2)} camera={makeCamera()} post={post} />)
    expect(wrapperOf(post.title).style.visibility).toBe('visible')
  })

  it('is hidden when the marker is on the far side of the globe', () => {
    const post = makePost()
    render(<PopupBlip mesh={makeMarker(0, 0, -2)} camera={makeCamera()} post={post} />)
    expect(wrapperOf(post.title).style.visibility).toBe('hidden')
  })

  it('stops its animation loop when unmounted', () => {
    const { unmount } = render(<PopupBlip mesh={makeMarker(0, 0, 2)} camera={makeCamera()} post={makePost()} />)
    unmount()
    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(1)
  })
})
