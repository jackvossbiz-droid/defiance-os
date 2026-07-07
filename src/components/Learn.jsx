import { useState } from 'react'
import { LESSONS } from '../data/lessons.js'
import { CategoryIcon, ShieldLogo, CheckIcon } from './Icons.jsx'

function LessonIcon({ lesson, className }) {
  return lesson.categoryId ? (
    <CategoryIcon categoryId={lesson.categoryId} className={className} />
  ) : (
    <ShieldLogo className={className} />
  )
}

function LessonList({ completed, onOpen }) {
  const [starter, ...rest] = LESSONS
  const done = completed.size

  return (
    <div className="px-6 py-10 motion-safe:animate-fade-up">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-stone-warm">
        Learn
      </p>
      <h2 className="mt-2 text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
        Three minutes at a time
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-warm">
        Short lessons on the skills behind your score.{' '}
        <span className="tabular-nums">
          {done} of {LESSONS.length}
        </span>{' '}
        completed.
      </p>

      {/* Featured starter */}
      <button
        onClick={() => onOpen(starter.id)}
        className="mt-6 flex w-full items-center gap-4 rounded-card bg-ink p-5 text-left shadow-lg shadow-ink/15 transition-transform active:scale-[0.99]"
      >
        <ShieldLogo className="h-9 w-9 shrink-0 text-paper" />
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-stone-warm">
            Start here · {starter.minutes} min
          </p>
          <p className="mt-1 font-semibold leading-snug text-paper">
            {starter.title}
          </p>
        </div>
        {completed.has(starter.id) && (
          <CheckIcon className="h-5 w-5 shrink-0 text-paper" />
        )}
      </button>

      {/* Category lessons */}
      <div className="mt-6 flex flex-col gap-2.5">
        {rest.map((lesson) => (
          <button
            key={lesson.id}
            onClick={() => onOpen(lesson.id)}
            className="flex w-full items-center gap-4 rounded-card border border-stone-warm/50 bg-white/60 p-4 text-left transition-colors hover:border-slate-warm"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-paper">
              <LessonIcon lesson={lesson} className="h-5 w-5 text-ink" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug text-ink">
                {lesson.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-warm">
                {lesson.minutes} min read
              </p>
            </div>
            {completed.has(lesson.id) ? (
              <CheckIcon className="h-5 w-5 shrink-0 text-ink" />
            ) : (
              <span className="text-stone-warm">›</span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

function LessonReader({ lesson, onClose, onComplete }) {
  // Slides first, then the quiz as the final step.
  const steps = lesson.slides.length + 1
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState(null)
  const onQuiz = step === lesson.slides.length
  const slide = lesson.slides[step]

  const finish = () => {
    onComplete(lesson.id)
    onClose()
  }

  return (
    <div className="flex min-h-dvh flex-col px-6 py-8">
      <div className="flex items-center justify-between">
        <button
          onClick={onClose}
          className="rounded-md text-sm font-medium text-slate-warm transition-opacity hover:opacity-70"
        >
          ← Lessons
        </button>
        <span className="flex items-center gap-2 text-sm font-medium text-ink">
          <LessonIcon lesson={lesson} className="h-4 w-4 text-slate-warm" />
          {lesson.title}
        </span>
      </div>

      {/* Step dots */}
      <div className="mt-6 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: steps }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i <= step ? 'bg-ink' : 'bg-stone-warm/35'
            }`}
          />
        ))}
      </div>

      <div className="mt-10 flex-1" key={step}>
        {!onQuiz ? (
          <div className="motion-safe:animate-fade-up">
            <h2 className="text-2xl font-semibold leading-snug tracking-[-0.015em] text-ink text-balance">
              {slide.h}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-warm">
              {slide.p}
            </p>
          </div>
        ) : (
          <div className="motion-safe:animate-fade-up">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone-warm">
              Quick check
            </p>
            <h2 className="mt-2 text-2xl font-semibold leading-snug tracking-[-0.015em] text-ink text-balance">
              {lesson.quiz.q}
            </h2>
            <div className="mt-6 flex flex-col gap-3">
              {lesson.quiz.options.map((option, i) => {
                const isPicked = picked === i
                const isAnswer = i === lesson.quiz.answer
                const revealed = picked !== null
                return (
                  <button
                    key={i}
                    disabled={revealed}
                    onClick={() => setPicked(i)}
                    className={`rounded-card border px-5 py-4 text-left text-base leading-snug transition-colors ${
                      revealed && isAnswer
                        ? 'border-ink bg-ink text-paper'
                        : isPicked
                          ? 'border-warn text-ink'
                          : 'border-stone-warm/50 bg-white/60 text-ink enabled:hover:border-slate-warm'
                    }`}
                  >
                    {option}
                  </button>
                )
              })}
            </div>
            {picked !== null && (
              <p className="mt-5 text-sm leading-relaxed text-slate-warm motion-safe:animate-fade-up">
                {picked === lesson.quiz.answer ? 'Correct. ' : ''}
                {lesson.quiz.why}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center gap-3">
        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            className="rounded-card border border-stone-warm/60 px-6 py-3.5 text-base font-medium text-slate-warm transition-colors hover:border-slate-warm"
          >
            Back
          </button>
        )}
        {!onQuiz ? (
          <button
            onClick={() => setStep(step + 1)}
            className="flex-1 rounded-card bg-ink px-8 py-3.5 text-base font-medium text-paper transition-[background-color,transform] duration-150 hover:bg-ink-soft active:scale-[0.98]"
          >
            {step === lesson.slides.length - 1 ? 'Quick check' : 'Next'}
          </button>
        ) : (
          <button
            onClick={finish}
            disabled={picked === null}
            className="flex-1 rounded-card bg-ink px-8 py-3.5 text-base font-medium text-paper transition-[background-color,transform] duration-150 enabled:hover:bg-ink-soft enabled:active:scale-[0.98] disabled:opacity-40"
          >
            Finish lesson
          </button>
        )}
      </div>
    </div>
  )
}

export default function Learn({ completed, onComplete }) {
  const [openId, setOpenId] = useState(null)
  const lesson = LESSONS.find((l) => l.id === openId)

  if (lesson) {
    return (
      <LessonReader
        key={lesson.id}
        lesson={lesson}
        onClose={() => setOpenId(null)}
        onComplete={onComplete}
      />
    )
  }
  return <LessonList completed={completed} onOpen={setOpenId} />
}
