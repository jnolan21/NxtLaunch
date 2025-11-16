
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextResponse } from "next/server";
import { s3 } from "@/config/awsClients";
import { PutObjectCommand } from "@aws-sdk/client-s3";

// This function handles POST requests to /api/s3/presign
export async function POST(req) {
  // Parse JSON body from the request
  const { fileName, fileType, userId } = await req.json();

  // Generate a unique key (path) for this file in the S3 bucket
  // Ex. "uploads/jnolan21/1700000000000-myresume.pdf"
  const Key = `uploads/${userId}/${Date.now()}-${fileName}`;

  // Create a command to put an object (file) into S3
  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET,  // S3 bucket name
    Key,                            // Path inside the bucket
    ContentType: fileType,          // File type
    ACL: "private",                 // File is private by default
  });

  // Generate a signed URL that will expire in 300 seconds = 5 minutes
  // This signed URL lets our user upload directly to S3!
  const url = await getSignedUrl(s3, command, { expiresIn: 300 });

  // Return the signed URL and the S3 key to the frontend
  return NextResponse.json({ url, key: Key });
}