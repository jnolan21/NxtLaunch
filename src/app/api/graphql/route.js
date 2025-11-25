import { registerApolloClient } from "@apollo/client-integration-nextjs";
import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";
import { ApolloServer } from "@apollo/server";

// export const { getClient } = registerApolloClient(() => {
//   return new ApolloClient({
//     cache: new InMemoryCache(),
//     link: new HttpLink({
//       uri: "/api/graphql",
//       credentials: "include"
//     }),
//   });
// });

const graphQLServer = new ApolloServer({
    typeDefs,
    resolvers,
});

export const handler = startServerAndCreateNextHandler(graphQLServer, {
    context: async (req) => {
        const userId = req.headers["x-user-id"] || null;
        return {redis, userId}
    },
});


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