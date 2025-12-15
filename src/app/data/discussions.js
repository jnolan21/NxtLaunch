import { dynamo } from "@/config/awsClients";
import { QueryCommand, GetCommand, PutCommand, DeleteCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import validation from "@/data/validation.js";
import { v4 as uuid } from "uuid";

const discussionTable = "DiscussionHub";

let exportedMethods = {
  async createDiscussion({ title, content, authorId, tags = [], company = "" }) {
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
          UpdateExpression: "SET replyCount = if_not_exists(replyCount, :start) + :inc",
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
          UpdateExpression: "SET likeCount = if_not_exists(likeCount, :start) + :inc",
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
            UpdateExpression: "SET likeCount = if_not_exists(likeCount, :start) + :inc",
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
    return (results.Items || []).filter(
      (item) => item.replyId === replyId
    );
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
            UpdateExpression: "SET likeCount = if_not_exists(likeCount, :start) - :dec",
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
            UpdateExpression: "SET likeCount = if_not_exists(likeCount, :start) - :dec",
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
            "#views": "views"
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
  

};

export default exportedMethods;
