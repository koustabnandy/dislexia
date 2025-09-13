"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Heart, MessageCircle, Share2, Users, Trophy, TrendingUp, Send, Plus, Target } from "lucide-react"
import { useUserProfile } from "./user-profile-provider"
import { SocialEngine, type SocialPost, type CommunityChallenge } from "@/lib/social-engine"

export function SocialFeed() {
  const { user } = useUserProfile()
  const [posts, setPosts] = useState<SocialPost[]>([])
  const [communityChallenge, setCommunityChallenge] = useState<CommunityChallenge | null>(null)
  const [newPostContent, setNewPostContent] = useState("")
  const [showCreatePost, setShowCreatePost] = useState(false)
  const [activeCommentPost, setActiveCommentPost] = useState<string | null>(null)
  const [newComment, setNewComment] = useState("")

  const socialEngine = SocialEngine.getInstance()

  useEffect(() => {
    loadSocialData()
  }, [])

  const loadSocialData = () => {
    const loadedPosts = socialEngine.loadPosts()
    setPosts(loadedPosts)

    const challenge = socialEngine.generateCommunityChallenge()
    setCommunityChallenge(challenge)
  }

  const handleCreatePost = () => {
    if (!user || !newPostContent.trim()) return

    const newPost = socialEngine.createPost(user.id, user.name, user.level, newPostContent, "encouragement")

    const updatedPosts = [newPost, ...posts]
    setPosts(updatedPosts)
    socialEngine.savePosts(updatedPosts)

    setNewPostContent("")
    setShowCreatePost(false)
  }

  const handleLikePost = (postId: string) => {
    const updatedPosts = posts.map((post) => {
      if (post.id === postId) {
        return {
          ...post,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1,
          isLiked: !post.isLiked,
        }
      }
      return post
    })

    setPosts(updatedPosts)
    socialEngine.savePosts(updatedPosts)
  }

  const handleAddComment = (postId: string) => {
    if (!user || !newComment.trim()) return

    const updatedPosts = posts.map((post) => {
      if (post.id === postId) {
        return {
          ...post,
          comments: [
            ...post.comments,
            {
              id: `comment-${Date.now()}`,
              userId: user.id,
              userName: user.name,
              content: newComment,
              timestamp: new Date().toISOString(),
            },
          ],
        }
      }
      return post
    })

    setPosts(updatedPosts)
    socialEngine.savePosts(updatedPosts)
    setNewComment("")
    setActiveCommentPost(null)
  }

  const shareAchievement = (achievement: any) => {
    if (!user) return

    const achievementPost = socialEngine.createPost(
      user.id,
      user.name,
      user.level,
      `Just unlocked a new achievement: ${achievement.title}! ${achievement.description}`,
      "achievement",
      { achievement },
    )

    const updatedPosts = [achievementPost, ...posts]
    setPosts(updatedPosts)
    socialEngine.savePosts(updatedPosts)
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      {/* Community Challenge */}
      {communityChallenge && (
        <Card className="border-2 border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-lg">Community Challenge</CardTitle>
              </div>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                <Users className="h-3 w-3 mr-1" />
                {communityChallenge.participants} participants
              </Badge>
            </div>
            <CardDescription>{communityChallenge.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">{communityChallenge.title}</span>
                <span className="text-sm text-muted-foreground">
                  Ends {socialEngine.formatTimeAgo(communityChallenge.endDate)}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>
                    {communityChallenge.currentProgress} / {communityChallenge.goal}
                  </span>
                </div>
                <Progress
                  value={(communityChallenge.currentProgress / communityChallenge.goal) * 100}
                  className="h-3"
                />
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Trophy className="h-4 w-4 text-amber-500" />
                <span>Reward: {communityChallenge.reward}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Post */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Share Your Progress</CardTitle>
            <Button onClick={() => setShowCreatePost(!showCreatePost)} variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Post
            </Button>
          </div>
        </CardHeader>
        {showCreatePost && (
          <CardContent>
            <div className="space-y-4">
              <Textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="Share your learning journey, celebrate achievements, or encourage fellow learners..."
                className="min-h-[100px]"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreatePost(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreatePost} disabled={!newPostContent.trim()}>
                  <Send className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Social Feed */}
      <div className="space-y-4">
        {posts.map((post) => (
          <Card key={post.id} className="transition-all hover:shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                      {post.userName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{post.userName}</span>
                      <Badge variant="outline" className="text-xs">
                        Level {post.userLevel}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">{socialEngine.formatTimeAgo(post.timestamp)}</div>
                  </div>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {post.type}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Post Content */}
              <p className="text-sm leading-relaxed">{post.content}</p>

              {/* Achievement Display */}
              {post.achievement && (
                <Card
                  className="border-2"
                  style={{ borderColor: socialEngine.getRarityColor(post.achievement.rarity) }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{post.achievement.icon}</div>
                      <div>
                        <div className="font-semibold">{post.achievement.title}</div>
                        <div className="text-sm text-muted-foreground">{post.achievement.description}</div>
                        <Badge
                          variant="outline"
                          className="mt-1 text-xs"
                          style={{
                            borderColor: socialEngine.getRarityColor(post.achievement.rarity),
                            color: socialEngine.getRarityColor(post.achievement.rarity),
                          }}
                        >
                          {post.achievement.rarity}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Progress Display */}
              {post.progress && (
                <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{post.progress.skill}</span>
                      <Badge
                        variant="secondary"
                        className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                      >
                        <TrendingUp className="h-3 w-3 mr-1" />+{post.progress.improvement}%
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>
                          Progress: {post.progress.oldValue}% → {post.progress.newValue}%
                        </span>
                      </div>
                      <Progress value={post.progress.newValue} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Milestone Display */}
              {post.milestone && (
                <Card className="bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Trophy className="h-8 w-8 text-purple-600" />
                      <div>
                        <div className="font-semibold">{post.milestone.title}</div>
                        <div className="text-sm text-muted-foreground">{post.milestone.description}</div>
                        <div className="text-lg font-bold text-purple-600">
                          {post.milestone.value} {post.milestone.unit}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Post Actions */}
              <div className="flex items-center gap-4 pt-2 border-t">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleLikePost(post.id)}
                  className={post.isLiked ? "text-red-600" : ""}
                >
                  <Heart className={`h-4 w-4 mr-2 ${post.isLiked ? "fill-current" : ""}`} />
                  {post.likes}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveCommentPost(activeCommentPost === post.id ? null : post.id)}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  {post.comments.length}
                </Button>

                <Button variant="ghost" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>

              {/* Comments */}
              {post.comments.length > 0 && (
                <div className="space-y-3 pt-2 border-t">
                  {post.comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <Avatar className="w-6 h-6">
                        <AvatarFallback className="bg-gray-100 text-gray-600 text-xs">
                          {comment.userName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">{comment.userName}</span>
                            <span className="text-xs text-muted-foreground">
                              {socialEngine.formatTimeAgo(comment.timestamp)}
                            </span>
                          </div>
                          <p className="text-sm">{comment.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Comment */}
              {activeCommentPost === post.id && (
                <div className="flex gap-2 pt-2 border-t">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="bg-amber-100 text-amber-800 text-xs">
                      {user.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 flex gap-2">
                    <Textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Write a comment..."
                      className="min-h-[60px] text-sm"
                    />
                    <Button size="sm" onClick={() => handleAddComment(post.id)} disabled={!newComment.trim()}>
                      <Send className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Share Achievement Button */}
      <Card className="border-dashed border-2 border-amber-200 dark:border-amber-800">
        <CardContent className="p-6 text-center">
          <Trophy className="h-8 w-8 text-amber-600 mx-auto mb-2" />
          <h3 className="font-semibold mb-2">Share Your Latest Achievement</h3>
          <p className="text-sm text-muted-foreground mb-4">Let the community celebrate your progress!</p>
          <Button
            onClick={() =>
              shareAchievement({
                title: "Learning Milestone",
                description: "Completed another learning session!",
                icon: "🎉",
                rarity: "common",
              })
            }
            className="bg-amber-600 hover:bg-amber-700"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Share Achievement
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
