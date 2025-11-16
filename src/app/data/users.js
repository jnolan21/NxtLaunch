import { dynamo } from "@/config/awsClients";
import {
    QueryCommand,
    GetCommand,
    PutCommand,
    DeleteCommand,
    UpdateCommand,
    ScanCommand
} from "@aws-sdk/lib-dynamodb";
import validation from '@/data/validation.js';
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";

// DynamoDB table name
const TABLE_NAME = "Users";


let exportedMethods = {
    async getAllUsers() {
        try {
            // Query DynamoDB to get all users in the table
            const results = await dynamo.send(
                new ScanCommand({TableName: TABLE_NAME})
            );
            return results.Items || [];
        } catch (e) {
            console.error("getAllUsers error:", e);
            throw new Error("Could not fetch all users");
        }
    },

    async getUserById(id) {
        id = validation.checkId(id);
        try {
            // Query DynamoDB to get the user by the primary key, userId
            const results = await dynamo.send(
                new GetCommand({
                    TableName: TABLE_NAME,
                    Key: {userId: id},
                })
            );
            return results.Item || null;
        } catch (e) {
            console.error("getUserById error:", e);
            throw new Error(`Could not fetch user with the following ID: ${id}`);
        }
    },

    async getUserByEmail(email) {
        email = validation.checkEmail(email);
        // Query DynamoDB for the User using the global secondary index (GSI)
        try {
            const results = await dynamo.send(
                new QueryCommand({
                    TableName: TABLE_NAME,
                    IndexName: "email-index",
                    KeyConditionExpression: "email = :email",
                    ExpressionAttributeValues: {
                        ":email": email
                    },
                    Limit: 1,
                })
            );
            return results.Items?.[0] || null;
        } catch (e) {
            console.error("Error in getUserByEmail:", e);
            throw new Error("Failed to get user by email");
        }
    },

    async addUser(email, username, firstName, lastName, password) {
        email = validation.checkEmail(email);
        username = validation.checkUsername(username);
        firstName = validation.checkName(firstName);
        lastName = validation.checkName(lastName);
        password = validation.checkPassword(password);

        // Check if user with this email already exists
        const userAlreadyExists = await this.getUserByEmail(email);
        if (userAlreadyExists) throw new Error(`User already exists with email: ${email}`);

        // Add the new user DynamoDB
        const userId = uuid();
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = {
            userId,
            email,
            username,
            firstName,
            lastName,
            password: hashedPassword,
            createdAt: new Date().toISOString(),
        };

        try {
            await dynamo.send(
                new PutCommand({
                    TableName: TABLE_NAME,
                    Item: newUser,
                })
            );
            return newUser;
        } catch (e) {
            console.error("addUsers failed, error:", e);
            throw new Error("Could not create user");
        }
    },

    async removeUser(id) {
        id = validation.checkId(id);
        // Remove user from DynamoDB
        try {
            await dynamo.send(
                new DeleteCommand({
                    TableName: TABLE_NAME,
                    Key: {userId: id},
                })
            )
        } catch (e) {
            console.error("removeUser error:", e);
            throw new Error(`Could not delete user with id: ${id}`);
        }
    },

    async updateUserPut(id, email, username, firstName, lastName, password) {
        id = validation.checkId(id);
        email = validation.checkEmail(email);
        username = validation.checkUsername(username);
        firstName = validation.checkName(firstName);
        lastName = validation.checkName(lastName);
        password = validation.checkPassword(password);
        const hashedPassword = await bcrypt.hash(password, 10);

        // Update the user in DynamoDB
        const updatedUser = {
            userId: id,
            email,
            username,
            firstName,
            lastName,
            password: hashedPassword,
            updatedAt: new Date().toISOString(),
        };

        try {
            await dynamo.send(
                new PutCommand({
                    TableName: TABLE_NAME,
                    Item: updatedUser,
                })
            );
            return updatedUser;
        } catch (e) {
            console.error("updateUserPut error:", e);
            throw new Error(`Could not update user with id: ${id}`);
        }
    },

    async updateUserPatch(id, userInfo) {
        // Source: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/Package/-aws-sdk-lib-dynamodb/Class/UpdateCommand/
        id = validation.checkId(id);
        if (typeof userInfo !== "object" || userInfo === null) throw new Error("Invalid update object");

        // Create the DynamoDB 'UpdateExpression'
        let updateExp = "SET ";
        let expressionAttributeNames = {};
        let expressionAttributeValues = {};
        let index = 0;

        if (userInfo.email) {
            userInfo.email = validation.checkEmail(userInfo.email);
        }
        if (userInfo.username) {
            userInfo.username = validation.checkUsername(userInfo.username);
        }
        if (userInfo.firstName) {
            userInfo.firstName = validation.checkName(userInfo.firstName);
        }
        if (userInfo.lastName) {
            userInfo.lastName = validation.checkName(userInfo.lastName);
        }
        if (userInfo.password) {
            userInfo.password = validation.checkPassword(userInfo.password);
            userInfo.password = await bcrypt.hash(userInfo.password, 10);
        }

        // Throw error if no fields supplied for update
        const validKeys = ["email", "username", "firstName", "lastName", "password"];
        const fieldsToUpdate = Object.keys(userInfo).filter(key => validKeys.includes(key));
        if (fieldsToUpdate.length === 0) {
            throw new Error("No valid fields provided for update");
        }


        // Fill "updateExp" with the keys and values of the attributes we're updating
        for (const key of fieldsToUpdate) {
            index++;
            if (index > 1) updateExp += `, #key${index} = :val${index}`;
            else updateExp += ` #key${index} = :val${index}`;
            expressionAttributeNames[`#key${index}`] = key;
            expressionAttributeValues[`:val${index}`] = userInfo[key];
        }

        // Include 'updatedAt' within the updated expression
        index++;
        if (index > 1) updateExp += `, #key${index} = :val${index}`;
        else updateExp += ` #key${index} = :val${index}`;
        expressionAttributeNames[`#key${index}`] = "updatedAt";
        expressionAttributeValues[`:val${index}`] = new Date().toISOString();

        // Update the user in DynamoDB
        try {
            const results = await dynamo.send(
                new UpdateCommand({
                    TableName: TABLE_NAME,
                    Key: {userId: id},
                    UpdateExpression: updateExp,
                    ExpressionAttributeNames: expressionAttributeNames,
                    ExpressionAttributeValues: expressionAttributeValues,
                    ReturnValues: "ALL_NEW",
                })
            );
            return results.Attributes;
        } catch (e) {
            console.error("updateUserPatch error:", e);
            throw new Error("Could not update user");
        }
    }
}

export default exportedMethods;