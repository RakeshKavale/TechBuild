import { useEffect, useMemo, useState } from 'react'
import { useCandidateStore } from '../../store/candidate'
import { Button } from '../../components/ui/Button'

function formatRemaining(startedAt: number, durationSec: number) {
  const elapsed = Math.floor((Date.now() - startedAt) / 1000)
  const remain = Math.max(durationSec - elapsed, 0)
  const m = Math.floor(remain / 60)
  const s = remain % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function QuizSimulator() {
  const { quiz, startQuiz, selectOption, nextQuestion, prevQuestion, finishQuiz, score } = useCandidateStore()
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!quiz.startedAt || quiz.completed) return
    const id = setInterval(() => setTick((t) => t + 1), 500)
    return () => clearInterval(id)
  }, [quiz.startedAt, quiz.completed])

  useEffect(() => {
    if (!quiz.startedAt) return
    const elapsed = Math.floor((Date.now() - quiz.startedAt) / 1000)
    if (elapsed >= quiz.durationSec && !quiz.completed) finishQuiz()
  }, [tick, quiz.startedAt, quiz.durationSec, quiz.completed, finishQuiz])

  const timeLeft = useMemo(() => {
    if (!quiz.startedAt) return `${Math.floor(quiz.durationSec/60)}:00`
    return formatRemaining(quiz.startedAt, quiz.durationSec)
  }, [quiz.startedAt, quiz.durationSec, tick])

  if (!quiz.startedAt) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Quiz Simulator</h3>
          <Button onClick={startQuiz}>Start</Button>
        </div>
        <p className="text-sm text-slate-600 mt-2">Timed assessment with multiple-choice questions.</p>
      </div>
    )
  }

  if (quiz.completed) {
    const s = score()
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="font-medium mb-2">Results</h3>
        <p className="text-sm">Score: <span className="font-semibold">{s.correct}/{s.total}</span> ({s.percent}%)</p>
        <div className="mt-3 text-sm text-slate-600">Review:</div>
        <ol className="list-decimal pl-5 text-sm mt-2 space-y-1">
          {quiz.questions.map((q, i) => {
            const sel = quiz.selected[q.id]
            const correct = sel === q.answerIndex
            return (
              <li key={q.id} className={correct ? 'text-emerald-700' : 'text-red-700'}>
                Q{i+1}. {q.prompt} — Your answer: {sel!==undefined ? q.options[sel] : '—'}; Correct: {q.options[q.answerIndex]}
              </li>
            )
          })}
        </ol>
      </div>
    )
  }

  const q = quiz.questions[quiz.current]
  const selected = quiz.selected[q.id]

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Question {quiz.current + 1} / {quiz.questions.length}</h3>
        <div className="text-sm font-mono px-2 py-1 rounded bg-slate-100">⏱ {timeLeft}</div>
      </div>
      <div className="text-slate-800">{q.prompt}</div>
      <div className="grid gap-2">
        {q.options.map((opt, idx) => (
          <label key={idx} className={`flex items-center gap-2 rounded-md border px-3 py-2 cursor-pointer transition ${selected===idx ? 'border-slate-900 bg-slate-50' : 'border-slate-200 hover:bg-slate-50'}`}>
            <input type="radio" name={q.id} checked={selected===idx} onChange={()=>selectOption(q.id, idx)} />
            <span>{opt}</span>
          </label>
        ))}
      </div>
      <div className="flex justify-between">
        <Button onClick={prevQuestion} disabled={quiz.current===0} variant="secondary">Back</Button>
        {quiz.current < quiz.questions.length - 1 ? (
          <Button onClick={nextQuestion}>Next</Button>
        ) : (
          <Button onClick={finishQuiz}>Finish</Button>
        )}
      </div>
    </div>
  )
}
