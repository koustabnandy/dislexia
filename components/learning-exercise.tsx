"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Volume2, VolumeX, CheckCircle, XCircle, RotateCcw } from "lucide-react"
import { useReadAloud } from "./read-aloud-provider"

interface Exercise {
  id: number
  title: string
  type: string
  difficulty: string
  words?: string[]
  text?: string
  questions?: { question: string; answer: string }[]
  description: string
}

interface LearningExerciseProps {
  exercise: Exercise
  onComplete: (score: number) => void
}

export function LearningExercise({ exercise, onComplete }: LearningExerciseProps) {
  const { speak, stop, isReading, isSupported } = useReadAloud()
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [userInput, setUserInput] = useState("")
  const [answers, setAnswers] = useState<string[]>([])
  const [showResults, setShowResults] = useState(false)
  const [score, setScore] = useState(0)
  const [startTime, setStartTime] = useState<number | null>(null)

  useEffect(() => {
    setStartTime(Date.now())
    setCurrentWordIndex(0)
    setUserInput("")
    setAnswers([])
    setShowResults(false)
    setScore(0)
  }, [exercise])

  const handleSpeak = (text: string) => {
    if (isSupported) {
      speak(text, { rate: 0.7, pitch: 1.1 }) // Optimized for dyslexia
    }
  }

  const handleWordComplete = () => {
    if (exercise.type === "spelling" && exercise.words) {
      const currentWord = exercise.words[currentWordIndex]
      const isCorrect = userInput.toLowerCase().trim() === currentWord.toLowerCase()

      if (isCorrect) {
        setScore((prev) => prev + 1)
      }

      if (currentWordIndex < exercise.words.length - 1) {
        setCurrentWordIndex((prev) => prev + 1)
        setUserInput("")
      } else {
        // Exercise complete
        const finalScore = Math.round(((score + (isCorrect ? 1 : 0)) / exercise.words.length) * 100)
        setShowResults(true)
        setTimeout(() => onComplete(finalScore), 2000)
      }
    }
  }

  const handleQuestionSubmit = (questionIndex: number) => {
    const newAnswers = [...answers]
    newAnswers[questionIndex] = userInput
    setAnswers(newAnswers)
    setUserInput("")

    if (exercise.questions && newAnswers.length === exercise.questions.length) {
      // Calculate score
      let correctAnswers = 0
      exercise.questions.forEach((q, index) => {
        if (newAnswers[index]?.toLowerCase().includes(q.answer.toLowerCase())) {
          correctAnswers++
        }
      })
      const finalScore = Math.round((correctAnswers / exercise.questions.length) * 100)
      setScore(finalScore)
      setShowResults(true)
      setTimeout(() => onComplete(finalScore), 2000)
    }
  }

  const resetExercise = () => {
    setCurrentWordIndex(0)
    setUserInput("")
    setAnswers([])
    setShowResults(false)
    setScore(0)
    setStartTime(Date.now())
  }

  if (showResults) {
    return (
      <Card className="border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800">
        <CardHeader className="text-center">
          <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-2" />
          <CardTitle className="text-green-800 dark:text-green-200">Exercise Complete!</CardTitle>
          <CardDescription>You scored {score}% on this exercise</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Button onClick={resetExercise} variant="outline" className="mt-4 bg-transparent">
            <RotateCcw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Spelling Exercise */}
      {exercise.type === "spelling" && exercise.words && (
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-xl font-semibold mb-2">
              Word {currentWordIndex + 1} of {exercise.words.length}
            </h3>
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="text-3xl font-bold p-4 bg-blue-100 dark:bg-blue-900/30 rounded-lg min-w-[200px]">
                {exercise.words[currentWordIndex]}
              </div>
              <Button
                onClick={() => handleSpeak(exercise.words[currentWordIndex])}
                variant="outline"
                size="icon"
                disabled={!isSupported}
              >
                {isReading ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="flex gap-2 max-w-md mx-auto">
            <Input
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Type the word you heard..."
              className="text-lg"
              onKeyPress={(e) => e.key === "Enter" && handleWordComplete()}
            />
            <Button onClick={handleWordComplete}>Check</Button>
          </div>
        </div>
      )}

      {/* Reading Comprehension Exercise */}
      {exercise.type === "comprehension" && exercise.text && exercise.questions && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Reading Passage</CardTitle>
                <Button onClick={() => handleSpeak(exercise.text!)} variant="outline" size="sm" disabled={!isSupported}>
                  <Volume2 className="h-4 w-4 mr-2" />
                  Read Aloud
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-lg leading-relaxed">{exercise.text}</p>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {exercise.questions.map((question, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center justify-between">
                    Question {index + 1}
                    <Button
                      onClick={() => handleSpeak(question.question)}
                      variant="outline"
                      size="sm"
                      disabled={!isSupported}
                    >
                      <Volume2 className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                  <CardDescription>{question.question}</CardDescription>
                </CardHeader>
                <CardContent>
                  {answers[index] ? (
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">Answered: {answers[index]}</Badge>
                      {answers[index].toLowerCase().includes(question.answer.toLowerCase()) ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Your answer..."
                        onKeyPress={(e) => e.key === "Enter" && handleQuestionSubmit(index)}
                      />
                      <Button onClick={() => handleQuestionSubmit(index)}>Submit</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Speed Reading Exercise */}
      {exercise.type === "readingSpeed" && exercise.words && (
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-xl font-semibold mb-4">Read these words as quickly and accurately as possible</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {exercise.words.map((word, index) => (
                <Card
                  key={index}
                  className="cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                  onClick={() => handleSpeak(word)}
                >
                  <CardContent className="p-4 text-center">
                    <div className="text-xl font-semibold">{word}</div>
                    <Volume2 className="h-4 w-4 mx-auto mt-2 text-gray-500" />
                  </CardContent>
                </Card>
              ))}
            </div>
            <Button onClick={() => onComplete(85)} className="mt-6" size="lg">
              Complete Exercise
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
