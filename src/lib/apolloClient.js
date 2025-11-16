"use client";

import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

// Source: https://arnab-k.medium.com/graphql-integration-in-next-js-with-apollo-client-430c825fa5ac

// Creating our Apollo GraphQL client
const client = new ApolloClient({
  link: new HttpLink({
    uri: "/api/graphql",
    credentials: "include"
  }),
  cache: new InMemoryCache(),
});

export default client;