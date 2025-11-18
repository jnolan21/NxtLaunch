"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {useParams} from "next/navigation";

function ProfilePage() {
    const router = useRouter();
    const auth = useAuth(); // Get user from AuthContext
    const {id} = useParams();

    // Get user profile from GraphQL server
    const {data, loading, error} = useQuery(queries.GET_USER_PROFILE, {
        variables: {id}
    });
    const [getUploadUrl] = useMutation(queries.GET_UPLOAD_URL);
   
    // File + uploading states
    const [file, setFile] = useState(null); // holds the selected files from input
    const [fileErrorMessage, setFileErrorMessage] = useState("");
    const [uploading, setUploading] = useState(false);

    console.log(data)

    // Check errors occuring from getting user profile
    if (loading) {
        return (
            <p>Loading your profile...</p>
        );
    }
    if (error) {
        return (
            <p>Error loading your profile.</p>
        );
    }
    if (!data?.user) {
        return (
            <p>User not found.</p>
        );
    }

    // Display the user's documents ONLY if this is their profile page
    const user = data.user;
    const isOwner = auth.user?.userId === id;

    // Handler for file uploads
    async function handleFileUpload() {
        // 1) Make sure the user has selected a file to upload
        setFileErrorMessage("");
        if (!file) {
            setFileErrorMessage("You must select a file to upload.");
        }
        setUploading(true);
        try {
            // 2) Get the signed upload URL and key from GraphQL server
            const {data} = await getUploadUrl({
                variables: {
                    fileName: file.name,
                    fileType: file.type,
                    userId: user.userId
                }
            });
            const {url, key} = data.getUploadUrl;

            // 3) Upload file directly to S3 from client
            await fetch(url, {
                method: "PUT",
                headers: {"Content-Type": file.type},
                body: file
            });
            console.log("File uploaded: " + key);
        } catch (e) {
            console.error(`File upload error: ${e.message}`);
            alert(`File upload failed: ${e.message}`);
        } finally {
            setUploading(false);
        }
    }


  return (
    <div className="profile-page">
        <h1>Welcome, {user.firstName} {user.lastName}!</h1>
        <p>Username: @{user.username}</p>
        <p>Email: {user.email}</p>
        <p>Joined: {new Date(user.createdAt).toLocaleDateString()}</p>

        {/* Only allow file uploads if this is their profile */}
        {isOwner && (
            <div className="upload-box">
                <h2>Upload Resume / Document</h2>
                <input type="file" onChange={(e) => setFile(e.target.files[0])} />
                <button onClick={handleFileUpload} disabled={uploading}>{uploading ? "Uploading..." : "Upload"}</button>
            </div>
        )}

        {/* Display the user's resume(s) */}
        <h2>Resumes</h2>
        <ul>
            {Object.entries(user.resumes).map((name, resume) => (
                <li key={resume}>{name}: {resume}</li>
            ))}
        </ul>

        {/* Display the user's other documents */}
        <h2>Documents</h2>
        <ul>
            {Object.entries(user.documents).map((name, doc) => (
                <li key={name}>{name}: {doc}</li>
            ))}
        </ul>

        {/* Display the users applications */}
        <h2>Applications</h2>
        <ul>
            {user.applications?.map((app) => (
                <li key={app}>{app}</li>
            ))}
        </ul>
    </div>
  );
}

export default ProfilePage;