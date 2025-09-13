"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Brain, BookOpen, Zap, Target } from "lucide-react"

interface PersonalizedPathProps {
  progress: {
    spelling: number
    readingSpeed: number
    comprehension: number
  }
}

export function PersonalizedPath({ progress }: PersonalizedPathProps) {
  const getProgressColor = (value: number) => {
    if (value >= 80) return "text-green-600"
    if (value >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getProgressBadge = (value: number) => {
    if (value >= 80) return { label: "Strong", variant: "default" as const }
    if (value >= 60) return { label: "Improving", variant: "secondary" as const }
    return { label: "Needs Focus", variant: "destructive" as const }
  }

  const weakestArea = Object.entries(progress).reduce(
    (min, [key, value]) => (value < min.value ? { area: key, value } : min),
    { area: "", value: 100 },
  )

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* AI Insights */}
      <Card className="md:col-span-2 lg:col-span-1">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            <CardTitle className="text-lg">AI Insights</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Focus Area:{" "}
              <span className="font-semibold capitalize">{weakestArea.area.replace(/([A-Z])/g, " $1")}</span>
            </p>
            <p className="text-sm text-muted-foreground">Recommended: 10-minute daily sessions</p>
            <Badge variant="outline" className="text-xs">
              <Target className="h-3 w-3 mr-1" />
              Personalized Plan Active
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Progress Cards */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-600" />
              <CardTitle className="text-sm">Spelling</CardTitle>
            </div>
            <Badge variant={getProgressBadge(progress.spelling).variant} className="text-xs">
              {getProgressBadge(progress.spelling).label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span className={getProgressColor(progress.spelling)}>{progress.spelling}%</span>
            </div>
            <Progress value={progress.spelling} className="h-2" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-orange-600" />
              <CardTitle className="text-sm">Reading Speed</CardTitle>
            </div>
            <Badge variant={getProgressBadge(progress.readingSpeed).variant} className="text-xs">
              {getProgressBadge(progress.readingSpeed).label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span className={getProgressColor(progress.readingSpeed)}>{progress.readingSpeed}%</span>
            </div>
            <Progress value={progress.readingSpeed} className="h-2" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-green-600" />
              <CardTitle className="text-sm">Comprehension</CardTitle>
            </div>
            <Badge variant={getProgressBadge(progress.comprehension).variant} className="text-xs">
              {getProgressBadge(progress.comprehension).label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span className={getProgressColor(progress.comprehension)}>{progress.comprehension}%</span>
            </div>
            <Progress value={progress.comprehension} className="h-2" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
