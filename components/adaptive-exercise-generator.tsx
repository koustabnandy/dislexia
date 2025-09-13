"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Brain, Sparkles, Target, TrendingUp, RefreshCw } from "lucide-react"
import { useUserProfile } from "./user-profile-provider"
import { AdaptiveLearningEngine } from "@/lib/adaptive-learning-engine"
import { LearningExercise } from "./learning-exercise"

interface AdaptiveExercise {
  id: string
  title: string
  type: "spelling" | "comprehension" | "readingSpeed"
  difficulty: "beginner" | "intermediate" | "advanced"
  adaptiveLevel: number
  words?: string[]
  text?: string
  questions?: { question: string; answer: string }[]
  description: string
  targetSkills: string[]
  ageAppropriate: boolean
}

export function AdaptiveExerciseGenerator() {
  const { user, updateProgress, addPoints } = useUserProfile()
  const [adaptiveExercises, setAdaptiveExercises] = useState<AdaptiveExercise[]>([])
  const [currentExercise, setCurrentExercise] = useState<AdaptiveExercise | null>(null)
  const [coachingInsights, setCoachingInsights] = useState<string[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [completedToday, setCompletedToday] = useState(0)

  const learningEngine = AdaptiveLearningEngine.getInstance()

  useEffect(() => {
    if (user) {
      generateAdaptiveExercises()
      loadCoachingInsights()
    }
  }, [user])

  const generateAdaptiveExercises = async () => {
    if (!user) return

    setIsGenerating(true)
    // Simulate AI processing time
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const exercises = learningEngine.generatePersonalizedExercises(user, 3)
    setAdaptiveExercises(exercises)
    setCurrentExercise(exercises[0] || null)
    setIsGenerating(false)
  }

  const loadCoachingInsights = () => {
    if (!user) return
    const insights = learningEngine.generateCoachingInsights(user)
    setCoachingInsights(insights)
  }

  const handleExerciseComplete = (score: number) => {
    if (!currentExercise || !user) return

    // Record the session
    learningEngine.recordSession({
      exerciseId: currentExercise.id,
      type: currentExercise.type,
      score,
      timeSpent: Date.now(), // Simplified for demo
      mistakes: [], // Would track actual mistakes
      timestamp: Date.now(),
    })

    // Update user progress
    const improvement = Math.floor(score / 20)
    updateProgress(currentExercise.type, improvement)

    // Add adaptive points based on difficulty
    const basePoints = score
    const difficultyMultiplier = currentExercise.adaptiveLevel / 5
    const totalPoints = Math.floor(basePoints * difficultyMultiplier)
    addPoints(totalPoints)

    // Move to next exercise or regenerate
    const nextIndex = adaptiveExercises.findIndex((ex) => ex.id === currentExercise.id) + 1
    if (nextIndex < adaptiveExercises.length) {
      setCurrentExercise(adaptiveExercises[nextIndex])
    } else {
      setCurrentExercise(null)
      setCompletedToday((prev) => prev + 1)
    }

    // Refresh insights after completion
    setTimeout(loadCoachingInsights, 500)
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      {/* AI Coach Insights */}
      <Card className="border-2 border-amber-200 dark:border-amber-800 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-amber-600" />
            <CardTitle className="text-lg">Your AI Learning Coach</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {coachingInsights.map((insight, index) => (
              <div key={index} className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-700 dark:text-gray-300">{insight}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Exercise Generation Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              <CardTitle>Personalized Exercises</CardTitle>
            </div>
            <Button onClick={generateAdaptiveExercises} variant="outline" size="sm" disabled={isGenerating}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isGenerating ? "animate-spin" : ""}`} />
              {isGenerating ? "Generating..." : "New Exercises"}
            </Button>
          </div>
          <CardDescription>AI-generated exercises adapted to your learning patterns and age</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-600">{completedToday}</div>
              <div className="text-sm text-muted-foreground">Completed Today</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{adaptiveExercises.length}</div>
              <div className="text-sm text-muted-foreground">Available Exercises</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{currentExercise?.adaptiveLevel || 0}/10</div>
              <div className="text-sm text-muted-foreground">Difficulty Level</div>
            </div>
          </div>

          {/* Exercise Progress */}
          {adaptiveExercises.length > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Session Progress</span>
                <span>
                  {completedToday} / {adaptiveExercises.length} exercises
                </span>
              </div>
              <Progress value={(completedToday / adaptiveExercises.length) * 100} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Current Adaptive Exercise */}
      {currentExercise && (
        <Card className="border-2 border-blue-200 dark:border-blue-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  {currentExercise.title}
                </CardTitle>
                <CardDescription>{currentExercise.description}</CardDescription>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">Level {currentExercise.adaptiveLevel}</Badge>
                <Badge variant="outline">{currentExercise.difficulty}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Target Skills */}
            <div className="mb-4">
              <h4 className="text-sm font-medium mb-2">Target Skills:</h4>
              <div className="flex flex-wrap gap-1">
                {currentExercise.targetSkills.map((skill, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Exercise Component */}
            <LearningExercise exercise={currentExercise as any} onComplete={handleExerciseComplete} />
          </CardContent>
        </Card>
      )}

      {/* Exercise Queue */}
      {adaptiveExercises.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Upcoming Exercises</CardTitle>
            <CardDescription>Your personalized learning queue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {adaptiveExercises.map((exercise, index) => (
                <div
                  key={exercise.id}
                  className={`p-3 rounded-lg border transition-all ${
                    exercise.id === currentExercise?.id
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                      : index < (adaptiveExercises.findIndex((ex) => ex.id === currentExercise?.id) || 0)
                        ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                        : "border-gray-200 dark:border-gray-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{exercise.title}</h4>
                      <p className="text-sm text-muted-foreground">{exercise.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="secondary" className="text-xs">
                        L{exercise.adaptiveLevel}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {exercise.type}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
