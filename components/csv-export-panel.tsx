"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Download, FileText } from "lucide-react"

interface ExportResult {
  success: boolean
  filename?: string
  recordCount?: number
  downloadUrl?: string
  error?: string
}

export function CsvExportPanel() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [exportResult, setExportResult] = useState<ExportResult | null>(null)

  const exportToCsv = async () => {
    setLoading(true)
    try {
      toast({
        title: "Export Submitted",
        description: "CSV export will be handled by FastAPI backend",
      })
    } catch (error) {
      toast({
        title: "Export Error",
        description: "Failed to export embedding data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const downloadCsv = () => {
    if (exportResult?.downloadUrl) {
      const link = document.createElement("a")
      link.href = exportResult.downloadUrl
      link.download = exportResult.filename || "embeddings.csv"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            CSV Export Configuration
          </CardTitle>
          <CardDescription>
            Export all embedding table data (ID, collection_id, embedding, documents, cmetadata) with collection UUIDs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-center">
            <Button onClick={exportToCsv} disabled={loading} className="w-full max-w-md">
              <Download className="w-4 h-4 mr-2" />
              {loading ? "Exporting..." : "Export All Records to CSV"}
            </Button>
          </div>

          {exportResult && exportResult.success && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-green-800">Export Completed</h4>
                  <p className="text-sm text-green-600">
                    {exportResult.recordCount} records exported to {exportResult.filename}
                  </p>
                </div>
                <Button onClick={downloadCsv} variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
