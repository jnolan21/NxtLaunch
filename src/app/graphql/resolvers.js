import {GraphQLError} from 'graphql';
import { dynamo } from "@/config/awsClients";
import {
    QueryCommand,
    GetCommand,
    PutCommand,
    DeleteCommand,
    UpdateCommand,
    ScanCommand
} from "@aws-sdk/lib-dynamodb";
import validation from '@/app/data/validation';
//import {userData} from '@/app/data/index.js';
import redis from "@/config/redis";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {v4 as uuid} from 'uuid'; //for generating _id's

// DynamoDB table name

export const resolvers = {
  Query: {
    user: async (_, {id}) => {
      // Get one user
      id = validation.checkId(id);
      // First, check Redis
      const cached = await redis.get(`userId:${id}`);
      if (cached) {
        // Return user from cache
        return JSON.parse(cached);
      }
      // Get non-cached user
      try {
        // Query DynamoDB to get the user by the primary key, userId
        const results = await dynamo.send(
          new GetCommand({
            TableName: 'Users',
            Key: {userId: id},
          })
        );
        let user = results.Item;
        // Throw if user not found
        if (!user) {
          throw new GraphQLError('User Not Found', {
            extensions: {code: 'NOT_FOUND'}
          });
        }
        // Catche the user
        await redis.set(`userId:${id}`, JSON.stringify(user), { EX: 86400 })
        // Return user
        delete user.password;
        return user;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: {code: 'INTERNAL_SERVER_ERROR'}
        });
      }
    },
    // Used by AuthContext.jsx to get the current user
    me: async (_, __, {req}) => {
      console.log("I AM IN ME")
      try {
        console.log('req:', req)
        if (!req || !req.headers) return null;
        // Get the cookie from the client's request header
        const cookie = req.headers.get('cookie') || "";
        // Get the auth token (JWT) from the cookie
        const token = cookie.split("auth_token=")[1]?.split(";")[0];
        if (!token) return null;

        // Get user from jwt
        try {
          const user = jwt.verify(token, process.env.JWT_SECRET);
          console.log('user FROM resolves.js:',user)
          return {
            userId: user.userId,
            email: user.email,
            username: user.username,
            firstName: user.firstName,
          };
        } catch {
          return null;
        }
      } catch (e) {
        console.error("Error in 'me' resolver:", e);
        return null;
      }
    }
  },
  // Setting up User type relation fields - relation between Users and ...
  /*
  User {
    // S
  },
  */
  Mutation: {
    // Register a user
    register: async (_, args) => {
      // Valid input
      let email = validation.checkEmail(args.email);
      let username = validation.checkUsername(args.username);
      let firstName = validation.checkName(args.firstName);
      let lastName = validation.checkName(args.lastName);
      let password = validation.checkPassword(args.password);
      let confirmPassword = validation.checkPassword(args.confirmPassword);

      if (password !== confirmPassword) {
        throw new GraphQLError("Passwords do not match.", {
          extensions: {code: "BAD_USER_INPUT"},
        });
      }

      // Make sure email is not taken
      try {
        const results = await dynamo.send(
          new QueryCommand({
              TableName: 'Users',
              IndexName: "email-index",
              KeyConditionExpression: "email = :email",
              ExpressionAttributeValues: {
                  ":email": email
              },
              Limit: 1,
          })
        );
        const foundUser = results.Items?.[0];
        if (foundUser) {
          throw new GraphQLError(`User already exists with the email: ${email}`, {
            extensions: {code: "BAD_USER_INPUT"}
          })
        }
      } catch (e) {
        throw new GraphQLError((`Register error: ${e.message}`), {
          extensions: {code: 'BAD_USER_INPUT'}
        });
      }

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
        createdAt: new Date().toISOString()
      };

      try {
        await dynamo.send(
          new PutCommand({
            TableName: 'Users',
            Item: newUser,
          })
        );
        delete newUser.password;
        return newUser;
      } catch (e) {
        throw new GraphQLError(("Could not register user:", e), {
          extensions: {code: 'INTERNAL_SERVER_ERROR'}
        });
      }
    },
    // Attempt to log the user in
    login: async (_, {email, password}) => {
      // Valid input
      email = validation.checkEmail(email);
      password = validation.checkPassword(password);

      // Get the user from DynamoDB
      let user;
      try {
        const results = await dynamo.send(
          new QueryCommand({
              TableName: 'Users',
              IndexName: "email-index",
              KeyConditionExpression: "email = :email",
              ExpressionAttributeValues: {
                  ":email": email
              },
              Limit: 1,
          })
        );
        user = results.Items?.[0];
        if (!user) {
          console.error(`Invalid login credentials.`);
          throw new GraphQLError(`Invalid login credentials.`, {
            extensions: {code: "UNAUTHORIZED"}
          })
        }
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: {code: 'INTERNAL_SERVER_ERROR'}
        })
      }

      // Compare passwords
      const passwordsMatch = await bcrypt.compare(password, user.password);
      if (!passwordsMatch) {
        throw new GraphQLError("Invalid login credentials.", {
          extensions: {code: 'UNAUTHORIZED'}
        })
      }

      // Successful login - generate JWT
      const token = jwt.sign(
        {
          userId: user.userId,
          email: user.email,
          username: user.username,
          firstName: user.firstName
        },
        process.env.JWT_SECRET,
        {expiresIn: "7d"}
      );
      //console.log('token:', token)

      // Set redis session
      const sessionKey = `userId:${user.userId}`;
      const sessionValue = {
        userId: user.userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      };

      // Add user to redis
      const userExists = await redis.get(sessionKey);
      if (!userExists) {
        await redis.set(sessionKey, JSON.stringify(sessionValue), {EX: 86400}); // 24 hour expiration
      }
      delete user.password;

      // Return the user and JWT
      return {user: {...user}, token};
    },
    // Log the user out - clear the cookie
    logout: async () => {
      return {success: true};
      /*
      const response = NextResponse.json({success: true});
      response.cookies.set("auth_token", "", {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        path: "/",
        maxAge: 0
      });
      return response;
      */
    }
  }
};
