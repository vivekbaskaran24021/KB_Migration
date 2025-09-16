"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { Database, Cloud, CheckCircle, Send, TestTube, Settings } from "lucide-react"
import { ENVIRONMENT_OPTIONS, getEnvironmentConfig } from "@/config/environments"

interface ConfigurationFormProps {
  onConfigSaved: () => void
}

export function ConfigurationForm({ onConfigSaved }: ConfigurationFormProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [validated, setValidated] = useState(false)
  const [migrationType, setMigrationType] = useState("")
  const [validationErrors, setValidationErrors] = useState({
    sourceTenantId: "",
    destTenantId: "",
    sourceExecutionId: "",
    destExecutionId: "",
    s3SourceJobId: "",
    s3DestJobId: "",
  })

  const [config, setConfig] = useState({
    source: {
      environment: "",
      tenantId: "",
    },
    destination: {
      environment: "",
      tenantId: "",
    },
    tables: {
      sourceJobId: "",
      destinationJobId: "",
    },
    s3: {
      sourceEnvironment: "",
      sourceTenantId: "",
      destinationEnvironment: "",
      destinationTenantId: "",
      sourceJobId: "",
      destinationJobId: "",
    },
  })

  const validateTenantId = (value: string): string => {
    if (!value) return ""
    const tenantIdRegex = /^\d{4}$/
    if (!tenantIdRegex.test(value)) {
      return "Tenant ID must be exactly 4 digits (e.g., 0001)"
    }
    return ""
  }

  const validateUUID = (value: string): string => {
    if (!value) return ""
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(value)) {
      return "Must be a valid UUID format (e.g., b5709fd9-c69d-4942-8bc2-84688a1ccba3)"
    }
    return ""
  }

  const handleInputChange = (section: string, field: string, value: string) => {
    setConfig((prev) => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value,
      },
    }))

    // Clear and set validation errors
    let errorKey = ""
    let errorMessage = ""

    if (section === "source" && field === "tenantId") {
      errorKey = "sourceTenantId"
      errorMessage = validateTenantId(value)
    } else if (section === "destination" && field === "tenantId") {
      errorKey = "destTenantId"
      errorMessage = validateTenantId(value)
    } else if (section === "tables" && field === "sourceJobId") {
      errorKey = "sourceExecutionId"
      errorMessage = validateUUID(value)
    } else if (section === "tables" && field === "destinationJobId") {
      errorKey = "destExecutionId"
      errorMessage = validateUUID(value)
    } else if (section === "s3" && field === "sourceJobId") {
      errorKey = "s3SourceJobId"
      errorMessage = validateUUID(value)
    } else if (section === "s3" && field === "destinationJobId") {
      errorKey = "s3DestJobId"
      errorMessage = validateUUID(value)
    }

    if (errorKey) {
      setValidationErrors((prev) => ({
        ...prev,
        [errorKey]: errorMessage,
      }))
    }
  }

  const hasValidationErrors = (): boolean => {
    return Object.values(validationErrors).some((error) => error !== "")
  }

  const generateConnectionPreview = (environment: string, tenantId: string) => {
    if (!environment || !tenantId) return null

    const envConfig = getEnvironmentConfig(environment)
    if (!envConfig) return null

    const host = envConfig.host || "localhost"
    const username = `${environment}${envConfig.userSuffix}`

    return `postgres://${username}:PASSWORD_FROM_ENV@${host}:5432/kb${tenantId}?schema=public`
  }

  const testConnection = async (type: "source" | "destination") => {
    setLoading(true)
    try {
      toast({
        title: "Connection Test",
        description: `${type} database connection test will be handled by FastAPI backend.`,
      })
    } catch (error) {
      toast({
        title: "Connection Error",
        description: "Failed to test database connection",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const validateConfiguration = async () => {
    if (hasValidationErrors()) {
      toast({
        title: "Validation Error",
        description: "Please fix all validation errors before validating.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      setValidated(true)
      toast({
        title: "Validation Successful",
        description: "All configurations are valid. You can now submit the migration.",
      })
    } catch (error) {
      toast({
        title: "Validation Failed",
        description: "Please check your configuration and try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const submitMigration = async () => {
    if (!validated) {
      toast({
        title: "Validation Required",
        description: "Please validate your configuration before submitting.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      toast({
        title: "Migration Submitted",
        description: "Migration job will be submitted via FastAPI backend.",
      })
      onConfigSaved()
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "Failed to submit migration job",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <Card className="border-2 border-indigo-100 bg-gradient-to-r from-indigo-50 to-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-xl">
            <Settings className="w-6 h-6 text-indigo-600" />
            Migration Type
          </CardTitle>
          <CardDescription className="text-base">Select the type of migration you want to perform</CardDescription>
        </CardHeader>
        <CardContent>
          <div>
            <Label htmlFor="migration-type" className="text-base font-medium">
              Migration Type
            </Label>
            <Select
              value={migrationType}
              onValueChange={(value) => {
                setMigrationType(value)
                setValidated(false)
              }}
            >
              <SelectTrigger className="mt-2 h-12 text-base">
                <SelectValue placeholder="Select migration type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kb">KB Migration</SelectItem>
                <SelectItem value="s3">S3 Migration</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {migrationType === "kb" && (
        <>
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-xl">
                <Database className="w-6 h-6 text-blue-600" />
                Source Database
              </CardTitle>
              <CardDescription className="text-base">
                Configure the source database environment and tenant
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="source-environment" className="text-base font-medium">
                    Environment
                  </Label>
                  <Select
                    value={config.source.environment}
                    onValueChange={(value) => {
                      handleInputChange("source", "environment", value)
                      setValidated(false)
                    }}
                  >
                    <SelectTrigger className="mt-2 h-12">
                      <SelectValue placeholder="Select environment" />
                    </SelectTrigger>
                    <SelectContent>
                      {ENVIRONMENT_OPTIONS.map((env) => (
                        <SelectItem key={env.value} value={env.value}>
                          {env.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="source-tenant-id" className="text-base font-medium">
                    Tenant ID
                  </Label>
                  <Input
                    id="source-tenant-id"
                    value={config.source.tenantId}
                    onChange={(e) => {
                      handleInputChange("source", "tenantId", e.target.value)
                      setValidated(false)
                    }}
                    placeholder="e.g., 0001"
                    className={`mt-2 h-12 ${validationErrors.sourceTenantId ? "border-red-500" : ""}`}
                  />
                  {validationErrors.sourceTenantId && (
                    <p className="text-sm text-red-500 mt-2">{validationErrors.sourceTenantId}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-xl">
                <Database className="w-6 h-6 text-green-600" />
                Destination Database
              </CardTitle>
              <CardDescription className="text-base">
                Configure the destination database environment and tenant
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="dest-environment" className="text-base font-medium">
                    Environment
                  </Label>
                  <Select
                    value={config.destination.environment}
                    onValueChange={(value) => {
                      handleInputChange("destination", "environment", value)
                      setValidated(false)
                    }}
                  >
                    <SelectTrigger className="mt-2 h-12">
                      <SelectValue placeholder="Select environment" />
                    </SelectTrigger>
                    <SelectContent>
                      {ENVIRONMENT_OPTIONS.map((env) => (
                        <SelectItem key={env.value} value={env.value}>
                          {env.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="dest-tenant-id" className="text-base font-medium">
                    Tenant ID
                  </Label>
                  <Input
                    id="dest-tenant-id"
                    value={config.destination.tenantId}
                    onChange={(e) => {
                      handleInputChange("destination", "tenantId", e.target.value)
                      setValidated(false)
                    }}
                    placeholder="e.g., 0001"
                    className={`mt-2 h-12 ${validationErrors.destTenantId ? "border-red-500" : ""}`}
                  />
                  {validationErrors.destTenantId && (
                    <p className="text-sm text-red-500 mt-2">{validationErrors.destTenantId}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-xl">
                <Database className="w-6 h-6 text-purple-600" />
                Migration Table Info
              </CardTitle>
              <CardDescription className="text-base">
                Specify the execution IDs for source and destination table construction
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="source-execution-id" className="text-base font-medium">
                    Source Execution ID
                  </Label>
                  <Input
                    id="source-execution-id"
                    value={config.tables?.sourceJobId || ""}
                    onChange={(e) => {
                      handleInputChange("tables", "sourceJobId", e.target.value)
                      setValidated(false)
                    }}
                    placeholder="e.g., b5709fd9-c69d-4942-8bc2-84688a1ccba3"
                    className={`mt-2 h-12 ${validationErrors.sourceExecutionId ? "border-red-500" : ""}`}
                  />
                  {validationErrors.sourceExecutionId && (
                    <p className="text-sm text-red-500 mt-2">{validationErrors.sourceExecutionId}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="destination-execution-id" className="text-base font-medium">
                    Destination Execution ID
                  </Label>
                  <Input
                    id="destination-execution-id"
                    value={config.tables?.destinationJobId || ""}
                    onChange={(e) => {
                      handleInputChange("tables", "destinationJobId", e.target.value)
                      setValidated(false)
                    }}
                    placeholder="e.g., b5709fd9-c69d-4942-8bc2-84688a1ccba3"
                    className={`mt-2 h-12 ${validationErrors.destExecutionId ? "border-red-500" : ""}`}
                  />
                  {validationErrors.destExecutionId && (
                    <p className="text-sm text-red-500 mt-2">{validationErrors.destExecutionId}</p>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-lg border">
                <strong className="text-slate-700">Table Names Preview:</strong>
                <div className="mt-3 space-y-2">
                  {config.tables?.sourceJobId ? (
                    <div>
                      <div className="font-medium text-slate-600">Source Tables:</div>
                      <code className="text-sm block ml-4 text-blue-600">• {config.tables.sourceJobId}_embedding</code>
                      <code className="text-sm block ml-4 text-blue-600">• {config.tables.sourceJobId}_collection</code>
                    </div>
                  ) : (
                    <span className="text-slate-400">Enter source execution ID to see table names</span>
                  )}

                  {config.tables?.destinationJobId ? (
                    <div className="mt-2">
                      <div className="font-medium text-slate-600">Destination Tables:</div>
                      <code className="text-sm block ml-4 text-green-600">
                        • {config.tables.destinationJobId}_embedding
                      </code>
                      <code className="text-sm block ml-4 text-green-600">
                        • {config.tables.destinationJobId}_collection
                      </code>
                    </div>
                  ) : (
                    <span className="text-slate-400 block mt-2">Enter destination execution ID to see table names</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {migrationType === "s3" && (
        <Card className="border-l-4 border-l-orange-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <Cloud className="w-6 h-6 text-orange-600" />
              S3 Configuration
            </CardTitle>
            <CardDescription className="text-base">Configure S3 settings for media file migration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Source S3 Configuration */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700 border-b pb-2">Source S3 Configuration</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="s3-source-environment" className="text-base font-medium">
                    Source Environment
                  </Label>
                  <Select
                    value={config.s3.sourceEnvironment}
                    onValueChange={(value) => {
                      handleInputChange("s3", "sourceEnvironment", value)
                      setValidated(false)
                    }}
                  >
                    <SelectTrigger className="mt-2 h-12">
                      <SelectValue placeholder="Select environment" />
                    </SelectTrigger>
                    <SelectContent>
                      {ENVIRONMENT_OPTIONS.map((env) => (
                        <SelectItem key={env.value} value={env.value}>
                          {env.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="s3-source-tenant-id" className="text-base font-medium">
                    Source Tenant ID
                  </Label>
                  <Input
                    id="s3-source-tenant-id"
                    value={config.s3.sourceTenantId}
                    onChange={(e) => {
                      handleInputChange("s3", "sourceTenantId", e.target.value)
                      setValidated(false)
                    }}
                    placeholder="e.g., 0001"
                    className="mt-2 h-12"
                  />
                </div>
              </div>
            </div>

            {/* Destination S3 Configuration */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700 border-b pb-2">Destination S3 Configuration</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="s3-dest-environment" className="text-base font-medium">
                    Destination Environment
                  </Label>
                  <Select
                    value={config.s3.destinationEnvironment}
                    onValueChange={(value) => {
                      handleInputChange("s3", "destinationEnvironment", value)
                      setValidated(false)
                    }}
                  >
                    <SelectTrigger className="mt-2 h-12">
                      <SelectValue placeholder="Select environment" />
                    </SelectTrigger>
                    <SelectContent>
                      {ENVIRONMENT_OPTIONS.map((env) => (
                        <SelectItem key={env.value} value={env.value}>
                          {env.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="s3-dest-tenant-id" className="text-base font-medium">
                    Destination Tenant ID
                  </Label>
                  <Input
                    id="s3-dest-tenant-id"
                    value={config.s3.destinationTenantId}
                    onChange={(e) => {
                      handleInputChange("s3", "destinationTenantId", e.target.value)
                      setValidated(false)
                    }}
                    placeholder="e.g., 0001"
                    className="mt-2 h-12"
                  />
                </div>
              </div>
            </div>

            {/* Job IDs */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700 border-b pb-2">Job Configuration</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="s3-source-job-id" className="text-base font-medium">
                    Source Job ID
                  </Label>
                  <Input
                    id="s3-source-job-id"
                    value={config.s3.sourceJobId}
                    onChange={(e) => {
                      handleInputChange("s3", "sourceJobId", e.target.value)
                      setValidated(false)
                    }}
                    placeholder="e.g., b5709fd9-c69d-4942-8bc2-84688a1ccba3"
                    className={`mt-2 h-12 ${validationErrors.s3SourceJobId ? "border-red-500" : ""}`}
                  />
                  {validationErrors.s3SourceJobId && (
                    <p className="text-sm text-red-500 mt-2">{validationErrors.s3SourceJobId}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="s3-dest-job-id" className="text-base font-medium">
                    Destination Job ID
                  </Label>
                  <Input
                    id="s3-dest-job-id"
                    value={config.s3.destinationJobId}
                    onChange={(e) => {
                      handleInputChange("s3", "destinationJobId", e.target.value)
                      setValidated(false)
                    }}
                    placeholder="e.g., b5709fd9-c69d-4942-8bc2-84688a1ccba3"
                    className={`mt-2 h-12 ${validationErrors.s3DestJobId ? "border-red-500" : ""}`}
                  />
                  {validationErrors.s3DestJobId && (
                    <p className="text-sm text-red-500 mt-2">{validationErrors.s3DestJobId}</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Separator className="my-8" />

      <div className="flex justify-end gap-4">
        <Button
          onClick={validateConfiguration}
          disabled={loading || !migrationType || hasValidationErrors()}
          size="lg"
          variant="outline"
          className="px-8 bg-transparent"
        >
          <TestTube className="w-4 h-4 mr-2" />
          Validate
        </Button>
        <Button
          onClick={submitMigration}
          disabled={loading || !validated}
          size="lg"
          className="px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
        >
          {validated ? (
            <>
              <Send className="w-4 h-4 mr-2" />
              Submit Migration
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4 mr-2" />
              Validate First
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
