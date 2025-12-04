import { dynamo } from "@/config/awsClients";
import { QueryCommand, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import validation from "@/data/validation.js";
import { v4 as uuid } from "uuid";

const discussionTable = "DiscussionHub";

let exportedMethods = {
  async createDiscussion({ title, content, authorId }) {
    title = validation.checkTitleName(title);
    content = validation.checkString(content, "Content");
    authorId = validation.checkId(authorId);

    try {
      const discussionId = uuid();
      const now = new Date().toISOString();

      // Item to insert in DynamoDB
      const item = {
        PK: "DISCUSSIONS",
        SK: `DISCUSSION#${discussionId}`,
        discussionId,
        title,
        content,
        authorId,
        createdAt: now,
        updatedAt: now,
      };

      // Insert into DynamoDB
      await dynamo.send(
        new PutCommand({
          TableName: discussionTable,
          Item: item,
        })
      );

      return item;
    } catch (e) {
      console.error("createDiscussion error:", e);
      throw new Error("Could not create discussion at this time.");
    }
  },

  async getAllDiscussions() {
    try {
      // Query all discussions using PK = "DISCUSSIONS"
      const results = await dynamo.send(
        new QueryCommand({
          TableName: discussionTable,
          KeyConditionExpression: "PK = :pk",
          ExpressionAttributeValues: {
            ":pk": "DISCUSSIONS",
          },
        })
      );

      return results.Items || [];
    } catch (e) {
      console.error("getAllDiscussion error:", e);
      throw new Error("Could not fetch discussions at this time.");
    }
  },

  async getDiscussionById(id) {
    id = validation.checkId(id);

    try {
      // Get specific discussion using PK+SK
      const result = await dynamo.send(
        new GetCommand({
          TableName: discussionTable,
          Key: {
            PK: "DISCUSSIONS",
            SK: `DISCUSSION#${id}`,
          },
        })
      );

      return result.Item || null;
    } catch (e) {
      console.error("getDiscussionById error:", e);
      throw new Error(`Could not fetch discussion with ID: ${id}`);
    }
  },

  async createReply({ parentId, discussionId, content, authorId, depth = 0 }) {
    parentId = validation.checkId(parentId);
    discussionId = validation.checkId(discussionId);
    content = validation.checkString(content, "Content");
    authorId = validation.checkId(authorId);

    try {
      const replyId = uuid();
      const now = new Date().toISOString();

      const item = {
        PK: `DISCUSSION#${discussionId}`, 
        SK: `REPLY#${now}#${replyId}`, 
        replyId,
        discussionId,
        parentId,
        content,
        authorId,
        createdAt: now,
        updatedAt: now,
        depth: depth + 1 || 0, 
      };

      await dynamo.send(
        new PutCommand({
          TableName: discussionTable,
          Item: item,
        })
      );

      return item;
    } catch (e) {
      console.error("createReply error:", e);
      throw new Error("Could not create reply at this time.");
    }
  },

  async getRepliesByDiscussionId(discussionId) {
    discussionId = validation.checkId(discussionId);

    try {
      const results = await dynamo.send(
        new QueryCommand({
          TableName: discussionTable,
          KeyConditionExpression: "PK = :pk",
          ExpressionAttributeValues: {
            ":pk": `DISCUSSION#${discussionId}`,
          },
        })
      );

      return results.Items || [];
    } catch (e) {
      console.error("getRepliesByDiscussionId error:", e);
      throw new Error(
        `Could not fetch replies for discussion with ID: ${discussionId}`
      );
    }
  },

};

export default exportedMethods;
