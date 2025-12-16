import { GraphQLError } from "graphql";
import { dynamo } from "@/config/awsClients";
import {
  QueryCommand,
  GetCommand,
  PutCommand,
  DeleteCommand,
  UpdateCommand,
  ScanCommand,
  BatchGetCommand,
} from "@aws-sdk/lib-dynamodb";
import validation from "@/app/data/validation";
import redis from "@/config/redis";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuid } from "uuid"; //for generating _id's
// S3 imports
import { s3 } from "@/config/awsClients";
import {
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { userData, discussionData, notificationData } from "../data";
import { create } from "domain";
import { LambdaClient, InvokeCommand } from "@aws-sdk/client-lambda";
import { CachedRouteKind } from "next/dist/server/response-cache";


// DynamoDB table name
export const resolvers = {
    ApplicationListing: {
      savedCount: (parent) => parent.savedBy?.length ?? 0,
    },
  Query: {
    user: async (_, { id }) => {
      // Get one user
      try {
        id = validation.checkId(id);
      } catch (e) {
        throw new GraphQLError("Invalid user id format.", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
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
            TableName: "Users",
            Key: { userId: id },
          })
        );
        let user = results.Item;
        // Throw if user not found
        if (!user) {
          throw new GraphQLError("User Not Found", {
            extensions: { code: "NOT_FOUND" },
          });
        }
        delete user.password;
        // Catche the user
        await redis.set(`userId:${id}`, JSON.stringify(user), "EX", 300); // 5 minutes
        // Return user
        return user;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
    // Get all users
    users: async(_, __, {req}) => {
      // Only let admins query this
      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (!payload.isAdmin) {
        throw new GraphQLError("Not authorized", {
          extensions: { code: "FORBIDDEN" }
        });
      }
      try {
        // Check cache for 'users' key
        const cached = await redis.get(`users`);
        if (cached) {
          // Return users from cache
          return JSON.parse(cached);
        }

        // 1) Query DynamoDB to get all users
        const results = await dynamo.send(
          new ScanCommand({
            TableName: "Users"
          })
        );
        let users = results.Items || [];
        if (!users) {
          throw new GraphQLError("Users Not Found", {
            extensions: { code: "NOT_FOUND" },
          });
        }
        // 2) Delete the password of each user before caching
        let cacheUsers = []
        for (let user of users) {
          delete user.password;
          cacheUsers.push(user);
        }
        // 3) Cache all of the users
        await redis.set(`users`, JSON.stringify(cacheUsers), "EX", 300); // 5 minutes
        // 4) Return the users
        return cacheUsers;
      } catch (e) {
        console.error("Error in 'users' resolver:", e);
        throw new GraphQLError("User Not Found", {
          extensions: { code: "NOT_FOUND" },
        });
      }
    },
    // Used by AuthContext.jsx to get the current user
    me: async (_, __, { req }) => {
      try {
        if (!req || !req.headers) return null;

        // 1) Read cookie
        const cookie = req.headers.get("cookie") || "";
        const token = cookie.split("auth_token=")[1]?.split(";")[0];
        if (!token) return null;

        // 2) Verify JWT
        let decodedJWT;
        try {
          decodedJWT = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
          return null;
        }
        if (decodedJWT.companyId) {
          return null;
        }
        const userId = decodedJWT.userId;
        if (!userId) return null;

        // 3) Get user from cache or DynamoDB
        let user;
        let cachedUser = await redis.get(`userId:${userId}`);
        if (cachedUser) {
          user = JSON.parse(cachedUser);
        } else {
          const res = await dynamo.send(
            new GetCommand({
              TableName: "Users",
              Key: { userId },
            })
          );
          if (!res.Item) return null;
          user = res.Item;
          delete user.password;
          // Add user to cache
          await redis.setex(`userId:${userId}`, 300, JSON.stringify(user));
        }
        return user;
      } catch (e) {
        console.error("Error in 'me' resolver:", e);
        return null;
      }
    },
    company: async (_, { id }) => {
      const companyId = validation.checkId(id);

      const res = await dynamo.send(
        new GetCommand({
          TableName: "Companies",
          Key: { companyId },
        })
      );

      if (!res.Item) {
        throw new GraphQLError("Company not found", {
          extensions: { code: "NOT_FOUND" },
        });
      }

      // Only return if company is verified
      if (!res.Item.isVerified) {
        console.log("'company' resolver: company not verified")
        throw new GraphQLError("Company is not verified.", {
          extensions: { code: "NOT_FOUND" },
        });
      }

      return res.Item;
    },
    companies: async(_, __, {req}) => {
      // Only let admins query this
      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (!payload.isAdmin) {
        throw new GraphQLError("Not authorized", {
          extensions: { code: "FORBIDDEN" }
        });
      }
      try {
        // Check cache for 'companies' key
        const cached = await redis.get(`companies`);
        if (cached) {
          // Return companies from cache
          return JSON.parse(cached);
        }

        // 1) Query DynamoDB to get all users
        const results = await dynamo.send(
          new ScanCommand({
            TableName: "Companies"
          })
        );
        let companies = results.Items || [];
        if (!companies) {
          throw new GraphQLError("Companies Not Found", {
            extensions: { code: "NOT_FOUND" },
          });
        }

        // 2) Cache all of the companies
        await redis.set(`companies`, JSON.stringify(companies), "EX", 300); // 5 minutes
        // 3) Return the companies
        return companies;
      } catch (e) {
        console.error("Error in 'companies' resolver:", e);
        throw new GraphQLError("Company Not Found", {
          extensions: { code: "NOT_FOUND" },
        });
      }
    },
    meCompany: async (_, __, { req }) => {
      try {
        if (!req || !req.headers) return null;

        // Get cookie
        const cookie = req.headers.get("cookie") || "";
        const token = cookie.split("auth_token=")[1]?.split(";")[0];
        if (!token) return null;

        // Decode token
        let decodedJWT;
        try {
          decodedJWT = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
          return null;
        }

        // Check if token belongs to a COMPANY
        if (!decodedJWT.companyId) return null;

        const companyId = decodedJWT.companyId;

        // Try Redis
        let cached = await redis.get(`companyId:${companyId}`);
        if (cached) return JSON.parse(cached);

        // Otherwise fetch from DynamoDB
        const res = await dynamo.send(
          new GetCommand({
            TableName: "Companies",
            Key: { companyId },
          })
        );

        if (!res.Item) return null;

        const company = res.Item;

        await redis.set(
          `companyId:${companyId}`,
          JSON.stringify(company),
          "EX",
          300
        ); // 5 minutes

        return company;
      } catch (err) {
        console.error("Error in meCompany:", err);
        return null;
      }
    },

    getUserApplications: async (_, args) => {
      const userId = validation.checkId(args.userId);
      try {
        const res = await dynamo.send(
          new QueryCommand({
            TableName: "applications",
            IndexName: "userId-index",
            KeyConditionExpression: "userId = :u",
            ExpressionAttributeValues: {
              ":u": userId,
            },
          })
        );

        const applications = res.Items || [];
        //redis
        return applications;
      } catch (e) {
        console.log("Error in getUserApplications: ", e);
        throw new GraphQLError(`Error fetching applications: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
    // get all application listings
    getApplicationListings: async () => {
      try {
        //add redis caching here
        const cacheKey = "applicationListings"
        const cached = await redis.get(cacheKey);
        if (cached){
          console.log("REDIS HIT", cacheKey)
          return JSON.parse(cached)

        }
        else{
          console.log("REDIS MISS", cacheKey)
        }
        const res = await dynamo.send(
          new ScanCommand({
            TableName: "ApplicationListings",
          })
        );

        // if (!res.Item || !res.Item.isVerified) {
        //   console.log("'getApplicationListings' resolver: company not verified")
        //   throw new GraphQLError("Company not verified", {
        //     extensions: { code: "NOT_FOUND" },
        //   });
        // }

        const listings = res.Items || [];
        await redis.set(cacheKey, JSON.stringify(listings), "EX", 300);
        return listings;
      } catch (e) {
        console.log("Error fetching application listings: ", e.message);
        throw new GraphQLError(
          `Error fetching application listings: ${e.message}`,
          {
            extensions: { code: "INTERNAL_SERVER_ERROR" },
          }
        );
      }
    },

    getApplicationListingsByCompany: async (_, {companyId}) => {
      companyId = validation.checkId(companyId)
      const cacheKey = `companyListings:${companyId}`

      try{
        const cached = await redis.get(cacheKey)
        if(cached){
          return JSON.parse(cached)
        }
        const res = await dynamo.send(
          new QueryCommand({
            TableName: "ApplicationListings",
            IndexName: "companyId-Index",
            KeyConditionExpression: "companyId = :c",
            ExpressionAttributeValues: {
              ":c": companyId,
            },
          })
        )
         const listings =  res.Items || []
        await redis.set(cacheKey, JSON.stringify(listings), "EX", 300)
        return listings
      }
      catch(e){
        console.error("Error fetching listings by company:", e.message)
        throw new GraphQLError(
          `Error fetching company listings: ${e.message}`,
          {extensions: {code: "INTERNAL_SERVER_ERROR"}}
        )
      }
    },
    //get a specific application listing
    getApplicationListing: async (_, { listingId }) => {
      listingId = validation.checkId(listingId)
      const cacheKey = `listingId:${listingId}`
      try {
        //add redis here
        const cached = await redis.get(cacheKey)
        if(cached) return JSON.parse(cached)
        const res = await dynamo.send(
          new GetCommand({
            TableName: "ApplicationListings",
            Key: { listingId },
          })
        );
        if (!res.Item)
          throw new GraphQLError("Listing not found", {
            extensions: { code: "NOT_FOUND" },
          });
        //redis
        await redis.set(cacheKey, JSON.stringify(res.Item), "EX", 300)
        return res.Item;
      } catch (e) {
        console.log("Error fetching listing:", e.message);
        throw new GraphQLError(`Error fetching listing: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
    /* Discussion queries */
    getAllDiscussions: async () => {
      try {
        const cached = await redis.get(`allDiscussions`);
        if (cached) {
          return JSON.parse(cached);
        }
        const discussions = await discussionData.getAllDiscussions();

        await redis.set(
          `allDiscussions`,
          JSON.stringify(discussions),
          "EX",
          300
        );

        return discussions;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });2
      }
    },
    getDiscussionById: async (_, { id }) => {
      try {
        validation.checkId(id);

        let cached = await redis.get(`discussionId:${id}`);
        if (cached) {
          console.log("cached discussion:", JSON.parse(cached));
          return JSON.parse(cached);
        }
        console.log("Fetching discussion from data layer, id:", id);
        const discussion = await discussionData.getDiscussionById(id);
        console.log("discussion", discussion);
          

        await redis.set(
          `discussionId:${id}`,
          JSON.stringify(discussion),
          "EX",
          300
        );
        return discussion;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },
    getRepliesByDiscussionId: async (_, { discussionId }) => {
      try {
        validation.checkId(discussionId);

        let cached = await redis.get(`discussionId:${discussionId}:replies`);
        if (cached) {
          return JSON.parse(cached);
        }
        const replies = await discussionData.getRepliesByDiscussionId(
          discussionId
        );
        console.log("discussionId:", discussionId);
        await redis.set(
          `discussionId:${discussionId}:replies`,
          JSON.stringify(replies),
          "EX",
          300
        ); // 5 minutes
        return replies;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },
    getLikesByDiscussionId: async (_, { discussionId }, { req }) => {
      try {
        validation.checkId(discussionId);

        const cookie = req.headers.get("cookie") || "";
        const token = cookie.split("auth_token=")[1]?.split(";")[0];
        if (!token) throw new GraphQLError("Not authenticated");

        const decodedJWT = jwt.verify(token, process.env.JWT_SECRET);
        if (decodedJWT.role !== "APPLICANT") return null;

        let cached = await redis.get(`discussionId:${discussionId}:likes`);
        if (cached) {
          return JSON.parse(cached);
        }

        const results = await discussionData.getLikesByDiscussionId(
          discussionId
        );

        const likes = results.Items || [];
        await redis.set(
          `discussionId:${discussionId}:likes`,
          JSON.stringify(likes),
          "EX",
          300
        );
        return likes;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },
    getLikesByReplyId: async (_, { discussionId, replyId }, { req }) => {
      try {
        validation.checkId(discussionId);
        validation.checkId(replyId);

        const cookie = req.headers.get("cookie") || "";
        const token = cookie.split("auth_token=")[1]?.split(";")[0];
        if (!token) throw new GraphQLError("Not authenticated");

        const decodedJWT = jwt.verify(token, process.env.JWT_SECRET);
        if (decodedJWT.role !== "APPLICANT") return null;

        let cached = await redis.get(`reply:${replyId}:likes`);
        if (cached) {
          return JSON.parse(cached);
        }

        const results = await discussionData.getLikesByReplyId(
          discussionId,
          replyId
        );

        // Filter for specific reply
        const likes = (results.Items || []).filter(
          (item) => item.SK && item.SK.includes(`REPLY#${replyId}`)
        );

        await redis.set(
          `reply:${replyId}:likes`,
          JSON.stringify(likes),
          "EX",
          300
        );
        return likes;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },
    getApplicantsByListing: async (_, { listingId }, { req }) => {
      // Auth: company only
      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (payload.role !== "COMPANY") {
        throw new GraphQLError("Only companies can view applicants", {
          extensions: { code: "FORBIDDEN" }
        });
      }

      listingId = validation.checkId(listingId);

      try {
        // Verify listing ownership
        const listingRes = await dynamo.send(
          new GetCommand({
            TableName: "ApplicationListings",
            Key: { listingId },
          })
        );

        if (!listingRes.Item) throw new GraphQLError("Listing not found");

        if (listingRes.Item.companyId !== payload.companyId) {
          throw new GraphQLError("Not authorized", {
            extensions: { code: "FORBIDDEN" },
          });
        }

        // Query applications via GSI
        const appsRes = await dynamo.send(
          new QueryCommand({
            TableName: "applications",
            IndexName: "listingId-index",
            KeyConditionExpression: "listingId = :l",
            ExpressionAttributeValues: {
              ":l": listingId,
            },
          })
        );

        const applications = appsRes.Items || [];
        if (applications.length === 0) return [];

        const userIds = [...new Set(applications.map(a => a.userId))];

        // Fetch user profiles
        const usersRes = await dynamo.send(
          new BatchGetCommand({
            RequestItems: {
              Users: {
                Keys: userIds.map(userId => ({ userId })),
                ProjectionExpression:
                  "userId, firstName, lastName, username, profilePicture, school, major",
              },
            },
          })
        );

        return usersRes.Responses?.Users || [];
      } catch (e) {
        console.error("getApplicantsByListing error:", e);
        throw new GraphQLError("Failed to fetch applicants");
      }
  
    },

    getAllDiscussionsByUserId: async (_, { userId }, { req }) => {
      // Auth: applicant only
      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (payload.role !== "APPLICANT") {
        throw new GraphQLError("Only applicants can view their discussions", {
          extensions: { code: "FORBIDDEN" }
        });
      }

      userId = validation.checkId(userId);

      try {
        // Query discussions via GSI
        const cachedDiscussions = await redis.get(`userId:${userId}:discussions`);
        if (cachedDiscussions) {
          console.log("Returning cached discussions for userId:", userId, JSON.parse(cachedDiscussions));
          return JSON.parse(cachedDiscussions);
        }
        const discussions = await discussionData.getAllDiscussionsByUserId(userId);
        console.log("discussions for userId:", userId, discussions);

        await redis.set(
          `userId:${userId}:discussions`,
          JSON.stringify(discussions),
          "EX",
          300
        );

        return discussions;
      } catch (e) {
        console.error("getAllDiscussionsByUserId error:", e);
        throw new GraphQLError("Failed to fetch discussions");
      }
    },
  },

  //MUTATIONS
  Mutation: {
    // Register a user
    registerApplicant: async (_, args) => {
      // Valid input
      let errors = [];
      let email, username, firstName, lastName, password, confirmPassword;
      try {
        email = validation.checkEmail(args.email);
      } catch (e) {
        errors.push(e.message);
      }
      try {
        username = validation.checkUsername(args.username);
      } catch (e) {
        errors.push(e.message);
      }
      try {
        firstName = validation.checkName(args.firstName);
      } catch (e) {
        errors.push(e.message);
      }
      try {
        lastName = validation.checkName(args.lastName);
      } catch (e) {
        errors.push(e.message);
      }
      try {
        password = validation.checkPassword(args.password);
      } catch (e) {
        errors.push(e.message);
      }
      try {
        confirmPassword = validation.checkPassword(args.confirmPassword);
      } catch (e) {
        errors.push(e.message);
      }

      if (password !== confirmPassword) {
        errors.push("Passwords do not match.");
      }

      if (errors.length > 0) {
        throw new GraphQLError("Validation failed.", {
          extensions: {
            code: "BAD_USER_INPUT",
            errors: errors
          },
        });
      }
      // Declare lowercase email and username
      const emailLowerCase = email.toLowerCase();
      const usernameLowerCase = username.toLowerCase();

      // Make sure email is not taken
      try {
        const results = await dynamo.send(
          new QueryCommand({
            TableName: "Users",
            IndexName: "emailLowerCase-index",
            KeyConditionExpression: "emailLowerCase = :emailLowerCase ",
            ExpressionAttributeValues: {
              ":emailLowerCase": emailLowerCase,
            },
            Limit: 1,
          })
        );
        const foundUser = results.Items?.[0];
        if (foundUser) {
          throw new GraphQLError(
            `User already exists with the email: ${email}`,
            {
              extensions: { code: "BAD_USER_INPUT" },
            }
          );
        }
      } catch (e) {
        throw new GraphQLError(`Register error: ${e.message}`, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      // Make sure username (case insensitive) is not taken
      try {
        const results = await dynamo.send(
          new QueryCommand({
            TableName: "Users",
            IndexName: "usernameLowerCase-index",
            KeyConditionExpression: "usernameLowerCase = :usernameLowerCase ",
            ExpressionAttributeValues: {
              ":usernameLowerCase": usernameLowerCase,
            },
            Limit: 1,
          })
        );
        const foundUser = results.Items?.[0];
        if (foundUser) {
          throw new GraphQLError(
            `User already exists with the username: ${username}`,
            {
              extensions: { code: "BAD_USER_INPUT" },
            }
          );
        }
      } catch (e) {
        throw new GraphQLError(`Register error: ${e.message}`, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      // Add the new user DynamoDB
      const userId = uuid();
      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = {
        userId,
        email,
        emailLowerCase,
        username,
        usernameLowerCase,
        firstName,
        lastName,
        password: hashedPassword,
        createdAt: new Date().toISOString(),
        updatedAt: null,
        isVerified: true,
        resumes: {},
        documents: {},
        applications: [],
        school: null,
        major: null,
        location: null,
        graduationDate: null,
        bio: null,
        company: null,
        desiredRoles: [],
        interests: [],
        links: [],
        profilePicture: null,
        phone: null,
        isAdmin: false
      };

      try {
        await dynamo.send(
          new PutCommand({
            TableName: "Users",
            Item: newUser,
          })
        );
        // Delete all users from cache
        await redis.del(`users`);
        delete newUser.password;
        return newUser;
      } catch (e) {
        throw new GraphQLError(`Could not register user: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
    // Attempt to log the user in
    loginApplicant: async (_, { email, password }) => {
      // Valid input
      email = validation.checkEmail(email);
      password = validation.checkPassword(password);
      const emailLowerCase = email.toLowerCase();

      // Get the user from DynamoDB
      let user;
      try {
        const results = await dynamo.send(
          new QueryCommand({
            TableName: "Users",
            IndexName: "emailLowerCase-index",
            KeyConditionExpression: "emailLowerCase = :emailLowerCase",
            ExpressionAttributeValues: {
              ":emailLowerCase": emailLowerCase,
            },
            Limit: 1,
          })
        );
        console.log("DYNAMO RES:", results.Items?.[0]);
        user = results.Items?.[0];
        if (!user) {
          console.error(`Invalid login credentials.`);
          throw new GraphQLError(`Invalid login credentials.`, {
            extensions: { code: "UNAUTHORIZED" },
          });
        }
      } catch (e) {
        console.error(`Error getting user from DynamoDB: ${e.message}`);
        throw new GraphQLError(e.message, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }

      // Compare passwords
      const passwordsMatch = await bcrypt.compare(password, user.password);
      if (!passwordsMatch) {
        throw new GraphQLError("Invalid login credentials.", {
          extensions: { code: "UNAUTHORIZED" },
        });
      }

      // Successful login - generate JWT
      const token = jwt.sign(
        {
          userId: user.userId,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          createdAt: user.createdAt,
          isVerified: user.isVerified,
          isAdmin: user.isAdmin,
          resumes: user.resumes,
          documents: user.documents,
          role: "APPLICANT",
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      // Set redis session
      const sessionKey = `userId:${user.userId}`;
      const sessionValue = {...user};
      delete sessionValue.password;

      // Add user to redis
      await redis.set(
        sessionKey,
        JSON.stringify(sessionValue),
        "EX",
        300
      ); // 5 minutes expiration
      // Delete all users from cache
      await redis.del(`users`);
      delete user.password;

      // Return the user and JWT
      return { user: { ...user }, token };
    },
    registerCompany: async (_, args) => {
      let {
        companyName,
        industry,
        website,
        email,
        location,
        password,
        confirmPassword,
      } = args;

      // Validate inputs
      email = validation.checkEmail(email);
      companyName = validation.checkCompanyName(companyName);
      industry = validation.checkIndustry(industry);
      website = validation.checkLink(website);
      location = validation.checkLocation(location);
      password = validation.checkPassword(password);
      confirmPassword = validation.checkPassword(confirmPassword);

      if (password !== confirmPassword) {
        throw new GraphQLError("Passwords do not match.", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      const emailLowerCase = email.toLowerCase();

      // Ensure email is not taken
      try {
        const results = await dynamo.send(
          new QueryCommand({
            TableName: "Companies",
            IndexName: "emailLowerCase-index",
            KeyConditionExpression: "emailLowerCase = :emailLowerCase",
            ExpressionAttributeValues: {
              ":emailLowerCase": emailLowerCase,
            },
            Limit: 1,
          })
        );

        if (results.Items?.[0]) {
          throw new GraphQLError(
            `Company already exists with email: ${email}`,
            {
              extensions: { code: "BAD_USER_INPUT" },
            }
          );
        }
      } catch (e) {
        throw new GraphQLError(`Register company error: ${e.message}`, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      // Create new company record
      const companyId = uuid();
      const hashedPassword = await bcrypt.hash(password, 10);

      const newCompany = {
        companyId,
        companyName,
        industry,
        website,
        email,
        emailLowerCase,
        location,
        password: hashedPassword,
        createdAt: new Date().toISOString(),
        isVerified: false,
        documents: {},
        profilePicture: null,
        bio: null,
        applications: [],
      };
      console.log("trying to send");
      try {
        await dynamo.send(
          new PutCommand({
            TableName: "Companies",
            Item: newCompany,
          })
        );

        delete newCompany.password;
        // Delete all companies from cache
        await redis.del(`companies`);
        return newCompany;
      } catch (e) {
        throw new GraphQLError(`Could not register company: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
    loginCompany: async (_, { email, password }) => {
      email = validation.checkEmail(email);
      password = validation.checkPassword(password);
      const emailLowerCase = email.toLowerCase();

      // Fetch company by email
      let company;
      try {
        const results = await dynamo.send(
          new QueryCommand({
            TableName: "Companies",
            IndexName: "emailLowerCase-index",
            KeyConditionExpression: "emailLowerCase = :emailLowerCase",
            ExpressionAttributeValues: {
              ":emailLowerCase": emailLowerCase,
            },
            Limit: 1,
          })
        );

        company = results.Items?.[0];

        if (!company) {
          throw new GraphQLError("Invalid company login credentials.", {
            extensions: { code: "UNAUTHORIZED" },
          });
        }
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }

      // Only let companies login who have been approved by an admin!
      if (!company.isVerified) {
        throw new GraphQLError("Your company account is pending approval by an admin.", {
          extensions: {code: "FORBIDDEN"}
        });
      }

      // Validate password
      const passwordsMatch = await bcrypt.compare(password, company.password);
      if (!passwordsMatch) {
        throw new GraphQLError("Invalid login credentials.", {
          extensions: { code: "UNAUTHORIZED" },
        });
      }

      // Create JWT
      const token = jwt.sign(
        {
          companyId: company.companyId,
          email: company.email,
          companyName: company.companyName,
          role: "COMPANY",
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      // Cache company session
      const sessionKey = `companyId:${company.companyId}`;

      const sessionValue = {
        companyId: company.companyId,
        companyName: company.companyName,
        email: company.email,
        industry: company.industry,
        website: company.website,
        location: company.location,
        createdAt: company.createdAt,
        isVerified: company.isVerified,
      };

      await redis.set(sessionKey, JSON.stringify(sessionValue), "EX", 300); // 5 minutes
      await redis.del(`companies`);

      delete company.password;

      return { company, token };
    },
    // Log the user out - clear the cookie
    logout: async () => {
      return true;
    },

    /********************* S3 resolvers below *********************/

    /** Get S3 URL for uploading a file **/
    getUploadUrl: async (_, args) => {
      try {
        // 1) Validate input
        let fileName = validation.checkFileName(args.fileName);
        let fileMimeType = validation.checkFileType(args.fileMimeType);
        let fileCategory = validation.checkString(
          args.fileCategory,
          "fileCategory"
        );
        if (!validation.fileNameMatchesType(fileName, fileMimeType)) {
          throw new GraphQLError(
            `File extension does not match MIME type: ${fileName} (${fileMimeType})`,
            {
              extensions: { code: "BAD_USER_INPUT" },
            }
          );
        }
        let userId = validation.checkId(args.userId);

        // 2) Generate a unique key (path) for this file in the S3 bucket
        let folder;
        if (fileCategory === "resume") folder = "resumes";
        else if (fileCategory === "profile") folder = "profilePicture";
        else folder = "documents";
        const key = `uploads/${userId}/${folder}/${Date.now()}-${fileName}`;

        console.log(`Generating S3 upload URL for key: ${key}`);

        // 3) Create the command to put the object (file) into S3
        const command = new PutObjectCommand({
          Bucket: process.env.S3_BUCKET, // S3 bucket name
          Key: key, // Path iinside the bucket
          ContentType: fileMimeType, // File type
          ACL: "private", // File is private by default
        });

        console.log("PutObjectCommand created:", command);

        // 4) Generate a signed URL that will expire in 300 seconds = 5 minutes
        // This will let our user upload directly into S3!
        const url = await getSignedUrl(s3, command, { expiresIn: 300 });

        console.log(`Generated signed S3 upload URL: ${url}`);

        // 5) Return the signed url and key
        return { url, key };
      } catch (e) {
        console.error(`getUploadUrl resolver error: ${e.message}`);
        throw new GraphQLError(`getUploadUrl resolver error: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
    getCompanyUploadUrl: async (_, args) => {
      try {
        let fileName = validation.checkFileName(args.fileName);
        let fileMimeType = validation.checkFileType(args.fileMimeType);
        let fileCategory = validation.checkString(
          args.fileCategory,
          "fileCategory"
        );
        let companyId = validation.checkId(args.companyId);

        if (!validation.fileNameMatchesType(fileName, fileMimeType)) {
          throw new GraphQLError(
            `File extension does not match MIME type: ${fileName} (${fileMimeType})`,
            { extensions: { code: "BAD_USER_INPUT" } }
          );
        }

        let folder;
        if (fileCategory === "profile") folder = "companyProfilePicture";
        else folder = "companyDocuments";

        const key = `uploads/company/${companyId}/${folder}/${Date.now()}-${fileName}`;

        const command = new PutObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
          ContentType: fileMimeType,
          ACL: "private",
        });

        const url = await getSignedUrl(s3, command, { expiresIn: 300 });

        return { url, key };
      } catch (e) {
        throw new GraphQLError(`getCompanyUploadUrl error: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    /** Get S3 URL for deleting a file **/
    getDeleteUrl: async (_, args) => {
      try {
        // 1) Validate input
        let key = validation.checkString(args.key, "key");

        // 2) Generate command for deleting the S3 file
        const command = new DeleteObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
        });

        // 3) Generate a signed URL for deleting the file
        const url = await getSignedUrl(s3, command, { expiresIn: 300 });

        // 4) Return the signed url
        return { url };
      } catch (e) {
        throw new GraphQLError(`Error creating 'delete' S3 URL: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    /** Add file to a User in DynamoDB **/
    addUserFile: async (_, args) => {
      // 1) Validate input
      let userId = validation.checkId(args.userId);
      let fileName = validation.checkFileName(args.fileName);
      let fileType = validation.checkString(args.fileType, "file type");
      let fileUrl = validation.checkString(args.fileUrl, "file URL");
      if (
        fileType.toLowerCase() !== "resume" &&
        fileType.toLowerCase() !== "document"
      ) {
        throw new GraphQLError("File must be a 'resume' or other 'document'.", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      // 2) Determine whether to update user's 'resumes' or 'documents' field
      const updateField = fileType === "resume" ? "resumes" : "documents";
      const updateExpression = `SET ${updateField}.#name = :url`;

      // 3) Update the User in DynamoDB
      try {
        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "Users",
            Key: { userId },
            UpdateExpression: updateExpression,
            ExpressionAttributeNames: { "#name": fileName },
            ExpressionAttributeValues: { ":url": fileUrl },
            ReturnValues: "ALL_NEW",
          })
        );

        // 4) Update Redis cache
        delete res.Attributes.password;
        await redis.set(
          `userId:${userId}`,
          JSON.stringify(res.Attributes),
          "EX",
          300
        ); // 5 minutes
        // Delete all users from cache
        await redis.del(`users`);
        return res.Attributes;
      } catch (e) {
        throw new GraphQLError(`addUserFile resolver error: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
    addCompanyFile: async (_, args) => {
      let companyId = validation.checkId(args.companyId);
      let fileName = validation.checkFileName(args.fileName);
      let fileUrl = validation.checkString(args.fileUrl, "fileUrl");
      let fileType = validation.checkString(args.fileType, "fileType");

      const field = "documents";

      try {
        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "Companies",
            Key: { companyId },
            UpdateExpression: `SET ${field}.#name = :url`,
            ExpressionAttributeNames: { "#name": fileName },
            ExpressionAttributeValues: { ":url": fileUrl },
            ReturnValues: "ALL_NEW",
          })
        );

        await redis.set(
          `companyId:${companyId}`,
          JSON.stringify(res.Attributes),
          "EX",
          300
        ); // 5 minutes
        // Delete all companies from cache
        await redis.del(`companies`);

        return res.Attributes;
      } catch (e) {
        throw new GraphQLError(`addCompanyFile error: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    /** Get URL that is used to view a user's file **/
    getViewUrl: async (_, args) => {
      try {
        // 1) Validate input
        let key = validation.checkString(args.key, "key");

        // 2) Command to get file from S3
        const command = new GetObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
        });

        // Return the signed URL
        const url = await getSignedUrl(s3, command, { expiresIn: 300 });
        return { url };
      } catch (e) {
        throw new GraphQLError(
          `Error generating view URL (getViewUrl resolver): ${e.message}`,
          {
            extensions: { code: "INTERNAL_SERVER_ERROR" },
          }
        );
      }
    },

    /** Delete S3 file **/
    deleteUserFile: async (_, args) => {
      // 1) Validate input
      let userId, fileName, fileType, key;
      try {
        userId = validation.checkId(args.userId);
        fileName = validation.checkFileName(args.fileName);
        fileType = validation.checkString(args.fileType, "fileType");
        key = validation.checkString(args.key, "key");
      } catch (e) {
        throw new GraphQLError(
          `Error in deleteUserFile resolver: ${e.message}`,
          {
            extensions: { code: "BAD_USER_INPUT" },
          }
        );
      }
      let field;
      if (fileType === "resume") field = "resumes";
      else if (fileType === "profile") field = "profilePicture";
      else field = "documents";

      try {
        // 2) Delete file from S3
        await s3.send(
          new DeleteObjectCommand({
            Bucket: process.env.S3_BUCKET,
            Key: key,
          })
        );

        // 3) Delete the file from the user in DynamoDB
        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "Users",
            Key: { userId },
            UpdateExpression: `REMOVE ${field}.#name`,
            ExpressionAttributeNames: { "#name": fileName },
            ReturnValues: "ALL_NEW",
          })
        );

        // 4) Update Redis cache and return 'true' to indicate success
        try {
          await redis.set(
            `userId:${userId}`,
            JSON.stringify(res.Attributes),
            "EX",
            300
          ); // 5 minutes
          // Delete all users from cache
          await redis.del(`users`);
        } catch (e) {
          throw new GraphQLError(
            `Redis error in 'deleteUserFile' resolver: ${e.message}`,
            {
              extensions: { code: "INTERNAL_SERVER_ERROR" },
            }
          );
        }
        return true;
      } catch (e) {
        throw new GraphQLError(
          `Error deleting file in 'deleteUserFile' resolver: ${e.message}`,
          {
            extensions: { code: "INTERNAL_SERVER_ERROR" },
          }
        );
      }
    },
    deleteCompanyFile: async (_, args) => {
      let companyId = validation.checkId(args.companyId);
      let fileName = validation.checkFileName(args.fileName);
      let fileType = validation.checkString(args.fileType, "fileType");
      let key = validation.checkString(args.key, "key");

      let field = "documents";

      try {
        // Delete from S3
        await s3.send(
          new DeleteObjectCommand({
            Bucket: process.env.S3_BUCKET,
            Key: key,
          })
        );

        // Remove from DynamoDB
        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "Companies",
            Key: { companyId },
            UpdateExpression: `REMOVE ${field}.#name`,
            ExpressionAttributeNames: { "#name": fileName },
            ReturnValues: "ALL_NEW",
          })
        );

        await redis.set(
          `companyId:${companyId}`,
          JSON.stringify(res.Attributes),
          "EX",
          300
        ); // 5 minutes
        // Delete all companies from cache
        await redis.del(`companies`);

        return true;
      } catch (e) {
        throw new GraphQLError(`deleteCompanyFile error: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    /* Delete a User's profile picture */
    deleteUserProfilePicture: async (_, args) => {
      let userId, key;
      // 1) Validate input
      try {
        userId = validation.checkId(args.userId);
        key = validation.checkString(args.key, "key");
      } catch (e) {
        throw new GraphQLError(
          `Invalid input in deleteUserProfilePicture resolver: ${e.message}`,
          {
            extensions: { code: "BAD_USER_INPUT" },
          }
        );
      }

      try {
        // 2) Delete the profile picture file from S3
        await s3.send(
          new DeleteObjectCommand({
            Bucket: process.env.S3_BUCKET,
            Key: key,
          })
        );

        // 3) Set the 'profilePicture' in DynamoDB to null
        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "Users",
            Key: { userId },
            UpdateExpression: "REMOVE profilePicture",
            ReturnValues: "ALL_NEW",
          })
        );

        // 4) Update Redis cache User
        delete res.Attributes.password;
        await redis.setex(
          `userId:${userId}`,
          300,
          JSON.stringify(res.Attributes)
        );
        // Delete all users from cache
        await redis.del(`users`);
        return true;
      } catch (e) {
        throw new GraphQLError(
          `Error in deleteUserProfilePicture resolver: ${e.message}`,
          {
            extensions: { code: "INTERNAL_SERVER_ERROR" },
          }
        );
      }
    },
    deleteCompanyProfilePicture: async (_, args) => {
      let companyId = validation.checkId(args.companyId);
      let key = validation.checkString(args.key, "key");

      try {
        await s3.send(
          new DeleteObjectCommand({
            Bucket: process.env.S3_BUCKET,
            Key: key,
          })
        );

        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "Companies",
            Key: { companyId },
            UpdateExpression: "REMOVE profilePicture",
            ReturnValues: "ALL_NEW",
          })
        );

        await redis.set(
          `companyId:${companyId}`,
          JSON.stringify(res.Attributes),
          "EX",
          300
        ); // 5 minutes
        // Delete all companies from cache
        await redis.del(`companies`);

        return true;
      } catch (e) {
        throw new GraphQLError(
          `deleteCompanyProfilePicture error: ${e.message}`,
          {
            extensions: { code: "INTERNAL_SERVER_ERROR" },
          }
        );
      }
    },

    /* Set a User's profile picture */
    setUserProfilePicture: async (_, args) => {
      let userId, key;
      // 1) Validate input
      try {
        userId = validation.checkId(args.userId);
        key = validation.checkString(args.key, "key");
      } catch (e) {
        throw new GraphQLError(
          `Invalid input to update profile picture in resolver: ${e.message}`,
          {
            extensions: { code: "BAD_USER_INPUT" },
          }
        );
      }
      // 2) Add profile URL to S3
      try {
        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "Users",
            Key: { userId },
            UpdateExpression: "SET profilePicture = :key",
            ExpressionAttributeValues: {
              ":key": key,
            },
            ReturnValues: "ALL_NEW",
          })
        );
        // Update Redis cache
        delete res.Attributes.password;
        await redis.setex(
          `userId:${userId}`,
          300,
          JSON.stringify(res.Attributes)
        );
        // Delete all users from cache
        await redis.del(`users`);
        return res.Attributes;
      } catch (e) {
        throw new GraphQLError(
          `Error setting profile picture in resolver: ${e.message}`,
          {
            extensions: { code: "INTERNAL_SERVER_ERROR" },
          }
        );
      }
    },
    setCompanyProfilePicture: async (_, args) => {
      let companyId = validation.checkId(args.companyId);
      let key = validation.checkString(args.key, "key");

      try {
        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "Companies",
            Key: { companyId },
            UpdateExpression: "SET profilePicture = :key",
            ExpressionAttributeValues: { ":key": key },
            ReturnValues: "ALL_NEW",
          })
        );

        await redis.set(
          `companyId:${companyId}`,
          JSON.stringify(res.Attributes),
          "EX",
          300
        ); // 5 minutes
        // Delete all companies from cache
        await redis.del(`companies`);

        return res.Attributes;
      } catch (e) {
        throw new GraphQLError(`setCompanyProfilePicture error: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    /** Create a new application **/
    createApplication: async (_, args) => {

      // 1) Validate input
      let userId = validation.checkId(args.userId);
      let company = validation.checkCompanyName(args.company);
      let position = validation.checkPosition(args.position);

      let listingId;
      if(args.listingId){
        listingId = validation.checkId(args.listingId)
      }
      let companyId;
      console.log("COMAPNY:", companyId)
      if(args.companyId){
        companyId = validation.checkId(args.companyId)
      }

      const appId = uuid();
      const timestamp = new Date().toISOString();

      // This is the item that will be saved + cached + returned
      const item = {
        appId,
        userId,
        company,
        position,
        status: "Applied",
        created_at: timestamp,
        updated_at: timestamp,
        interview_date: null,
      };

      if (listingId) {
        item.listingId = listingId;
      }
      if (companyId) {
        item.companyId = companyId;
      }
      
      try {
        // 2) Insert application into 'applications' DynamoDB table
        await dynamo.send(
          new PutCommand({
            TableName: "applications",
            Item: item,
          })
        );
        if(listingId){
          await dynamo.send(
            new UpdateCommand({
              TableName: "ApplicationListings",
              Key: { listingId },
              UpdateExpression:
                "SET savedBy = list_append(if_not_exists(savedBy, :empty), :new)",
              ExpressionAttributeValues: {
                ":new": [userId],
                ":empty": [],
            },
            })
          );
    }


        /*
        // 3) Insert appId into 'Users' DynamoDB table entry for the user
        await dynamo.send(
          new UpdateCommand({
            TableName: "Users",
            Key: {userId},
            UpdateExpression: "SET applications = list_append(if_not_exists(applications, :empty_list), :newApp)",
            ExpressionAttributeValues: {
              ":newApp": [appId],
              ":empty_list": []
            }
          })
        );
        */

        // 3) Update Redis cache - add the application
        await redis.setex(`appId:${item.appId}`, 300, JSON.stringify(item));
        await redis.del(`userId:${userId}`);

        /*
        const cachedApps = await redis.get(redisKey);
        let appsArray = cachedApps ? JSON.parse(cachedApps) : [];
        // Remove user from cache
        await redis.del(`userId:${userId}`);
        appsArray.push(item);
        console.log("Updated appsArray:", appsArray);
        await redis.setex(redisKey, 300, JSON.stringify(appsArray));
        */

        console.log("createApplication resolver returns:");
        console.log(item);
        return item;
      } catch (e) {
        console.error(`createApplication resolver error: ${e.message}`);
        throw new GraphQLError(`Error creating application: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    /* Update a field within an application */
    updateApplicationField: async (_, args) => {
      // 1) Validate input
      let userId = validation.checkId(args.userId);
      let appId = validation.checkId(args.appId);
      let key = validation.checkApplicationField(args.key);
      console.log(`Updating application ${appId} field ${key} to value: ${args.value}`);
      let value = validation.checkApplicationValue(key, args.value);
      const now = new Date().toISOString();


      // 2) Submit DynamoDB update request
      let application;
      try {
        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "applications",
            Key: { userId, appId },
            UpdateExpression: `SET #field = :value, updated_at = :now`,
            ExpressionAttributeNames: { "#field": key },
            ExpressionAttributeValues: { ":value": value, ":now": now },
            ReturnValues: "ALL_NEW",
          })
        );
        application = res.Attributes;
      } catch (e) {
        console.error(`Error updating application in DynamoDB: ${e.message}`);
        throw new GraphQLError(
          `Error updating application in DynamoDB: ${e.message}`,
          {
            extensions: { code: "INTERNAL_SERVER_ERROR" },
          }
        );
      }

      // 3) Update the application in Redis cache
      await redis.setex(`appId:${appId}`, 300, JSON.stringify(application));

      // 4) Return the application
      return application;
    },

    /* Discussion mutations */
    // Create a discussion
    createDiscussion: async (_, { title, content, authorId, tags, company }, { req }) => {

      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      title = validation.checkTitleName(title, "title");
      content = validation.checkContent(content);
      authorId = validation.checkId(authorId);
      console.log("Creating discussion with tags:", tags);
      if (tags.length > 0) {
        console.log("Validating tags:", tags);
        tags = validation.checkTags(tags);
      }
      if (company) {
        company = validation.checkCompanyName(company);
      }

      const payload = jwt.verify(token, process.env.JWT_SECRET);

      if (payload.role === "COMPANY") {
        throw new GraphQLError("Companies cannot create discussions");
      }

      try {
        const discussion = await discussionData.createDiscussion({
          title,
          content,
          authorId,
          tags,
          company
        });
        await redis.del(`allDiscussions`);
        await redis.del(`discussionId:${discussion.discussionId}`);
        await redis.del(`userId:${authorId}:discussions`);

        await redis.set(
          `discussionId:${discussion.discussionId}`,
          JSON.stringify(discussion),
          "EX",
          300
        ); // 5 minutes

        return discussion;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },

    editDiscussion: async (_, { discussionId, title, content, tags, company }, { req }) => {

      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      discussionId = validation.checkId(discussionId);
      title = validation.checkTitleName(title, "title");
      content = validation.checkContent(content);
      console.log("Editing discussion with tags:", tags);
      if (tags.length > 0) {
        console.log("Validating tags:", tags);
        tags = validation.checkTags(tags);
      }
      if (company) {
        company = validation.checkCompanyName(company);
      }

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const discussion = await discussionData.getDiscussionById(discussionId);
      if (payload.userId !== discussion.authorId) {
        throw new GraphQLError("You can only edit your own discussions");
      }

      if (payload.role === "COMPANY") {
        throw new GraphQLError("Companies cannot edit discussions");
      }

      try {
        const discussion = await discussionData.editDiscussion({
          discussionId,
          title,
          content,
          company,
          tags,
          company
        });
        await redis.del(`allDiscussions`);
        await redis.del(`discussionId:${discussionId}`);
        await redis.del(`userId:${discussion.authorId}:discussions`);
        return discussion;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },

    deleteDiscussion: async (_, { discussionId }, { req }) => {

      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      discussionId = validation.checkId(discussionId);

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const discussion = await discussionData.getDiscussionById(discussionId);
      if (payload.userId !== discussion.authorId && payload.role !== "ADMIN") {
        throw new GraphQLError("You can only delete your own discussions");
      }

      if (payload.role === "COMPANY") {
        throw new GraphQLError("Companies cannot delete discussions");
      }

      try {
        const result = await discussionData.deleteDiscussion(discussionId);
        await redis.del(`allDiscussions`);
        await redis.del(`discussionId:${discussionId}`);
        await redis.del(`discussionId:${discussionId}:replies`);
        await redis.del(`userId:${discussion.authorId}:discussions`);
        return result;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },

    createReply: async (_, { discussionId, content, authorId, parentId, depth }, { req }
    ) => {

      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      const payload = jwt.verify(token, process.env.JWT_SECRET);

      if (payload.role === "COMPANY") {
        throw new GraphQLError("Companies cannot create discussions");
      }

      discussionId = validation.checkId(discussionId);
      content = validation.checkContent(content);
      authorId = validation.checkId(authorId);

      if (parentId) {
        parentId = validation.checkId(parentId);
      }
      depth = (depth && typeof depth === "number" && depth >= 0) ? depth : 0;

      try {
        const reply = await discussionData.createReply({
          discussionId,
          content,
          authorId,
          parentId,
          depth,
        });

        const authorOfDiscussion = await discussionData.getDiscussionById(discussionId);
        if (authorId !== authorOfDiscussion.authorId && parentId == discussionId) {
          
        const lambda = new LambdaClient({
            region: process.env.AWS_REGION || "us-east-2"
            });

        

        const result = await userData.getUserById(authorId);
        const username = result.username;
        const discussion = await discussionData.getDiscussionById(discussionId);
        const discussionAuthorId = discussion.authorId;
        const discussionTitle = discussion.title;

        const payloadData = {
          userId: discussionAuthorId,
          discussionId: discussionId,
          senderId: authorId,
          type: "REPLY",
          title: `New reply in discussion ${discussionTitle}`,
          message: `${username} replied to your discussion.`,
        }

        
        await lambda.send(new InvokeCommand({
          FunctionName: process.env.LAMBDA_FUNCTION_NAME || "function",
          InvocationType: "Event",  
          Payload: JSON.stringify(payloadData),
        }));

        }
        await redis.del(`discussionId:${discussionId}:replies`);

        await redis.del(`discussionId:${discussionId}`);
        return reply;
      } catch (e) {
        console.log(e);
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },


    editReply: async (_, { replyId, content, discussionId }, { req }) => {

      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      console.log("Editing reply:", replyId, content, discussionId);

      replyId = validation.checkId(replyId);
      content = validation.checkContent(content);
      discussionId = validation.checkId(discussionId);

      console.log('test')

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const reply = await discussionData.getReplyById(replyId, discussionId);
      if (payload.userId !== reply.authorId) {
        throw new GraphQLError("You can only edit your own replies");
      }

      if (payload.role === "COMPANY") {
        throw new GraphQLError("Companies cannot edit discussions");
      }

      console.log("Editing reply:", replyId, "with content:", content, "in discussion:", discussionId);

      try {
        const updatedReply = await discussionData.editReply({
          discussionId,
          replyId,
          content,
        });
        await redis.del(`discussionId:${discussionId}:replies`);
        await redis.del(`discussionId:${discussionId}`);
        return updatedReply;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },

    deleteReply: async (_, { replyId, discussionId }, { req }) => {

      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      replyId = validation.checkId(replyId);
      discussionId = validation.checkId(discussionId);

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const reply = await discussionData.getReplyById(replyId, discussionId);
      if (payload.userId !== reply.authorId && payload.role !== "ADMIN") {
        throw new GraphQLError("You can only delete your own replies");
      }

      if (payload.role === "COMPANY") {
        throw new GraphQLError("Companies cannot delete discussions");
      }

      try {
        const result = await discussionData.deleteReply(replyId, discussionId);
        await redis.del(`discussionId:${discussionId}:replies`);
        await redis.del(`discussionId:${discussionId}`);
        return result;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },

    createDiscussionLike: async (_, { discussionId, userId }, { req }) => {

      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      const payload = jwt.verify(token, process.env.JWT_SECRET);

      if (payload.role === "COMPANY") {
        throw new GraphQLError("Companies cannot create discussions");
      }

      try {
        const like = await discussionData.createDiscussionLike(
          discussionId,
          userId
        );
        await redis.del(`discussionId:${discussionId}`);
        await redis.del(`discussionId:${discussionId}:likes`);
        await redis.del(`allDiscussions`);
        console.log("Like created:", like);
        return like;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },

    createReplyLike: async (_, { replyId, userId, discussionId }, { req }) => {

      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      const payload = jwt.verify(token, process.env.JWT_SECRET);

      if (payload.role === "COMPANY") {
        throw new GraphQLError("Companies cannot create discussions");
      }

      replyId = validation.checkId(replyId);
      discussionId = validation.checkId(discussionId);
      userId = validation.checkId(userId);

      try {
        const like = await discussionData.createReplyLike(
          discussionId,
          replyId,
          userId
        );
        await redis.del(`discussionId:${discussionId}:replies`);
        await redis.del(`discussionId:${discussionId}`);
        await redis.del(`reply:${replyId}:likes`);
        return like;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },

    unlikeDiscussion: async (_, { discussionId, userId }, { req }) => {

      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      const payload = jwt.verify(token, process.env.JWT_SECRET);

      if (payload.role === "COMPANY") {
        throw new GraphQLError("Companies cannot create discussions");
      }

      try {
        const result = await discussionData.unlikeDiscussion(discussionId, userId);
        await redis.del(`discussionId:${discussionId}`);
        await redis.del(`discussionId:${discussionId}:likes`);
        await redis.del(`allDiscussions`);
        return result;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },

    unlikeReply: async (_, { discussionId, replyId, userId }, { req }) => {
      const cookie = req.headers.get("cookie") || "";
      const token = cookie.split("auth_token=")[1]?.split(";")[0];
      if (!token) throw new GraphQLError("Not authenticated");

      const payload = jwt.verify(token, process.env.JWT_SECRET);

      if (payload.role === "COMPANY") {
        throw new GraphQLError("Companies cannot create discussions");
      }

      try {
        const result = await discussionData.unlikeReply(discussionId, replyId, userId);
        await redis.del(`discussionId:${discussionId}:replies`);
        await redis.del(`discussionId:${discussionId}`);
        await redis.del(`reply:${replyId}:likes`);
        return result;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },

    incrementDiscussionViews: async (_, { discussionId }) => {
      console.log("incrementDiscussionViews called with discussionId:", discussionId);
      try {
        const result = await discussionData.incrementViews(discussionId);
        await redis.del(`discussionId:${discussionId}`);
        await redis.del(`allDiscussions`);
        return result;
      } catch (e) {
        throw new GraphQLError(e.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
    },

    // create an application listing (company)
    createApplicationListing: async (_, args) => {
      const listingId = uuid();
      const timestamp = new Date().toISOString();

      const link = validation.checkLink(args.link);

      const item = {
        listingId,
        companyId: args.companyId,
        companyName: args.companyName,
        position: args.position,
        description: args.description,
        deadline: args.deadline,
        pay: args.pay || null,
        link: link,
        createdAt: timestamp,
        updatedAt: timestamp,
        savedBy: [],
      };

      try {
        await dynamo.send(
          new PutCommand({
            TableName: "ApplicationListings",
            Item: item,
          })
        );
        //redis
        await redis.del("applicationListings")
        await redis.del(`companyListings:${args.companyId}`)
        return item;
      } catch (e) {
        console.error("Error creating listing:", e.message);
        throw new GraphQLError(`Error creating listing: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    //update an application listing
    updateApplicationListing: async (_, args) => {
      const listingId = validation.checkId(args.listingId);
      const fields = args.fields;
      const now = new Date().toISOString();

      const exprAttrNames = {};
      const exprAttrValues = { ":updatedAt": now };
      const updateParts = [];

      for (const key in fields) {
        if (fields[key] !== undefined) {
          exprAttrNames[`#${key}`] = key;
          exprAttrValues[`:${key}`] = fields[key];
          updateParts.push(`#${key} = :${key}`);
        }
      }

      updateParts.push("updatedAt = :updatedAt");

      const updateExpression = "SET " + updateParts.join(", ");
      let updatedListing;
      try {
        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "ApplicationListings",
            Key: { listingId },
            UpdateExpression: updateExpression,
            ExpressionAttributeNames: exprAttrNames,
            ExpressionAttributeValues: exprAttrValues,
            ReturnValues: "ALL_NEW",
          })
        );
        updatedListing = res.Attributes;
        await redis.del("applicationListings");
        await redis.del(`companyListings:${updatedListing.companyId}`);
        await redis.del(`listingId:${listingId}`);
        return updatedListing;
      } catch (e) {
        throw new GraphQLError(`Error updating listing: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    /* Edit user information */
    editUserProfile: async (_, args) => {
      let userId,
        email,
        username,
        firstName,
        lastName,
        school,
        major,
        location,
        graduationDate,
        bio,
        company,
        desiredRoles,
        interests,
        links,
        phone;
      // 1) Validate input
      let errors = [];
      let updates = {}; // fields to update
      try {
        userId = validation.checkId(args.userId);
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.email) {
          email = validation.checkEmail(args.email);
          updates["email"] = email;
          updates["emailLowerCase"] = email.toLowerCase();
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.username) {
          username = validation.checkUsername(args.username);
          updates["username"] = username;
          updates["usernameLowerCase"] = username.toLowerCase();
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.firstName) {
          firstName = validation.checkName(args.firstName);
          updates["firstName"] = firstName;
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.lastName) {
          lastName = validation.checkName(args.lastName);
          updates["lastName"] = lastName;
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.school !== undefined) {
          const school = validation.checkNonMandatoryString(args.school, "School");
          updates.school = (school === "") ? null : validation.checkSchool(school);
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.major !== undefined) {
          const major = validation.checkNonMandatoryString(args.major, "Major");
          updates.major = (major === "") ? null : validation.checkMajor(major);
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.location !== undefined) {
          const location = validation.checkNonMandatoryString(args.location, "Location");
          updates.location = (location === "") ? null : validation.checkLocation(location);
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.graduationDate !== undefined) {
          const graduationDate =
            validation.checkNonMandatoryString(args.graduationDate, "Graduation Date");
          updates.graduationDate = (graduationDate === "") ? null : validation.checkGraduationDate(graduationDate);
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.bio !== undefined) {
          const bio = validation.checkNonMandatoryString(args.bio, "Bio");
          updates.bio = (bio === "") ? null : validation.checkBio(bio);
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.company !== undefined) {
          const company = validation.checkNonMandatoryString(args.company, "Company");
          updates.company = (company === "") ? null : validation.checkCompanyName(company);
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.desiredRoles !== undefined) {
          updates.desiredRoles = (args.desiredRoles.length === 0) ? [] : validation.checkDesiredRoles(args.desiredRoles);
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.interests !== undefined) {
          updates.interests = (args.interests.length === 0) ? [] : validation.checkInterests(args.interests);
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        if (args.links !== undefined) {
          updates.links = (args.links.length === 0) ? [] : validation.checkLinks(args.links);
        }
      } catch (e) {
        errors.push(e.message);
      }
      try {
        console.log("ARGS PHONE:", args.phone)
        if (args.phone !== undefined) {
          const phone = validation.checkNonMandatoryString(args.phone, "Phone");
          updates.phone = (phone === "") ? null : validation.checkPhone(phone);
          console.log('phone:',phone)
        }
      } catch (e) {
        errors.push(e.message);
      }

      if (errors.length > 0) {
        throw new GraphQLError(`Invalid input:\n${errors.join("\n")}`, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      // 2) Ensure at least one field was given to update
      if (Object.keys(updates).length === 0) {
        throw new GraphQLError(`No valid fields were provided to update.`, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
      updates["updatedAt"] = new Date().toISOString(); // Update the user's 'updated_At' field

      // Make sure the updated email is UNIQUE
      try {
        if (updates.emailLowerCase) {
          const res = await dynamo.send(new QueryCommand({
            TableName: "Users",
            IndexName: "emailLowerCase-index",
            KeyConditionExpression: "emailLowerCase = :e",
            ExpressionAttributeValues: { ":e": updates.emailLowerCase },
            Limit: 1
          }));
          // Check if another user exists with this email
          const userFound = res.Items?.[0];
          if (userFound && userFound.userId !== userId) {
            throw new GraphQLError(`Email already taken: ${updates.email}`, {
              extensions: {code: "BAD_USER_INPUT"}
            });
          }
        }
      } catch (e) {
        console.error(`Error checking email in 'editUserProfile' resolver: ${e.message}`);
        throw new GraphQLError(`Error fetching email in 'editUserProfile': ${e.message}.`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }

      // Make sure the updated username is UNIQUE
      try {
        if (updates.usernameLowerCase) {
          const res = await dynamo.send(new QueryCommand({
            TableName: "Users",
            IndexName: "usernameLowerCase-index",
            KeyConditionExpression: "usernameLowerCase = :u",
            ExpressionAttributeValues: { ":u": updates.usernameLowerCase },
            Limit: 1
          }));
          // Check if another user exists with this username
          const userFound = res.Items?.[0];
          if (userFound && userFound.userId !== userId) {
            throw new GraphQLError(`Username already taken: ${updates.username}`, {
              extensions: {code: "BAD_USER_INPUT"}
            });
          }
        }
      } catch (e) {
        console.error(`Error checking username in 'editUserProfile' resolver: ${e.message}`);
        throw new GraphQLError(`Error fetching username in 'editUserProfile': ${e.message}.`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }

      // 3) Update the user in DynamoDB
      let expressionAttributeNames = {};
      let expressionAttributeValues = {};
      const partsOfTheUpdate = [];
      // Loop through each updated key:value, and add the key:key to 'names' and key:val to 'values'
      for (const key in updates) {
        expressionAttributeNames[`#${key}`] = key;
        expressionAttributeValues[`:${key}`] = updates[key];
        partsOfTheUpdate.push(`#${key} = :${key}`);
      }
      // Now, join the parts of the update into one, comma-separated list to SET each key:value pair in Dynamo
      const updateExpression = `SET ${partsOfTheUpdate.join(", ")}`;

      console.log("UPDATE EXPRESSION:", updateExpression)
      // DynamoDB call to update
      let updatedUser;
      try {
        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "Users",
            Key: { userId },
            UpdateExpression: updateExpression,
            ExpressionAttributeNames: expressionAttributeNames,
            ExpressionAttributeValues: expressionAttributeValues,
            ReturnValues: "ALL_NEW",
          })
        );
        updatedUser = res.Attributes;
        delete updatedUser.password;
      } catch (e) {
        throw new GraphQLError(
          `Error updating user in resolver: ${e.message}`,
          {
            extensions: { code: "INTERNAL_SERVER_ERROR" },
          }
        );
      }

      // 4) Update Redis cache
      try {
        await redis.setex(
          `userId:${userId}`,
          300,
          JSON.stringify(updatedUser)
        );
        // Delete all users from cache
        await redis.del(`users`);
        return updatedUser;
      } catch (e) {
        throw new GraphQLError(
          `Redis error in edit user resolver: ${e.message}`,
          {
            extensions: { code: "INTERNAL_SERVER_ERROR" },
          }
        );
      }
    },
    editCompanyProfile: async (_, args) => {
      let companyId, companyName, industry, website, email, location, bio;

      let errors = [];
      let updates = {}; // fields to update

      // 1) Validate companyId
      try {
        companyId = validation.checkId(args.companyId);
      } catch (e) {
        errors.push(e.message);
      }

      // 2) Validate companyName
      try {
        if (args.companyName) {
          companyName = validation.checkCompanyName(args.companyName);
          updates["companyName"] = companyName;
        }
      } catch (e) {
        errors.push(e.message);
      }

      // 3) Validate industry
      try {
        if (args.industry) {
          industry = validation.checkIndustry(args.industry);
          updates["industry"] = industry;
        }
      } catch (e) {
        errors.push(e.message);
      }

      // 4) Validate website
      try {
        if (args.website) {
          website = validation.checkLink(args.website);
          updates["website"] = website;
        }
      } catch (e) {
        errors.push(e.message);
      }

      // 5) Validate email
      try {
        if (args.email) {
          email = validation.checkEmail(args.email);
          updates["email"] = email;
          updates["emailLowerCase"] = email.toLowerCase();
        }
      } catch (e) {
        errors.push(e.message);
      }

      // 6) Validate location
      try {
        if (args.location) {
          location = validation.checkLocation(args.location);
          updates["location"] = location;
        }
      } catch (e) {
        errors.push(e.message);
      }

      // 7) Validate bio
      try {
        if (args.bio !== undefined) {
          const bio = validation.checkNonMandatoryString(args.bio, "Bio");
          updates.bio = (bio === "") ? null : validation.checkBio(bio);
        }
      } catch (e) {
        errors.push(e.message);
      }

      // Throw collected errors
      if (errors.length > 0) {
        throw new GraphQLError(`Invalid input:\n${errors.join("\n")}`, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      // Ensure at least one field was provided
      if (Object.keys(updates).length === 0) {
        throw new GraphQLError(`No valid fields provided to update.`, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      // Make sure the updated email is UNIQUE
      try {
        if (updates.emailLowerCase) {
          const res = await dynamo.send(new QueryCommand({
            TableName: "Companies",
            IndexName: "emailLowerCase-index",
            KeyConditionExpression: "emailLowerCase = :e",
            ExpressionAttributeValues: { ":e": updates.emailLowerCase },
            Limit: 1
          }));
          // Check if another company exists with this email
          const companyFound = res.Items?.[0];
          if (companyFound && companyFound.companyId !== companyId) {
            throw new GraphQLError(`Email already taken: ${updates.email}`, {
              extensions: {code: "BAD_USER_INPUT"}
            });
          }
        }
      } catch (e) {
        console.error(`Error checking email in 'editCompanyProfile' resolver: ${e.message}`);
        throw new GraphQLError(`Error fetching email in 'editCompanyProfile': ${e.message}.`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }

      updates["updatedAt"] = new Date().toISOString();

      // Build DynamoDB update expressions
      let expressionAttributeNames = {};
      let expressionAttributeValues = {};
      let partsOfUpdate = [];

      for (const key in updates) {
        expressionAttributeNames[`#${key}`] = key;
        expressionAttributeValues[`:${key}`] = updates[key];
        partsOfUpdate.push(`#${key} = :${key}`);
      }

      const updateExpression = `SET ${partsOfUpdate.join(", ")}`;

      // 8) Update DynamoDB
      let updatedCompany;
      try {
        const res = await dynamo.send(
          new UpdateCommand({
            TableName: "Companies",
            Key: { companyId },
            UpdateExpression: updateExpression,
            ExpressionAttributeNames: expressionAttributeNames,
            ExpressionAttributeValues: expressionAttributeValues,
            ReturnValues: "ALL_NEW",
          })
        );

        updatedCompany = res.Attributes;
        delete updatedCompany.password;
      } catch (e) {
        throw new GraphQLError(`Error updating company: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }

      // 9) Update Redis cache
      try {
        await redis.setex(
          `companyId:${companyId}`,
          300,
          JSON.stringify(updatedCompany)
        );
        // Delete all companies from cache
        await redis.del(`companies`);
        return updatedCompany;
      } catch (e) {
        throw new GraphQLError(
          `Redis error in edit company resolver: ${e.message}`,
          {
            extensions: { code: "INTERNAL_SERVER_ERROR" },
          }
        );
      }
    },

    createNotification: async (_, args) => {
      let userId = validation.checkId(args.userId);
      let type = validation.checkString(args.type, "type");
      let message = validation.checkString(args.message, "message");
      let title = args.title ? validation.checkString(args.title, "title") : null;


      const item = {
        userId,
        type,
        title,
        message,
      };

      try {
        const notification = await notificationData.createNotification(item);

        console.log('deleting...')
        await redis.del(`notifications:userId:${userId}`);
        await redis.del(`userId:${userId}`);

        return notification;
      } catch (e) {
        console.error(`createNotification resolver error: ${e.message}`);
        throw new GraphQLError(`Error creating notification: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    deleteNotification: async (_, args) => {
      let notificationId = validation.checkId(args.notificationId);
      let userId = validation.checkId(args.userId);

      try {
        await dynamo.send(
          new DeleteCommand({
            TableName: "Notifications",
            Key: { notificationId, userId },
          })
        );

        await redis.del(`notifications:userId:${userId}`);

        return true;
      } catch (e) {
        console.error(`deleteNotification resolver error: ${e.message}`);
        throw new GraphQLError(`Error deleting notification: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    markNotificationAsRead: async (_, args) => {
      let notificationId = validation.checkId(args.notificationId);
      let userId = validation.checkId(args.userId);

      try {
        const notification = await notificationData.readNotification(notificationId, userId);

        await redis.del(`notifications:userId:${userId}`);

        return notification;
      } catch (e) {
        console.error(`readNotification resolver error: ${e.message}`);
        throw new GraphQLError(`Error marking notification as read: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    makeAdmin: async (_, { userId }, { req }) => {
      // 1) Make sure the user is an admin
      validation.isAdmin(req);

      // 2) Validate the id
      userId = validation.checkId(userId);

      try {
        const res = await dynamo.send(new UpdateCommand({
          TableName: "Users",
          Key: { userId },
          UpdateExpression: "SET isAdmin = :true",
          ConditionExpression: "attribute_exists(userId) AND isAdmin = :false",
          ExpressionAttributeValues: {
            ":true": true,
            ":false": false
          },
          ReturnValues: "ALL_NEW"
        }));

        delete res.Attributes.password;

        // Clear caches
        await redis.del("users");
        await redis.del(`userId:${userId}`);

        return res.Attributes;
      } catch (e) {
        if (e.name === "ConditionalCheckFailedException") {
        throw new GraphQLError(`User not found or is already admin`, {
          extensions: { code: "BAD_REQUEST" }
        });
        }
        throw new GraphQLError(`Failed to make user admin: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" }
        });
      }
    },
    deleteApplicationListing: async(_, {listingId}, {req}) => {
        listingId = validation.checkId(listingId)
        const cookie = req.headers.get("cookie") || "";
        const token = cookie.split("auth_token=")[1]?.split(";")[0];
        if (!token) return null;

        // 2) Verify JWT
        let decodedJWT;
        try {
          decodedJWT = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
          return null;
        }
        if(decodedJWT.role !== "COMPANY"){
          throw new GraphQLError("Only companies can delete listings", {
            extensions: { code: "FORBIDDEN" },
          });
        }
        const listing = await dynamo.send(
          new GetCommand({
            TableName: "ApplicationListings",
            Key: {listingId},
          })
        )
        if(!listing.Item){
          throw new GraphQLError("Listing not found", {
            extensions: {code: "NOT_FOUND"},
          })
        }
        if(listing.Item.companyId !== decodedJWT.companyId){
            throw new GraphQLError("Not authorized to delete this listing", {
            extensions: { code: "FORBIDDEN" },
          });
        }
        await dynamo.send(
          new DeleteCommand({
            TableName: "ApplicationListings",
            Key:{listingId},
          })
        )
        await redis.del("applicationListings");
        await redis.del(`companyListings:${decodedJWT.companyId}`);
        await redis.del(`listingId:${listingId}`);

        //redis here
        return true;


    },

    deleteUser: async (_, { userId }, { req }) => {
      // 1) Make sure user trying to delete is an admin
      const admin = validation.isAdmin(req);

      // 2) Validate user id
      userId = validation.checkId(userId);

      // 3) Prevent admin from deleting themself
      if (admin.userId === userId) {
        throw new GraphQLError("Admins cannot delete themselves!", {
          extensions: { code: "FORBIDDEN" }
        });
      }

      // 4) Check that user and exists and then delete the user from Dynamo
      try {
        const exists = await dynamo.send(new GetCommand({
          TableName: "Users",
          Key: {userId}
        }));

        if (!exists.Item) {
          throw new GraphQLError("User not found", {
            extensions: { code: "NOT_FOUND" }
          });
        }

        if (exists.Item.isAdmin) {
          throw new GraphQLError("Admins cannot delete other admins", {
            extensions: { code: "FORBIDDEN" }
          });
        }

        await dynamo.send(new DeleteCommand({
            TableName: "Users",
            Key: { userId },
            ConditionExpression: "attribute_exists(userId)"
        }));

        // 5) Update cache
        await redis.del("users");
        await redis.del(`userId:${userId}`);

        return true;
      } catch (e) {
        if (e.name === "ConditionalCheckFailedException") {
          throw new GraphQLError("User not found", {
            extensions: { code: "NOT_FOUND" }
          });
        }
        throw new GraphQLError(`Failed to delete user: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" }
        });
      }
    },

    deleteCompany: async (_, { companyId }, { req }) => {
      // 1) Make sure user trying to delete is an admin
      validation.isAdmin(req);

      // 2) Validate company id
      companyId = validation.checkId(companyId);

      // 3) Delete company from DynamoDB
      try {
        const exists = await dynamo.send(new GetCommand({
          TableName: "Companies",
          Key: {companyId}
        }));

        if (!exists.Item) {
          throw new GraphQLError("Company not found", {
            extensions: { code: "NOT_FOUND" }
          });
        }

        await dynamo.send(new DeleteCommand({
            TableName: "Companies",
            Key: {companyId},
            ConditionExpression: "attribute_exists(companyId)"
        }));

        // 4) Update cache
        await redis.del("companies");
        await redis.del(`companyId:${companyId}`);

        return true;
      } catch (e) {
        throw new GraphQLError(`Failed to delete company: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" }
        });
      }
    },

    /* Let an admin verify a company */
    approveCompany: async (_, args, {req}) => {
      // 1) Only let admins approve companies
      const admin = validation.isAdmin(req);

      // 2) Validate ID
      const companyId = validation.checkId(args.companyId);

      // 3) Update 'isVerified' field to 'true' for the company
      try {
        const res = await dynamo.send(new UpdateCommand({
          TableName: "Companies",
          Key: {companyId},
          UpdateExpression: "SET isVerified = :true",
          ConditionExpression: "attribute_exists(companyId) AND isVerified = :false",
          ExpressionAttributeValues: {
            ":true": true,
            ":false": false
          },
          ReturnValues: "ALL_NEW"
        }));

        const updatedCompany = res.Attributes;
        delete updatedCompany.password;

        // Clear Redis caches
        await redis.del("companies");
        await redis.del(`companyId:${companyId}`);
        return updatedCompany;
      } catch (e) {
        console.error(`Failed to verify company in resolver: ${e.message}`);
        if (e.name === "ConditionalCheckFailedException") {
          throw new GraphQLError("Company not found or already approved.", {
              extensions: { code: "BAD_REQUEST" }
          });
        }
        throw new GraphQLError(`Failed to verify company: ${e.message}`, {
          extensions: { code: "INTERNAL_SERVER_ERROR" }
        });
      }
    }

  },

  /* User relation to applications */
  User: {
    applications: async (parent) => {
      // 1) Validate input
      const userId = parent.userId;
      console.log("apps")
      // 2) Query DynamoDB GSI on userId
      const results = await dynamo.send(
        new QueryCommand({
          TableName: "applications",
          IndexName: "userId-index",
          KeyConditionExpression: "userId = :u",
          ExpressionAttributeValues: {
            ":u": userId,
          },
        })
      );

      // 3) Return the applications for this user
      return results.Items || [];
    },

    notifications: async (parent) => {
      const userId = parent.userId;

      try {
        // Check Redis cache first
        let cached = await redis.get(`notifications:userId:${userId}`);
        if (cached) {
          return JSON.parse(cached);
        }

        // If not in cache, query DynamoDB
        console.log("Fetching notifications from DynamoDB for userId:", userId);
        const notifications = await notificationData.getNotificationsByUserId(userId);

        // Cache the result in Redis for 5 minutes
        await redis.set(
          `notifications:userId:${userId}`,
          JSON.stringify(notifications),
          "EX",
          300
        );
        return notifications;
      } catch (error) {
        console.error("Error fetching notifications:", error);
        return [];
      }
    },
  },

  DiscussionPost: {
    author: async (parent) => {
      const id = parent.authorId;

      // Check Redis
      let cached = await redis.get(`userId:${id}`);
      if (cached) return JSON.parse(cached);

      // Otherwise fetch from DB
      const user = await userData.getUserById(id);

      await redis.set(`userId:${id}`, JSON.stringify(user), "EX", 300); // 5 minutes

      return user;
    },



    likedByUser: async (parent, _, { req }) => {
      try {
        console.log("Resolving likedByUser for discussionId:", parent.discussionId);
        // When creating a new discussion: always false
        if (!parent.discussionId) return false;

        // If no request object, anonymous user, false
        if (!req || !req.headers) return false;

        const cookie = req.headers.get("cookie") || "";
        const token = cookie.split("auth_token=")[1]?.split(";")[0];
        if (!token) return false;

        let decodedJWT;
        try {
          decodedJWT = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
          return false;
        }

        const userId = decodedJWT.userId;
        if (!userId) return false;

        const liked = await discussionData.discussionLikedByUser(
          parent.discussionId,
          userId
        );

        return !!liked; // ALWAYS return boolean
      } catch (err) {
        console.error("Error in DiscussionPost.likedByUser:", err);
        return false;
      }
    },

    
  },

  Reply: {
    content: (parent) => parent.content,

    author: async (parent) => {
      const id = parent.authorId;

      let cached = await redis.get(`userId:${id}`);
      if (cached) return JSON.parse(cached);

      const user = await userData.getUserById(id);
      await redis.set(`userId:${id}`, JSON.stringify(user), "EX", 300); 

      return user;
    },
    likedByUser: async (parent, _, { req }) => {
      try {
        if (!req || !req.headers) return false;

        const cookie = req.headers.get("cookie") || "";
        const token = cookie.split("auth_token=")[1]?.split(";")[0];
        if (!token) return false;

        let decodedJWT;
        try {
          decodedJWT = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
          return false;
        }

        const userId = decodedJWT.userId;
        if (!userId) return false;

        return await discussionData.replyLikedByUser(
          parent.replyId,
          parent.discussionId,
          userId
        );
      } catch (e) {
        console.error("Error in reply likedByUser resolver:", e);
        return false;
      }
    },
  },

};
