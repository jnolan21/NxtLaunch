import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({
  region: "us-east-2",
});

const dynamo = DynamoDBDocumentClient.from(client);

const TABLE_NAME = "Users";

async function backfillEmailAndUsernameLower() {
  let lastKey = undefined;
  let updatedCount = 0;

  do {
    const scanRes = await dynamo.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        ExclusiveStartKey: lastKey,
      })
    );

    for (const user of scanRes.Items ?? []) {
      if (!user?.userId) {
        console.warn("Skipping item with no userId:", user);
        continue;
      }

      const expectedEmailLower = user.email?.toLowerCase() ?? null;
      const expectedUsernameLower = user.username?.toLowerCase() ?? null;

      const needsUpdate =
        user.emailLowerCase !== expectedEmailLower ||
        user.usernameLowerCase !== expectedUsernameLower;

      if (needsUpdate) {
        await dynamo.send(
          new UpdateCommand({
            TableName: TABLE_NAME,
            Key: { userId: user.userId },
            UpdateExpression:
              "SET emailLowerCase = :e, usernameLowerCase = :u",
            ExpressionAttributeValues: {
              ":e": expectedEmailLower,
              ":u": expectedUsernameLower,
            },
          })
        );

        updatedCount++;
        console.log(`Updated user ${user.userId}`);
      }
    }

    lastKey = scanRes.LastEvaluatedKey;
  } while (lastKey);

  console.log(`** Backfill complete. Updated ${updatedCount} users. **`);
}

backfillEmailAndUsernameLower().catch((err) => {
  console.error("** Backfill failed **:", err);
});
