"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useMutation } from "@apollo/client/react";
import mutations from "@/app/graphql/queries";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import helpers from '@/lib/helpers.js'

function CompanyLoginPage() {
    const router = useRouter();
    const auth = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const [login, { loading }] = useMutation(mutations.LOGIN_COMPANY, {
        onCompleted: (data) => {
            const { company, token } = data.loginCompany;

            if (!company) {
                setMessage("Invalid login credentials.");
                return;
            }

            // Store token
            document.cookie = `auth_token=${token}; path=/; SameSite=Strict`;

            // IMPORTANT FIX: use company, NOT user
            auth.setUser({ ...company, role: "COMPANY" });

            // Redirect home
            router.push("/");
        },

        onError: (err) => {
            console.log("Company login error:", err.message);
            setMessage(err.message);
        }
    });

    useEffect(() => {
        if (!auth.loading && auth.user) {
            router.push("/");
        }
    }, [auth.user, auth.loading, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        let formEmail, formPassword
        try{
            formEmail = helpers.checkEmail(email)
        }
        catch(e){
            console.log(`Frontend login error: ${e.message}`)
            setMessage('Invalid login credentials.')
            return
        }
        try{
            formPassword = helpers.checkPassword(password)
        }
        catch(e){
            console.log(`Frontend login error: ${e.message}`)
            setMessage('Invalid login credentials.')
            return;
        }
        login({
            variables: { email: formEmail, password: formPassword }
        });
    };

    return (
        <div className="login-page">
            <form onSubmit={handleSubmit} className="login-form">
                <h1 className="login-title">Company Login</h1>

                <label>Email:</label>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <label>Password:</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>

                {message && <p className="login-message">{message}</p>}

                <p className="signup-link">
                    Don’t have a company account?  
                    <Link href="/signup/company"> Sign up</Link>
                </p>
            </form>
        </div>
    );
}

export default CompanyLoginPage;
