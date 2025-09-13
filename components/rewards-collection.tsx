"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Star, Gift, Calendar, Flame } from "lucide-react"
import { useUserProfile } from "./user-profile-provider"
import { GamificationEngine, type Creature, type Challenge, type UserRewards } from "@/lib/gamification-engine"

export function RewardsCollection() {
  const { user } = useUserProfile()
  const [userRewards, setUserRewards] = useState<UserRewards | null>(null)
  const [allCreatures, setAllCreatures] = useState<Creature[]>([])
  const [dailyChallenge, setDailyChallenge] = useState<Challenge | null>(null)
  const [showRewardAnimation, setShowRewardAnimation] = useState<string | null>(null)

  const gamificationEngine = GamificationEngine.getInstance()

  useEffect(() => {
    if (user) {
      loadRewardsData()
      loadDailyChallenge()
    }
  }, [user])

  const loadRewardsData = () => {
    const rewards = gamificationEngine.loadUserRewards()
    const creatures = gamificationEngine.getAllCreatures()
    setUserRewards(rewards)
    setAllCreatures(creatures)
  }

  const loadDailyChallenge = () => {
    // Check if we have a daily challenge for today
    const saved = localStorage.getItem("daily-challenge")
    const today = new Date().toDateString()

    if (saved) {
      const challenge = JSON.parse(saved)
      const challengeDate = new Date(challenge.createdAt).toDateString()

      if (challengeDate === today) {
        setDailyChallenge(challenge)
        return
      }
    }

    // Generate new daily challenge
    const newChallenge = {
      ...gamificationEngine.generateDailyChallenge(),
      createdAt: new Date().toISOString(),
    }

    localStorage.setItem("daily-challenge", JSON.stringify(newChallenge))
    setDailyChallenge(newChallenge)
  }

  const claimReward = (creatureId: string) => {
    const success = gamificationEngine.awardCreature(creatureId)
    if (success) {
      setShowRewardAnimation(creatureId)
      loadRewardsData()

      // Hide animation after 3 seconds
      setTimeout(() => setShowRewardAnimation(null), 3000)
    }
  }

  const getCollectionProgress = () => {
    if (!userRewards) return 0
    return Math.round((userRewards.creatures.length / allCreatures.length) * 100)
  }

  const getCreaturesByRarity = (rarity: string) => {
    return allCreatures.filter((creature) => creature.rarity === rarity)
  }

  const isCreatureUnlocked = (creature: Creature) => {
    return userRewards?.creatures.includes(creature.id) || false
  }

  if (!user || !userRewards) return null

  return (
    <div className="space-y-6">
      {/* Collection Overview */}
      <Card className="border-2 border-amber-200 dark:border-amber-800 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-amber-600" />
            <CardTitle className="text-xl">Creature Collection</CardTitle>
          </div>
          <CardDescription>Collect magical learning companions on your journey!</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-600">{userRewards.creatures.length}</div>
              <div className="text-sm text-muted-foreground">Collected</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{allCreatures.length}</div>
              <div className="text-sm text-muted-foreground">Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{userRewards.rarityCount.legendary}</div>
              <div className="text-sm text-muted-foreground">Legendary</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{getCollectionProgress()}%</div>
              <div className="text-sm text-muted-foreground">Complete</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Collection Progress</span>
              <span>
                {userRewards.creatures.length} / {allCreatures.length}
              </span>
            </div>
            <Progress value={getCollectionProgress()} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Daily Challenge */}
      {dailyChallenge && (
        <Card className="border-2 border-blue-200 dark:border-blue-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                <CardTitle>Daily Challenge</CardTitle>
              </div>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                <Flame className="h-3 w-3 mr-1" />
                24h
              </Badge>
            </div>
            <CardDescription>{dailyChallenge.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">{dailyChallenge.title}</span>
                <Badge variant={dailyChallenge.completed ? "default" : "outline"}>
                  {dailyChallenge.completed ? "Completed" : "In Progress"}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>
                    {dailyChallenge.current} / {dailyChallenge.target}
                  </span>
                </div>
                <Progress value={(dailyChallenge.current / dailyChallenge.target) * 100} className="h-2" />
              </div>

              {dailyChallenge.reward.creature && (
                <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                  <div className="text-2xl">{dailyChallenge.reward.creature.emoji}</div>
                  <div>
                    <div className="font-medium">{dailyChallenge.reward.creature.name}</div>
                    <div className="text-sm text-muted-foreground">{dailyChallenge.reward.creature.description}</div>
                  </div>
                  <Badge
                    variant="outline"
                    style={{
                      borderColor: gamificationEngine.getRarityColor(dailyChallenge.reward.creature.rarity),
                      color: gamificationEngine.getRarityColor(dailyChallenge.reward.creature.rarity),
                    }}
                  >
                    {dailyChallenge.reward.creature.rarity}
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reward Animation */}
      {showRewardAnimation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-96 border-4 border-amber-400 bg-gradient-to-br from-amber-50 to-orange-100 dark:from-amber-900/40 dark:to-orange-900/40">
            <CardContent className="p-8 text-center">
              <div className="animate-bounce mb-4">
                <Gift className="h-16 w-16 text-amber-600 mx-auto" />
              </div>
              <h3 className="text-2xl font-bold mb-2">New Creature Unlocked!</h3>
              <div className="text-6xl mb-4">{allCreatures.find((c) => c.id === showRewardAnimation)?.emoji}</div>
              <p className="text-lg font-medium">{allCreatures.find((c) => c.id === showRewardAnimation)?.name}</p>
              <p className="text-sm text-muted-foreground mt-2">
                {allCreatures.find((c) => c.id === showRewardAnimation)?.description}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Creature Collection Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="common">Common</TabsTrigger>
          <TabsTrigger value="rare">Rare</TabsTrigger>
          <TabsTrigger value="epic">Epic</TabsTrigger>
          <TabsTrigger value="legendary">Legendary</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {allCreatures.map((creature) => (
              <CreatureCard
                key={creature.id}
                creature={creature}
                isUnlocked={isCreatureUnlocked(creature)}
                onClaim={() => claimReward(creature.id)}
                gamificationEngine={gamificationEngine}
              />
            ))}
          </div>
        </TabsContent>

        {["common", "rare", "epic", "legendary"].map((rarity) => (
          <TabsContent key={rarity} value={rarity}>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {getCreaturesByRarity(rarity).map((creature) => (
                <CreatureCard
                  key={creature.id}
                  creature={creature}
                  isUnlocked={isCreatureUnlocked(creature)}
                  onClaim={() => claimReward(creature.id)}
                  gamificationEngine={gamificationEngine}
                />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

interface CreatureCardProps {
  creature: Creature
  isUnlocked: boolean
  onClaim: () => void
  gamificationEngine: GamificationEngine
}

function CreatureCard({ creature, isUnlocked, onClaim, gamificationEngine }: CreatureCardProps) {
  const rarityColor = gamificationEngine.getRarityColor(creature.rarity)

  return (
    <Card
      className={`transition-all hover:shadow-lg ${isUnlocked ? "border-2 shadow-lg" : "opacity-60 grayscale"}`}
      style={{
        borderColor: isUnlocked ? rarityColor : undefined,
        backgroundColor: isUnlocked ? creature.glowColor : undefined,
      }}
    >
      <CardContent className="p-4 text-center">
        <div className="text-4xl mb-2 filter">{isUnlocked ? creature.emoji : "❓"}</div>

        <h3 className="font-bold text-sm mb-1">{isUnlocked ? creature.name : "???"}</h3>

        <Badge
          variant="outline"
          className="mb-2 text-xs"
          style={{
            borderColor: rarityColor,
            color: rarityColor,
          }}
        >
          {creature.rarity}
        </Badge>

        <p className="text-xs text-muted-foreground mb-3">
          {isUnlocked ? creature.description : creature.unlockCondition}
        </p>

        {isUnlocked && (
          <div className="flex items-center justify-center gap-1">
            <Star className="h-3 w-3 text-amber-500" />
            <span className="text-xs font-medium">+{gamificationEngine.getRarityPoints(creature.rarity)} pts</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
