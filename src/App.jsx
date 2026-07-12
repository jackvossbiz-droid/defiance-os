import { useState } from 'react'
import Landing from './components/Landing.jsx'
import Assessment from './components/Assessment.jsx'
import Results from './components/Results.jsx'
import Learn from './components/Learn.jsx'
import News from './components/News.jsx'
import TabBar from './components/TabBar.jsx'
import { TOTAL_QUESTIONS, computeScores, CATEGORIES } from './data/questions.js'

// A shared results link (?r=<24 digits>) carries the 8 category scores as
// 3-digit groups, so a recipient lands straight on the results screen.
function readSharedScores() {
  const r = new URLSearchParams(window.location.search).get('r')
  if (!r || !/^\d{24}$/.test(r)) return null
  const values = Array.from({ length: 8 }, (_, i) =>
    Math.min(100, parseInt(r.slice(i * 3, i * 3 + 3), 10)),
  )
  const categoryScores = CATEGORIES.map((c, i) => ({
    id: c.id,
    name: c.name,
    score: values[i],
  }))
  const total = Math.min(
    1000,
    Math.round((values.reduce((a, b) => a + b, 0) / 800) * 1000),
  )
  return { categoryScores, total }
}

// Tabs: Score (landing → assessment → results), Learn, News.
// All state lives here, in memory only — nothing is persisted.
export default function App() {
  const [scores, setScores] = useState(readSharedScores)
  const [tab, setTab] = useState('score')
  const [stage, setStage] = useState(scores ? 'results' : 'landing') // Score tab: landing | assessment | results
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [completedLessons, setCompletedLessons] = useState(new Set())

  const start = () => {
    setAnswers([])
    setScores(null)
    setQuestionIndex(0)
    setStage('assessment')
  }

  const answer = (optionIndex) => {
    const next = [...answers]
    next[questionIndex] = optionIndex
    setAnswers(next)
    if (questionIndex + 1 >= TOTAL_QUESTIONS) {
      setScores(computeScores(next))
      setStage('results')
    } else {
      setQuestionIndex(questionIndex + 1)
    }
  }

  const back = () => {
    if (questionIndex === 0) {
      setStage('landing')
    } else {
      setQuestionIndex(questionIndex - 1)
    }
  }

  const completeLesson = (id) => {
    setCompletedLessons((prev) => new Set(prev).add(id))
  }

  // Hide the tab bar during the assessment for focus.
  const inAssessment = tab === 'score' && stage === 'assessment'

  return (
    <div className="mx-auto w-full max-w-[480px]">
      <div className={inAssessment ? '' : 'pb-20'}>
        {tab === 'score' && stage === 'landing' && <Landing onStart={start} />}
        {tab === 'score' && stage === 'assessment' && (
          <Assessment
            questionIndex={questionIndex}
            answers={answers}
            onAnswer={answer}
            onBack={back}
          />
        )}
        {tab === 'score' && stage === 'results' && scores && (
          <Results scores={scores} onRestart={start} />
        )}
        {tab === 'learn' && (
          <Learn completed={completedLessons} onComplete={completeLesson} />
        )}
        {tab === 'news' && <News />}
      </div>
      {!inAssessment && <TabBar active={tab} onChange={setTab} />}
    </div>
  )
}
