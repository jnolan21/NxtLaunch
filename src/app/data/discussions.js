import { dynamo } from "@/config/awsClients";
import {
  QueryCommand,
  GetCommand,
  PutCommand,
  DeleteCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import validation from "@/data/validation.js";
import { v4 as uuid } from "uuid";
import { DeleteResourcePolicyCommand } from "@aws-sdk/client-dynamodb";

const discussionTable = "DiscussionHub";

let exportedMethods = {
  async createDiscussion({
    title,
    content,
    authorId,
    tags = [],
    company = "",
  }) {
    title = validation.checkTitleName(title);
    content = validation.checkContent(content);
    authorId = validation.checkId(authorId);
    if (tags.length > 0) {
      tags = validation.checkTags(tags);
    }
    if (company !== "") {
      company = validation.checkCompanyName(company);
    }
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
        likeCount: 0,
        replyCount: 0,
        tags,
        company,
        views: 0,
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

  async editDiscussion({ discussionId, title, content, tags = [], company = "" }) {
    discussionId = validation.checkId(discussionId);
    if (title) {
      title = validation.checkTitleName(title);
    }
    if (content) {
      content = validation.checkContent(content);
    }
    if (tags.length > 0) {
      tags = validation.checkTags(tags);
    }
    if (company !== "" && company !== null) {
      company = validation.checkCompanyName(company);
    }

    try {
      const now = new Date().toISOString();

      let updateExpression = "SET updatedAt = :updatedAt";
      let expressionAttributeValues = {
        ":updatedAt": now,
      };

      if (title) {
        updateExpression += ", title = :title";
        expressionAttributeValues[":title"] = title;
      }
      if (content) {
        updateExpression += ", content = :content";
        expressionAttributeValues[":content"] = content;
      }
      if (tags.length > 0) {
        updateExpression += ", tags = :tags";
        expressionAttributeValues[":tags"] = tags;
      }

      if (company !== "") {
        updateExpression += ", company = :company";
        expressionAttributeValues[":company"] = company;
      }

      // Update item in DynamoDB
      await dynamo.send(
        new UpdateCommand({
          TableName: discussionTable,
          Key: {
            PK: "DISCUSSIONS",
            SK: `DISCUSSION#${discussionId}`,
          },
          UpdateExpression: updateExpression,
          ExpressionAttributeValues: expressionAttributeValues,
        })
      );

      // Return the updated discussion
      return await this.getDiscussionById(discussionId);
    } catch (e) {
      console.error("editDiscussion error:", e);
      throw new Error("Could not edit discussion at this time.");
    }
  },

  async deleteDiscussion(discussionId) {
    discussionId = validation.checkId(discussionId);

    try {
      // Delete the discussion item
      await dynamo.send(
        new DeleteCommand({
          TableName: discussionTable,
          Key: {
            PK: "DISCUSSIONS",
            SK: `DISCUSSION#${discussionId}`,
          },
        })
      );

      await this.deleteReplies(discussionId);

      return true;
    } catch (e) {
      console.error("deleteDiscussion error:", e);
      throw new Error("Could not delete discussion at this time.");
    }
  },

  async getReplyById(replyId, discussionId) {
    replyId = validation.checkId(replyId);
    discussionId = validation.checkId(discussionId);

    try {
      const result = await dynamo.send(
        new GetCommand({
          TableName: discussionTable,
          Key: {
            PK: `DISCUSSION#${discussionId}`,
            SK: `REPLY#${replyId}`,
          },
        })
      );

      return result.Item || null;
    } catch (e) {
      console.error("getReplyById error:", e);
      throw new Error(`Could not fetch reply with ID: ${replyId}`);
    }
  },

  async deleteReplies(discussionId) {
    discussionId = validation.checkId(discussionId);

    try {
      // Query for all replies associated with the discussion
      const replies = await this.getRepliesByDiscussionId(discussionId);

      // Delete each reply
      for (const reply of replies) {
        await dynamo.send(
          new DeleteCommand({
            TableName: discussionTable,
            Key: {
              PK: `DISCUSSION#${discussionId}`,
              SK: `REPLY#${reply.replyId}`,
            },
          })
        );
      }

      return true;
    } catch (e) {
      console.error("deleteReplies error:", e);
      throw new Error("Could not delete replies at this time.");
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
      //console.log("getAllDiscussions results:", results);

      return results.Items || [];
    } catch (e) {
      console.error("getAllDiscussion error:", e);
      throw new Error("Could not fetch discussions at this time.");
    }
  },

  getAllDiscussionsByUserId: async (userId) => {
    userId = validation.checkId(userId);

    try {
      const results = await dynamo.send(
        new QueryCommand({
          TableName: discussionTable,
          IndexName: "authorId-index",
          KeyConditionExpression: "authorId = :authorId",
          FilterExpression: "PK = :pk",
          ExpressionAttributeValues: {
            ":authorId": userId,
            ":pk": "DISCUSSIONS",
          },
        })
      );

      return results.Items || [];
    } catch (e) {
      console.error("getAllDiscussionsByUserId error:", e);
      throw new Error(
        `Could not fetch discussions for user with ID: ${userId}`
      );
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
    content = validation.checkReply(content, "Content");
    authorId = validation.checkId(authorId);

    try {
      const replyId = uuid();
      const now = new Date().toISOString();

      const item = {
        PK: `DISCUSSION#${discussionId}`,
        SK: `REPLY#${replyId}`,
        replyId,
        discussionId,
        parentId,
        content,
        authorId,
        createdAt: now,
        updatedAt: now,
        depth: depth + 1 || 0,
        likeCount: 0,
      };

      await dynamo.send(
        new PutCommand({
          TableName: discussionTable,
          Item: item,
        })
      );

      await dynamo.send(
        new UpdateCommand({
          TableName: discussionTable,
          Key: {
            PK: "DISCUSSIONS",
            SK: `DISCUSSION#${discussionId}`,
          },
          UpdateExpression:
            "SET replyCount = if_not_exists(replyCount, :start) + :inc",
          ExpressionAttributeValues: {
            ":inc": 1,
            ":start": 0,
          },
        })
      );

      return item;
    } catch (e) {
      console.error("createReply error:", e);
      throw new Error("Could not create reply at this time.");
    }
  },

  async updateReply(replyId, discussionId, updates) {
    replyId = validation.checkId(replyId);
    discussionId = validation.checkId(discussionId);

    try {
      const now = new Date().toISOString();

      let updateExpression = "SET updatedAt = :updatedAt";
      let expressionAttributeValues = {
        ":updatedAt": now,
      };

      if (updates.content) {
        updates.content = validation.checkReply(updates.content, "Content");
        updateExpression += ", content = :content";
        expressionAttributeValues[":content"] = updates.content;
      }

      await dynamo.send(
        new UpdateCommand({
          TableName: discussionTable,
          Key: {
            PK: `DISCUSSION#${discussionId}`,
            SK: `REPLY#${replyId}`,
          },
          UpdateExpression: updateExpression,
          ExpressionAttributeValues: expressionAttributeValues,
        })
      );

      return await this.getReplyById(replyId, discussionId);
    } catch (e) {
      console.error("updateReply error:", e);
      throw new Error("Could not update reply at this time.");
    }
  },

  async deleteReply(replyId, discussionId) {
    replyId = validation.checkId(replyId);
    discussionId = validation.checkId(discussionId);

    try {
      await dynamo.send(
        new DeleteCommand({
          TableName: discussionTable,
          Key: {
            PK: `DISCUSSION#${discussionId}`,
            SK: `REPLY#${replyId}`,
          },
        })
      );

      return true;
    } catch (e) {
      console.error("deleteReply error:", e);
      throw new Error("Could not delete reply at this time.");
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

  discussionLikedByUser: async (id, userId) => {
    id = validation.checkId(id);
    userId = validation.checkId(userId);
    if (!userId) return false;

    try {
      const result = await dynamo.send(
        new GetCommand({
          TableName: "DiscussionLikes",
          Key: {
            PK: `DISCUSSION#${id}`,
            SK: `LIKE#${userId}`,
          },
        })
      );

      return !!result.Item;
    } catch (e) {
      console.error("likedByUser error:", e);
      return false;
    }
  },

  replyLikedByUser: async (replyId, discussionId, userId) => {
    replyId = validation.checkId(replyId);
    discussionId = validation.checkId(discussionId);
    userId = validation.checkId(userId);
    if (!userId) return false;

    try {
      const result = await dynamo.send(
        new GetCommand({
          TableName: "DiscussionLikes",
          Key: {
            PK: `DISCUSSION#${discussionId}`,
            SK: `LIKE#${userId}#REPLY#${replyId}`,
          },
        })
      );

      return !!result.Item;
    } catch (e) {
      console.error("reply likedByUser error:", e);
      return false;
    }
  },

  createDiscussionLike: async (discussionId, userId) => {
    discussionId = validation.checkId(discussionId);
    userId = validation.checkId(userId);

    try {
      const now = new Date().toISOString();
      const item = {
        PK: `DISCUSSION#${discussionId}`,
        SK: `LIKE#${userId}`,
        userId,
        discussionId,
        createdAt: now,
      };

      await dynamo.send(
        new PutCommand({
          TableName: "DiscussionLikes",
          Item: item,
        })
      );

      await dynamo.send(
        new UpdateCommand({
          TableName: discussionTable,
          Key: {
            PK: `DISCUSSIONS`,
            SK: `DISCUSSION#${discussionId}`,
          },
          UpdateExpression:
            "SET likeCount = if_not_exists(likeCount, :start) + :inc",
          ExpressionAttributeValues: {
            ":inc": 1,
            ":start": 0,
          },
        })
      );

      return item;
    } catch (e) {
      console.error("createDiscussionLike error:", e);
      throw new Error("Could not create discussion like at this time.");
    }
  },

  createReplyLike: async (discussionId, replyId, userId) => {
    discussionId = validation.checkId(discussionId);
    replyId = validation.checkId(replyId);
    userId = validation.checkId(userId);

    try {
      const now = new Date().toISOString();
      const item = {
        PK: `DISCUSSION#${discussionId}`,
        SK: `LIKE#${userId}#REPLY#${replyId}`,
        userId,
        discussionId,
        replyId,
        createdAt: now,
      };

      await dynamo.send(
        new PutCommand({
          TableName: "DiscussionLikes",
          Item: item,
        })
      );

      await dynamo.send(
        new UpdateCommand({
          TableName: discussionTable,
          Key: {
            PK: `DISCUSSION#${discussionId}`,
            SK: `REPLY#${replyId}`,
          },
          UpdateExpression:
            "SET likeCount = if_not_exists(likeCount, :start) + :inc",
          ExpressionAttributeValues: {
            ":inc": 1,
            ":start": 0,
          },
        })
      );

      return item;
    } catch (e) {
      console.error("createReplyLike error:", e);
      throw new Error("Could not create reply like at this time.");
    }
  },

  async getLikesByDiscussionId(discussionId) {
    discussionId = validation.checkId(discussionId);

    try {
      const results = await dynamo.send(
        new QueryCommand({
          TableName: "DiscussionLikes",
          KeyConditionExpression: "PK = :pk",
          ExpressionAttributeValues: {
            ":pk": `DISCUSSION#${discussionId}`,
          },
        })
      );

      // This returns ALL likes for the discussion (both discussion + reply likes)
      return results.Items || [];
    } catch (e) {
      console.error("getLikesByDiscussionId error:", e);
      throw new Error(
        `Could not fetch likes for discussion with ID: ${discussionId}`
      );
    }
  },

  async getLikesByReplyId(discussionId, replyId) {
    discussionId = validation.checkId(discussionId);
    replyId = validation.checkId(replyId);

    try {
      const results = await dynamo.send(
        new QueryCommand({
          TableName: "DiscussionLikes",
          KeyConditionExpression: "PK = :pk",
          ExpressionAttributeValues: {
            ":pk": `DISCUSSION#${discussionId}`,
          },
        })
      );

      // Keep only likes for this reply
      return (results.Items || []).filter((item) => item.replyId === replyId);
    } catch (e) {
      console.error("getLikesByReplyId error:", e);
      throw new Error(
        `Could not fetch likes for reply ${replyId} in discussion ${discussionId}`
      );
    }
  },

  async unlikeDiscussion(discussionId, userId) {
    discussionId = validation.checkId(discussionId);
    userId = validation.checkId(userId);

    try {
      await dynamo.send(
        new DeleteCommand({
          TableName: "DiscussionLikes",
          Key: {
            PK: `DISCUSSION#${discussionId}`,
            SK: `LIKE#${userId}`,
          },
        })
      );
      await dynamo.send(
        new UpdateCommand({
          TableName: discussionTable,
          Key: {
            PK: `DISCUSSIONS`,
            SK: `DISCUSSION#${discussionId}`,
          },
          UpdateExpression:
            "SET likeCount = if_not_exists(likeCount, :start) - :dec",
          ExpressionAttributeValues: {
            ":dec": 1,
            ":start": 0,
          },
        })
      );
      return true;
    } catch (e) {
      console.error("unlikeDiscussion error:", e);
      throw new Error("Could not unlike discussion at this time.");
    }
  },

  async unlikeReply(discussionId, replyId, userId) {
    discussionId = validation.checkId(discussionId);
    replyId = validation.checkId(replyId);
    userId = validation.checkId(userId);

    try {
      await dynamo.send(
        new DeleteCommand({
          TableName: "DiscussionLikes",
          Key: {
            PK: `DISCUSSION#${discussionId}`,
            SK: `LIKE#${userId}#REPLY#${replyId}`,
          },
        })
      );

      await dynamo.send(
        new UpdateCommand({
          TableName: discussionTable,
          Key: {
            PK: `DISCUSSION#${discussionId}`,
            SK: `REPLY#${replyId}`,
          },
          UpdateExpression:
            "SET likeCount = if_not_exists(likeCount, :start) - :dec",
          ExpressionAttributeValues: {
            ":dec": 1,
            ":start": 0,
          },
        })
      );

      return true;
    } catch (e) {
      console.error("unlikeReply error:", e);
      throw new Error("Could not unlike reply at this time.");
    }
  },

  async incrementViews(discussionId) {
    discussionId = validation.checkId(discussionId);

    console.log("incrementViews called with discussionId...:", discussionId);
    try {
      await dynamo.send(
        new UpdateCommand({
          TableName: discussionTable,
          Key: {
            PK: "DISCUSSIONS",
            SK: `DISCUSSION#${discussionId}`,
          },
          UpdateExpression: "SET #views = if_not_exists(#views, :start) + :inc",
          ExpressionAttributeNames: {
            "#views": "views",
          },
          ExpressionAttributeValues: {
            ":inc": 1,
            ":start": 0,
          },
        })
      );

      return true;
    } catch (e) {
      console.error("incrementViews error:", e);
      throw new Error("Could not increment views at this time.");
    }
  },

  async editReply({ replyId, content }) {
    replyId = validation.checkId(replyId);
    content = validation.checkContent(content);

    try {
      const now = new Date().toISOString();

      // First, get the reply to find its discussionId
      const getResult = await dynamo.send(
        new QueryCommand({
          TableName: discussionTable,
          IndexName: "replyId-index",
          KeyConditionExpression: "replyId = :replyId",
          ExpressionAttributeValues: {
            ":replyId": replyId,
          },
        })
      );

      if (!getResult.Items || getResult.Items.length === 0) {
        throw new Error("Reply not found");
      }

      const reply = getResult.Items[0];
      const discussionId = reply.discussionId;

      // Update the reply
      await dynamo.send(
        new UpdateCommand({
          TableName: discussionTable,
          Key: {
            PK: `DISCUSSION#${discussionId}`,
            SK: `REPLY#${replyId}`,
          },
          UpdateExpression: "SET content = :content, updatedAt = :updatedAt",
          ExpressionAttributeValues: {
            ":content": content,
            ":updatedAt": now,
          },
        })
      );

      // Fetch and return the updated reply
      const updatedReply = await this.getReplyById(replyId, discussionId);
      return updatedReply;
    } catch (e) {
      console.error("editReply error:", e);
      throw new Error("Could not edit reply at this time.");
    }
  },
};

export default exportedMethods;
