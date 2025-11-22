'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Progress } from '@/components/ui/progress'
import { AlertCircle, CheckCircle, XCircle, Home } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

const PREDEFINED_TOPICS = ['Science', 'History', 'Geography', 'Technology', 'Sports', 'Literature', 'Mathematics', 'Art']

type Screen = 'topic-selection' | 'active-quiz' | 'results'
type QuestionData = {
  question_id: number
  question_text: string
  options: { A: string; B: string; C: string; D: string }
  correct_answer: string
  difficulty: string
  topic: string
}

type QuizAnswer = {
  question_id: number
  user_answer: string
  is_correct: boolean
  feedback: string
  correct_answer: string
}

export default function HomePage() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('topic-selection')
  const [selectedTopic, setSelectedTopic] = useState('')
  const [customTopic, setCustomTopic] = useState('')
  const [difficulty, setDifficulty] = useState('Medium')
  const [questionCount, setQuestionCount] = useState(10)
  const [questions, setQuestions] = useState<QuestionData[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [answered, setAnswered] = useState(false)
  const [feedback, setFeedback] = useState<string>('')
  const [answers, setAnswers] = useState<QuizAnswer[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [showReview, setShowReview] = useState(false)
  const [startTime] = useState(Date.now())

  const topicToUse = customTopic.trim() || selectedTopic

  const handleStartQuiz = async () => {
    if (!topicToUse) {
      setError('Please select or enter a topic')
      return
    }
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Generate ${questionCount} ${difficulty} level quiz questions on the topic "${topicToUse}". Return a JSON object with action "generate_questions", an array of questions with fields: question_id (number), question_text (string), options (object with A, B, C, D as keys), correct_answer (single letter), difficulty (string), and topic (string).`,
          agent_id: '6921915deb6b7de42273d30b'
        })
      })

      const data = await response.json()

      if (data.success && data.response?.questions) {
        setQuestions(data.response.questions)
        setCurrentQuestionIndex(0)
        setSelectedAnswer(null)
        setAnswered(false)
        setAnswers([])
        setCurrentScreen('active-quiz')
      } else {
        setError('Failed to generate questions. Please try again.')
      }
    } catch (err) {
      setError('Error generating quiz. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitAnswer = async () => {
    if (!selectedAnswer) {
      setError('Please select an answer')
      return
    }

    setLoading(true)
    setError('')

    try {
      const currentQuestion = questions[currentQuestionIndex]
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Evaluate this quiz answer: Question ID: ${currentQuestion.question_id}, User Answer: ${selectedAnswer}, Correct Answer: ${currentQuestion.correct_answer}. Return JSON with action "evaluate_answer", is_correct (boolean), points_earned (number), feedback (explanation string), and the original question_id.`,
          agent_id: '6921915deb6b7de42273d30b'
        })
      })

      const data = await response.json()

      if (data.success && data.response) {
        const isCorrect = data.response.is_correct ?? (selectedAnswer === currentQuestion.correct_answer)
        const feedbackText = data.response.feedback ?? (isCorrect ? 'Correct!' : 'Incorrect.')

        setFeedback(feedbackText)
        setAnswered(true)

        setAnswers([
          ...answers,
          {
            question_id: currentQuestion.question_id,
            user_answer: selectedAnswer,
            is_correct: isCorrect,
            feedback: feedbackText,
            correct_answer: currentQuestion.correct_answer
          }
        ])
      }
    } catch (err) {
      setError('Error evaluating answer. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedAnswer(null)
      setAnswered(false)
      setFeedback('')
      setError('')
    } else {
      setCurrentScreen('results')
    }
  }

  const handleTakeAnother = () => {
    setCurrentScreen('topic-selection')
    setSelectedTopic('')
    setCustomTopic('')
    setDifficulty('Medium')
    setQuestionCount(10)
    setSelectedAnswer(null)
    setAnswered(false)
    setFeedback('')
    setAnswers([])
    setError('')
  }

  const correctAnswers = answers.filter(a => a.is_correct).length
  const totalTime = Math.round((Date.now() - startTime) / 1000)
  const percentage = Math.round((correctAnswers / answers.length) * 100)

  const getPerformanceMessage = (score: number) => {
    if (score >= 90) return "Excellent! Outstanding performance!"
    if (score >= 80) return "Great job! Very good work!"
    if (score >= 70) return "Good effort! Keep practicing!"
    if (score >= 60) return "Not bad! Review the topics and try again!"
    return "Keep learning! Practice makes perfect!"
  }

  // Topic Selection Screen
  if (currentScreen === 'topic-selection') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
        <div className="max-w-md mx-auto">
          <Card className="shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
              <CardTitle className="text-3xl">QuizMaster</CardTitle>
              <CardDescription className="text-blue-100">Master any topic with interactive quizzes</CardDescription>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="space-y-6">
                {/* Topic Selection */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold text-gray-900">Select or Enter Topic</Label>
                  <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                    <SelectTrigger className="w-full h-10">
                      <SelectValue placeholder="Choose a topic or use custom below" />
                    </SelectTrigger>
                    <SelectContent>
                      {PREDEFINED_TOPICS.map(topic => (
                        <SelectItem key={topic} value={topic}>
                          {topic}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="relative">
                    <Input
                      placeholder="Or type a custom topic..."
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      className="h-10"
                    />
                  </div>
                </div>

                {/* Difficulty Selection */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold text-gray-900">Difficulty Level</Label>
                  <RadioGroup value={difficulty} onValueChange={setDifficulty}>
                    <div className="flex gap-4">
                      {['Easy', 'Medium', 'Hard'].map(level => (
                        <div key={level} className="flex items-center gap-2 cursor-pointer">
                          <RadioGroupItem value={level} id={`difficulty-${level}`} className="w-5 h-5" />
                          <Label htmlFor={`difficulty-${level}`} className="cursor-pointer font-medium">
                            {level}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                </div>

                {/* Question Count Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-base font-semibold text-gray-900">Number of Questions</Label>
                    <span className="text-2xl font-bold text-blue-600">{questionCount}</span>
                  </div>
                  <Slider
                    value={[questionCount]}
                    onValueChange={(value) => setQuestionCount(value[0])}
                    min={5}
                    max={15}
                    step={5}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>5</span>
                    <span>10</span>
                    <span>15</span>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="w-4 h-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Start Button */}
                <Button
                  onClick={handleStartQuiz}
                  disabled={loading}
                  className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                >
                  {loading ? 'Generating Questions...' : 'Start Quiz'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Active Quiz Screen
  if (currentScreen === 'active-quiz' && questions.length > 0) {
    const currentQuestion = questions[currentQuestionIndex]
    const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Header with home button */}
          <div className="flex justify-between items-center mb-6">
            <div className="text-sm font-semibold text-gray-700">
              Question {currentQuestionIndex + 1} of {questions.length}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleTakeAnother}
              className="gap-2"
            >
              <Home className="w-4 h-4" />
              Home
            </Button>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <Progress value={progressPercent} className="h-2" />
          </div>

          {/* Question Card */}
          <Card className="shadow-lg mb-6">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
              <CardTitle className="text-2xl">{currentQuestion.question_text}</CardTitle>
              <div className="flex gap-4 mt-4 text-sm">
                <span className="bg-white/20 px-3 py-1 rounded-full">{currentQuestion.difficulty}</span>
                <span className="bg-white/20 px-3 py-1 rounded-full">{currentQuestion.topic}</span>
              </div>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="space-y-4">
                {/* Answer Options */}
                <RadioGroup value={selectedAnswer || ''} onValueChange={setSelectedAnswer} disabled={answered}>
                  {Object.entries(currentQuestion.options).map(([key, value]) => (
                    <div
                      key={key}
                      className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedAnswer === key
                          ? 'border-blue-500 bg-blue-50'
                          : answered
                            ? key === currentQuestion.correct_answer
                              ? 'border-green-500 bg-green-50'
                              : key === selectedAnswer
                                ? 'border-red-500 bg-red-50'
                                : 'border-gray-200 bg-white'
                            : 'border-gray-200 bg-white hover:border-blue-300'
                      }`}
                    >
                      <RadioGroupItem value={key} id={`option-${key}`} className="w-5 h-5" />
                      <Label htmlFor={`option-${key}`} className="flex-1 cursor-pointer">
                        <span className="font-semibold text-gray-700">{key}.</span>
                        <span className="ml-2">{value}</span>
                      </Label>
                      {answered && key === currentQuestion.correct_answer && (
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      )}
                      {answered && key === selectedAnswer && key !== currentQuestion.correct_answer && (
                        <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                      )}
                    </div>
                  ))}
                </RadioGroup>

                {/* Feedback Section */}
                {answered && (
                  <div
                    className={`mt-6 p-4 rounded-lg ${
                      answers[answers.length - 1]?.is_correct
                        ? 'bg-green-50 border-l-4 border-green-500'
                        : 'bg-red-50 border-l-4 border-red-500'
                    }`}
                  >
                    <div className="flex gap-3 items-start">
                      {answers[answers.length - 1]?.is_correct ? (
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 mb-2">
                          {answers[answers.length - 1]?.is_correct ? 'Correct!' : 'Incorrect'}
                        </p>
                        <p className="text-sm text-gray-700">{feedback}</p>
                        {!answers[answers.length - 1]?.is_correct && (
                          <p className="text-sm text-gray-700 mt-2">
                            <span className="font-semibold">Correct answer:</span> {currentQuestion.correct_answer}. {currentQuestion.options[currentQuestion.correct_answer as keyof typeof currentQuestion.options]}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="w-4 h-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  {!answered ? (
                    <Button
                      onClick={handleSubmitAnswer}
                      disabled={!selectedAnswer || loading}
                      className="flex-1 h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                    >
                      {loading ? 'Evaluating...' : 'Submit Answer'}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleNextQuestion}
                      className="flex-1 h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                    >
                      {currentQuestionIndex + 1 === questions.length ? 'View Results' : 'Next Question'}
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Results Screen
  if (currentScreen === 'results') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Score Summary */}
          <Card className="shadow-lg mb-6">
            <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-lg text-center py-8">
              <div className="text-6xl font-bold mb-2">{percentage}%</div>
              <CardTitle className="text-2xl">{correctAnswers} out of {answers.length} Correct</CardTitle>
              <CardDescription className="text-green-100 text-base mt-2">
                {getPerformanceMessage(percentage)}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600">{answers.length}</div>
                  <div className="text-sm text-gray-600 mt-1">Total Questions</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600">{correctAnswers}</div>
                  <div className="text-sm text-gray-600 mt-1">Correct</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-3xl font-bold text-red-600">{answers.length - correctAnswers}</div>
                  <div className="text-sm text-gray-600 mt-1">Incorrect</div>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm text-gray-600">
                  Time taken: <span className="font-semibold">{totalTime} seconds</span>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Review Toggle */}
          <Button
            variant={showReview ? 'default' : 'outline'}
            className="w-full mb-4 h-10"
            onClick={() => setShowReview(!showReview)}
          >
            {showReview ? 'Hide Review' : 'Review Answers'}
          </Button>

          {/* Answer Review */}
          {showReview && (
            <div className="space-y-4 mb-6">
              {answers.map((answer, idx) => {
                const question = questions[idx]
                return (
                  <Card key={answer.question_id} className="overflow-hidden">
                    <CardHeader className={`py-4 ${
                      answer.is_correct
                        ? 'bg-green-50 border-l-4 border-green-500'
                        : 'bg-red-50 border-l-4 border-red-500'
                    }`}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <CardTitle className="text-base text-gray-900">{question?.question_text}</CardTitle>
                          <div className="flex gap-2 mt-2">
                            {answer.is_correct ? (
                              <span className="inline-flex items-center gap-1 text-sm font-semibold text-green-700">
                                <CheckCircle className="w-4 h-4" /> Correct
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-sm font-semibold text-red-700">
                                <XCircle className="w-4 h-4" /> Incorrect
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-700">Your Answer:</p>
                        <p className="text-sm text-gray-600">
                          {answer.user_answer}. {question?.options[answer.user_answer as keyof typeof question.options]}
                        </p>
                      </div>
                      {!answer.is_correct && (
                        <div>
                          <p className="text-sm font-semibold text-gray-700">Correct Answer:</p>
                          <p className="text-sm text-gray-600">
                            {answer.correct_answer}. {question?.options[answer.correct_answer as keyof typeof question.options]}
                          </p>
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-gray-700">Explanation:</p>
                        <p className="text-sm text-gray-600">{answer.feedback}</p>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleTakeAnother}
              className="flex-1 h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            >
              Take Another Quiz
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return null
}
