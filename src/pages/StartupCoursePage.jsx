import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  Clock3,
  Download,
  FileText,
  GraduationCap,
  Handshake,
  KeyRound,
  Layers,
  LockKeyhole,
  NotebookPen,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { courseApi } from '../api/courseApi'
import {
  COURSE_FAQ,
  COURSE_OUTLINE,
  COURSE_STAGES,
  FREE_LESSON,
} from '../data/courseData'
import { useAuth } from '../hooks/useAuth'

const FREE_NOTE_STORAGE_KEY = 'earlystage_course_free_note_v1'

function readSavedNote() {
  try {
    return window.localStorage.getItem(FREE_NOTE_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

function downloadText(text, filename) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.txt`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function SwipeUnderline({ children }) {
  return (
    <span className="cr-swipe">
      {children}
      <svg aria-hidden="true" viewBox="0 0 220 20" preserveAspectRatio="none">
        <path
          d="M1 16.7C21 6 144 -3.4 207 4.4c6.2.8 10.6 2 12.3 3.7.35.4-.3.7-.8.62C163 .95 50.2 11.8 1.7 18.3.25 18.52-.53 17.5 1 16.7Z"
          fill="#ffc31a"
        />
      </svg>
    </span>
  )
}

export function StartupCoursePage() {
  const { user } = useAuth()
  const [openModules, setOpenModules] = useState([0])
  const [openFaq, setOpenFaq] = useState(null)
  const [freeNote, setFreeNote] = useState(readSavedNote)
  const [dialog, setDialog] = useState(null)
  const [formState, setFormState] = useState({
    mode: 'enrol',
    course: true,
    incubation: false,
    name: '',
    email: '',
    stage: '',
    message: '',
  })
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedRef, setSubmittedRef] = useState('')

  useEffect(() => {
    const prev = document.title
    document.title = 'Startup Course | EarlyStage.in'
    return () => {
      document.title = prev
    }
  }, [])

  useEffect(() => {
    if (!dialog) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDialog(null)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [dialog])

  const allExpanded = openModules.length === COURSE_OUTLINE.length

  const toggleModule = (index) => {
    setOpenModules((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    )
  }

  const toggleExpandAll = () => {
    if (allExpanded) {
      setOpenModules([])
    } else {
      setOpenModules(COURSE_OUTLINE.map((_, i) => i))
    }
  }

  const scrollTo = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const updateFreeNote = (value) => {
    setFreeNote(value)
    try {
      window.localStorage.setItem(FREE_NOTE_STORAGE_KEY, value)
    } catch {
      // Storage may be disabled in private browsing
    }
  }

  const openApplication = (mode, previous = null) => {
    setFormError('')
    setSubmittedRef('')
    setFormState(
      previous || {
        mode,
        course: mode === 'enrol',
        incubation: mode === 'incubate',
        name: user?.name || '',
        email: user?.email || '',
        stage: '',
        message: '',
      }
    )
    setDialog({ type: 'form', mode })
  }

  const openLesson = (lessonIndex, worksheet = false) => {
    if (lessonIndex > 0) {
      const modIdx = Math.floor(lessonIndex / 3)
      const lessonTitle = COURSE_OUTLINE[modIdx].lessons[lessonIndex % 3]
      setDialog({ type: 'locked', lessonTitle })
      return
    }
    setDialog({ type: 'lesson', worksheet })
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()
    const asking = formState.mode === 'ask'
    const name = formState.name.trim()
    const email = formState.email.trim()
    const message = formState.message.trim()

    if (!asking && !formState.course && !formState.incubation) {
      setFormError('Choose the course, incubation or both.')
      return
    }
    if (!name || !email) {
      setFormError('Please enter your name and email address.')
      return
    }
    if (!asking && !formState.stage) {
      setFormError('Please choose your startup stage.')
      return
    }
    if (asking && !message) {
      setFormError('Please write your question before continuing.')
      return
    }
    setFormError('')
    setFormState((prev) => ({ ...prev, name, email, message }))
    setDialog({ type: 'review', mode: formState.mode })
  }

  const buildRequestLines = () => {
    const asking = formState.mode === 'ask'
    const selected = [
      asking ? 'Course enquiry' : '',
      !asking && formState.course ? 'Startup Course · Paid' : '',
      !asking && formState.incubation
        ? 'Incubation support · Paid separately · 0% equity'
        : '',
    ].filter(Boolean)
    const details = [
      formState.name,
      formState.email,
      !asking ? formState.stage : '',
      formState.message,
    ].filter(Boolean)
    return { selected, details, all: [...selected, ...details] }
  }

  const handleSendRequest = async () => {
    const asking = formState.mode === 'ask'
    setSubmitting(true)
    setFormError('')
    try {
      const res = await courseApi.submitRequest({
        question: asking,
        course: !asking && formState.course,
        incubation: !asking && formState.incubation,
        name: formState.name.trim(),
        email: formState.email.trim(),
        stage: asking ? '' : formState.stage,
        message: formState.message.trim(),
      })
      setSubmittedRef(res.ref || '')
      setDialog({ type: 'done', asking })
    } catch (err) {
      setFormError(
        err?.response?.data?.error ||
          'Unable to submit right now. You can retry or download a local copy.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const dialogTitle = (() => {
    if (!dialog) return ''
    if (dialog.type === 'lesson') {
      return dialog.worksheet
        ? COURSE_OUTLINE[0].sheet
        : COURSE_OUTLINE[0].lessons[0]
    }
    if (dialog.type === 'locked') return 'Paid lesson'
    if (dialog.type === 'login') return 'Access your course'
    if (dialog.type === 'review') return 'Review your request'
    if (dialog.type === 'done') return 'Request received'
    if (dialog.type === 'form') {
      if (dialog.mode === 'ask') return 'Ask the team'
      if (dialog.mode === 'incubate') return 'Request incubation'
      return 'Course enrolment'
    }
    return ''
  })()

  const summary = dialog?.type === 'review' ? buildRequestLines() : null

  return (
    <div className="es-course anim-in">
      {/* Hero */}
      <section className="cr-hero" aria-labelledby="course-title">
        <div className="cr-hero-copy">
          <div className="cr-label">
            <GraduationCap size={20} strokeWidth={2} aria-hidden="true" />
            Startup Course <i aria-hidden="true" />
            <span>Paid course</span>
          </div>
          <h1 id="course-title">
            From idea to
            <br />
            <span className="cr-blue">
              first <SwipeUnderline>sale</SwipeUnderline>
            </span>
            <b className="cr-dot">.</b>
          </h1>
          <p>
            A practical course for founders, entrepreneurs and brand teams. Test
            your idea, price your product and find your first customers.
          </p>
          <div className="cr-actions cr-row">
            <button
              type="button"
              className="cr-btn-primary"
              onClick={() => openApplication('enrol')}
            >
              Enrol in course{' '}
              <ArrowUpRight size={21} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cr-plain cr-text-action"
              onClick={() => openLesson(0)}
            >
              <BookOpen size={21} strokeWidth={2} aria-hidden="true" />
              Preview lesson
            </button>
          </div>
          <div className="cr-account-line cr-row">
            Already enrolled?{' '}
            <button
              type="button"
              className="cr-plain"
              onClick={() => setDialog({ type: 'login' })}
            >
              Enter access code
            </button>
          </div>
        </div>

        <div className="cr-art" aria-hidden="true">
          <svg
            className="cr-doodles"
            viewBox="0 0 660 440"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              stroke="#6cad35"
              strokeWidth="5"
              d="M84 369C8 356 46 287 125 231 263 137 495 78 589 126 638 151 593 216 510 255 457 279 443 261 473 232 494 211 503 228 487 245"
            />
            <g stroke="#ff3945" strokeWidth="7">
              <path d="M129 107 109 86M149 94 141 71M118 126 93 120" />
              <path d="m552 214 22-19m-11 35 27-5m-27 23 23 7" />
            </g>
            <g stroke="#ffbb00" strokeWidth="3.6">
              <path d="M309 24c0 16-8 24-21 24 13 0 21 10 21 24 1-14 8-24 22-24-13-1-20-8-22-24Z" />
              <path d="M66 202c-1 17-9 25-22 25 14 1 21 10 22 26 2-16 10-25 23-26-14-1-21-9-23-25Z" />
            </g>
          </svg>
          <img
            src="/course/hero-launch.webp"
            alt=""
            className="cr-launch-art"
          />
        </div>
      </section>

      {/* Facts Strip */}
      <div className="cr-facts">
        <button
          type="button"
          className="cr-stat"
          onClick={() => scrollTo('curriculum')}
        >
          <span>
            <Layers size={25} strokeWidth={1.95} aria-hidden="true" />
          </span>
          <span>
            <strong>6 modules</strong>
            <small>18 practical lessons</small>
          </span>
        </button>

        <button
          type="button"
          className="cr-stat"
          onClick={() => scrollTo('curriculum')}
        >
          <span>
            <Clock3 size={25} strokeWidth={1.95} aria-hidden="true" />
          </span>
          <span>
            <strong>Self-paced</strong>
            <small>Learn online anytime</small>
          </span>
        </button>

        <button
          type="button"
          className="cr-stat"
          onClick={() => scrollTo('toolkit')}
        >
          <span>
            <NotebookPen size={25} strokeWidth={1.95} aria-hidden="true" />
          </span>
          <span>
            <strong>6 worksheets</strong>
            <small>Founder workbook</small>
          </span>
        </button>

        <button
          type="button"
          className="cr-stat"
          onClick={() => scrollTo('incubation')}
        >
          <span>
            <Handshake size={25} strokeWidth={1.95} aria-hidden="true" />
          </span>
          <span>
            <strong>Paid incubation</strong>
            <small>Optional · 0% equity</small>
          </span>
        </button>
      </div>

      {/* Curriculum & Founder Toolkit */}
      <section
        className="cr-overview"
        id="curriculum"
        aria-labelledby="curriculum-title"
      >
        <div>
          <div className="cr-module-heading cr-row cr-between">
            <h2 id="curriculum-title">Course curriculum</h2>
            <button
              type="button"
              className="cr-link"
              aria-expanded={allExpanded}
              onClick={toggleExpandAll}
            >
              {allExpanded ? (
                <>
                  Collapse all{' '}
                  <ChevronUp size={18} strokeWidth={2} aria-hidden="true" />
                </>
              ) : (
                <>
                  Expand all{' '}
                  <Plus size={17} strokeWidth={2.25} aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          <div className="cr-modules">
            {COURSE_OUTLINE.map((item, i) => {
              const isOpen = openModules.includes(i)
              return (
                <details key={item.title} className="cr-module" open={isOpen}>
                  <summary
                    onClick={(e) => {
                      e.preventDefault()
                      toggleModule(i)
                    }}
                  >
                    <span className="cr-module-number">0{i + 1}</span>
                    <strong>{item.title}</strong>
                    <small>{item.lessons.length} lessons</small>
                    <ChevronDown size={19} strokeWidth={2} aria-hidden="true" />
                  </summary>
                  <div className="cr-lessons">
                    {item.lessons.map((title, j) => {
                      const n = i * 3 + j
                      const isFree = n === 0
                      return (
                        <button
                          key={title}
                          type="button"
                          className={`cr-plain cr-lesson-link ${isFree ? 'is-free' : ''}`}
                          onClick={() => openLesson(n)}
                        >
                          <FileText size={17} strokeWidth={2} aria-hidden="true" />
                          <span>{title}</span>
                          {isFree ? (
                            <small>Free preview</small>
                          ) : (
                            <LockKeyhole
                              size={15}
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </details>
              )
            })}
          </div>
        </div>

        <aside
          className="cr-toolkit cr-panel"
          id="toolkit"
          aria-labelledby="toolkit-title"
        >
          <img
            src="/course/workbook.webp"
            alt="Blue Founder Workbook with a pencil and sticky notes."
            className="cr-workbook-pic"
          />
          <div className="cr-toolkit-body">
            <h3 id="toolkit-title">Your founder toolkit</h3>
            <p>Turn each module into a plan for your business.</p>
            <ul className="cr-ticks">
              {COURSE_OUTLINE.map((c) => (
                <li key={c.sheet}>
                  <CircleCheck size={19} strokeWidth={2.1} aria-hidden="true" />
                  {c.sheet}
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="cr-btn-secondary cr-workbook-btn"
              onClick={() => openLesson(0, true)}
            >
              <FileText size={18} strokeWidth={2} aria-hidden="true" />
              Preview worksheet
            </button>
          </div>
        </aside>
      </section>

      {/* Optional Paid Incubation */}
      <section
        className="cr-incubator"
        id="incubation"
        aria-labelledby="incubator-title"
      >
        <div className="cr-coach-photo">
          <img
            src="/course/mentorship.webp"
            alt="A founder and mentor reviewing a product launch together."
          />
          <span className="cr-equity-badge cr-row">
            <ShieldCheck size={21} strokeWidth={2.25} aria-hidden="true" />
            0% equity
          </span>
        </div>

        <div className="cr-coach-copy">
          <div className="cr-paid-label">
            <span aria-hidden="true" />
            Optional · Paid separately
          </div>
          <h2 id="incubator-title">
            Incubation{' '}
            <span className="cr-blue">
              <SwipeUnderline>support</SwipeUnderline>
            </span>
            <b className="cr-dot">.</b>
          </h2>
          <p>
            Work one-to-one with a mentor on your business. You pay a separate
            fee for incubation. <strong>EarlyStage takes no equity.</strong>
          </p>
          <ul className="cr-ticks">
            <li>
              <CircleCheck size={19} strokeWidth={2.1} aria-hidden="true" />
              Personalised mentoring for your startup stage
            </li>
            <li>
              <CircleCheck size={19} strokeWidth={2.1} aria-hidden="true" />
              Feedback on your product, pricing and sales plan
            </li>
            <li>
              <CircleCheck size={19} strokeWidth={2.1} aria-hidden="true" />
              Action steps and follow-up reviews
            </li>
          </ul>
          <button
            type="button"
            className="cr-btn-primary"
            onClick={() => openApplication('incubate')}
          >
            Request incubation{' '}
            <ArrowUpRight size={21} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* FAQ */}
      <section id="faqs" className="cr-faq" aria-labelledby="faq-heading">
        <div>
          <h2 id="faq-heading">
            Frequently asked
            <br /> questions
          </h2>
          <p>Questions about joining?</p>
          <button
            type="button"
            className="cr-link"
            onClick={() => openApplication('ask')}
          >
            Ask the team{' '}
            <ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="cr-qa">
          {COURSE_FAQ.map(([q, a], idx) => (
            <details key={q} open={openFaq === idx}>
              <summary
                onClick={(e) => {
                  e.preventDefault()
                  setOpenFaq((prev) => (prev === idx ? null : idx))
                }}
              >
                {q}
                <Plus size={20} strokeWidth={2} aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Bottom Banner */}
      <section className="cr-banner cr-row">
        <div className="cr-loudspeaker" aria-hidden="true">
          <img src="/about/about-23.webp" alt="" />
        </div>
        <div>
          <h2>Ready to start building?</h2>
          <p>Join the paid course. Add incubation only if you need it.</p>
        </div>
        <svg
          className="cr-loop"
          aria-hidden="true"
          viewBox="0 0 145 52"
          fill="none"
        >
          <path
            d="M4 29c27-25 66-18 57 3.5C52.4 52.8 33 31.4 60 20c25-10.6 53.5-5.3 76.4 10.8m-8.7-15.9 11 17.3-21 2"
            stroke="#282419"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <button
          type="button"
          className="cr-btn-primary"
          onClick={() => openApplication('enrol')}
        >
          Enrol in course{' '}
          <ArrowUpRight size={21} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </section>

      {/* Modal Dialogs (portaled to body so they render above sticky header) */}
      {dialog &&
        createPortal(
          <div
            className="es-course-dialog-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cr-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDialog(null)
            }}
          >
          <div
            className={`es-course-dialog ${dialog.type === 'lesson' ? 'is-reading' : ''}`}
          >
            <div className="cr-dialog-head">
              <h2 id="cr-modal-title">{dialogTitle}</h2>
              <button
                type="button"
                className="cr-dialog-close"
                aria-label="Close dialog"
                onClick={() => setDialog(null)}
              >
                <X size={18} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>

            <div className="cr-dialog-body">
              {dialog.type === 'lesson' && (
                <div className="cr-reading">
                  <div className="cr-lesson-meta">
                    Module 1 · Lesson 1 of 3 · Free preview
                  </div>
                  {dialog.worksheet ? (
                    <p>
                      Try the first activity from this worksheet. Download your
                      response when you’re done.
                    </p>
                  ) : (
                    <>
                      <p>{FREE_LESSON.intro}</p>
                      <ol>
                        {FREE_LESSON.steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                      <div className="cr-example-box">
                        <strong>In practice</strong>
                        <p>{FREE_LESSON.example}</p>
                      </div>
                    </>
                  )}

                  <label className="cr-field cr-exercise">
                    Your turn
                    <span>{FREE_LESSON.exercise}</span>
                    <textarea
                      rows={4}
                      maxLength={3000}
                      placeholder="Write your answer here…"
                      value={freeNote}
                      onChange={(e) => updateFreeNote(e.target.value)}
                    />
                  </label>

                  <div className="cr-dialog-actions">
                    <button
                      type="button"
                      className="cr-dialog-btn"
                      onClick={() =>
                        downloadText(
                          [
                            COURSE_OUTLINE[0].sheet,
                            COURSE_OUTLINE[0].lessons[0],
                            FREE_LESSON.exercise,
                            freeNote,
                          ].join('\n\n'),
                          'EarlyStage-sample-exercise'
                        )
                      }
                    >
                      <Download size={17} aria-hidden="true" />
                      Download exercise
                    </button>
                    <button
                      type="button"
                      className="cr-dialog-primary"
                      onClick={() => openApplication('enrol')}
                    >
                      Enrol in course{' '}
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {dialog.type === 'locked' && (
                <>
                  <p>
                    <strong>{dialog.lessonTitle}</strong> is part of the paid
                    Startup Course. Enrol for the full course or use your access
                    code.
                  </p>
                  <div className="cr-dialog-actions">
                    <button
                      type="button"
                      className="cr-dialog-btn"
                      onClick={() => setDialog({ type: 'login' })}
                    >
                      <KeyRound size={17} aria-hidden="true" />
                      Enter access code
                    </button>
                    <button
                      type="button"
                      className="cr-dialog-primary"
                      onClick={() => openApplication('enrol')}
                    >
                      Enrol in course{' '}
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {dialog.type === 'login' && (
                <>
                  <p>
                    This preview includes lesson one and a sample worksheet.
                    Private access codes for all 18 lessons and 6 worksheets are
                    sent by the EarlyStage team after enrolment payment is
                    confirmed.
                  </p>
                  <div className="cr-dialog-actions">
                    <button
                      type="button"
                      className="cr-dialog-btn"
                      onClick={() => openApplication('enrol')}
                    >
                      Request enrolment
                    </button>
                    <button
                      type="button"
                      className="cr-dialog-primary"
                      onClick={() => openLesson(0)}
                    >
                      Preview lesson <BookOpen size={18} aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {dialog.type === 'form' && (
                <form onSubmit={handleFormSubmit} noValidate>
                  {dialog.mode !== 'ask' && (
                    <fieldset>
                      <legend>Choose what you need</legend>
                      <label className="cr-choice">
                        <input
                          type="checkbox"
                          checked={formState.course}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              course: e.target.checked,
                            }))
                          }
                        />
                        <span>
                          Startup Course
                          <small>Paid · Self-paced · 18 lessons</small>
                        </span>
                      </label>
                      <label className="cr-choice">
                        <input
                          type="checkbox"
                          checked={formState.incubation}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              incubation: e.target.checked,
                            }))
                          }
                        />
                        <span>
                          Incubation support
                          <small>
                            Optional · Paid separately · 0% equity
                          </small>
                        </span>
                      </label>
                    </fieldset>
                  )}

                  <label className="cr-field">
                    Full name
                    <input
                      type="text"
                      required
                      maxLength={80}
                      autoComplete="name"
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className="cr-field">
                    Email address
                    <input
                      type="email"
                      required
                      maxLength={160}
                      autoComplete="email"
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                    />
                  </label>

                  {dialog.mode !== 'ask' && (
                    <label className="cr-field">
                      Startup stage
                      <select
                        required
                        value={formState.stage}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            stage: e.target.value,
                          }))
                        }
                      >
                        <option value="">Choose your stage</option>
                        {COURSE_STAGES.map((stage) => (
                          <option key={stage} value={stage}>
                            {stage}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  <label className="cr-field">
                    {dialog.mode === 'ask'
                      ? 'Your question'
                      : 'What are you building? (optional)'}
                    <textarea
                      rows={3}
                      maxLength={700}
                      required={dialog.mode === 'ask'}
                      value={formState.message}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          message: e.target.value,
                        }))
                      }
                    />
                  </label>

                  <p className="cr-privacy-note">
                    The EarlyStage team will use these details to respond to
                    your request.{' '}
                    {dialog.mode !== 'ask'
                      ? 'You’ll review the fees before paying. There is no charge for requesting details.'
                      : ''}
                  </p>

                  {formError && (
                    <p className="cr-alert" role="alert">
                      {formError}
                    </p>
                  )}

                  <div className="cr-dialog-actions">
                    <button
                      type="button"
                      className="cr-dialog-btn"
                      onClick={() => setDialog(null)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="cr-dialog-primary">
                      Review request <ArrowRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}

              {dialog.type === 'review' && summary && (
                <div className="cr-request-summary">
                  <h3>
                    {summary.selected.map((line, i) => (
                      <span key={line}>
                        {i > 0 && <br />}
                        {line}
                      </span>
                    ))}
                  </h3>
                  {summary.details.map((line, i) => (
                    <p key={`${i}-${line}`}>{line}</p>
                  ))}
                  <p className="cr-privacy-note">
                    Submitting this request saves it to EarlyStage and does not
                    charge you or confirm enrolment.
                  </p>
                  {formError && (
                    <>
                      <p className="cr-alert" role="alert">
                        {formError}
                      </p>
                      <button
                        type="button"
                        className="cr-dialog-btn"
                        style={{ marginTop: 10 }}
                        onClick={() =>
                          downloadText(
                            summary.all.join('\n'),
                            'My-EarlyStage-request'
                          )
                        }
                      >
                        <Download size={16} aria-hidden="true" />
                        Download request copy
                      </button>
                    </>
                  )}
                  <div className="cr-dialog-actions">
                    <button
                      type="button"
                      className="cr-dialog-btn"
                      disabled={submitting}
                      onClick={() =>
                        openApplication(formState.mode, formState)
                      }
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="cr-dialog-primary"
                      disabled={submitting}
                      onClick={handleSendRequest}
                    >
                      {submitting ? 'Submitting…' : 'Submit request'}
                    </button>
                  </div>
                </div>
              )}

              {dialog.type === 'done' && (
                <>
                  <p>
                    Keep your reference <strong>{submittedRef}</strong>. Your
                    request is saved for the EarlyStage team.
                  </p>
                  <p className="cr-privacy-note">
                    {dialog.asking
                      ? 'The team can respond using your email address.'
                      : 'You haven’t been charged. The team will confirm next steps and fees separately.'}
                  </p>
                  <div className="cr-dialog-actions">
                    <button
                      type="button"
                      className="cr-dialog-primary"
                      onClick={() => setDialog(null)}
                    >
                      Done
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>,
          document.body
        )}
    </div>
  )
}
