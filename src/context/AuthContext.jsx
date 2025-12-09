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

    /** ----------------------------------------------------
   * FETCH USER ON PAGE LOAD
   * Checks:
   *   1. me       → Applicant
   *   2. meCompany → Company
   * ---------------------------------------------------- */
  useEffect(() => {
    async function fetchUser() {
      try {
        /** 🟦 Try getting the APPLICANT */
        const { data: applicantData } = await client.query({
          query: queries.ME_QUERY,
          fetchPolicy: "no-cache"
        });

        if (applicantData?.me) {
          setUser({ ...applicantData.me, role: "APPLICANT" });
          setLoading(false);
          return;
        }

        /** 🟪 Try getting the COMPANY */
        const { data: companyData } = await client.query({
          query: queries.ME_COMPANY,
          fetchPolicy: "no-cache"
        });

        if (companyData?.meCompany) {
          setUser({ ...companyData.meCompany, role: "COMPANY" });
          setLoading(false);
          return;
        }

        /** None logged in */
        setUser(null);
      } catch (err) {
        console.error("AuthContext fetchUser error:", err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, []);

  /** ----------------------------------------------------
   * LOGIN FOR APPLICANTS
   * ---------------------------------------------------- */
  const loginApplicant = async (email, password) => {
    const { data } = await client.mutate({
      mutation: queries.LOGIN_APPLICANT,
      variables: { email, password }
    });

    const { token, user } = data.loginApplicant;

    // Save token
    document.cookie = `auth_token=${token}; path=/; SameSite=Strict`;

    // Save user
    setUser({ ...user, role: "APPLICANT" });

    router.push("/");
  };

  /** ----------------------------------------------------
   * LOGIN FOR COMPANIES
   * ---------------------------------------------------- */
  const loginCompany = async (email, password) => {
    const { data } = await client.mutate({
      mutation: queries.LOGIN_COMPANY,
      variables: { email, password }
    });

    const { token, company } = data.loginCompany;

    document.cookie = `auth_token=${token}; path=/; SameSite=Strict`;

    await client.clearStore();

    setUser({ ...company, role: "COMPANY" });

    router.push("/");
  };

  // Logout function
  const logout = async () => {
    try {
      await client.mutate({ mutation: queries.LOGOUT });
    } catch {}

    // Clear cookie
    document.cookie = "auth_token=; path=/; max-age=0; SameSite=Strict";
    await client.clearStore();

    setUser(null);
    router.push("/");
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, loginApplicant,loginCompany, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}