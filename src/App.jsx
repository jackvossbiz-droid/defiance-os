import { useState } from 'react'
import Landing from './components/Landing.jsx'
import Assessment from './components/Assessment.jsx'
import Results from './components/Results.jsx'
import Learn from './components/Learn.jsx'
import News from './components/News.jsx'
import TabBar from './components/TabBar.jsx'
import { TOTAL_QUESTIONS, computeScores } from './data/questions.js'

// Tabs: Score (landing → assessment → results), Learn, News.
// All state lives here, in memory only — nothing is persisted.
export default function App() {
  const [tab, setTab] = useState('score')
  const [stage, setStage] = useState('landing') // Score tab: landing | assessment | results
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [completedLessons, setCompletedLessons] = useState(new Set())

  const start = () => {
    setAnswers([])
    setQuestionIndex(0)
    setStage('assessment')
  }

  const answer = (optionIndex) => {
    const next = [...answers]
    next[questionIndex] = optionIndex
    setAnswers(next)
    if (questionIndex + 1 >= TOTAL_QUESTIONS) {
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
        {tab === 'score' && stage === 'results' && (
          <Results scores={computeScores(answers)} onRestart={start} />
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
