"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useMutation } from "@apollo/client/react";
import mutations from "@/app/graphql/queries";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import helpers from '@/lib/helpers.js'

function LoginPage() {
    const router = useRouter();
    const auth = useAuth();
    // States
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    // Apollo client login mutation
    const [login , {loading}] = useMutation(mutations.LOGIN_APPLICANT, {
        // Runs when mutation returns successfully
        onCompleted: (data) => {
            // GraphQL login mutation will return `{user, token}`
            const {user, token} = data.loginApplicant;
            if (!user) {
                setMessage("Invalid login credentials.");
                return;
            }
            // Save the jwt in a cookie
            console.log('user:',user)
            console.log('token:', token)
            document.cookie = `auth_token=${token}; path=/; samesite=strict`
            // Update AuthContext 'user' state
            auth.setUser(user)
            // Redirect to the user's profile
            //router.push(`/profile/${user.userId}`);
            router.push(`/`);
        },
        // Runs when mutation fails
        onError: (e) => {
            console.log("Backend error - invalid login credentials.")
            console.log(e.message)
            setMessage(e.message);
        }
    });

    // Redirect logged-in users
    useEffect(() => {
        if (!auth.loading && auth.user) {
            router.push('/');
        }
    }, [auth.user, auth.loading, router]);
    

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        // Validate input
        let formEmail, formPassword;
        try {
            formEmail = helpers.checkEmail(email);
        } catch (e) {
            console.log(`Frontend login error: ${e.message}`);
            setMessage('Invalid login credentials.');
            return;
        }
        try {
            formPassword = helpers.checkPassword(password);
        } catch (e) {
            console.log(`Frontend login error: ${e.message}`);
            setMessage('Invalid login credentials.');
            return;
        }

        // Call GraphQL mutation
        login({
            variables: {
                email: formEmail,
                password: formPassword
            }
        });
    };

  return (
    <div className="login-page">
        <form onSubmit={handleSubmit} className="login-form">
            <h1 className="login-title">Applicant Login</h1>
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
            <p className="signup-link">Dont have an account? <Link href="/applicant/signup">Sign up</Link></p>
        </form>
    </div>
  );
}

export default LoginPage;