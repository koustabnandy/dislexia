export interface SocialPost {
  id: string
  userId: string
  userName: string
  userLevel: number
  content: string
  type: "achievement" | "progress" | "milestone" | "encouragement"
  timestamp: string
  likes: number
  comments: SocialComment[]
  achievement?: {
    title: string
    description: string
    icon: string
    rarity: string
  }
  progress?: {
    skill: string
    oldValue: number
    newValue: number
    improvement: number
  }
  milestone?: {
    title: string
    description: string
    value: number
    unit: string
  }
  isLiked?: boolean
}

export interface SocialComment {
  id: string
  userId: string
  userName: string
  content: string
  timestamp: string
}

export interface CommunityChallenge {
  id: string
  title: string
  description: string
  goal: number
  currentProgress: number
  participants: number
  endDate: string
  reward: string
  isActive: boolean
}

export class SocialEngine {
  private static instance: SocialEngine

  static getInstance(): SocialEngine {
    if (!SocialEngine.instance) {
      SocialEngine.instance = new SocialEngine()
    }
    return SocialEngine.instance
  }

  // Generate sample community posts for demonstration
  generateSamplePosts(): SocialPost[] {
    return [
      {
        id: "post-1",
        userId: "user-alex",
        userName: "Alex Chen",
        userLevel: 8,
        content:
          "Just unlocked my first legendary creature! The Rainbow Phoenix is absolutely beautiful. This app has made learning so much fun! 🌈",
        type: "achievement",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        likes: 24,
        comments: [
          {
            id: "comment-1",
            userId: "user-sarah",
            userName: "Sarah M.",
            content: "Congratulations! That's amazing progress!",
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: "comment-2",
            userId: "user-mike",
            userName: "Mike R.",
            content: "Wow, I'm still working towards that one. Any tips?",
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          },
        ],
        achievement: {
          title: "Rainbow Phoenix",
          description: "The legendary phoenix that rises with your learning journey!",
          icon: "🌈",
          rarity: "legendary",
        },
        isLiked: false,
      },
      {
        id: "post-2",
        userId: "user-emma",
        userName: "Emma Johnson",
        userLevel: 5,
        content:
          "My reading comprehension improved by 15% this week! Feeling so proud of my progress. The AI coach really knows what I need to work on.",
        type: "progress",
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
        likes: 18,
        comments: [
          {
            id: "comment-3",
            userId: "user-david",
            userName: "David L.",
            content: "That's fantastic improvement! Keep it up!",
            timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          },
        ],
        progress: {
          skill: "Reading Comprehension",
          oldValue: 65,
          newValue: 80,
          improvement: 15,
        },
        isLiked: true,
      },
      {
        id: "post-3",
        userId: "user-james",
        userName: "James Wilson",
        userLevel: 12,
        content:
          "Celebrating 30 days of consistent learning! This journey has been incredible. To anyone just starting - you've got this! 💪",
        type: "milestone",
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
        likes: 42,
        comments: [
          {
            id: "comment-4",
            userId: "user-lisa",
            userName: "Lisa K.",
            content: "Inspiring! I'm on day 12 and this motivates me to keep going.",
            timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: "comment-5",
            userId: "user-tom",
            userName: "Tom B.",
            content: "30 days is amazing! What's been your favorite part?",
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          },
        ],
        milestone: {
          title: "30-Day Streak",
          description: "Consistent learning for 30 days",
          value: 30,
          unit: "days",
        },
        isLiked: false,
      },
      {
        id: "post-4",
        userId: "user-maria",
        userName: "Maria Garcia",
        userLevel: 3,
        content:
          "Just wanted to share some encouragement for fellow learners. Remember, progress isn't always linear, but every small step counts! We're all in this together. ❤️",
        type: "encouragement",
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
        likes: 31,
        comments: [
          {
            id: "comment-6",
            userId: "user-kevin",
            userName: "Kevin P.",
            content: "Thank you for this! I needed to hear it today.",
            timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
          },
        ],
        isLiked: true,
      },
    ]
  }

  // Generate sample community challenges
  generateCommunityChallenge(): CommunityChallenge {
    return {
      id: "challenge-weekly",
      title: "Weekly Reading Marathon",
      description: "Complete 25 reading exercises as a community this week!",
      goal: 25,
      currentProgress: 18,
      participants: 127,
      endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
      reward: "Exclusive Community Badge + 100 bonus points",
      isActive: true,
    }
  }

  // Create a new post
  createPost(
    userId: string,
    userName: string,
    userLevel: number,
    content: string,
    type: SocialPost["type"],
    metadata?: any,
  ): SocialPost {
    return {
      id: `post-${Date.now()}`,
      userId,
      userName,
      userLevel,
      content,
      type,
      timestamp: new Date().toISOString(),
      likes: 0,
      comments: [],
      isLiked: false,
      ...metadata,
    }
  }

  // Format time ago
  formatTimeAgo(timestamp: string): string {
    const now = new Date()
    const postTime = new Date(timestamp)
    const diffInMinutes = Math.floor((now.getTime() - postTime.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`

    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h ago`

    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays}d ago`

    return postTime.toLocaleDateString()
  }

  // Get rarity color for achievements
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

  // Load posts from localStorage (for persistence)
  loadPosts(): SocialPost[] {
    const saved = localStorage.getItem("dyslexia-social-posts")
    if (saved) {
      return JSON.parse(saved)
    }
    return this.generateSamplePosts()
  }

  // Save posts to localStorage
  savePosts(posts: SocialPost[]): void {
    localStorage.setItem("dyslexia-social-posts", JSON.stringify(posts))
  }
}
