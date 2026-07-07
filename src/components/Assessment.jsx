import { QUESTIONS, TOTAL_QUESTIONS, CATEGORIES } from '../data/questions.js'
import { CategoryIcon } from './Icons.jsx'

export default function Assessment({
  questionIndex,
  answers,
  onAnswer,
  onBack,
}) {
  const question = QUESTIONS[questionIndex]
  const selected = answers[questionIndex]
  const progress = (questionIndex / TOTAL_QUESTIONS) * 100

  return (
    <div className="flex min-h-dvh flex-col px-6 py-8">
      {/* Progress header */}
      <div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-warm/40">
          <div
            className="h-full rounded-full bg-ink transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-5 flex items-center gap-2.5">
          <CategoryIcon
            categoryId={question.categoryId}
            className="h-5 w-5 text-slate-warm"
          />
          <span className="text-sm font-medium text-slate-warm">
            {question.categoryName}
          </span>
          <span className="ml-auto text-sm text-stone-warm">
            Category {question.categoryIndex + 1} of {CATEGORIES.length}
          </span>
        </div>
      </div>

      {/* Question */}
      <div className="mt-10 flex-1">
        <h2 className="text-2xl font-semibold leading-snug tracking-tight text-ink text-balance">
          {question.text}
        </h2>

        <div className="mt-8 flex flex-col gap-3">
          {question.options.map((option, i) => {
            const isSelected = selected === i
            return (
              <button
                key={i}
                onClick={() => onAnswer(i)}
                className={`rounded-card border px-5 py-4 text-left text-base leading-snug transition-colors ${
                  isSelected
                    ? 'border-ink bg-ink text-paper'
                    : 'border-stone-warm/60 bg-white/60 text-ink hover:border-slate-warm'
                }`}
              >
                {option}
              </button>
            )
          })}
        </div>
      </div>

      {/* Back */}
      <div className="mt-8">
        <button
          onClick={onBack}
          className="text-sm font-medium text-slate-warm transition-opacity hover:opacity-70"
        >
          ← Back
        </button>
      </div>
    </div>
  )
}
