"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import { Upload, FileText, CheckCircle, AlertCircle } from "lucide-react"

interface UploadResult {
  success: boolean
  recordsProcessed?: number
  recordsInserted?: number
  recordsUpdated?: number
  errors?: string[]
  filename?: string
}

export function CsvUploadPanel() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null)
  const [dragActive, setDragActive] = useState(false)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      validateAndSetFile(file)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const file = e.dataTransfer.files?.[0]
    if (file) {
      validateAndSetFile(file)
    }
  }

  const validateAndSetFile = (file: File) => {
    // Validate file type
    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast({
        title: "Invalid File Type",
        description: "Please select a CSV file",
        variant: "destructive",
      })
      return
    }

    // Validate file size (max 100MB)
    if (file.size > 100 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please select a file smaller than 100MB",
        variant: "destructive",
      })
      return
    }

    setSelectedFile(file)
    setUploadResult(null)
    toast({
      title: "File Selected",
      description: `Selected ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`,
    })
  }

  const uploadCsvToDemo = async () => {
    if (!selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select a CSV file to upload",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append("csvFile", selectedFile)

      // Create progress tracking
      const xhr = new XMLHttpRequest()

      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100)
          setUploadProgress(progress)
        }
      })

      const uploadPromise = new Promise<UploadResult>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status === 200) {
            resolve(JSON.parse(xhr.responseText))
          } else {
            reject(new Error(`Upload failed with status ${xhr.status}`))
          }
        }
        xhr.onerror = () => reject(new Error("Upload failed"))
      })

      xhr.open("POST", "/api/upload-csv-to-demo")
      xhr.send(formData)

      const result = await uploadPromise

      if (result.success) {
        setUploadResult(result)
        toast({
          title: "Upload Successful",
          description: `Processed ${result.recordsProcessed} records. Inserted: ${result.recordsInserted}, Updated: ${result.recordsUpdated}`,
        })
      } else {
        toast({
          title: "Upload Failed",
          description: "Failed to process CSV file",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Upload Error",
        description: error instanceof Error ? error.message : "Failed to upload CSV file",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setUploadProgress(0)
    }
  }

  const removeFile = () => {
    setSelectedFile(null)
    setUploadResult(null)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-green-600" />
            CSV Upload to Demo DB
          </CardTitle>
          <CardDescription>Upload a CSV file containing embedding data to migrate to the demo database</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* File Upload Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive
                ? "border-blue-500 bg-blue-50"
                : selectedFile
                  ? "border-green-500 bg-green-50"
                  : "border-gray-300 hover:border-gray-400"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {selectedFile ? (
              <div className="space-y-4">
                <FileText className="w-12 h-12 mx-auto text-green-600" />
                <div>
                  <h3 className="font-medium text-green-800">{selectedFile.name}</h3>
                  <p className="text-sm text-green-600">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <div className="flex gap-2 justify-center">
                  <Button onClick={uploadCsvToDemo} disabled={loading}>
                    {loading ? "Uploading..." : "Upload to Demo DB"}
                  </Button>
                  <Button onClick={removeFile} variant="outline" disabled={loading}>
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <Upload className="w-12 h-12 mx-auto text-gray-400" />
                <div>
                  <h3 className="font-medium">Drop your CSV file here</h3>
                  <p className="text-sm text-gray-500">or click to browse</p>
                </div>
                <div>
                  <Label htmlFor="csv-upload" className="cursor-pointer">
                    <Input id="csv-upload" type="file" accept=".csv" onChange={handleFileSelect} className="hidden" />
                    <Button variant="outline" className="pointer-events-none bg-transparent">
                      Select CSV File
                    </Button>
                  </Label>
                </div>
                <p className="text-xs text-gray-400">Maximum file size: 100MB</p>
              </div>
            )}
          </div>

          {/* Upload Progress */}
          {loading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Upload Progress</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          )}

          {/* Upload Result */}
          {uploadResult && (
            <Alert variant={uploadResult.success ? "default" : "destructive"}>
              {uploadResult.success ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <AlertDescription>
                {uploadResult.success ? (
                  <div className="space-y-2">
                    <p className="font-medium">Upload completed successfully!</p>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Records Processed:</span>
                        <br />
                        {uploadResult.recordsProcessed}
                      </div>
                      <div>
                        <span className="font-medium">Records Inserted:</span>
                        <br />
                        {uploadResult.recordsInserted}
                      </div>
                      <div>
                        <span className="font-medium">Records Updated:</span>
                        <br />
                        {uploadResult.recordsUpdated}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="font-medium">Upload failed</p>
                    {uploadResult.errors && uploadResult.errors.length > 0 && (
                      <ul className="mt-2 text-sm list-disc list-inside">
                        {uploadResult.errors.map((error, index) => (
                          <li key={index}>{error}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* CSV Format Information */}
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-blue-800">Expected CSV Format</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-xs text-blue-700 space-y-2">
                <p className="font-medium">Required columns:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>
                    <code>ID</code> - Unique identifier of the embedding record
                  </li>
                  <li>
                    <code>collection_id</code> - UUID of the associated collection
                  </li>
                  <li>
                    <code>embedding</code> - Vector array (e.g., [0.1, 0.2, 0.3, ...])
                  </li>
                  <li>
                    <code>documents</code> - Document content or text data
                  </li>
                  <li>
                    <code>cmetadata</code> - JSON object with additional metadata
                  </li>
                </ul>
                <p className="mt-2 text-blue-600">
                  <strong>Note:</strong> The system will automatically handle collection relationships and table
                  creation.
                </p>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  )
}
