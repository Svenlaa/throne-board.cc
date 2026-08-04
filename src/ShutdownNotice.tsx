import { useEffect, useState } from 'react'

const FINAL_MONTH_START = Date.parse('2027-01-28T00:00:00Z')
const FINAL_WEEK_START = Date.parse('2027-02-21T00:00:00Z')

type NoticePhase = 'initial' | 'final-month' | 'final-week'
type DismissibleNoticePhase = Exclude<NoticePhase, 'final-week'>

const DISMISSAL_KEYS: Record<DismissibleNoticePhase, string> = {
  initial: 'throne-board.shutdown-notice.dismissed.initial',
  'final-month': 'throne-board.shutdown-notice.dismissed.final-month',
}

const getNoticePhase = (now = Date.now()): NoticePhase => {
  if (now >= FINAL_WEEK_START) {
    return 'final-week'
  }

  if (now >= FINAL_MONTH_START) {
    return 'final-month'
  }

  return 'initial'
}

const isDismissible = (phase: NoticePhase): phase is DismissibleNoticePhase =>
  phase !== 'final-week'

const wasDismissed = (phase: NoticePhase) => {
  if (!isDismissible(phase)) {
    return false
  }

  try {
    return window.localStorage.getItem(DISMISSAL_KEYS[phase]) === 'true'
  } catch {
    return false
  }
}

const ShutdownNotice = () => {
  const [phase, setPhase] = useState(getNoticePhase)
  const [dismissedPhase, setDismissedPhase] = useState<NoticePhase | null>(() => {
    const initialPhase = getNoticePhase()
    return wasDismissed(initialPhase) ? initialPhase : null
  })

  useEffect(() => {
    const updatePhase = () => setPhase(getNoticePhase())
    const interval = window.setInterval(updatePhase, 60 * 60 * 1000)

    window.addEventListener('focus', updatePhase)

    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', updatePhase)
    }
  }, [])

  if (isDismissible(phase) && dismissedPhase === phase) {
    return null
  }

  const dismiss = () => {
    if (!isDismissible(phase)) {
      return
    }

    try {
      window.localStorage.setItem(DISMISSAL_KEYS[phase], 'true')
    } catch {
      // Still dismiss for this page view when storage is unavailable.
    }

    setDismissedPhase(phase)
  }

  return (
    <aside
      aria-label="Site closure notice"
      className="mb-4 flex items-center gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-sm"
      role="status"
    >
      <span aria-hidden="true" className="text-base">
        ⚠
      </span>
      <p className="min-w-0 flex-1">
        <strong className="block">
          {phase === 'final-month' && 'Reminder: '}Throne Board will shut down on February 28, 2027.
        </strong>
        <span className="mt-1 block">
          With the site seeing little use, its ongoing operating costs no longer make sense. If you
          have any questions, you can DM me on Bluesky at{' '}
          <a
            className="font-medium text-amber-900 underline decoration-amber-500 underline-offset-2 hover:text-amber-950"
            href="https://bsky.app/profile/svenlaa.eu"
            rel="noreferrer"
            target="_blank"
          >
            @svenlaa.eu
          </a>
          .
        </span>
        {isDismissible(phase) && (
          <small className="mt-2 block text-xs text-amber-800">
            Dismissing this notice stores your choice in your browser so it stays closed.
          </small>
        )}
      </p>
      {isDismissible(phase) && (
        <button
          aria-label="Dismiss site closure notice"
          className="-mr-1 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-xl leading-none text-amber-800 transition hover:bg-amber-100 hover:text-amber-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          onClick={dismiss}
          type="button"
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </aside>
  )
}

export default ShutdownNotice
