"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useMutation } from "@apollo/client/react";
import mutations from "@/app/graphql/queries";
import { useRouter } from "next/navigation";
import helpers from '@/lib/helpers.js'
import styles from '../styling.module.css'

function CompanySignup() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        companyName: "",
        industry: "",
        website: "",
        email: "",
        location: "",
        password: "",
        confirmPassword: ""
    });

    const [message, setMessage] = useState("");
    const [errors, setErrors] = useState([]);

    // GraphQL Mutation
    const [registerCompany, { loading }] = useMutation(mutations.REGISTER_COMPANY, {
        onCompleted: (data) => {
            const company = data?.registerCompany;
            if (company) {
                setMessage(`Signup successful! Welcome, ${company.companyName}`);
                router.push("/login/company");
            }
        },
        onError: (e) => {
            setMessage(e.message);
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        setMessage("");
        setErrors([]);

        // 1) Validate input
        let tempErrors = [];
        let companyName, industry, website, email, location, password, confirmPassword;
        console.log(formData)
        try {
            email = helpers.checkEmail(formData.email).trim();
        } catch (e) {
            tempErrors.push(e.message);
        }
        try {
            companyName = helpers.checkCompanyName(formData.companyName).trim();
        } catch (e) {
            tempErrors.push(e.message);
        }
        try {
            industry = helpers.checkIndustry(formData.industry).trim();
        } catch (e) {
            tempErrors.push(e.message);
        }
        try {
            location = helpers.checkLocation(formData.location).trim();
        } catch (e) {
            tempErrors.push(e.message);
        }
        try {
            website = helpers.checkLink(formData.website).trim();
        } catch (e) {
            tempErrors.push(e.message);
        }
        try {
            password = helpers.checkPassword(formData.password).trim();
            confirmPassword = helpers.checkPassword(formData.confirmPassword).trim();
        } catch (e) {
            tempErrors.push(e.message);
        }
        if (password !== confirmPassword) {
            tempErrors.push("Passwords do not match.");
        }
        console.log("DATA POST VALIDATION:", {companyName, industry, website, email, location, password, confirmPassword});
        console.log(tempErrors)

        if (tempErrors.length > 0) {
            console.log("Frontend register errors!")
            setErrors(tempErrors);
            return;
        }

        registerCompany({
            variables: {
                companyName,
                industry,
                website,
                email,
                location,
                password,
                confirmPassword
            }
        });
    };

    return (
        <div className="login-page">
            <form onSubmit={handleSubmit} className="login-form">
                <h1 className="login-title">Company Sign Up</h1>

                <label>Company Name:</label>
                <input 
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData(prev => ({...prev, companyName: e.target.value}))}
                    required
                />

                <label>Industry:</label>
                <select
                    value={formData.industry}
                    onChange={(e) => setFormData(prev => ({...prev, industry: e.target.value}))}
                    required
                    className="border mb-4"
                >
                    <option value="">Select an Industry</option>

                    <option value="Technology">Technology</option>
                    <option value="Software">Software</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="Data & Analytics">Data & Analytics</option>
                    <option value="Finance">Finance</option>
                    <option value="FinTech">FinTech</option>
                    <option value="Banking">Banking</option>
                    <option value="Investment">Investment</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Biotechnology">Biotechnology</option>
                    <option value="Pharmaceuticals">Pharmaceuticals</option>
                    <option value="Education">Education</option>
                    <option value="E-Learning">E-Learning</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Automotive">Automotive</option>
                    <option value="Aerospace">Aerospace</option>
                    <option value="Logistics">Logistics</option>
                    <option value="Supply Chain">Supply Chain</option>
                    <option value="Retail">Retail</option>
                    <option value="E-Commerce">E-Commerce</option>
                    <option value="Consumer Goods">Consumer Goods</option>
                    <option value="Hospitality">Hospitality</option>
                    <option value="Travel & Tourism">Travel & Tourism</option>
                    <option value="Construction">Construction</option>
                    <option value="Real Estate">Real Estate</option>
                    <option value="Media & Entertainment">Media & Entertainment</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Advertising">Advertising</option>
                    <option value="Consulting">Consulting</option>
                    <option value="Legal">Legal</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Energy">Energy</option>
                    <option value="Renewable Energy">Renewable Energy</option>
                    <option value="Oil & Gas">Oil & Gas</option>
                    <option value="Telecommunications">Telecommunications</option>
                    <option value="Public Sector">Public Sector</option>
                    <option value="Non-Profit">Non-Profit</option>
                    <option value="Agriculture">Agriculture</option>
                    <option value="Food & Beverage">Food & Beverage</option>
                    <option value="Gaming">Gaming</option>
                    <option value="Sports">Sports</option>
                    <option value="Other">Other</option>
                    
                    
                </select>

                <label>Company Website:</label>
                <input 
                    type="text"
                    value={formData.website}
                    onChange={(e) => setFormData(prev => ({...prev, website: e.target.value}))}
                    required
                />

                <label>Email:</label>
                <input 
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({...prev, email: e.target.value}))}
                    required
                />

                <label>Location:</label>
                <input 
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({...prev, location: e.target.value}))}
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
                    {loading ? "Creating company..." : "Sign Up"}
                </button>

                {message && <p className="login-message">{message}</p>}

                {errors.length > 0 && (
                    <ul className={styles.errors}>
                        {errors.map((error, i) => (
                            <li key={i} className={styles.errorsItem}>{error}</li>
                        ))}
                    </ul>
                )}

                <p className="signup-link">
                    Already have an account? <Link href="/login/company">Log in</Link>
                </p>
            </form>
        </div>
    );
}

export default CompanySignup;
