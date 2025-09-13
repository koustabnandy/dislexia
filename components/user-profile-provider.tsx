"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface UserProfile {
  id: string
  name: string
  age: number
  joinDate: string
  level: number
  totalPoints: number
  streak: number
  preferences: {
    speechRate: number
    speechPitch: number
    difficulty: "beginner" | "intermediate" | "advanced"
  }
  progress: {
    spelling: number
    readingSpeed: number
    comprehension: number
  }
  achievements: string[]
  gamificationStats: {
    exercisesCompleted: number
    readingExercisesCompleted: number
    spellingAccuracy: number
    speedReadingAccuracy: number
    comprehensionScore: number
    averageScore: number
    totalExercises: number
    lastActivityDate: string
  }
}

interface UserProfileContextType {
  user: UserProfile | null
  isOnboarded: boolean
  updateProfile: (updates: Partial<UserProfile>) => void
  addPoints: (points: number) => void
  updateProgress: (area: keyof UserProfile["progress"], improvement: number) => void
  updateGamificationStats: (stats: Partial<UserProfile["gamificationStats"]>) => void
  recordExerciseCompletion: (type: string, score: number) => void
  completeOnboarding: (
    profile: Omit<
      UserProfile,
      "id" | "joinDate" | "level" | "totalPoints" | "streak" | "achievements" | "gamificationStats"
    >,
  ) => void
  logout: () => void
}

const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined)

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isOnboarded, setIsOnboarded] = useState(false)

  // Load user data from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("dyslexia-user-profile")
    if (savedUser) {
      const userData = JSON.parse(savedUser)
      if (!userData.gamificationStats) {
        userData.gamificationStats = {
          exercisesCompleted: 0,
          readingExercisesCompleted: 0,
          spellingAccuracy: 0,
          speedReadingAccuracy: 0,
          comprehensionScore: 0,
          averageScore: 0,
          totalExercises: 0,
          lastActivityDate: "",
        }
      }
      setUser(userData)
      setIsOnboarded(true)
    }
  }, [])

  // Save user data to localStorage whenever user changes
  useEffect(() => {
    if (user) {
      localStorage.setItem("dyslexia-user-profile", JSON.stringify(user))
    }
  }, [user])

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!user) return
    setUser((prev) => (prev ? { ...prev, ...updates } : null))
  }

  const addPoints = (points: number) => {
    if (!user) return
    const newTotalPoints = user.totalPoints + points
    const newLevel = Math.floor(newTotalPoints / 100) + 1

    setUser((prev) =>
      prev
        ? {
            ...prev,
            totalPoints: newTotalPoints,
            level: newLevel,
          }
        : null,
    )
  }

  const updateProgress = (area: keyof UserProfile["progress"], improvement: number) => {
    if (!user) return
    setUser((prev) =>
      prev
        ? {
            ...prev,
            progress: {
              ...prev.progress,
              [area]: Math.min(100, prev.progress[area] + improvement),
            },
          }
        : null,
    )
  }

  const updateGamificationStats = (stats: Partial<UserProfile["gamificationStats"]>) => {
    if (!user) return
    setUser((prev) =>
      prev
        ? {
            ...prev,
            gamificationStats: {
              ...prev.gamificationStats,
              ...stats,
            },
          }
        : null,
    )
  }

  const recordExerciseCompletion = (type: string, score: number) => {
    if (!user) return

    const newStats = { ...user.gamificationStats }
    newStats.exercisesCompleted++
    newStats.totalExercises++
    newStats.lastActivityDate = new Date().toISOString()

    if (type === "comprehension") {
      newStats.readingExercisesCompleted++
      newStats.comprehensionScore = Math.max(newStats.comprehensionScore, score)
    } else if (type === "spelling") {
      newStats.spellingAccuracy = Math.max(newStats.spellingAccuracy, score)
    } else if (type === "readingSpeed") {
      newStats.speedReadingAccuracy = Math.max(newStats.speedReadingAccuracy, score)
    }

    // Calculate average score
    const totalScore = newStats.spellingAccuracy + newStats.speedReadingAccuracy + newStats.comprehensionScore
    newStats.averageScore = Math.round(totalScore / 3)

    updateGamificationStats(newStats)
  }

  const completeOnboarding = (
    profileData: Omit<
      UserProfile,
      "id" | "joinDate" | "level" | "totalPoints" | "streak" | "achievements" | "gamificationStats"
    >,
  ) => {
    const newUser: UserProfile = {
      ...profileData,
      id: crypto.randomUUID(),
      joinDate: new Date().toISOString(),
      level: 1,
      totalPoints: 0,
      streak: 0,
      achievements: [],
      gamificationStats: {
        exercisesCompleted: 0,
        readingExercisesCompleted: 0,
        spellingAccuracy: 0,
        speedReadingAccuracy: 0,
        comprehensionScore: 0,
        averageScore: 0,
        totalExercises: 0,
        lastActivityDate: "",
      },
    }

    setUser(newUser)
    setIsOnboarded(true)
  }

  const logout = () => {
    localStorage.removeItem("dyslexia-user-profile")
    setUser(null)
    setIsOnboarded(false)
  }

  return (
    <UserProfileContext.Provider
      value={{
        user,
        isOnboarded,
        updateProfile,
        addPoints,
        updateProgress,
        updateGamificationStats,
        recordExerciseCompletion,
        completeOnboarding,
        logout,
      }}
    >
      {children}
    </UserProfileContext.Provider>
  )
}

export function useUserProfile() {
  const context = useContext(UserProfileContext)
  if (context === undefined) {
    throw new Error("useUserProfile must be used within a UserProfileProvider")
  }
  return context
}
