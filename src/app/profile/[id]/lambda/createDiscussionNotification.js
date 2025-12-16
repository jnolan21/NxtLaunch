//NOT USED BUT THIS IS OUR LAMBDA FILE INSIDE OF AWS LAMBDA FUNCTION

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";

const client = new DynamoDBClient({ region: "us-east-2" });

export const handler = async (event) => {
  console.log("Lambda invoked with event:", event);

  const { userId, discussionId, senderId, type, title, message } = event;

  if (!userId || !type || !title) {
    console.error("Missing required fields");
    return { success: false };
  }

  if (type === "REPLY" && !discussionId) {
    console.error("Discussion ID is required for DISCUSSION type");
    return { success: false };
  }

  if (type === "REPLY" && !senderId) {
    console.error("Sender ID is required for REPLY type");
    return { success: false };
  }



  const notification = {
    userId,                             // PK
    notificationId: randomUUID(),       // SK
    discussionId,
    senderId,
    type,
    title,
    message: message || "",
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  try {
    await client.send(
      new PutCommand({
        TableName: "Notifications",
        Item: notification,
      })
    );

    console.log("Notification created:", notification);
    return { success: true };
  } catch (err) {
    console.error("DynamoDB error:", err);
    return { success: false };
  }
};
