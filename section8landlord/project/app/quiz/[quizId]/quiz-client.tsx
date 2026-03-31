'use client'

import { useState } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { useRouter } from 'next/navigation'
import { CheckCircle, XCircle, Award, RotateCcw, ArrowRight, Lock, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

type Question = {
  id: string
  question: string
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE'
  options: string[]
  correctAnswer: string
  explanation: string | null
}

type Quiz = {
  id: string
  title: string
  description: string | null
  passingScore: number
  module: {
    title: string
  }
  questions: Question[]
}

type Attempt = {
  id: string
  score: number
  passed: boolean
  completedAt: Date
}

type Props = {
  quiz: Quiz
  attempts: Attempt[]
  moduleCompleted?: boolean
  completedLessons?: number
  totalLessons?: number
}

export function QuizClient({ quiz, attempts, moduleCompleted = true, completedLessons = 0, totalLessons = 0 }: Props) {
  const router = useRouter()
  const [started, setStarted] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [showExplanation, setShowExplanation] = useState(false)

  const currentQuestion = quiz.questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100

  const handleAnswerSelect = (answer: string) => {
    setAnswers({
      ...answers,
      [currentQuestion.id]: answer,
    })
  }

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setShowExplanation(false)
    }
  }

  const handleSubmit = async () => {
    try {
      const response = await fetch('/api/quizzes/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quizId: quiz.id,
          answers: Object.entries(answers).map(([questionId, selectedAnswer]) => ({
            questionId,
            selectedAnswer,
          })),
        }),
      })

      const data = await response.json()
      setResult(data)
      setSubmitted(true)
    } catch (error) {
      console.error('Failed to submit quiz:', error)
    }
  }

  // Show locked state if module not completed
  if (!moduleCompleted) {
    return (
      <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
        <NavHeader />
        <div className="max-w-3xl mx-auto px-4 py-12">
          <Link 
            href="/dashboard" 
            className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>
          
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4">
                <div className="h-20 w-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto">
                  <Lock className="h-10 w-10 text-gray-400" />
                </div>
              </div>
              <CardTitle className="text-2xl">Quiz Locked</CardTitle>
              <CardDescription className="text-base">
                Complete all lessons in {quiz.module.title} to unlock this quiz
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Module Progress</span>
                  <span>{completedLessons} / {totalLessons} lessons completed</span>
                </div>
                <Progress value={(completedLessons / Math.max(totalLessons, 1)) * 100} className="h-2" />
              </div>
              
              <p className="text-center text-muted-foreground">
                You need to complete {totalLessons - completedLessons} more lesson{totalLessons - completedLessons !== 1 ? 's' : ''} to take this quiz.
              </p>
              
              <Button onClick={() => router.push('/course')} className="w-full">
                Continue Course
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (!started) {
    return (
      <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
        <NavHeader />
        <div className="max-w-3xl mx-auto px-4 py-12">
          <Link 
            href="/dashboard" 
            className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>

          <Card>
            <CardHeader>
              <div className="text-sm text-muted-foreground mb-2">
                {quiz.module.title}
              </div>
              <CardTitle className="text-3xl">{quiz.title}</CardTitle>
              {quiz.description && (
                <CardDescription className="text-base">
                  {quiz.description}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span>Questions</span>
                  <span className="font-semibold">{quiz.questions.length}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span>Passing Score</span>
                  <span className="font-semibold">{quiz.passingScore}%</span>
                </div>
                {attempts.length > 0 && (
                  <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                    <span>Best Score</span>
                    <span className="font-semibold">
                      {Math.max(...attempts.map((a) => a.score))}%
                    </span>
                  </div>
                )}
              </div>

              {attempts.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Previous Attempts</h3>
                  <div className="space-y-2">
                    {attempts.slice(0, 3).map((attempt) => (
                      <div
                        key={attempt.id}
                        className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                      >
                        <span className="text-sm">
                          {new Date(attempt.completedAt).toLocaleDateString()}
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-semibold ${
                              attempt.passed ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {attempt.score}%
                          </span>
                          {attempt.passed ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button onClick={() => setStarted(true)} className="w-full" size="lg">
                {attempts.length > 0 ? 'Retake Quiz' : 'Start Quiz'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (submitted && result) {
    return (
      <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
        <NavHeader />
        <div className="max-w-3xl mx-auto px-4 py-12">
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4">
                {result.passed ? (
                  <div className="h-20 w-20 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mx-auto">
                    <Award className="h-10 w-10 text-green-600" />
                  </div>
                ) : (
                  <div className="h-20 w-20 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center mx-auto">
                    <XCircle className="h-10 w-10 text-red-600" />
                  </div>
                )}
              </div>
              <CardTitle className="text-3xl">
                {result.passed ? 'Congratulations!' : 'Not Quite There'}
              </CardTitle>
              <CardDescription className="text-lg">
                You scored {result.score}%
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <p className="text-muted-foreground">
                  {result.passed
                    ? `You passed! The passing score is ${quiz.passingScore}%.`
                    : `You need ${quiz.passingScore}% to pass. Keep learning and try again!`}
                </p>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={() => router.push('/course')}
                  variant="outline"
                  className="flex-1"
                >
                  Back to Course
                </Button>
                <Button
                  onClick={() => {
                    setStarted(false)
                    setSubmitted(false)
                    setResult(null)
                    setAnswers({})
                    setCurrentQuestionIndex(0)
                  }}
                  className="flex-1"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
      <NavHeader />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {quiz.questions.length}
            </span>
            <span className="text-sm font-semibold">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">{currentQuestion.question}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <RadioGroup
              value={answers[currentQuestion.id] || ''}
              onValueChange={handleAnswerSelect}
            >
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
                    onClick={() => handleAnswerSelect(option)}
                  >
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label
                      htmlFor={`option-${index}`}
                      className="flex-1 cursor-pointer"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>

            <div className="flex gap-4">
              {currentQuestionIndex < quiz.questions.length - 1 ? (
                <Button
                  onClick={handleNext}
                  disabled={!answers[currentQuestion.id]}
                  className="flex-1"
                >
                  Next Question
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={Object.keys(answers).length !== quiz.questions.length}
                  className="flex-1"
                >
                  Submit Quiz
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
