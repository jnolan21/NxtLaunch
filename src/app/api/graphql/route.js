import { createSchema, createYoga } from "graphql-yoga";
import { ApolloServer } from '@apollo/server';
import { typeDefs } from "@/app/graphql/typeDef";
import { resolvers } from "@/app/graphql/resolvers";

// Source: https://daily.dev/blog/next-js-graphql-integration-basics#project-structure

/* Purose of this file:
    - Setting up an Apollo GraphQL server that we can call from the frontend
        via the API endpoint "src/app/api/graphql"
    - So we can call POST "/api/graphql" and get a GraphQL API back
*/

const apollo = new ApolloServer({
    typeDefs,
    resolvers,
  });
  
  // Start Apollo standalone (required in Apollo v4)
  await apollo.start();
  
  // Convert Apollo schema into Yoga schema
  const yoga = createYoga({
    schema: createSchema({
      typeDefs,
      resolvers,
    }),
    graphqlEndpoint: "/api/graphql",
    fetchAPI: { Response },
    context: ({request}) => {
        return {req: request};
    },
    maskedErrors: false,
    logging: true,
  });
  
  // Export Next.js 16-compatible handlers
  export { yoga as GET, yoga as POST };


/*
// Create our GraphQL server
const graphQLServer = new ApolloServer({
    typeDefs,
    resolvers,
});

// This creates our Next.js request handler that will run our Apollo Server
/* Note: The second argument allows us to define a "content", which if info that
    is shared with every resolver


export const handler = startServerAndCreateNextHandler(graphQLServer, {
    context: async (req) => {
        const userId = req.headers["x-user-id"] || null;
        return {redis, userId}
    },
});
/*
const handler = startServerAndCreateNextHandler(graphQLServer, {
    context: async (req) => {
        // 1) Read the session_id cookie
        const sessionId = req.cookies.get("session_id")?.value;

        // 2) If there is no cookie, then the user is not logged in
        if (!sessionId) {
            return {user: null, redis};
        }

        // 3) Load the session data for this user from Redis
        const redisUserSession = await redis.get(`session:${sessionId}`);

        // 4) Parse the user JSON if it exists in Redis
        const user = (redisUserSession) ? JSON.parse(redisUserSession) : null;

        // 5) Return the request (req), redis client (redis) and user to make it available to all GraphQL resolvers
        return {req, res, user};
    },
});


export { handler as GET, handler as POST };
*/