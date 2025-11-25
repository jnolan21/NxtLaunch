'use client';

import { createContext, useContext, useState, useEffect } from "react";
import client from "@/lib/apolloClient";
import mutations from "@/app/graphql/queries";
import { useRouter } from "next/navigation";


// Create the context for state management
const AuthContext = createContext();

// Provider component to wrap every page in
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);   // Stores the currently logged-in user
    const [loading, setLoading] = useState(true); // To know if we’re fetching the user or not
    const router = useRouter();

    useEffect(() => {
        async function fetchUser() {
            try {
                // Fetch the current user
                const {data} = await client.query({query: mutations.ME_QUERY})
                // Set the user state to the user or null for the whole app
                console.log("AUTHCONTEXT.jsx - user");
                console.log(data)
                setUser(data?.me || null);
            } catch (err) {
                console.error("Failed to fetch user:", err);
                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        fetchUser();
    }, []);

    // Logout function to clear state
    const logout = async () => {
        // Remove the auth_token cookie from client browser
        document.cookie = "auth_token=; path=/; max-age=0; samesite=strict";
        // Clear the user state
        setUser(null);
        // Redirect to '/login'
        router.push('/login');
    }

    // Wrap our whole app in the Context API
    return (
        <AuthContext.Provider value={{ user, setUser, loading, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// Export a hook that we can easily call
export function useAuth() {
    return useContext(AuthContext);
}