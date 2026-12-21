// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ExpandedCard from '@/components/expandedCard'
import { makePost } from './fixtures'

function setup(overrides = {}) {
  const user = userEvent.setup()
  const onClose = vi.fn()
  const post = makePost(overrides)
  const view = render(<ExpandedCard post={post} onClose={onClose} />)
  return { user, onClose, post, ...view }
}

describe('ExpandedCard', () => {
  it('renders as a labelled modal dialog', () => {
    const { post } = setup()
    const dialog = screen.getByRole('dialog', { name: post.title })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
  })

  it('shows the full article: content, author, source and categories', () => {
    const { post } = setup()
    expect(screen.getByText(post.content)).toBeInTheDocument()
    expect(screen.getByText('By Dana Whitfield')).toBeInTheDocument()
    expect(screen.getByText('Sample Wire')).toBeInTheDocument()
    expect(screen.getByText('business')).toBeInTheDocument()
    expect(screen.getByText('politics')).toBeInTheDocument()
  })

  it('joins multiple authors', () => {
    setup({ creator: ['Dana Whitfield', 'Sam Ortiz'] })
    expect(screen.getByText('By Dana Whitfield, Sam Ortiz')).toBeInTheDocument()
  })

  it('shows the publish time in a machine-readable <time> element', () => {
    const { container, post } = setup()
    const time = container.querySelector('time')
    expect(time).toHaveAttribute('dateTime', post.published_at)
    expect(time?.textContent).not.toBe('')
  })

  it('links to the original article in a new, safe tab', () => {
    const { post } = setup()
    const link = screen.getByRole('link', { name: /read on sample wire/i })
    expect(link).toHaveAttribute('href', post.url)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(link).toHaveAttribute('rel', expect.stringContaining('noreferrer'))
  })

  it('shows the hero image and source icon when present', () => {
    const { container, post } = setup()
    const srcs = [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'))
    expect(srcs).toEqual([post.media.image_url, post.source.icon_url])
  })

  it('leaves out the images, author and categories when the post has none', () => {
    const { container } = setup({
      media: { image_url: null, video_url: null },
      source: { name: 'Sample Wire', url: '', icon_url: '', priority: 1 },
      creator: [],
      category: [],
    })
    expect(container.querySelectorAll('img')).toHaveLength(0)
    expect(screen.queryByText(/^By /)).not.toBeInTheDocument()
    expect(screen.queryByText('business')).not.toBeInTheDocument()
  })

  it('closes with the Close button', async () => {
    const { user, onClose } = setup()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes with the Escape key', async () => {
    const { user, onClose } = setup()
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes when the dark backdrop is clicked', async () => {
    const { user, onClose } = setup()
    const backdrop = screen.getByRole('dialog').parentElement!
    await user.click(backdrop)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('stays open when clicking inside the card', async () => {
    const { user, onClose, post } = setup()
    await user.click(screen.getByText(post.content))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('stops listening for Escape after it unmounts', async () => {
    const { user, onClose, unmount } = setup()
    unmount()
    await user.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()
  })
})
