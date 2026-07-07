import { useEffect, useRef, useState } from 'react'
import { QUESTIONS, CATEGORIES } from '../data/questions.js'
import { CategoryIcon } from './Icons.jsx'

// Brief pause after a tap so the selection registers visually before advancing.
const ADVANCE_DELAY_MS = 220

function QuestionCard({ question, selected, onAnswer }) {
  const [picked, setPicked] = useState(null)
  const timer = useRef()

  const choose = (i) => {
    if (picked !== null) return
    setPicked(i)
    timer.current = setTimeout(() => onAnswer(i), ADVANCE_DELAY_MS)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  // Keys 1–4 answer the current question.
  useEffect(() => {
    const handler = (e) => {
      const n = Number(e.key)
      if (n >= 1 && n <= question.options.length) choose(n - 1)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })

  return (
    <div className="motion-safe:animate-fade-up">
      <h2 className="text-2xl font-semibold leading-snug tracking-[-0.015em] text-ink text-balance">
        {question.text}
      </h2>

      <div className="mt-8 flex flex-col gap-3" role="radiogroup">
        {question.options.map((option, i) => {
          const isActive = picked !== null ? picked === i : selected === i
          return (
            <button
              key={i}
              role="radio"
              aria-checked={isActive}
              data-option
              onClick={() => choose(i)}
              className={`rounded-card border px-5 py-4 text-left text-base leading-snug transition-[background-color,border-color,transform] duration-150 active:scale-[0.99] ${
                isActive
                  ? 'border-ink bg-ink text-paper'
                  : 'border-stone-warm/50 bg-white/60 text-ink hover:border-slate-warm hover:bg-white'
              }`}
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function Assessment({
  questionIndex,
  answers,
  onAnswer,
  onBack,
}) {
  const question = QUESTIONS[questionIndex]

  return (
    <div className="flex min-h-dvh flex-col px-6 py-8">
      {/* Segmented progress: one segment per category */}
      <div>
        <div className="flex gap-1.5" aria-hidden="true">
          {CATEGORIES.map((category, i) => {
            const fill = Math.min(Math.max((questionIndex - i * 3) / 3, 0), 1)
            return (
              <div
                key={category.id}
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-warm/35"
              >
                <div
                  className="h-full rounded-full bg-ink transition-[width] duration-300"
                  style={{ width: `${fill * 100}%` }}
                />
              </div>
            )
          })}
        </div>
        <div className="mt-5 flex items-center gap-2.5">
          <CategoryIcon
            categoryId={question.categoryId}
            className="h-5 w-5 text-slate-warm"
          />
          <span className="text-sm font-medium text-ink">
            {question.categoryName}
          </span>
          <span className="ml-auto text-sm tabular-nums text-stone-warm">
            Category {question.categoryIndex + 1} of {CATEGORIES.length}
          </span>
        </div>
      </div>

      {/* Question — keyed so each question re-runs the entrance animation */}
      <div className="mt-10 flex-1">
        <QuestionCard
          key={questionIndex}
          question={question}
          selected={answers[questionIndex]}
          onAnswer={onAnswer}
        />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <button
          onClick={onBack}
          className="rounded-md text-sm font-medium text-slate-warm transition-opacity hover:opacity-70"
        >
          ← Back
        </button>
        <span className="text-xs tabular-nums text-stone-warm">
          {questionIndex + 1} / {QUESTIONS.length}
        </span>
      </div>
    </div>
  )
}
