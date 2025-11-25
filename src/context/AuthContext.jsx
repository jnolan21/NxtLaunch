'use client';

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import client from "@/lib/apolloClient";
import queries from "@/app/graphql/queries";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Runs on initial load
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await client.query({
          query: queries.ME_QUERY,
          fetchPolicy: "no-cache" 
        });

        setUser(data?.me || null);
      } catch (err) {
        console.error("AuthContext: Failed to fetch user:", err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  // Login function — your mutation already returns token + user
  const login = async (email, password) => {
    const { data } = await client.mutate({
      mutation: queries.LOGIN,
      variables: { email, password }
    });

    const { token, user } = data.login;

    // Store token in cookie
    document.cookie = `auth_token=${token}; path=/; SameSite=Strict`;

    setUser(user);
    router.push("/dashboard");
  };

  // Logout function
  const logout = async () => {
    try {
      await client.mutate({ mutation: queries.LOGOUT });
    } catch {}

    // Clear cookie
    document.cookie = "auth_token=; path=/; max-age=0; SameSite=Strict";

    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
