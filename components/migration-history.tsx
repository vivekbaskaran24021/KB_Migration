"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Eye, Trash2, History, Clock, Database } from "lucide-react"

interface MigrationRecord {
  id: string
  jobName: string
  migrationType: "KB Migration" | "S3 Migration"
  created: string
  migrationStatus: "completed" | "failed" | "running" | "paused"
  completionTime?: string
  sourceExecId?: string
  destinationExecId?: string
  recordsMigrated?: number
  filesMigrated?: number
  dataTransferred?: string
  error?: string
}

export function MigrationHistory() {
  const [migrations, setMigrations] = useState<MigrationRecord[]>([])
  const [selectedMigration, setSelectedMigration] = useState<MigrationRecord | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMigrationHistory()
  }, [])

  const fetchMigrationHistory = async () => {
    try {
      // Mock data for now until FastAPI backend is implemented
      const mockMigrations = [
        {
          id: "mig_1234567890abcdef",
          jobName: "Production Data Migration",
          migrationType: "KB Migration" as const,
          created: "2024-01-15T10:30:00Z",
          migrationStatus: "completed" as const,
          completionTime: "2024-01-15T11:45:00Z",
          sourceExecId: "b5709fd9-c69d-4942-8bc2-84688a1ccba3",
          destinationExecId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
          recordsMigrated: 15420,
          filesMigrated: 1250,
          dataTransferred: "2.4 GB",
        },
        {
          id: "mig_abcdef1234567890",
          jobName: "S3 Media Transfer",
          migrationType: "S3 Migration" as const,
          created: "2024-01-14T14:20:00Z",
          migrationStatus: "failed" as const,
          completionTime: "2024-01-14T14:35:00Z",
          filesMigrated: 0,
          dataTransferred: "0 MB",
          error: "Connection timeout to destination S3 bucket",
        },
      ]
      setMigrations(mockMigrations)
    } catch (error) {
      console.error("Failed to fetch migration history:", error)
    } finally {
      setLoading(false)
    }
  }

  const deleteMigration = async (id: string) => {
    try {
      setMigrations((prev) => prev.filter((m) => m.id !== id))
    } catch (error) {
      console.error("Failed to delete migration record:", error)
    }
  }

  const downloadReport = async (id: string) => {
    try {
      console.log("Download report for:", id)
    } catch (error) {
      console.error("Failed to download report:", error)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: "default",
      failed: "destructive",
      running: "secondary",
      paused: "outline",
    } as const

    const colors = {
      completed: "bg-green-100 text-green-800 border-green-200",
      failed: "bg-red-100 text-red-800 border-red-200",
      running: "bg-blue-100 text-blue-800 border-blue-200",
      paused: "bg-yellow-100 text-yellow-800 border-yellow-200",
    } as const

    return (
      <Badge variant="outline" className={colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"}>
        {status.toUpperCase()}
      </Badge>
    )
  }

  const getMigrationTypeBadge = (type: string) => {
    return (
      <Badge
        variant="outline"
        className={
          type === "KB Migration"
            ? "bg-purple-100 text-purple-800 border-purple-200"
            : "bg-orange-100 text-orange-800 border-orange-200"
        }
      >
        {type}
      </Badge>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  if (loading) {
    return (
      <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Database className="w-8 h-8 mx-auto mb-2 animate-pulse text-indigo-600" />
            <p className="text-slate-600">Loading migration history...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-6">
        <CardTitle className="flex items-center gap-3 text-2xl text-slate-800">
          <History className="w-6 h-6 text-indigo-600" />
          Migration History
        </CardTitle>
        <CardDescription className="text-base text-slate-600">
          Track and manage all your migration operations with detailed status and performance metrics
        </CardDescription>
      </CardHeader>
      <CardContent>
        {migrations.length === 0 ? (
          <div className="text-center py-12">
            <Database className="w-16 h-16 mx-auto mb-6 text-slate-300" />
            <h3 className="text-xl font-semibold mb-3 text-slate-700">No migrations found</h3>
            <p className="text-slate-500 text-base">
              Start your first migration to see history and tracking information here.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80">
                  <TableHead className="font-semibold text-slate-700">Job Name</TableHead>
                  <TableHead className="font-semibold text-slate-700">Migration Type</TableHead>
                  <TableHead className="font-semibold text-slate-700">Created</TableHead>
                  <TableHead className="font-semibold text-slate-700">Migration Status</TableHead>
                  <TableHead className="font-semibold text-slate-700">Completion Time</TableHead>
                  <TableHead className="font-semibold text-slate-700">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {migrations.map((migration) => (
                  <TableRow key={migration.id} className="hover:bg-slate-50/50">
                    <TableCell className="font-medium text-slate-800">{migration.jobName}</TableCell>
                    <TableCell>{getMigrationTypeBadge(migration.migrationType)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Clock className="w-4 h-4" />
                        {formatDate(migration.created)}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(migration.migrationStatus)}</TableCell>
                    <TableCell className="text-slate-600">
                      {migration.completionTime ? formatDate(migration.completionTime) : "N/A"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedMigration(migration)}
                              className="hover:bg-indigo-50 hover:text-indigo-700"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-3xl">
                            <DialogHeader>
                              <DialogTitle className="text-xl">Migration Details</DialogTitle>
                              <DialogDescription>
                                Comprehensive information about migration job: {selectedMigration?.jobName}
                              </DialogDescription>
                            </DialogHeader>
                            {selectedMigration && (
                              <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-6">
                                  <div className="space-y-2">
                                    <h4 className="font-semibold text-slate-700">Job Information</h4>
                                    <div className="bg-slate-50 p-3 rounded-lg space-y-1">
                                      <p className="text-sm">
                                        <span className="font-medium">Job Name:</span> {selectedMigration.jobName}
                                      </p>
                                      <p className="text-sm">
                                        <span className="font-medium">Type:</span> {selectedMigration.migrationType}
                                      </p>
                                      <p className="text-sm">
                                        <span className="font-medium">Status:</span> {selectedMigration.migrationStatus}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="space-y-2">
                                    <h4 className="font-semibold text-slate-700">Timing</h4>
                                    <div className="bg-slate-50 p-3 rounded-lg space-y-1">
                                      <p className="text-sm">
                                        <span className="font-medium">Created:</span>{" "}
                                        {formatDate(selectedMigration.created)}
                                      </p>
                                      <p className="text-sm">
                                        <span className="font-medium">Completed:</span>{" "}
                                        {selectedMigration.completionTime
                                          ? formatDate(selectedMigration.completionTime)
                                          : "N/A"}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                {selectedMigration.sourceExecId && (
                                  <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                      <h4 className="font-semibold text-slate-700">Source</h4>
                                      <div className="bg-blue-50 p-3 rounded-lg">
                                        <p className="text-sm font-mono text-blue-800">
                                          {selectedMigration.sourceExecId}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="space-y-2">
                                      <h4 className="font-semibold text-slate-700">Destination</h4>
                                      <div className="bg-green-50 p-3 rounded-lg">
                                        <p className="text-sm font-mono text-green-800">
                                          {selectedMigration.destinationExecId}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {(selectedMigration.recordsMigrated !== undefined ||
                                  selectedMigration.filesMigrated !== undefined) && (
                                  <div className="grid grid-cols-3 gap-4">
                                    {selectedMigration.recordsMigrated !== undefined && (
                                      <div className="text-center p-4 bg-purple-50 rounded-lg">
                                        <h4 className="font-semibold mb-2 text-purple-700">Records Migrated</h4>
                                        <p className="text-2xl font-bold text-purple-800">
                                          {selectedMigration.recordsMigrated.toLocaleString()}
                                        </p>
                                      </div>
                                    )}
                                    {selectedMigration.filesMigrated !== undefined && (
                                      <div className="text-center p-4 bg-orange-50 rounded-lg">
                                        <h4 className="font-semibold mb-2 text-orange-700">Files Migrated</h4>
                                        <p className="text-2xl font-bold text-orange-800">
                                          {selectedMigration.filesMigrated.toLocaleString()}
                                        </p>
                                      </div>
                                    )}
                                    {selectedMigration.dataTransferred && (
                                      <div className="text-center p-4 bg-indigo-50 rounded-lg">
                                        <h4 className="font-semibold mb-2 text-indigo-700">Data Transferred</h4>
                                        <p className="text-2xl font-bold text-indigo-800">
                                          {selectedMigration.dataTransferred}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {selectedMigration.error && (
                                  <div className="space-y-2">
                                    <h4 className="font-semibold text-red-700">Error Details</h4>
                                    <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                                      <p className="text-sm text-red-800">{selectedMigration.error}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        {/* Removed download button and icon */}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteMigration(migration.id)}
                          className="hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
