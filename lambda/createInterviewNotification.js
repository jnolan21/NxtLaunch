import {
  DynamoDBClient,
  ScanCommand,
  GetItemCommand,
  PutItemCommand
} from "@aws-sdk/client-dynamodb";
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import { randomUUID } from "crypto";

const dynamo = new DynamoDBClient({});
const ses = new SESClient({});

const APPLICATIONS_TABLE = "applications";
const USERS_TABLE = "Users";
const NOTIFICATIONS_TABLE = "Notifications";
const FROM_EMAIL = "alupia2705@gmail.com"; // MUST be SES verified

function getESTNow() {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/New_York" })
  );
}

export const handler = async () => {
  const now = getESTNow();
  const start = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 15 * 60 * 1000);

  let lastEvaluatedKey;
  let processed = 0;

  do {
    const scanResult = await dynamo.send(
      new ScanCommand({
        TableName: APPLICATIONS_TABLE,
        FilterExpression: "attribute_exists(interview_date)",
        ExclusiveStartKey: lastEvaluatedKey,
      })
    );

    for (const item of scanResult.Items ?? []) {
      if (!item.interview_date?.S || !item.userId?.S || !item.company?.S) {
        continue;
      }

      const interviewTime = new Date(item.interview_date.S);

      if (interviewTime < start || interviewTime >= end) {
        continue;
      }

      const userId = item.userId.S;
      const company = item.company.S;

      const userResult = await dynamo.send(
        new GetItemCommand({
          TableName: USERS_TABLE,
          Key: { userId: { S: userId } },
        })
      );

      const email = userResult.Item?.email?.S;
      if (!email) continue;

      // Create notification
      await dynamo.send(
        new PutItemCommand({
          TableName: NOTIFICATIONS_TABLE,
          Item: {
            notificationId: { S: randomUUID() },
            userId: { S: userId },
            type: { S: "INTERVIEW_REMINDER" },
            title: { S: "Interview Tomorrow" },
            message: {
              S: `You have an interview with ${company} tomorrow at ${interviewTime.toLocaleTimeString()}`,
            },
            createdAt: { S: new Date().toISOString() },
            isRead: { BOOL: false },
          },
        })
      );

      try {
        await ses.send(
          new SendEmailCommand({
            Source: FROM_EMAIL,
            Destination: { ToAddresses: [email] },
            Message: {
              Subject: { Data: "Interview Reminder" },
              Body: {
                Text: {
                  Data: `Reminder: Your interview with ${company} is scheduled for ${interviewTime.toLocaleString()}.`,
                },
              },
            },
          })
        );
      } catch (error) {
        if (error.name === "MessageRejected") {
          console.warn(`Skipping email — address not verified: ${email}`);
        } else {
          throw error;
        }
      }

      processed++;
    }

    lastEvaluatedKey = scanResult.LastEvaluatedKey;
  } while (lastEvaluatedKey);

  console.log("Processed:", processed);

  return {
    success: true,
    notificationsSent: processed,
  };
};
