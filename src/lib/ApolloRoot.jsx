
"use client";

import { ApolloProvider } from "@apollo/client/react";
import client from "./apolloClient";

export default function ApolloRoot({ children }) {
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
