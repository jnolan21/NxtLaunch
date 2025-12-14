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

async function backfillIsAdmin() {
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

      if (user.isAdmin === undefined) {
        await dynamo.send(
          new UpdateCommand({
            TableName: TABLE_NAME,
            Key: { userId: user.userId },
            UpdateExpression: "SET isAdmin = :false",
            ExpressionAttributeValues: {
              ":false": false,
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

backfillIsAdmin().catch((err) => {
  console.error("** Backfill failed ** :", err);
});
