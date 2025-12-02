"use client";

import { ApolloClient, InMemoryCache, HttpLink, from } from "@apollo/client";
import { onError } from "@apollo/client/link/error";

// Error logging link
const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) {
    console.error("GraphQL Errors:", graphQLErrors);
  }
  if (networkError) {
    console.error("Network Error:", networkError);
  }
});

// HTTP link to your API route
const httpLink = new HttpLink({
  uri: "/api/graphql",
  credentials: "include",   
});

// Apollo Client instance
const client = new ApolloClient({
  link: from([errorLink, httpLink]),
  cache: new InMemoryCache({
    addTypename: false,  
  }),
});

export default client;
