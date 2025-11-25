import { ApolloServer } from "@apollo/server";
import { typeDefs } from "@/app/graphql/typeDef";
import { resolvers } from "@/app/graphql/resolvers";
import redis from "@/config/redis";

export const runtime = "nodejs"; // IMPORTANT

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

await graphQLServer.start();

function getCookie(req, name) {
    const raw = req.headers.get("cookie") || "";
    const match = raw.split(";").find((c) => c.trim().startsWith(name + "="));
    return match ? match.split("=")[1] : null;
  }
  
  async function createContext(req) {
    const token = getCookie(req, "auth_token");
  
    if (!token) {
      return { req, user: null, redis };
    }
  
    const raw = await redis.get(`token:${token}`);
    const user = raw ? JSON.parse(raw) : null;
  
    return { req, user, redis };
  }
  
  export async function POST(req) {
    const body = await req.json();
    const contextValue = await createContext(req);
  
    const response = await graphQLServer.executeOperation(body, { contextValue });
  
    return new Response(JSON.stringify(response.body.singleResult), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  
  export function GET() {
    return new Response("GraphQL endpoint. Use POST.", { status: 200 });
  }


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