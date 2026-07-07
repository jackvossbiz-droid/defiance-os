import { useState } from 'react'
import Landing from './components/Landing.jsx'
import Assessment from './components/Assessment.jsx'
import Results from './components/Results.jsx'
import { TOTAL_QUESTIONS, computeScores } from './data/questions.js'

// Screens: 'landing' → 'assessment' → 'results'. All state lives here,
// in memory only — nothing is persisted.
export default function App() {
  const [screen, setScreen] = useState('landing')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState([])

  const start = () => {
    setAnswers([])
    setQuestionIndex(0)
    setScreen('assessment')
  }

  const answer = (optionIndex) => {
    const next = [...answers]
    next[questionIndex] = optionIndex
    setAnswers(next)
    if (questionIndex + 1 >= TOTAL_QUESTIONS) {
      setScreen('results')
    } else {
      setQuestionIndex(questionIndex + 1)
    }
  }

  const back = () => {
    if (questionIndex === 0) {
      setScreen('landing')
    } else {
      setQuestionIndex(questionIndex - 1)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[480px]">
      {screen === 'landing' && <Landing onStart={start} />}
      {screen === 'assessment' && (
        <Assessment
          questionIndex={questionIndex}
          answers={answers}
          onAnswer={answer}
          onBack={back}
        />
      )}
      {screen === 'results' && (
        <Results scores={computeScores(answers)} onRestart={start} />
      )}
    </div>
  )
}
