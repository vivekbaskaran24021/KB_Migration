"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import { Search, Copy, Eye } from "lucide-react"

interface QueryResult {
  embedding_id: string
  collection_id: string
  embedding: number[]
  metadata: any
  content: string
  created_at: string
}

export function QueryPanel() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [embeddingId, setEmbeddingId] = useState("")
  const [results, setResults] = useState<QueryResult[]>([])
  const [selectedResult, setSelectedResult] = useState<QueryResult | null>(null)

  const queryByEmbeddingId = async () => {
    if (!embeddingId.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter an embedding ID to search",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      toast({
        title: "Query Submitted",
        description: "Embedding query will be handled by FastAPI backend",
      })
      setResults([])
    } catch (error) {
      toast({
        title: "Query Error",
        description: "Failed to query embedding data",
        variant: "destructive",
      })
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied",
      description: "Text copied to clipboard",
    })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-green-600" />
            Query by Embedding ID
          </CardTitle>
          <CardDescription>Search for embedding records and their associated collection UUIDs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="embedding-id-search">Embedding ID</Label>
              <Input
                id="embedding-id-search"
                value={embeddingId}
                onChange={(e) => setEmbeddingId(e.target.value)}
                placeholder="Enter embedding ID to search"
                onKeyPress={(e) => e.key === "Enter" && queryByEmbeddingId()}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={queryByEmbeddingId} disabled={loading}>
                <Search className="w-4 h-4 mr-2" />
                {loading ? "Searching..." : "Search"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Query Results</CardTitle>
            <CardDescription>Found {results.length} matching records</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Embedding ID</TableHead>
                  <TableHead>Collection ID</TableHead>
                  <TableHead>Content Preview</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-mono text-sm">
                      <div className="flex items-center gap-2">
                        {result.embedding_id.substring(0, 8)}...
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(result.embedding_id)}>
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      <div className="flex items-center gap-2">
                        {result.collection_id.substring(0, 8)}...
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(result.collection_id)}>
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{result.content?.substring(0, 50)}...</TableCell>
                    <TableCell>{new Date(result.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedResult(result)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {selectedResult && (
        <Card>
          <CardHeader>
            <CardTitle>Record Details</CardTitle>
            <CardDescription>Complete information for selected embedding record</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Embedding ID</Label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="bg-gray-100 px-2 py-1 rounded text-sm flex-1">{selectedResult.embedding_id}</code>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(selectedResult.embedding_id)}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div>
                <Label>Collection ID</Label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="bg-gray-100 px-2 py-1 rounded text-sm flex-1">{selectedResult.collection_id}</code>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(selectedResult.collection_id)}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div>
              <Label>Content</Label>
              <div className="mt-1 p-3 bg-gray-50 rounded border max-h-32 overflow-y-auto">
                <pre className="text-sm whitespace-pre-wrap">{selectedResult.content}</pre>
              </div>
            </div>

            <div>
              <Label>Metadata</Label>
              <div className="mt-1 p-3 bg-gray-50 rounded border max-h-32 overflow-y-auto">
                <pre className="text-sm">{JSON.stringify(selectedResult.metadata, null, 2)}</pre>
              </div>
            </div>

            <div>
              <Label>Embedding Vector (first 10 dimensions)</Label>
              <div className="mt-1 p-3 bg-gray-50 rounded border">
                <code className="text-sm">[{selectedResult.embedding.slice(0, 10).join(", ")}...]</code>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
