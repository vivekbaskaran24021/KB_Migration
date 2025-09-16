import AWS from "aws-sdk"

interface S3Config {
  accessKeyId: string
  secretAccessKey: string
  region: string
}

interface MigrationProgress {
  totalFiles: number
  migratedFiles: number
  totalSize: number
  migratedSize: number
  currentFile?: string
  errors: string[]
}

export class S3MigrationService {
  private s3: AWS.S3
  private config: S3Config

  constructor(config: S3Config) {
    this.config = config
    this.s3 = new AWS.S3({
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
      region: config.region,
    })
  }

  async migrateMediaFiles(
    sourceJobId: string,
    destinationJobId: string,
    sourceBucket: string,
    destinationBucket: string,
    onProgress?: (progress: MigrationProgress) => void,
  ): Promise<MigrationProgress> {
    const sourcePrefix = `${sourceJobId}/media/`
    const destinationPrefix = `${destinationJobId}/media/`

    const progress: MigrationProgress = {
      totalFiles: 0,
      migratedFiles: 0,
      totalSize: 0,
      migratedSize: 0,
      errors: [],
    }

    try {
      // List all files in source directory
      const sourceFiles = await this.listFiles(sourceBucket, sourcePrefix)
      progress.totalFiles = sourceFiles.length
      progress.totalSize = sourceFiles.reduce((sum, file) => sum + (file.Size || 0), 0)

      // Migrate each file
      for (const file of sourceFiles) {
        if (!file.Key) continue

        try {
          progress.currentFile = file.Key
          onProgress?.(progress)

          const destinationKey = file.Key.replace(sourcePrefix, destinationPrefix)

          await this.copyFile(sourceBucket, file.Key, destinationBucket, destinationKey)

          progress.migratedFiles++
          progress.migratedSize += file.Size || 0
          onProgress?.(progress)
        } catch (error) {
          const errorMessage = `Failed to migrate ${file.Key}: ${error instanceof Error ? error.message : "Unknown error"}`
          progress.errors.push(errorMessage)
          console.error(errorMessage)
        }
      }

      return progress
    } catch (error) {
      const errorMessage = `Migration failed: ${error instanceof Error ? error.message : "Unknown error"}`
      progress.errors.push(errorMessage)
      throw new Error(errorMessage)
    }
  }

  private async listFiles(bucket: string, prefix: string): Promise<AWS.S3.Object[]> {
    const files: AWS.S3.Object[] = []
    let continuationToken: string | undefined

    do {
      const params: AWS.S3.ListObjectsV2Request = {
        Bucket: bucket,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      }

      const response = await this.s3.listObjectsV2(params).promise()

      if (response.Contents) {
        files.push(...response.Contents)
      }

      continuationToken = response.NextContinuationToken
    } while (continuationToken)

    return files
  }

  private async copyFile(
    sourceBucket: string,
    sourceKey: string,
    destinationBucket: string,
    destinationKey: string,
  ): Promise<void> {
    const copyParams: AWS.S3.CopyObjectRequest = {
      Bucket: destinationBucket,
      CopySource: `${sourceBucket}/${sourceKey}`,
      Key: destinationKey,
    }

    await this.s3.copyObject(copyParams).promise()
  }

  async verifyMigration(
    sourceJobId: string,
    destinationJobId: string,
    sourceBucket: string,
    destinationBucket: string,
  ): Promise<{ success: boolean; missingFiles: string[]; errors: string[] }> {
    const sourcePrefix = `${sourceJobId}/media/`
    const destinationPrefix = `${destinationJobId}/media/`

    const result = {
      success: true,
      missingFiles: [] as string[],
      errors: [] as string[],
    }

    try {
      const sourceFiles = await this.listFiles(sourceBucket, sourcePrefix)
      const destinationFiles = await this.listFiles(destinationBucket, destinationPrefix)

      const destinationKeys = new Set(
        destinationFiles.map((file) => file.Key?.replace(destinationPrefix, sourcePrefix)).filter(Boolean),
      )

      for (const sourceFile of sourceFiles) {
        if (!sourceFile.Key) continue

        if (!destinationKeys.has(sourceFile.Key)) {
          result.missingFiles.push(sourceFile.Key)
          result.success = false
        }
      }
    } catch (error) {
      const errorMessage = `Verification failed: ${error instanceof Error ? error.message : "Unknown error"}`
      result.errors.push(errorMessage)
      result.success = false
    }

    return result
  }
}
