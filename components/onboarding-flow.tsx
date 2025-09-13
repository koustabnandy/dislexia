"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Volume2, User, Settings, Target, Sparkles } from "lucide-react"
import { useUserProfile } from "./user-profile-provider"
import { useReadAloud } from "./read-aloud-provider"

export function OnboardingFlow() {
  const { completeOnboarding } = useUserProfile()
  const { speak, isSupported } = useReadAloud()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    difficulty: "beginner" as const,
    speechRate: 0.8,
    speechPitch: 1.0,
    progress: {
      spelling: 50,
      readingSpeed: 50,
      comprehension: 50,
    },
    preferences: {
      speechRate: 0.8,
      speechPitch: 1.0,
      difficulty: "beginner" as const,
    },
  })

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1)
    } else {
      completeOnboarding(formData)
    }
  }

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const testSpeech = () => {
    if (isSupported) {
      speak("Hello! This is how I will read text to you during your learning sessions.", {
        rate: formData.speechRate,
        pitch: formData.speechPitch,
      })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="h-6 w-6 text-amber-600" />
            <CardTitle className="text-2xl">Welcome to Your Learning Journey!</CardTitle>
          </div>
          <CardDescription>Let's personalize your dyslexia learning experience</CardDescription>
          <div className="flex justify-center gap-2 mt-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full ${i <= step ? "bg-amber-600" : "bg-gray-200 dark:bg-gray-700"}`}
              />
            ))}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <User className="h-5 w-5 text-amber-600" />
                <h3 className="text-lg font-semibold">Tell us about yourself</h3>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">What's your name?</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter your name"
                  className="text-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">How old are you?</Label>
                <Input
                  id="age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData((prev) => ({ ...prev, age: e.target.value }))}
                  placeholder="Enter your age"
                  min="5"
                  max="100"
                  className="text-lg"
                />
              </div>
            </div>
          )}

          {/* Step 2: Learning Level */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Target className="h-5 w-5 text-amber-600" />
                <h3 className="text-lg font-semibold">Choose your starting level</h3>
              </div>

              <div className="grid gap-4">
                {[
                  { value: "beginner", label: "Beginner", desc: "Just starting with reading exercises" },
                  { value: "intermediate", label: "Intermediate", desc: "Comfortable with basic reading" },
                  { value: "advanced", label: "Advanced", desc: "Looking to improve speed and comprehension" },
                ].map((level) => (
                  <Card
                    key={level.value}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      formData.difficulty === level.value ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20" : ""
                    }`}
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        difficulty: level.value as any,
                        preferences: { ...prev.preferences, difficulty: level.value as any },
                      }))
                    }
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">{level.label}</h4>
                          <p className="text-sm text-muted-foreground">{level.desc}</p>
                        </div>
                        {formData.difficulty === level.value && <Badge variant="default">Selected</Badge>}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Speech Settings */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Settings className="h-5 w-5 text-amber-600" />
                <h3 className="text-lg font-semibold">Customize speech settings</h3>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Speech Speed</Label>
                  <Slider
                    value={[formData.speechRate]}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        speechRate: value[0],
                        preferences: { ...prev.preferences, speechRate: value[0] },
                      }))
                    }
                    min={0.5}
                    max={1.5}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Slower</span>
                    <span>Faster</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Speech Pitch</Label>
                  <Slider
                    value={[formData.speechPitch]}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        speechPitch: value[0],
                        preferences: { ...prev.preferences, speechPitch: value[0] },
                      }))
                    }
                    min={0.5}
                    max={1.5}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Lower</span>
                    <span>Higher</span>
                  </div>
                </div>

                <Button
                  onClick={testSpeech}
                  variant="outline"
                  className="w-full bg-transparent"
                  disabled={!isSupported}
                >
                  <Volume2 className="h-4 w-4 mr-2" />
                  Test Speech Settings
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Ready to Start */}
          {step === 4 && (
            <div className="space-y-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-amber-600" />
                <h3 className="text-lg font-semibold">You're all set, {formData.name}!</h3>
              </div>

              <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg space-y-2">
                <p className="text-sm">
                  <strong>Name:</strong> {formData.name}
                </p>
                <p className="text-sm">
                  <strong>Age:</strong> {formData.age}
                </p>
                <p className="text-sm">
                  <strong>Level:</strong> {formData.difficulty}
                </p>
                <p className="text-sm">
                  <strong>Speech Speed:</strong> {formData.speechRate}x
                </p>
              </div>

              <p className="text-muted-foreground">
                Your personalized AI coach will adapt exercises based on your progress and help you improve your reading
                skills!
              </p>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-4">
            <Button onClick={handlePrevious} variant="outline" disabled={step === 1}>
              Previous
            </Button>
            <Button
              onClick={handleNext}
              disabled={(step === 1 && (!formData.name || !formData.age)) || (step === 2 && !formData.difficulty)}
            >
              {step === 4 ? "Start Learning!" : "Next"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
