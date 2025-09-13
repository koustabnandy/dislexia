"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import {
  Calendar,
  TrendingUp,
  Target,
  Award,
  BookOpen,
  Brain,
  Zap,
  Trophy,
  Star,
  Flame,
  CheckCircle,
} from "lucide-react"
import { useUserProfile } from "./user-profile-provider"
import { AdaptiveLearningEngine } from "@/lib/adaptive-learning-engine"

interface ProgressData {
  date: string
  spelling: number
  comprehension: number
  readingSpeed: number
  totalScore: number
}

interface StreakData {
  date: string
  completed: boolean
  score?: number
}

export function ProgressDashboard() {
  const { user, updateProfile } = useUserProfile()
  const [progressData, setProgressData] = useState<ProgressData[]>([])
  const [streakData, setStreakData] = useState<StreakData[]>([])
  const [weeklyGoal, setWeeklyGoal] = useState(5)
  const [currentStreak, setCurrentStreak] = useState(0)
  const [longestStreak, setLongestStreak] = useState(0)
  const [weeklyProgress, setWeeklyProgress] = useState(0)

  const learningEngine = AdaptiveLearningEngine.getInstance()

  useEffect(() => {
    if (user) {
      generateProgressData()
      generateStreakData()
      calculateStreaks()
    }
  }, [user])

  const generateProgressData = () => {
    // Generate sample progress data for the last 30 days
    const data: ProgressData[] = []
    const today = new Date()

    for (let i = 29; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)

      // Simulate progress with some randomness but general upward trend
      const baseSpelling = Math.max(20, Math.min(100, (user?.progress.spelling || 50) + (Math.random() - 0.5) * 20))
      const baseComprehension = Math.max(
        20,
        Math.min(100, (user?.progress.comprehension || 50) + (Math.random() - 0.5) * 20),
      )
      const baseReadingSpeed = Math.max(
        20,
        Math.min(100, (user?.progress.readingSpeed || 50) + (Math.random() - 0.5) * 20),
      )

      data.push({
        date: date.toISOString().split("T")[0],
        spelling: Math.round(baseSpelling),
        comprehension: Math.round(baseComprehension),
        readingSpeed: Math.round(baseReadingSpeed),
        totalScore: Math.round((baseSpelling + baseComprehension + baseReadingSpeed) / 3),
      })
    }

    setProgressData(data)
  }

  const generateStreakData = () => {
    // Generate sample streak data for the last 30 days
    const data: StreakData[] = []
    const today = new Date()

    for (let i = 29; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)

      // Simulate activity with 70% chance of completion
      const completed = Math.random() > 0.3
      const score = completed ? Math.floor(Math.random() * 40) + 60 : undefined

      data.push({
        date: date.toISOString().split("T")[0],
        completed,
        score,
      })
    }

    setStreakData(data)
  }

  const calculateStreaks = () => {
    let current = 0
    let longest = 0
    let temp = 0

    // Calculate from most recent backwards
    for (let i = streakData.length - 1; i >= 0; i--) {
      if (streakData[i].completed) {
        temp++
        if (i === streakData.length - 1) current = temp
      } else {
        longest = Math.max(longest, temp)
        temp = 0
      }
    }
    longest = Math.max(longest, temp)

    setCurrentStreak(current)
    setLongestStreak(longest)

    // Calculate weekly progress
    const thisWeek = streakData.slice(-7)
    const completedThisWeek = thisWeek.filter((day) => day.completed).length
    setWeeklyProgress(completedThisWeek)
  }

  const skillColors = {
    spelling: "#3b82f6", // blue
    comprehension: "#10b981", // green
    readingSpeed: "#f59e0b", // amber
  }

  const pieData = [
    { name: "Spelling", value: user?.progress.spelling || 0, color: skillColors.spelling },
    { name: "Comprehension", value: user?.progress.comprehension || 0, color: skillColors.comprehension },
    { name: "Reading Speed", value: user?.progress.readingSpeed || 0, color: skillColors.readingSpeed },
  ]

  const achievements = [
    {
      id: "first_week",
      title: "First Week Complete",
      description: "Completed 7 days of learning",
      icon: Calendar,
      unlocked: currentStreak >= 7,
      color: "text-blue-600",
    },
    {
      id: "speed_demon",
      title: "Speed Demon",
      description: "Reading speed above 80%",
      icon: Zap,
      unlocked: (user?.progress.readingSpeed || 0) >= 80,
      color: "text-yellow-600",
    },
    {
      id: "comprehension_master",
      title: "Comprehension Master",
      description: "Comprehension score above 85%",
      icon: Brain,
      unlocked: (user?.progress.comprehension || 0) >= 85,
      color: "text-green-600",
    },
    {
      id: "spelling_bee",
      title: "Spelling Bee",
      description: "Spelling accuracy above 90%",
      icon: BookOpen,
      unlocked: (user?.progress.spelling || 0) >= 90,
      color: "text-purple-600",
    },
    {
      id: "streak_master",
      title: "Streak Master",
      description: "Maintain a 14-day streak",
      icon: Flame,
      unlocked: longestStreak >= 14,
      color: "text-red-600",
    },
    {
      id: "level_up",
      title: "Level Up Champion",
      description: "Reach level 5",
      icon: Trophy,
      unlocked: (user?.level || 0) >= 5,
      color: "text-amber-600",
    },
  ]

  if (!user) return null

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Level</CardTitle>
            <Trophy className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{user.level}</div>
            <p className="text-xs text-muted-foreground">{user.totalPoints % 100}/100 XP to next level</p>
            <Progress value={user.totalPoints % 100} className="mt-2 h-1" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Flame className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentStreak}</div>
            <p className="text-xs text-muted-foreground">Longest: {longestStreak} days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weekly Goal</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {weeklyProgress}/{weeklyGoal}
            </div>
            <p className="text-xs text-muted-foreground">{Math.round((weeklyProgress / weeklyGoal) * 100)}% complete</p>
            <Progress value={(weeklyProgress / weeklyGoal) * 100} className="mt-2 h-1" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Points</CardTitle>
            <Star className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{user.totalPoints}</div>
            <p className="text-xs text-muted-foreground">
              Rank: {user.totalPoints > 1000 ? "Expert" : user.totalPoints > 500 ? "Advanced" : "Beginner"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs defaultValue="progress" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
        </TabsList>

        {/* Progress Tab */}
        <TabsContent value="progress" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Progress Over Time */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  Progress Over Time
                </CardTitle>
                <CardDescription>Your learning progress in the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={progressData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                    <YAxis />
                    <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                    <Line
                      type="monotone"
                      dataKey="spelling"
                      stroke={skillColors.spelling}
                      strokeWidth={2}
                      name="Spelling"
                    />
                    <Line
                      type="monotone"
                      dataKey="comprehension"
                      stroke={skillColors.comprehension}
                      strokeWidth={2}
                      name="Comprehension"
                    />
                    <Line
                      type="monotone"
                      dataKey="readingSpeed"
                      stroke={skillColors.readingSpeed}
                      strokeWidth={2}
                      name="Reading Speed"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Skill Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-green-600" />
                  Skill Distribution
                </CardTitle>
                <CardDescription>Current progress across all skills</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 mt-4">
                  {pieData.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                      <span className="text-sm">
                        {entry.name}: {entry.value}%
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activity Calendar */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-purple-600" />
                Activity Calendar
              </CardTitle>
              <CardDescription>Your daily learning activity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1">
                {streakData.slice(-28).map((day, index) => (
                  <div
                    key={index}
                    className={`w-8 h-8 rounded-sm flex items-center justify-center text-xs ${
                      day.completed
                        ? day.score && day.score >= 80
                          ? "bg-green-500 text-white"
                          : "bg-green-300 text-green-800"
                        : "bg-gray-200 dark:bg-gray-700"
                    }`}
                    title={`${day.date}: ${day.completed ? `Score: ${day.score}%` : "No activity"}`}
                  >
                    {day.completed && <CheckCircle className="h-3 w-3" />}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
                <span>Less</span>
                <div className="flex gap-1">
                  <div className="w-3 h-3 bg-gray-200 dark:bg-gray-700 rounded-sm" />
                  <div className="w-3 h-3 bg-green-300 rounded-sm" />
                  <div className="w-3 h-3 bg-green-500 rounded-sm" />
                </div>
                <span>More</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Analytics</CardTitle>
              <CardDescription>Detailed breakdown of your learning performance</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={progressData.slice(-7)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                  <YAxis />
                  <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                  <Bar dataKey="spelling" fill={skillColors.spelling} name="Spelling" />
                  <Bar dataKey="comprehension" fill={skillColors.comprehension} name="Comprehension" />
                  <Bar dataKey="readingSpeed" fill={skillColors.readingSpeed} name="Reading Speed" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement) => (
              <Card
                key={achievement.id}
                className={`transition-all ${
                  achievement.unlocked
                    ? "border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800"
                    : "opacity-60"
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-full ${
                        achievement.unlocked ? "bg-amber-100 dark:bg-amber-900/40" : "bg-gray-100 dark:bg-gray-800"
                      }`}
                    >
                      <achievement.icon
                        className={`h-5 w-5 ${achievement.unlocked ? achievement.color : "text-gray-400"}`}
                      />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{achievement.title}</CardTitle>
                      <CardDescription>{achievement.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {achievement.unlocked ? (
                    <Badge variant="default" className="bg-amber-600">
                      <Award className="h-3 w-3 mr-1" />
                      Unlocked
                    </Badge>
                  ) : (
                    <Badge variant="outline">Locked</Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Goals Tab */}
        <TabsContent value="goals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                Learning Goals
              </CardTitle>
              <CardDescription>Set and track your learning objectives</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Weekly Sessions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {weeklyProgress}/{weeklyGoal}
                    </div>
                    <Progress value={(weeklyProgress / weeklyGoal) * 100} className="mt-2" />
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2 w-full bg-transparent"
                      onClick={() => setWeeklyGoal(weeklyGoal === 5 ? 7 : 5)}
                    >
                      Change Goal
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Spelling Target</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{user.progress.spelling}%/90%</div>
                    <Progress value={(user.progress.spelling / 90) * 100} className="mt-2" />
                    <p className="text-xs text-muted-foreground mt-2">
                      {90 - user.progress.spelling > 0 ? `${90 - user.progress.spelling}% to go` : "Goal achieved!"}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Reading Speed</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{user.progress.readingSpeed}%/85%</div>
                    <Progress value={(user.progress.readingSpeed / 85) * 100} className="mt-2" />
                    <p className="text-xs text-muted-foreground mt-2">
                      {85 - user.progress.readingSpeed > 0
                        ? `${85 - user.progress.readingSpeed}% to go`
                        : "Goal achieved!"}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
