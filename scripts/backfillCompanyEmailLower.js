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

const TABLE_NAME = "Companies";

async function backfillCompanyEmailLower() {
  let lastKey = undefined;
  let updatedCount = 0;

  do {
    const scanRes = await dynamo.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        ExclusiveStartKey: lastKey,
      })
    );

    for (const company of scanRes.Items ?? []) {
      if (!company?.companyId) {
        console.warn("Skipping item with no companyId:", company);
        continue;
      }

      const expectedEmailLower = company.email?.toLowerCase() ?? null;

      if (company.emailLowerCase !== expectedEmailLower) {
        await dynamo.send(
          new UpdateCommand({
            TableName: TABLE_NAME,
            Key: { companyId: company.companyId },
            UpdateExpression: "SET emailLowerCase = :e",
            ExpressionAttributeValues: {
              ":e": expectedEmailLower,
            },
          })
        );

        updatedCount++;
        console.log(`Updated company ${company.companyId}`);
      }
    }

    lastKey = scanRes.LastEvaluatedKey;
  } while (lastKey);

  console.log(`** Backfill complete. Updated ${updatedCount} companies. **`);
}

backfillCompanyEmailLower().catch((err) => {
  console.error("** Backfill failed **:", err);
});
