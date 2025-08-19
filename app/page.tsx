"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Trash2, Plus, Users, History, Settings, Sparkles, Crown, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

interface Participant {
  id: string
  name: string
}

interface HistoryEntry {
  id: string
  winner: string
  timestamp: Date
}

type Screen = "participants" | "main" | "result" | "history"

export default function PayOrPayApp() {
  const [screen, setScreen] = useState<Screen>("participants")
  const [participants, setParticipants] = useState<Participant[]>([])
  const [newParticipantName, setNewParticipantName] = useState("")
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [currentWinner, setCurrentWinner] = useState<string>("")
  const [isSpinning, setIsSpinning] = useState(false)
  const [fairnessMode, setFairnessMode] = useState(true)
  const [confetti, setConfetti] = useState<Array<{ id: number; left: number; color: string }>>([])

  // Load data from localStorage on mount
  useEffect(() => {
    const savedParticipants = localStorage.getItem("payOrPray-participants")
    const savedHistory = localStorage.getItem("payOrPray-history")
    const savedFairness = localStorage.getItem("payOrPray-fairness")

    if (savedParticipants) {
      setParticipants(JSON.parse(savedParticipants))
    }
    if (savedHistory) {
      const parsedHistory = JSON.parse(savedHistory).map((entry: any) => ({
        ...entry,
        timestamp: new Date(entry.timestamp),
      }))
      setHistory(parsedHistory)
    }
    if (savedFairness !== null) {
      setFairnessMode(JSON.parse(savedFairness))
    }
  }, [])

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem("payOrPray-participants", JSON.stringify(participants))
  }, [participants])

  useEffect(() => {
    localStorage.setItem("payOrPray-history", JSON.stringify(history))
  }, [history])

  useEffect(() => {
    localStorage.setItem("payOrPray-fairness", JSON.stringify(fairnessMode))
  }, [fairnessMode])

  const addParticipant = () => {
    if (newParticipantName.trim()) {
      const newParticipant: Participant = {
        id: Date.now().toString(),
        name: newParticipantName.trim(),
      }
      setParticipants([...participants, newParticipant])
      setNewParticipantName("")
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewParticipantName(e.target.value)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addParticipant()
    }
  }

  const removeParticipant = (id: string) => {
    setParticipants(participants.filter((p) => p.id !== id))
  }

  const createConfetti = () => {
    const colors = ["#15803d", "#84cc16", "#fbbf24", "#f59e0b", "#ef4444"]
    const newConfetti = Array.from({ length: 50 }, (_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
    }))
    setConfetti(newConfetti)

    // Clear confetti after animation
    setTimeout(() => setConfetti([]), 3000)
  }

  const spinWheel = async () => {
    if (participants.length === 0) return

    setIsSpinning(true)

    // Play drumroll effect (simulate with button animation)
    await new Promise((resolve) => setTimeout(resolve, 2000))

    let availableParticipants = [...participants]

    // Apply fairness mode - exclude last winner
    if (fairnessMode && history.length > 0) {
      const lastWinner = history[0]?.winner
      availableParticipants = participants.filter((p) => p.name !== lastWinner)

      // If everyone was the last winner (only 1 participant), include all
      if (availableParticipants.length === 0) {
        availableParticipants = [...participants]
      }
    }

    const randomIndex = Math.floor(Math.random() * availableParticipants.length)
    const winner = availableParticipants[randomIndex].name

    setCurrentWinner(winner)
    setIsSpinning(false)

    // Add to history
    const newEntry: HistoryEntry = {
      id: Date.now().toString(),
      winner,
      timestamp: new Date(),
    }
    setHistory([newEntry, ...history.slice(0, 4)]) // Keep only last 5

    createConfetti()
    setScreen("result")
  }

  const resetApp = () => {
    setScreen("participants")
    setCurrentWinner("")
  }

  const ParticipantsScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-12 pt-8">
          <div className="animate-bounce mb-4">
            <div className="w-20 h-20 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-2xl">
              <Crown className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-slate-800 mb-3 font-display tracking-tight">Pay or Pray</h1>
          <p className="text-slate-600 text-lg font-medium">Where fate decides who covers the bill</p>
        </div>

        <Card className="mb-8 shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3 text-xl text-slate-800">
              <div className="w-8 h-8 bg-cyan-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-cyan-600" />
              </div>
              Add Participants
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex gap-3">
              <Input
                placeholder="Enter name..."
                value={newParticipantName}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                className="flex-1 h-12 text-base border-2 border-slate-200 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 transition-all rounded-xl"
                autoComplete="off"
                spellCheck="false"
                autoFocus
              />
              <Button
                onClick={addParticipant}
                size="icon"
                className="h-12 w-12 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg hover:shadow-xl transition-all rounded-xl"
              >
                <Plus className="w-5 h-5" />
              </Button>
            </div>

            <div className="space-y-3">
              {participants.map((participant, index) => (
                <div
                  key={participant.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 transition-all hover:bg-slate-100 hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <span className="font-medium text-slate-800">{participant.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeParticipant(participant.id)}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 transition-all rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            {participants.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-500 text-lg">Add some participants to get started!</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-8 shadow-lg border-0 bg-white/90 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <Label htmlFor="fairness-mode" className="text-base font-semibold text-slate-800">
                    Fairness Mode
                  </Label>
                  <p className="text-sm text-slate-600">Prevent same person twice in a row</p>
                </div>
              </div>
              <Switch
                id="fairness-mode"
                checked={fairnessMode}
                onCheckedChange={setFairnessMode}
                className="data-[state=checked]:bg-cyan-500"
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Button
            onClick={() => setScreen("main")}
            disabled={participants.length < 2}
            className="w-full h-16 text-xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-2xl hover:shadow-3xl transition-all disabled:opacity-50 disabled:cursor-not-allowed rounded-xl"
            size="lg"
          >
            <Sparkles className="w-6 h-6 mr-3" />
            Start Pay or Pray
          </Button>

          {history.length > 0 && (
            <Button
              variant="outline"
              onClick={() => setScreen("history")}
              className="w-full h-12 border-2 border-slate-300 hover:bg-slate-50 transition-all rounded-xl"
            >
              <History className="w-5 h-5 mr-2" />
              View History ({history.length})
            </Button>
          )}
        </div>
      </div>
    </div>
  )

  const MainScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 flex flex-col">
      <div className="max-w-md mx-auto flex-1 flex flex-col">
        <div className="text-center mb-8 pt-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-3 font-display">Pay or Pray</h1>
          <p className="text-slate-600 text-lg">{participants.length} participants ready</p>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="mb-12">
              <div className="flex flex-wrap justify-center gap-3 mb-8">
                {participants.map((participant, index) => (
                  <Badge
                    key={participant.id}
                    variant="secondary"
                    className="text-base py-2 px-4 bg-white border border-slate-200 text-slate-700 shadow-sm rounded-full"
                  >
                    {participant.name}
                  </Badge>
                ))}
              </div>
            </div>

            <Button
              onClick={spinWheel}
              disabled={isSpinning}
              className={cn(
                "w-56 h-56 rounded-full text-2xl font-bold shadow-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 hover:shadow-3xl transition-all transform hover:scale-105",
                isSpinning && "animate-pulse",
              )}
              size="lg"
            >
              {isSpinning ? (
                <div className="text-center">
                  <div className="animate-spin w-10 h-10 border-4 border-white border-t-transparent rounded-full mx-auto mb-3"></div>
                  <div className="text-lg">Spinning...</div>
                </div>
              ) : (
                <div className="text-center">
                  <Sparkles className="w-10 h-10 mx-auto mb-3" />
                  <div>Pay or Pray!</div>
                </div>
              )}
            </Button>
          </div>
        </div>

        <div className="flex gap-4 pb-8">
          <Button
            variant="outline"
            onClick={() => setScreen("participants")}
            className="flex-1 h-12 border-2 border-slate-300 hover:bg-slate-50 transition-all rounded-xl"
          >
            <Settings className="w-5 h-5 mr-2" />
            Settings
          </Button>
          <Button
            variant="outline"
            onClick={() => setScreen("history")}
            className="flex-1 h-12 border-2 border-slate-300 hover:bg-slate-50 transition-all rounded-xl"
          >
            <History className="w-5 h-5 mr-2" />
            History
          </Button>
        </div>
      </div>
    </div>
  )

  const ResultScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 flex flex-col relative overflow-hidden">
      {confetti.map((piece) => (
        <div
          key={piece.id}
          className="absolute w-3 h-3 rounded-sm animate-bounce"
          style={{
            left: `${piece.left}%`,
            backgroundColor: piece.color,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${2 + Math.random() * 2}s`,
          }}
        />
      ))}

      <div className="max-w-md mx-auto flex-1 flex flex-col justify-center">
        <div className="text-center animate-bounce">
          <div className="mb-8">
            <div className="w-40 h-40 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl animate-pulse">
              <Crown className="w-20 h-20 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-slate-800 mb-4 font-display">The Chosen One!</h2>
            <div className="bg-white border-2 border-cyan-200 text-slate-800 px-8 py-6 rounded-2xl shadow-xl">
              <p className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent">
                {currentWinner}
              </p>
            </div>
          </div>

          <p className="text-xl text-slate-600 mb-12 font-medium">Time to pay up! 💸</p>

          <div className="space-y-4">
            <Button
              onClick={resetApp}
              className="w-full h-16 text-xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-2xl hover:shadow-3xl transition-all rounded-xl"
              size="lg"
            >
              <Sparkles className="w-6 h-6 mr-3" />
              Spin Again
            </Button>
            <Button
              variant="outline"
              onClick={() => setScreen("history")}
              className="w-full h-12 border-2 border-slate-300 hover:bg-slate-50 transition-all rounded-xl"
            >
              <History className="w-5 h-5 mr-2" />
              View History
            </Button>
          </div>
        </div>
      </div>
    </div>
  )

  const HistoryScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-12 pt-8">
          <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <History className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-slate-800 mb-3 font-display">History</h1>
          <p className="text-slate-600 text-lg">Last 5 results</p>
        </div>

        <Card className="mb-8 shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
          <CardContent className="pt-8">
            {history.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <History className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-500 text-lg">No history yet. Start spinning to see results!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((entry, index) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 transition-all hover:bg-slate-100 hover:shadow-md"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 text-lg">{entry.winner}</p>
                        <p className="text-sm text-slate-600">
                          {entry.timestamp.toLocaleDateString()} at{" "}
                          {entry.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                    {index === 0 && (
                      <Badge className="bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0 rounded-full">
                        Latest
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Button
            onClick={() => setScreen("main")}
            className="w-full h-16 text-xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-2xl hover:shadow-3xl transition-all rounded-xl"
            size="lg"
          >
            <Sparkles className="w-6 h-6 mr-3" />
            Back to Game
          </Button>
          <Button
            variant="outline"
            onClick={() => setScreen("participants")}
            className="w-full h-12 border-2 border-slate-300 hover:bg-slate-50 transition-all rounded-xl"
          >
            <Settings className="w-5 h-5 mr-2" />
            Settings
          </Button>
        </div>
      </div>
    </div>
  )

  const screens = {
    participants: ParticipantsScreen,
    main: MainScreen,
    result: ResultScreen,
    history: HistoryScreen,
  }

  const CurrentScreen = screens[screen]

  return <CurrentScreen />
}
