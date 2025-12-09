"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useMutation } from "@apollo/client/react";
import mutations from "@/app/graphql/queries";
import { useRouter } from "next/navigation";

function ApplicantSignup() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        email: "",
        username: "",
        firstName: "",
        lastName: "",
        password: "",
        confirmPassword: ""
    });
    const [message, setMessage] = useState("");

    // Apollo GraphQL mutation hook
    const [register, {loading}] = useMutation(mutations.REGISTER_APPLICANT, {
        // Successful registration
        onCompleted: (data) => {
            const user = data?.registerApplicant;
            if (user) {
                setMessage(`Signup successful! Welcome, ${user.firstName} ${user.lastName}`);
                router.push("/applicant/login");
            }
        },
        // Registration unsuccessful
        onError: (e) => {
            setMessage(e.message);
        },
    })

    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        // Call the GraphQL mutation
        register({
            variables: {
                email: formData.email,
                username: formData.username,
                firstName: formData.firstName,
                lastName: formData.lastName,
                password: formData.password,
                confirmPassword: formData.confirmPassword,
            }
        })
    };

  return (
    <div className="login-page">
        <form onSubmit={handleSubmit} className="login-form">
            <h1 className="login-title">Applicant Sign up</h1>
            <label>Email:</label>
            <input 
                type="email" 
                value={formData.email} 
                onChange={(e) => setFormData(prev => ({...prev, email: e.target.value}))} 
                required
            />

            <label>Username:</label>
            <input 
                type="text" 
                value={formData.username} 
                onChange={(e) => setFormData(prev => ({...prev, username: e.target.value}))} 
                required
            />

            <label>First Name:</label>
            <input 
                type="text" 
                value={formData.firstName} 
                onChange={(e) => setFormData(prev => ({...prev, firstName: e.target.value}))} 
                required
            />

            <label>Last Name:</label>
            <input 
                type="text" 
                value={formData.lastName} 
                onChange={(e) => setFormData(prev => ({...prev, lastName: e.target.value}))} 
                required
            />

            <label>Password:</label>
            <input 
                type="password" 
                value={formData.password} 
                onChange={(e) => setFormData(prev => ({...prev, password: e.target.value}))}
                required
            />

            <label>Confirm Password:</label>
            <input 
                type="password" 
                value={formData.confirmPassword} 
                onChange={(e) => setFormData(prev => ({...prev, confirmPassword: e.target.value}))}
                required
            />
            <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Sign up"}
            </button>

            {message && <p className="login-message">{message}</p>}
            <p className="signup-link">Already have an account? <Link href="/applicant/login">Log in</Link></p>
        </form>
    </div>
  );
}

export default ApplicantSignup;