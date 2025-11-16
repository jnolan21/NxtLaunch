// src/config/amplifyConfig.js
"use client";

/* 
  AWS Amplify allows our frontend to talk directly to AWS services.
  Here, we only configure S3 storage. 
  Auth is not used because we're handling authentication manually via DynamoDB.
*/

const awsExports = {
  Storage: {
    bucket: "nxtlaunch-user-files", // Our S3 bucket name
    region: "us-east-2",            // Our bucket region
    level: "private",                // Files are private by default
  },
};

export default awsExports;
