// src/config/awsClients.js

/* THIS EXPORTS AND CONFIGURES OUR BACKEND AWS SDK CLIENTS
    - Allows us to talk to AWS on the BACKEND
*/

import { S3Client } from "@aws-sdk/client-s3";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

// S3 client for presign/delete
export const s3 = new S3Client({ region: process.env.AWS_REGION });

// DynamoDB client
const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
export const dynamo = DynamoDBDocumentClient.from(dynamoClient);

