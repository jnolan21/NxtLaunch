"use server";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextResponse } from "next/server";
import { s3 } from "@/config/awsClients";
import {DeleteObjectCommand} from "@aws-sdk/client-s3";



export async function POST(req) {
  const { key } = await req.json(); // S3 key to delete

  const command = new DeleteObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key
  });

  // Generate a signed URL for DELETE, expires in 5 minutes
  const url = await getSignedUrl(s3, command, { expiresIn: 300 });

  return NextResponse.json({ url });
}
