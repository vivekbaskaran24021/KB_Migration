"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import { Play, Pause, Square, RefreshCw, AlertCircle, CheckCircle } from "lucide-react"

interface MigrationStatus {
  id: string
  status: "idle" | "running" | "completed" | "error" | "paused"
  progress: number
  currentStep: string
  steps: {
    name: string
    status: "pending" | "running" | "completed" | "error"
    progress: number
    details?: string
  }[]
  startTime?: string
  endTime?: string
  error?: string
}

export function MigrationDashboard() {
  const { toast } = useToast()
  const [migrationStatus, setMigrationStatus] = useState<MigrationStatus>({
    id: "",
    status: "idle",
    progress: 0,
    currentStep: "Ready to start migration",
    steps: [
      { name: "Validate Database Connections", status: "pending", progress: 0 },
      { name: "Extract Collection ID from Source Embedding Table", status: "pending", progress: 0 },
      { name: "Transfer Collection Data", status: "pending", progress: 0 },
      { name: "Transfer All Embedding Records", status: "pending", progress: 0 },
      { name: "Transfer S3 Media Files", status: "pending", progress: 0 },
      { name: "Verify Migration Completion", status: "pending", progress: 0 },
    ],
  })

  const [logs, setLogs] = useState<string[]>([])

  useEffect(() => {
    let interval: NodeJS.Timeout

    if (migrationStatus.status === "running") {
      interval = setInterval(async () => {
        try {
          // Mock status updates for now
          console.log("Fetching migration status from FastAPI backend")
        } catch (error) {
          console.error("Failed to fetch migration status:", error)
        }
      }, 2000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [migrationStatus.status, migrationStatus.id, logs.length])

  const startMigration = async () => {
    try {
      setMigrationStatus((prev) => ({
        ...prev,
        id: `transfer_${Date.now()}`,
        status: "completed",
        progress: 100,
        currentStep: "Transfer will be handled by FastAPI backend",
        startTime: new Date().toISOString(),
        endTime: new Date().toISOString(),
      }))

      toast({
        title: "Migration Started",
        description: "Migration will be processed by FastAPI backend",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start migration",
        variant: "destructive",
      })
    }
  }

  const pauseMigration = async () => {
    try {
      setMigrationStatus((prev) => ({ ...prev, status: "paused" }))
      toast({
        title: "Migration Paused",
        description: "Migration pause will be handled by FastAPI backend.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to pause migration",
        variant: "destructive",
      })
    }
  }

  const stopMigration = async () => {
    try {
      setMigrationStatus((prev) => ({
        ...prev,
        status: "idle",
        progress: 0,
        currentStep: "Migration stopped",
        endTime: new Date().toISOString(),
      }))
      toast({
        title: "Migration Stopped",
        description: "Migration stop will be handled by FastAPI backend.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to stop migration",
        variant: "destructive",
      })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500"
      case "running":
        return "bg-blue-500"
      case "error":
        return "bg-red-500"
      case "paused":
        return "bg-yellow-500"
      default:
        return "bg-gray-300"
    }
  }

  const getStepIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "running":
        return <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-600" />
      default:
        return <div className="w-4 h-4 rounded-full bg-gray-300" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Migration Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Migration Control Panel</span>
            <Badge variant={migrationStatus.status === "running" ? "default" : "secondary"}>
              {migrationStatus.status.toUpperCase()}
            </Badge>
          </CardTitle>
          <CardDescription>Control and monitor your database migration process</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Button onClick={startMigration} disabled={migrationStatus.status === "running"} className="flex-1">
              <Play className="w-4 h-4 mr-2" />
              Start Migration
            </Button>
            <Button onClick={pauseMigration} disabled={migrationStatus.status !== "running"} variant="outline">
              <Pause className="w-4 h-4 mr-2" />
              Pause
            </Button>
            <Button onClick={stopMigration} disabled={migrationStatus.status === "idle"} variant="destructive">
              <Square className="w-4 h-4 mr-2" />
              Stop
            </Button>
          </div>

          {/* Overall Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Overall Progress</span>
              <span>{migrationStatus.progress}%</span>
            </div>
            <Progress value={migrationStatus.progress} className="h-2" />
            <p className="text-sm text-muted-foreground">{migrationStatus.currentStep}</p>
          </div>

          {migrationStatus.error && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{migrationStatus.error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Migration Steps */}
      <Card>
        <CardHeader>
          <CardTitle>Migration Steps</CardTitle>
          <CardDescription>Detailed progress of each migration step</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {migrationStatus.steps.map((step, index) => (
              <div key={index} className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="flex-shrink-0">{getStepIcon(step.status)}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{step.name}</h4>
                    <Badge variant={step.status === "completed" ? "default" : "secondary"}>{step.status}</Badge>
                  </div>
                  <Progress value={step.progress} className="h-1 mb-1" />
                  {step.details && <p className="text-xs text-muted-foreground">{step.details}</p>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Migration Logs */}
      {logs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Migration Logs</CardTitle>
            <CardDescription>Real-time migration process logs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-black text-green-400 p-4 rounded-lg font-mono text-sm max-h-64 overflow-y-auto">
              {logs.map((log, index) => (
                <div key={index} className="mb-1">
                  {log}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
