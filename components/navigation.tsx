"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Home, BarChart3, Brain, Trophy, Share2, LogOut, Menu, X } from "lucide-react"
import { useUserProfile } from "./user-profile-provider"

interface NavigationProps {
  currentView: string
  onViewChange: (view: string) => void
}

export function Navigation({ currentView, onViewChange }: NavigationProps) {
  const { user, logout } = useUserProfile()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navigationItems = [
    { id: "learning", label: "Learning", icon: Home },
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "adaptive", label: "AI Coach", icon: Brain },
    { id: "rewards", label: "Rewards", icon: Trophy },
    { id: "social", label: "Community", icon: Share2 },
  ]

  if (!user) return null

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex items-center justify-between p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-amber-200 dark:border-amber-800">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-amber-600" />
            <span className="font-bold text-lg">DyslexiaCoach</span>
          </div>

          <div className="flex items-center gap-2">
            {navigationItems.map((item) => (
              <Button
                key={item.id}
                variant={currentView === item.id ? "default" : "ghost"}
                size="sm"
                onClick={() => onViewChange(item.id)}
                className={currentView === item.id ? "bg-amber-600 hover:bg-amber-700" : ""}
              >
                <item.icon className="h-4 w-4 mr-2" />
                {item.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="font-medium">{user.name}</div>
            <div className="text-sm text-muted-foreground">
              Level {user.level} • {user.totalPoints} pts
            </div>
          </div>
          <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
            {user.preferences.difficulty}
          </Badge>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="md:hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-amber-200 dark:border-amber-800">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-amber-600" />
            <span className="font-bold text-lg">DyslexiaCoach</span>
          </div>

          <Button variant="ghost" size="sm" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {isMobileMenuOpen && (
          <div className="border-t border-amber-200 dark:border-amber-800 p-4 space-y-2">
            {navigationItems.map((item) => (
              <Button
                key={item.id}
                variant={currentView === item.id ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  onViewChange(item.id)
                  setIsMobileMenuOpen(false)
                }}
                className={`w-full justify-start ${currentView === item.id ? "bg-amber-600 hover:bg-amber-700" : ""}`}
              >
                <item.icon className="h-4 w-4 mr-2" />
                {item.label}
              </Button>
            ))}

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{user.name}</span>
                <Badge
                  variant="secondary"
                  className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
                >
                  Level {user.level}
                </Badge>
              </div>
              <Button variant="outline" size="sm" onClick={logout} className="w-full bg-transparent">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        )}
      </nav>
    </>
  )
}
