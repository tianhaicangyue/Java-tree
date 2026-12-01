import { useState } from 'react'
import type { ChoicePractice } from '../data/types'

interface NodePracticeTabProps {
  practice?: ChoicePractice[]
  tasks?: string[]
}

export function NodePracticeTab({ practice = [], tasks = [] }: NodePracticeTabProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [completedTasks, setCompletedTasks] = useState<Set<number>>(() => new Set())

  function toggleTask(index: number) {
    setCompletedTasks((previous) => {
      const next = new Set(previous)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  if (practice.length === 0 && tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-4 text-sm leading-6 text-slate-500">
        该节点的练习内容正在整理中。
      </div>
    )
  }

  return (
    <div data-practice-tab="true" className="space-y-8">
      <p className="text-[10px] text-slate-600">选择题即时反馈，不提供在线运行代码。</p>

      {practice.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              选择题
            </h3>
            <span className="text-[10px] text-slate-600">{practice.length} 题</span>
          </div>

          {practice.map((question, questionIndex) => {
            const selected = answers[questionIndex]
            const answered = selected !== undefined
            const correct = selected === question.answer

            return (
              <fieldset
                key={`${questionIndex}-${question.question}`}
                data-practice-index={questionIndex}
                className="rounded-xl border border-white/8 bg-white/[0.025] p-4"
              >
                <legend className="px-1 text-sm font-medium leading-6 text-slate-200">
                  {questionIndex + 1}. {question.question}
                </legend>

                <div className="mt-3 space-y-2">
                  {question.options.map((option, optionIndex) => {
                    const isCorrectOption = answered && optionIndex === question.answer
                    const isWrongSelection = answered && optionIndex === selected && !correct

                    return (
                      <label
                        key={`${optionIndex}-${option}`}
                        data-option-index={optionIndex}
                        className={[
                          'flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors',
                          isCorrectOption
                            ? 'border-teal-300/40 bg-teal-400/10 text-teal-100'
                            : isWrongSelection
                              ? 'border-rose-300/40 bg-rose-400/10 text-rose-100'
                              : 'border-white/6 bg-white/[0.02] text-slate-300 hover:border-white/12 hover:bg-white/[0.04]',
                        ].join(' ')}
                      >
                        <input
                          type="radio"
                          name={`practice-question-${questionIndex}`}
                          value={optionIndex}
                          checked={selected === optionIndex}
                          onChange={() =>
                            setAnswers((previous) => ({ ...previous, [questionIndex]: optionIndex }))
                          }
                          className="size-4 accent-cyan-400"
                        />
                        <span className="flex-1">{option}</span>
                        {isCorrectOption ? <span className="text-teal-300">✓</span> : null}
                        {isWrongSelection ? <span className="text-rose-300">×</span> : null}
                      </label>
                    )
                  })}
                </div>

                {answered ? (
                  <div
                    data-feedback={correct ? 'correct' : 'incorrect'}
                    className={[
                      'mt-3 rounded-lg border px-3 py-2.5 text-xs leading-5',
                      correct
                        ? 'border-teal-300/20 bg-teal-400/6 text-teal-100'
                        : 'border-rose-300/20 bg-rose-400/6 text-rose-100',
                    ].join(' ')}
                  >
                    <span className="font-semibold">{correct ? '回答正确' : '回答错误'}</span>
                    {question.explain ? <span className="ml-2 text-slate-300">{question.explain}</span> : null}
                  </div>
                ) : null}
              </fieldset>
            )
          })}
        </section>
      ) : null}

      {tasks.length > 0 ? (
        <section>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              动手任务
            </h3>
            <span className="text-[10px] text-slate-600">
              {completedTasks.size}/{tasks.length} 完成
            </span>
          </div>

          <ul className="mt-3 space-y-2">
            {tasks.map((task, index) => (
              <li key={`${index}-${task}`} data-task-index={index}>
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-white/6 bg-white/[0.02] px-3 py-3 text-sm leading-6 text-slate-300 hover:bg-white/[0.04]">
                  <input
                    type="checkbox"
                    checked={completedTasks.has(index)}
                    onChange={() => toggleTask(index)}
                    className="mt-1 size-4 shrink-0 accent-cyan-400"
                  />
                  <span className={completedTasks.has(index) ? 'text-slate-500 line-through' : ''}>
                    {task}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
