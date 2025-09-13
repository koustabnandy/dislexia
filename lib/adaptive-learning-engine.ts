interface UserProfile {
  id: string
  name: string
  age: number
  level: number
  totalPoints: number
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
}

interface LearningSession {
  exerciseId: string
  type: string
  score: number
  timeSpent: number
  mistakes: string[]
  timestamp: number
}

interface AdaptiveExercise {
  id: string
  title: string
  type: "spelling" | "comprehension" | "readingSpeed"
  difficulty: "beginner" | "intermediate" | "advanced"
  adaptiveLevel: number // 1-10 scale for fine-tuned difficulty
  words?: string[]
  text?: string
  questions?: { question: string; answer: string }[]
  description: string
  targetSkills: string[]
  ageAppropriate: boolean
}

export class AdaptiveLearningEngine {
  private static instance: AdaptiveLearningEngine
  private learningHistory: LearningSession[] = []

  static getInstance(): AdaptiveLearningEngine {
    if (!AdaptiveLearningEngine.instance) {
      AdaptiveLearningEngine.instance = new AdaptiveLearningEngine()
    }
    return AdaptiveLearningEngine.instance
  }

  // Load learning history from localStorage
  loadLearningHistory(): void {
    const saved = localStorage.getItem("dyslexia-learning-history")
    if (saved) {
      this.learningHistory = JSON.parse(saved)
    }
  }

  // Save learning history to localStorage
  saveLearningHistory(): void {
    localStorage.setItem("dyslexia-learning-history", JSON.stringify(this.learningHistory))
  }

  // Record a completed exercise session
  recordSession(session: LearningSession): void {
    this.learningHistory.push(session)
    this.saveLearningHistory()
  }

  // Analyze user's weak areas based on recent performance
  analyzeWeakAreas(user: UserProfile): { area: string; severity: number }[] {
    const recentSessions = this.learningHistory
      .filter((session) => Date.now() - session.timestamp < 7 * 24 * 60 * 60 * 1000) // Last 7 days
      .slice(-20) // Last 20 sessions

    const areaScores: { [key: string]: number[] } = {
      spelling: [],
      comprehension: [],
      readingSpeed: [],
    }

    recentSessions.forEach((session) => {
      if (areaScores[session.type]) {
        areaScores[session.type].push(session.score)
      }
    })

    const weakAreas = Object.entries(areaScores)
      .map(([area, scores]) => {
        if (scores.length === 0) return { area, severity: 0.5 }
        const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length
        const severity = Math.max(0, (80 - avgScore) / 80) // Higher severity for lower scores
        return { area, severity }
      })
      .sort((a, b) => b.severity - a.severity)

    return weakAreas
  }

  // Generate age-appropriate word lists
  generateAgeAppropriateWords(age: number, difficulty: string, count = 5): string[] {
    const wordSets = {
      beginner: {
        young: ["cat", "dog", "sun", "fun", "run", "big", "red", "hat", "bat", "mat"],
        teen: ["book", "read", "write", "learn", "study", "school", "friend", "music", "sport", "game"],
        adult: ["work", "home", "family", "health", "money", "travel", "hobby", "career", "goal", "plan"],
      },
      intermediate: {
        young: [
          "happy",
          "family",
          "school",
          "friend",
          "animal",
          "garden",
          "rainbow",
          "birthday",
          "holiday",
          "adventure",
        ],
        teen: [
          "computer",
          "internet",
          "science",
          "history",
          "creative",
          "challenge",
          "opportunity",
          "responsibility",
          "independence",
          "achievement",
        ],
        adult: [
          "professional",
          "relationship",
          "communication",
          "organization",
          "development",
          "management",
          "strategy",
          "innovation",
          "collaboration",
          "leadership",
        ],
      },
      advanced: {
        young: [
          "imagination",
          "curiosity",
          "exploration",
          "discovery",
          "creativity",
          "friendship",
          "adventure",
          "knowledge",
          "understanding",
          "accomplishment",
        ],
        teen: [
          "entrepreneurship",
          "sustainability",
          "technology",
          "globalization",
          "diversity",
          "innovation",
          "collaboration",
          "critical thinking",
          "problem solving",
          "communication",
        ],
        adult: [
          "entrepreneurship",
          "sustainability",
          "optimization",
          "implementation",
          "transformation",
          "methodology",
          "infrastructure",
          "comprehensive",
          "sophisticated",
          "revolutionary",
        ],
      },
    }

    const ageGroup = age <= 12 ? "young" : age <= 18 ? "teen" : "adult"
    const words = wordSets[difficulty as keyof typeof wordSets]?.[ageGroup] || wordSets.beginner.young

    // Shuffle and return requested count
    const shuffled = [...words].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, count)
  }

  // Generate age-appropriate reading passages
  generateReadingPassage(
    age: number,
    difficulty: string,
  ): { text: string; questions: { question: string; answer: string }[] } {
    const passages = {
      beginner: {
        young: {
          text: "Luna the cat loves to play in the sunny garden. She chases butterflies and rolls in the soft grass. When she gets tired, she naps under the big oak tree. Luna's favorite toy is a red ball that bounces high.",
          questions: [
            { question: "What is the cat's name?", answer: "Luna" },
            { question: "Where does Luna like to play?", answer: "garden" },
            { question: "What color is Luna's favorite toy?", answer: "red" },
          ],
        },
        teen: {
          text: "Alex discovered a passion for photography during summer vacation. Every morning, Alex would wake up early to capture the sunrise over the lake. The golden light created perfect conditions for stunning photos. This hobby soon became Alex's favorite way to express creativity.",
          questions: [
            { question: "What hobby did Alex discover?", answer: "photography" },
            { question: "When did Alex take photos?", answer: "morning" },
            { question: "What did Alex photograph?", answer: "sunrise" },
          ],
        },
        adult: {
          text: "Sarah decided to start her own small business after years of working for others. She researched the market, created a business plan, and saved money for startup costs. Her dedication and careful planning helped her launch successfully. Within six months, her business was profitable.",
          questions: [
            { question: "What did Sarah decide to start?", answer: "business" },
            { question: "How long did it take to become profitable?", answer: "six months" },
            { question: "What helped Sarah launch successfully?", answer: "planning" },
          ],
        },
      },
      intermediate: {
        young: {
          text: "The ancient library stood majestically in the center of town, its towering shelves filled with countless stories from around the world. Emma loved exploring the mysterious corridors, discovering new adventures in every book she opened. The librarian, Mrs. Chen, always recommended the most exciting tales that transported Emma to magical kingdoms and distant planets.",
          questions: [
            { question: "Where was the library located?", answer: "center of town" },
            { question: "Who recommended books to Emma?", answer: "Mrs. Chen" },
            { question: "What did the books transport Emma to?", answer: "magical kingdoms" },
          ],
        },
        teen: {
          text: "Climate change represents one of the most significant challenges facing our generation. Rising temperatures, melting ice caps, and extreme weather patterns are affecting ecosystems worldwide. However, young activists are leading innovative solutions, from renewable energy projects to sustainable agriculture practices. Their determination gives hope for a more sustainable future.",
          questions: [
            { question: "What is one of the most significant challenges mentioned?", answer: "climate change" },
            { question: "Who is leading innovative solutions?", answer: "young activists" },
            { question: "What do sustainable practices give hope for?", answer: "sustainable future" },
          ],
        },
        adult: {
          text: "The digital transformation of modern workplaces has fundamentally altered how professionals collaborate and communicate. Remote work technologies, artificial intelligence, and cloud computing have created unprecedented opportunities for flexibility and efficiency. Organizations that successfully adapt to these changes often experience improved productivity and employee satisfaction while reducing operational costs.",
          questions: [
            { question: "What has altered how professionals work?", answer: "digital transformation" },
            { question: "What do successful organizations experience?", answer: "improved productivity" },
            { question: "What costs are reduced?", answer: "operational costs" },
          ],
        },
      },
      advanced: {
        young: {
          text: "The extraordinary expedition to the Amazon rainforest revealed fascinating discoveries about biodiversity and conservation. Scientists documented previously unknown species of insects, plants, and amphibians, each perfectly adapted to their unique ecological niche. These findings emphasize the critical importance of protecting these irreplaceable ecosystems for future generations to study and appreciate.",
          questions: [
            { question: "Where did the expedition take place?", answer: "Amazon rainforest" },
            { question: "What did scientists document?", answer: "unknown species" },
            { question: "Why is protection important?", answer: "for future generations" },
          ],
        },
        teen: {
          text: "Artificial intelligence and machine learning algorithms are revolutionizing numerous industries, from healthcare diagnostics to autonomous transportation systems. These sophisticated technologies analyze vast datasets to identify patterns and make predictions that surpass human capabilities in specific domains. However, ethical considerations regarding privacy, bias, and job displacement require careful examination as we integrate these powerful tools into society.",
          questions: [
            { question: "What technologies are revolutionizing industries?", answer: "artificial intelligence" },
            { question: "What do these technologies analyze?", answer: "vast datasets" },
            { question: "What considerations require examination?", answer: "ethical considerations" },
          ],
        },
        adult: {
          text: "Contemporary neuroscience research has unveiled remarkable insights into neuroplasticity, demonstrating the brain's extraordinary capacity for adaptation and reorganization throughout an individual's lifetime. These discoveries have profound implications for rehabilitation medicine, educational methodologies, and our understanding of cognitive development. The convergence of neuroscience with technology promises revolutionary approaches to treating neurological disorders and enhancing human cognitive performance.",
          questions: [
            { question: "What has neuroscience research unveiled?", answer: "neuroplasticity insights" },
            { question: "What does neuroplasticity demonstrate?", answer: "brain's capacity for adaptation" },
            { question: "What does convergence with technology promise?", answer: "revolutionary approaches" },
          ],
        },
      },
    }

    const ageGroup = age <= 12 ? "young" : age <= 18 ? "teen" : "adult"
    const passage = passages[difficulty as keyof typeof passages]?.[ageGroup] || passages.beginner.young

    return passage
  }

  // Calculate adaptive difficulty level (1-10) based on user performance
  calculateAdaptiveLevel(user: UserProfile, exerciseType: string): number {
    const baseLevel =
      user.preferences.difficulty === "beginner" ? 3 : user.preferences.difficulty === "intermediate" ? 5 : 7

    const recentPerformance = this.learningHistory.filter((session) => session.type === exerciseType).slice(-5) // Last 5 sessions of this type

    if (recentPerformance.length === 0) return baseLevel

    const avgScore = recentPerformance.reduce((sum, session) => sum + session.score, 0) / recentPerformance.length

    // Adjust level based on performance
    let adjustment = 0
    if (avgScore >= 90) adjustment = 1
    else if (avgScore >= 80) adjustment = 0.5
    else if (avgScore < 60) adjustment = -1
    else if (avgScore < 70) adjustment = -0.5

    return Math.max(1, Math.min(10, baseLevel + adjustment))
  }

  // Generate personalized exercises based on user profile and weak areas
  generatePersonalizedExercises(user: UserProfile, count = 3): AdaptiveExercise[] {
    this.loadLearningHistory()
    const weakAreas = this.analyzeWeakAreas(user)
    const exercises: AdaptiveExercise[] = []

    // Prioritize weak areas
    const exerciseTypes =
      weakAreas.length > 0
        ? weakAreas.map((area) => area.area).slice(0, count)
        : ["spelling", "comprehension", "readingSpeed"]

    exerciseTypes.forEach((type, index) => {
      const adaptiveLevel = this.calculateAdaptiveLevel(user, type)
      const difficulty = adaptiveLevel <= 3 ? "beginner" : adaptiveLevel <= 7 ? "intermediate" : "advanced"

      if (type === "spelling") {
        exercises.push({
          id: `adaptive-spelling-${Date.now()}-${index}`,
          title: `Adaptive Spelling Challenge`,
          type: "spelling",
          difficulty,
          adaptiveLevel,
          words: this.generateAgeAppropriateWords(user.age, difficulty, 6),
          description: `Personalized spelling exercise adapted to your current level`,
          targetSkills: ["word recognition", "spelling accuracy", "phonetic awareness"],
          ageAppropriate: true,
        })
      } else if (type === "comprehension") {
        const passage = this.generateReadingPassage(user.age, difficulty)
        exercises.push({
          id: `adaptive-comprehension-${Date.now()}-${index}`,
          title: `Adaptive Reading Comprehension`,
          type: "comprehension",
          difficulty,
          adaptiveLevel,
          text: passage.text,
          questions: passage.questions,
          description: `Age-appropriate reading passage tailored to your interests`,
          targetSkills: ["reading comprehension", "critical thinking", "vocabulary"],
          ageAppropriate: true,
        })
      } else if (type === "readingSpeed") {
        exercises.push({
          id: `adaptive-speed-${Date.now()}-${index}`,
          title: `Adaptive Speed Reading`,
          type: "readingSpeed",
          difficulty,
          adaptiveLevel,
          words: this.generateAgeAppropriateWords(user.age, difficulty, 8),
          description: `Speed reading exercise calibrated to your reading level`,
          targetSkills: ["reading fluency", "word recognition speed", "visual processing"],
          ageAppropriate: true,
        })
      }
    })

    return exercises
  }

  // Provide AI coaching insights based on performance patterns
  generateCoachingInsights(user: UserProfile): string[] {
    this.loadLearningHistory()
    const insights: string[] = []
    const weakAreas = this.analyzeWeakAreas(user)
    const recentSessions = this.learningHistory.slice(-10)

    // Performance trend analysis
    if (recentSessions.length >= 3) {
      const recentScores = recentSessions.map((s) => s.score)
      const trend = recentScores[recentScores.length - 1] - recentScores[0]

      if (trend > 10) {
        insights.push("Great progress! Your scores are improving consistently.")
      } else if (trend < -10) {
        insights.push("Let's focus on building confidence with easier exercises.")
      }
    }

    // Weak area insights
    if (weakAreas.length > 0) {
      const weakest = weakAreas[0]
      if (weakest.severity > 0.6) {
        insights.push(`Your ${weakest.area} skills need extra attention. I'll create more targeted exercises.`)
      }
    }

    // Time-based insights
    const avgTimeSpent = recentSessions.reduce((sum, s) => sum + s.timeSpent, 0) / recentSessions.length
    if (avgTimeSpent > 15 * 60 * 1000) {
      // More than 15 minutes
      insights.push("Consider shorter, more frequent sessions for better focus.")
    }

    // Age-specific encouragement
    if (user.age <= 12) {
      insights.push("You're doing amazing! Keep practicing a little bit each day.")
    } else if (user.age <= 18) {
      insights.push("Your dedication to improving your reading skills is impressive!")
    } else {
      insights.push("Adult learners like you often see rapid improvement with consistent practice.")
    }

    return insights.length > 0 ? insights : ["Keep up the great work! Consistent practice leads to improvement."]
  }
}
