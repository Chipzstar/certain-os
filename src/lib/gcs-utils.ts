import { Storage } from "@google-cloud/storage";
import { logger } from "better-auth";
import { env } from "~/env";

interface ServiceAccountCredentials {
  type: string;
  project_id: string;
  private_key_id: string;
  private_key: string;
  client_email: string;
  client_id: string;
  auth_uri: string;
  token_uri: string;
  auth_provider_x509_cert_url: string;
  client_x509_cert_url: string;
  universe_domain: string;
}

/**
 * GCS Utility for generating signed URLs for report downloads
 * 
 * This utility handles secure temporary access to reports stored in Google Cloud Storage.
 * Signed URLs expire after 15 minutes for security.
 */

// Initialize GCS client
// In production, this should use service account credentials from environment
let storage: Storage | null = null;

function getStorageClient(): Storage {
  if (!storage) {
    // Check if we have GCP credentials configured
    if (env.GCP_SERVICE_ACCOUNT_KEY) {
      // Parse service account key from environment variable
      const credentials = env.GCP_SERVICE_ACCOUNT_KEY as ServiceAccountCredentials;
      logger.debug("Using GCP service account credentials", credentials);
      storage = new Storage({
        credentials,
        projectId: credentials.project_id,
      });
    } else {
      // Use default credentials (e.g., from GOOGLE_APPLICATION_CREDENTIALS)
      storage = new Storage();
    }
  } else {
    throw new Error(
      "GCS credentials not configured. Set GOOGLE_APPLICATION_CREDENTIALS or GCP_SERVICE_ACCOUNT_KEY environment variable."
    );
  }
  return storage;
}

/**
 * Generate a signed URL for downloading a report from GCS
 * 
 * @param gcsPath - The full GCS path (e.g., "bucket-name/path/to/file.pdf")
 * @param expirationMinutes - How long the URL should be valid (default: 15 minutes)
 * @returns A signed URL that can be used to download the file
 */
export async function generateReportDownloadUrl(
  gcsPath: string,
  expirationMinutes = 15
): Promise<string> {
  try {
    const storageClient = getStorageClient();

    // Parse bucket and file path from gcsPath
    // Expected format: "bucket-name/path/to/file.pdf"
    const parts = gcsPath.split("/");
    const bucketName = parts[0];
    const filePath = parts.slice(1).join("/");

    if (!bucketName || !filePath) {
      throw new Error(`Invalid GCS path format: ${gcsPath}`);
    }

    const bucket = storageClient.bucket(bucketName);
    const file = bucket.file(filePath);

    // Check if file exists
    const [exists] = await file.exists();
    if (!exists) {
      throw new Error(`File not found in GCS: ${gcsPath}`);
    }

    // Generate signed URL
    const [url] = await file.getSignedUrl({
      version: "v4",
      action: "read",
      expires: Date.now() + expirationMinutes * 60 * 1000, // Convert minutes to milliseconds
    });

    return url;
  } catch (error) {
    console.error("Error generating signed URL:", error);
    throw new Error(`Failed to generate download URL: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Upload a report file to GCS
 * 
 * @param bucketName - The GCS bucket name
 * @param filePath - The path where the file should be stored in GCS
 * @param fileBuffer - The file contents as a buffer
 * @param contentType - The MIME type of the file
 * @returns The full GCS path of the uploaded file
 */
export async function uploadReportToGCS(
  bucketName: string,
  filePath: string,
  fileBuffer: Buffer,
  contentType: string
): Promise<string> {
  try {
    const storageClient = getStorageClient();
    const bucket = storageClient.bucket(bucketName);
    const file = bucket.file(filePath);

    await file.save(fileBuffer, {
      contentType,
      metadata: {
        cacheControl: "public, max-age=31536000", // Cache for 1 year
      },
    });

    return `${bucketName}/${filePath}`;
  } catch (error) {
    console.error("Error uploading to GCS:", error);
    throw new Error(`Failed to upload file to GCS: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Delete a report file from GCS
 * 
 * @param gcsPath - The full GCS path (e.g., "bucket-name/path/to/file.pdf")
 */
export async function deleteReportFromGCS(gcsPath: string): Promise<void> {
  try {
    const storageClient = getStorageClient();

    const parts = gcsPath.split("/");
    const bucketName = parts[0];
    const filePath = parts.slice(1).join("/");

    if (!bucketName || !filePath) {
      throw new Error(`Invalid GCS path format: ${gcsPath}`);
    }

    const bucket = storageClient.bucket(bucketName);
    const file = bucket.file(filePath);

    await file.delete();
  } catch (error) {
    console.error("Error deleting from GCS:", error);
    throw new Error(`Failed to delete file from GCS: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Get file metadata from GCS
 * 
 * @param gcsPath - The full GCS path
 * @returns File metadata including size and content type
 */
export async function getReportMetadata(gcsPath: string): Promise<{
  size: number;
  contentType: string;
  created: Date;
  updated: Date;
}> {
  try {
    const storageClient = getStorageClient();

    const parts = gcsPath.split("/");
    const bucketName = parts[0];
    const filePath = parts.slice(1).join("/");

    if (!bucketName || !filePath) {
      throw new Error(`Invalid GCS path format: ${gcsPath}`);
    }

    const bucket = storageClient.bucket(bucketName);
    const file = bucket.file(filePath);

    const [metadata] = await file.getMetadata();

    return {
      size: parseInt(metadata.size as string, 10),
      contentType: metadata.contentType as string,
      created: new Date(metadata.timeCreated as string),
      updated: new Date(metadata.updated as string),
    };
  } catch (error) {
    console.error("Error getting file metadata:", error);
    throw new Error(`Failed to get file metadata: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}


