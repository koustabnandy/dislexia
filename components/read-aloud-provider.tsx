"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"

interface ReadAloudContextType {
  isSupported: boolean
  isReading: boolean
  currentText: string
  speak: (text: string, options?: SpeechSynthesisUtteranceOptions) => void
  stop: () => void
  pause: () => void
  resume: () => void
}

const ReadAloudContext = createContext<ReadAloudContextType | undefined>(undefined)

interface SpeechSynthesisUtteranceOptions {
  rate?: number
  pitch?: number
  volume?: number
  voice?: SpeechSynthesisVoice | null
}

export function ReadAloudProvider({ children }: { children: ReactNode }) {
  const [isReading, setIsReading] = useState(false)
  const [currentText, setCurrentText] = useState("")
  const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null)

  const isSupported = typeof window !== "undefined" && "speechSynthesis" in window

  const speak = useCallback(
    (text: string, options: SpeechSynthesisUtteranceOptions = {}) => {
      if (!isSupported) return

      // Stop any current speech
      window.speechSynthesis.cancel()

      const newUtterance = new SpeechSynthesisUtterance(text)

      // Set options with defaults optimized for dyslexia
      newUtterance.rate = options.rate ?? 0.8 // Slower rate for better comprehension
      newUtterance.pitch = options.pitch ?? 1
      newUtterance.volume = options.volume ?? 1

      if (options.voice) {
        newUtterance.voice = options.voice
      }

      newUtterance.onstart = () => {
        setIsReading(true)
        setCurrentText(text)
      }

      newUtterance.onend = () => {
        setIsReading(false)
        setCurrentText("")
      }

      newUtterance.onerror = () => {
        setIsReading(false)
        setCurrentText("")
      }

      setUtterance(newUtterance)
      window.speechSynthesis.speak(newUtterance)
    },
    [isSupported],
  )

  const stop = useCallback(() => {
    if (!isSupported) return
    window.speechSynthesis.cancel()
    setIsReading(false)
    setCurrentText("")
  }, [isSupported])

  const pause = useCallback(() => {
    if (!isSupported) return
    window.speechSynthesis.pause()
  }, [isSupported])

  const resume = useCallback(() => {
    if (!isSupported) return
    window.speechSynthesis.resume()
  }, [isSupported])

  return (
    <ReadAloudContext.Provider
      value={{
        isSupported,
        isReading,
        currentText,
        speak,
        stop,
        pause,
        resume,
      }}
    >
      {children}
    </ReadAloudContext.Provider>
  )
}

export function useReadAloud() {
  const context = useContext(ReadAloudContext)
  if (context === undefined) {
    throw new Error("useReadAloud must be used within a ReadAloudProvider")
  }
  return context
}
