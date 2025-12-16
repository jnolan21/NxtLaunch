"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useMutation } from "@apollo/client/react";
import mutations from "@/app/graphql/queries";
import { useRouter } from "next/navigation";
import helpers from '@/lib/helpers.js'
import styles from '../styling.module.css'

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
    const [errors, setErrors] = useState([]);
    

    // Apollo GraphQL mutation hook
    const [register, {loading}] = useMutation(mutations.REGISTER_APPLICANT, {
        // Successful registration
        onCompleted: (data) => {
            const user = data?.registerApplicant;
            if (user) {
                setMessage(`Signup successful! Welcome, ${user.firstName} ${user.lastName}`);
                router.push("/login");
            }
        },
        // Registration unsuccessful
        onError: (e) => {
            // Get the 'errors'
            //console.log("ERRRRRRRROR:", e?.graphQLErrors)
            const backendErrorsObject = e?.graphQLErrors?.[0];
            const validationErrors = backendErrorsObject?.extensions?.errors;
            console.log("VALIDATION ERRORS", validationErrors)
            // 1) Validation errors array
            if (Array.isArray(validationErrors)) {
                setMessage("");
                setErrors(validationErrors);
                //console.log(`Backend error -`, validationErrors);
                return;
            }
            // 2) Backend error was from Dynamo, so it didn't return 'errors' array
            const error = backendErrorsObject?.message || e?.message || "Failed to register user.";
            setErrors([]);
            setMessage(error);
            console.log(`Backend error -`, error);
        },
    })

    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setErrors([]);

        // 1) Input validation
        let tempErrors = [];
        let email, username, firstName, lastName, password, confirmPassword;
        // Call the GraphQL mutation
        console.log(formData)
        try {
            email = helpers.checkEmail(formData.email);
            email = email.trim();
        } catch (e) {
            tempErrors.push(e.message);
        }
        try {
            username = helpers.checkUsername(formData.username);
            username = username.trim();
        } catch (e) {
            tempErrors.push(e.message);
        }
        try {
            firstName = helpers.checkName(formData.firstName, 'First name');
            firstName = firstName.trim();
        } catch (e) {
            tempErrors.push(e.message);
        }
        try {
            lastName = helpers.checkName(formData.lastName, 'Last name');
            lastName = lastName.trim();
        } catch (e) {
            tempErrors.push(e.message);
        }
        try {
            password = helpers.checkPassword(formData.password);
            confirmPassword = helpers.checkPassword(formData.confirmPassword);
        } catch (e) {
            tempErrors.push(e.message);
        }
        if (password !== confirmPassword) {
            tempErrors.push("Passwords do not match.");
        }
        console.log("DATA POST VALIDATION:", {email, username, firstName, lastName, password, confirmPassword});
        //console.log(tempErrors)

        if (tempErrors.length > 0) {
            console.log("Frontend register errors!")
            setErrors(tempErrors);
            return;
        }

        // Call the GraphQL mutation
        register({
            variables: {
                email,
                username,
                firstName,
                lastName,
                password,
                confirmPassword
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

            {errors.length > 0 && (
                <ul className={styles.errors}>
                    {errors.map((error, i) => (
                        <li key={i} className={styles.errorsItem}>{error}</li>
                    ))}
                </ul>
            )}
            <p className="signup-link">Already have an account? <Link href="/login/applicant">Log in</Link></p>
        </form>
    </div>
  );
}

export default ApplicantSignup;
