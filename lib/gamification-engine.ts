export interface Creature {
  id: string
  name: string
  type: "smile" | "star" | "gem" | "lightning" | "heart" | "rainbow"
  rarity: "common" | "rare" | "epic" | "legendary"
  description: string
  unlockCondition: string
  emoji: string
  color: string
  glowColor: string
}

export interface Reward {
  id: string
  type: "creature" | "points" | "badge" | "title"
  name: string
  description: string
  value?: number
  creature?: Creature
  rarity: "common" | "rare" | "epic" | "legendary"
}

export interface Challenge {
  id: string
  title: string
  description: string
  type: "daily" | "weekly" | "milestone"
  target: number
  current: number
  reward: Reward
  expiresAt?: string
  completed: boolean
}

export interface UserRewards {
  creatures: string[] // creature IDs
  badges: string[] // badge IDs
  titles: string[] // title IDs
  dailyStreak: number
  lastRewardDate: string
  totalCreaturesCollected: number
  rarityCount: {
    common: number
    rare: number
    epic: number
    legendary: number
  }
}

export class GamificationEngine {
  private static instance: GamificationEngine

  static getInstance(): GamificationEngine {
    if (!GamificationEngine.instance) {
      GamificationEngine.instance = new GamificationEngine()
    }
    return GamificationEngine.instance
  }

  // All available creatures to collect
  getAllCreatures(): Creature[] {
    return [
      {
        id: "happy-smile",
        name: "Happy Smile",
        type: "smile",
        rarity: "common",
        description: "A cheerful companion that celebrates your first steps in learning!",
        unlockCondition: "Complete your first exercise",
        emoji: "😊",
        color: "#fbbf24",
        glowColor: "#fef3c7",
      },
      {
        id: "reading-star",
        name: "Reading Star",
        type: "star",
        rarity: "common",
        description: "A bright star that shines when you read with focus.",
        unlockCondition: "Complete 5 reading exercises",
        emoji: "⭐",
        color: "#3b82f6",
        glowColor: "#dbeafe",
      },
      {
        id: "spelling-gem",
        name: "Spelling Gem",
        type: "gem",
        rarity: "rare",
        description: "A precious gem that sparkles with every word you spell correctly.",
        unlockCondition: "Achieve 80% spelling accuracy",
        emoji: "💎",
        color: "#10b981",
        glowColor: "#d1fae5",
      },
      {
        id: "lightning-bolt",
        name: "Speed Lightning",
        type: "lightning",
        rarity: "rare",
        description: "A lightning bolt that represents your incredible reading speed!",
        unlockCondition: "Complete speed reading with 90% accuracy",
        emoji: "⚡",
        color: "#f59e0b",
        glowColor: "#fef3c7",
      },
      {
        id: "wisdom-heart",
        name: "Wisdom Heart",
        type: "heart",
        rarity: "epic",
        description: "A loving heart that grows with your comprehension skills.",
        unlockCondition: "Reach 85% comprehension score",
        emoji: "💖",
        color: "#ec4899",
        glowColor: "#fce7f3",
      },
      {
        id: "rainbow-phoenix",
        name: "Rainbow Phoenix",
        type: "rainbow",
        rarity: "legendary",
        description: "The legendary phoenix that rises with your learning journey!",
        unlockCondition: "Reach level 10 and maintain 7-day streak",
        emoji: "🌈",
        color: "#8b5cf6",
        glowColor: "#ede9fe",
      },
      {
        id: "golden-smile",
        name: "Golden Smile",
        type: "smile",
        rarity: "epic",
        description: "A radiant golden smile that appears when you overcome challenges.",
        unlockCondition: "Complete 50 exercises",
        emoji: "😄",
        color: "#f59e0b",
        glowColor: "#fef3c7",
      },
      {
        id: "crystal-star",
        name: "Crystal Star",
        type: "star",
        rarity: "legendary",
        description: "A magnificent crystal star that represents mastery of reading.",
        unlockCondition: "Achieve 95% average score across all skills",
        emoji: "✨",
        color: "#06b6d4",
        glowColor: "#cffafe",
      },
    ]
  }

  // Generate daily challenges
  generateDailyChallenge(): Challenge {
    const challenges = [
      {
        title: "Reading Sprint",
        description: "Complete 3 reading exercises today",
        target: 3,
        rewardType: "creature" as const,
        creatureId: "happy-smile",
      },
      {
        title: "Spelling Master",
        description: "Achieve 80% accuracy in spelling exercises",
        target: 80,
        rewardType: "points" as const,
        points: 50,
      },
      {
        title: "Speed Demon",
        description: "Complete 2 speed reading exercises",
        target: 2,
        rewardType: "creature" as const,
        creatureId: "lightning-bolt",
      },
      {
        title: "Comprehension Champion",
        description: "Score above 85% in comprehension",
        target: 85,
        rewardType: "creature" as const,
        creatureId: "wisdom-heart",
      },
    ]

    const randomChallenge = challenges[Math.floor(Math.random() * challenges.length)]
    const creatures = this.getAllCreatures()

    return {
      id: `daily-${Date.now()}`,
      title: randomChallenge.title,
      description: randomChallenge.description,
      type: "daily",
      target: randomChallenge.target,
      current: 0,
      reward:
        randomChallenge.rewardType === "creature"
          ? {
              id: `reward-${Date.now()}`,
              type: "creature",
              name: creatures.find((c) => c.id === randomChallenge.creatureId)?.name || "Mystery Creature",
              description: "A special creature reward!",
              creature: creatures.find((c) => c.id === randomChallenge.creatureId),
              rarity: creatures.find((c) => c.id === randomChallenge.creatureId)?.rarity || "common",
            }
          : {
              id: `reward-${Date.now()}`,
              type: "points",
              name: "Bonus Points",
              description: `Earn ${randomChallenge.points} bonus points!`,
              value: randomChallenge.points,
              rarity: "common",
            },
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      completed: false,
    }
  }

  // Check if user can unlock a creature
  canUnlockCreature(creature: Creature, userStats: any): boolean {
    switch (creature.id) {
      case "happy-smile":
        return userStats.exercisesCompleted >= 1
      case "reading-star":
        return userStats.readingExercisesCompleted >= 5
      case "spelling-gem":
        return userStats.spellingAccuracy >= 80
      case "lightning-bolt":
        return userStats.speedReadingAccuracy >= 90
      case "wisdom-heart":
        return userStats.comprehensionScore >= 85
      case "rainbow-phoenix":
        return userStats.level >= 10 && userStats.streak >= 7
      case "golden-smile":
        return userStats.totalExercises >= 50
      case "crystal-star":
        return userStats.averageScore >= 95
      default:
        return false
    }
  }

  // Calculate rarity-based points
  getRarityPoints(rarity: string): number {
    switch (rarity) {
      case "common":
        return 10
      case "rare":
        return 25
      case "epic":
        return 50
      case "legendary":
        return 100
      default:
        return 10
    }
  }

  // Get rarity color
  getRarityColor(rarity: string): string {
    switch (rarity) {
      case "common":
        return "#6b7280"
      case "rare":
        return "#3b82f6"
      case "epic":
        return "#8b5cf6"
      case "legendary":
        return "#f59e0b"
      default:
        return "#6b7280"
    }
  }

  // Load user rewards from localStorage
  loadUserRewards(): UserRewards {
    const saved = localStorage.getItem("dyslexia-user-rewards")
    if (saved) {
      return JSON.parse(saved)
    }

    return {
      creatures: [],
      badges: [],
      titles: [],
      dailyStreak: 0,
      lastRewardDate: "",
      totalCreaturesCollected: 0,
      rarityCount: {
        common: 0,
        rare: 0,
        epic: 0,
        legendary: 0,
      },
    }
  }

  // Save user rewards to localStorage
  saveUserRewards(rewards: UserRewards): void {
    localStorage.setItem("dyslexia-user-rewards", JSON.stringify(rewards))
  }

  // Award a creature to the user
  awardCreature(creatureId: string): boolean {
    const rewards = this.loadUserRewards()

    if (rewards.creatures.includes(creatureId)) {
      return false // Already has this creature
    }

    const creature = this.getAllCreatures().find((c) => c.id === creatureId)
    if (!creature) return false

    rewards.creatures.push(creatureId)
    rewards.totalCreaturesCollected++
    rewards.rarityCount[creature.rarity]++

    this.saveUserRewards(rewards)
    return true
  }
}
