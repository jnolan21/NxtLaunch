import { dynamo } from "@/config/awsClients";
import { QueryCommand, GetCommand, PutCommand, DeleteCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import validation from "@/data/validation.js";
import { v4 as uuid } from "uuid";

const NOTIFICATIONS_TABLE = "Notifications";

const notifications = {

    async createNotification({userId, type, title, message}) {
        userId = validation.checkId(userId);
        type = validation.checkString(type, "Type");
        title = validation.checkTitleName(title, "Title");
        message = validation.checkContent(message, "Message");

        const notificationId = uuid();
        const now = new Date().toISOString();

        const newNotification = {
            notificationId,
            userId,
            type,
            title,
            message,
            isRead: false,
            createdAt: now
        };

        const params = {
            TableName: NOTIFICATIONS_TABLE,
            Item: newNotification
        };

        await dynamo.send(new PutCommand(params));

        return newNotification;
    },

    async deleteNotification(notificationId, userId) {
        notificationId = validation.checkId(notificationId);
        userId = validation.checkId(userId);

        const params = {
            TableName: NOTIFICATIONS_TABLE,
            Key: {
                notificationId,
                userId
            }
        };

        await dynamo.send(new DeleteCommand(params));

        return true;
    },

    async readNotification(notificationId, userId) {
        notificationId = validation.checkId(notificationId);
        userId = validation.checkId(userId);

        const params = {
            TableName: NOTIFICATIONS_TABLE,
            Key: {
                notificationId,
                userId
            },
            UpdateExpression: "SET isRead = :isRead",
            ExpressionAttributeValues: {
                ":isRead": true
            },
            ReturnValues: "ALL_NEW"
        };

        const result = await dynamo.send(new UpdateCommand(params));

        return result.Attributes;
    },

    getNotificationsByUserId: async (userId) => {
        userId = validation.checkId(userId);

        const params = {
            TableName: NOTIFICATIONS_TABLE,
            KeyConditionExpression: "userId = :userId",
            ExpressionAttributeValues: {
                ":userId": userId
            }
        };

        const result = await dynamo.send(new QueryCommand(params));
        console.log("Notifications for userId", userId, ":", result.Items);
        return result.Items;
    }


};

export default notifications;