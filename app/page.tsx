"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, Brain, Sparkles } from "lucide-react"
import { ReadAloudProvider } from "@/components/read-aloud-provider"
import { UserProfileProvider, useUserProfile } from "@/components/user-profile-provider"
import { OnboardingFlow } from "@/components/onboarding-flow"
import { LearningExercise } from "@/components/learning-exercise"
import { PersonalizedPath } from "@/components/personalized-path"
import { AdaptiveExerciseGenerator } from "@/components/adaptive-exercise-generator"
import { ProgressDashboard } from "@/components/progress-dashboard"
import { RewardsCollection } from "@/components/rewards-collection"
import { SocialFeed } from "@/components/social-feed"
import { Navigation } from "@/components/navigation"

function DyslexiaLearningApp() {
  const { user, isOnboarded, updateProgress, addPoints, recordExerciseCompletion } = useUserProfile()
  const [currentView, setCurrentView] = useState("learning")
  const [currentExercise, setCurrentExercise] = useState(0)
  const [completedExercises, setCompletedExercises] = useState<number[]>([])

  if (!isOnboarded || !user) {
    return <OnboardingFlow />
  }

  const exercises = [
    {
      id: 1,
      title: "Word Recognition",
      type: "spelling",
      difficulty: user.preferences.difficulty,
      words: ["cat", "dog", "sun", "tree", "book"],
      description: "Practice recognizing and spelling common words",
    },
    {
      id: 2,
      title: "Reading Comprehension",
      type: "comprehension",
      difficulty: user.preferences.difficulty,
      text: "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet.",
      questions: [
        { question: "What color is the fox?", answer: "brown" },
        { question: "What does the fox jump over?", answer: "the lazy dog" },
      ],
      description: "Read the passage and answer questions about it",
    },
    {
      id: 3,
      title: "Speed Reading",
      type: "readingSpeed",
      difficulty: user.preferences.difficulty,
      words: ["apple", "banana", "orange", "grape", "strawberry"],
      description: "Practice reading words quickly and accurately",
    },
  ]

  const handleExerciseComplete = (exerciseId: number, score: number) => {
    setCompletedExercises((prev) => [...prev, exerciseId])

    const exercise = exercises.find((ex) => ex.id === exerciseId)
    if (exercise) {
      const improvement = Math.floor(score / 20)
      updateProgress(exercise.type as keyof typeof user.progress, improvement)
      addPoints(score)
      recordExerciseCompletion(exercise.type, score)
    }
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case "dashboard":
        return <ProgressDashboard />
      case "rewards":
        return <RewardsCollection />
      case "social":
        return <SocialFeed />
      case "adaptive":
        return (
          <Card className="border-2 border-amber-200 dark:border-amber-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Brain className="h-6 w-6 text-amber-600" />
                  <div>
                    <CardTitle className="text-xl">AI-Powered Learning Mode</CardTitle>
                    <CardDescription>Exercises that adapt to your learning patterns and progress</CardDescription>
                  </div>
                </div>
                <Badge variant="default" className="bg-amber-600">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Active
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <AdaptiveExerciseGenerator />
            </CardContent>
          </Card>
        )
      default: // learning
        return (
          <div className="space-y-6">
            {/* Header */}
            <div className="text-center space-y-2">
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Welcome back, {user.name}!</h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">
                Level {user.level} • {user.totalPoints} points
              </p>
            </div>

            {/* Progress Overview */}
            <PersonalizedPath progress={user.progress} />

            {/* Current Exercise */}
            <Card className="border-2 border-amber-200 dark:border-amber-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl">Today's Exercise</CardTitle>
                    <CardDescription>Tailored 10-minute session based on your weak areas</CardDescription>
                  </div>
                  <Badge variant="secondary" className="text-sm">
                    {exercises[currentExercise]?.difficulty}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {exercises[currentExercise] && (
                  <LearningExercise
                    exercise={exercises[currentExercise]}
                    onComplete={(score) => {
                      handleExerciseComplete(exercises[currentExercise].id, score)
                      if (currentExercise < exercises.length - 1) {
                        setCurrentExercise((prev) => prev + 1)
                      }
                    }}
                  />
                )}
              </CardContent>
            </Card>

            {/* Exercise List */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {exercises.map((exercise, index) => (
                <Card
                  key={exercise.id}
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    completedExercises.includes(exercise.id)
                      ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                      : index === currentExercise
                        ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800"
                        : ""
                  }`}
                  onClick={() => setCurrentExercise(index)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{exercise.title}</CardTitle>
                      {completedExercises.includes(exercise.id) && <CheckCircle className="h-5 w-5 text-green-600" />}
                    </div>
                    <CardDescription>{exercise.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{exercise.type}</Badge>
                      <Badge variant="secondary">{exercise.difficulty}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Completion Status */}
            <Card>
              <CardHeader>
                <CardTitle>Session Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Exercises Completed</span>
                    <span>
                      {completedExercises.length} / {exercises.length}
                    </span>
                  </div>
                  <Progress value={(completedExercises.length / exercises.length) * 100} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-gray-900 dark:to-gray-800">
      <Navigation currentView={currentView} onViewChange={setCurrentView} />
      <div className="max-w-6xl mx-auto p-4 space-y-6">{renderCurrentView()}</div>
    </div>
  )
}

export default function App() {
  return (
    <UserProfileProvider>
      <ReadAloudProvider>
        <DyslexiaLearningApp />
      </ReadAloudProvider>
    </UserProfileProvider>
  )
}
