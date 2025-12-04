"use client";

import { React, useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {useParams} from "next/navigation";
import Image from "next/image";
import ApplicationsTable from './components/ApplicationsTable';

function ProfilePage() {
    const router = useRouter();
    const auth = useAuth(); // Get user from AuthContext
    const {id} = useParams();

    // Get user profile from GraphQL server
    // GraphQL queries
    const {data, loading, error} = useQuery(queries.GET_USER_PROFILE, {
        variables: {id}
    });
    const [getUploadUrl] = useMutation(queries.GET_UPLOAD_URL);
    const [addUserFile] = useMutation(queries.ADD_USER_FILE);
    const [getViewUrl] = useMutation(queries.GET_VIEW_URL);
    const [deleteUserFile] = useMutation(queries.DELETE_USER_FILE);
   
    // File + uploading states
    const [file, setFile] = useState(null); // holds the selected files from input
    const [fileErrorMessage, setFileErrorMessage] = useState("");
    const [fileCategory, setFileCategory] = useState("document");
    const [uploading, setUploading] = useState(false);

    // Get the user
    console.log("data: ", data)
    const user = data?.user;
    console.log("USER IN PROFILE")
    console.log("user: ", user)

    // Fetch the user's applications from DynamoDB
    const {data: applicationData, loading: applicationsLoading} = useQuery(queries.GET_USER_APPLICATIONS, {
        variables: {
            userId: user?.userId
        },
        skip: !user?.userId // skip call until user is loaded
    });

    // Check errors occuring from getting user profile
    if (loading) {
        return (
            <Image
                className="profile-page max-w-4xl mx-auto p-6 dark:invert"
                src="/loading.gif"
                alt="NxtLaunch Logo"
                width={250}
                height={40}
                priority
            />
        );
    }
    if (error) {
        return (
            console.log('error', error),
            <p>Error loading your profile.</p>
        );
    }
    if (!data?.user) {
        return (
            <p>User not found.</p>
        );
    }

    // Display the user's documents ONLY if this is their page
    const isOwner = auth.user?.userId === id;

    // Handler for file uploads
    async function handleFileUpload() {
        // 1) Make sure the user has selected a file to upload
        setFileErrorMessage("");
        if (!file) {
            setFileErrorMessage("You must select a file to upload.");
            return;
        }
        setUploading(true);
        try {
            // 2) Get the signed upload URL and key from GraphQL server
            console.log("file name: " + file.name)
            console.log("file type: "+ file.type)
            console.log("user id: " + user.userId)

            console.log("Requesting upload URL from server...");
            const {data} = await getUploadUrl({
                variables: {
                    fileName: file.name,
                    fileMimeType: file.type,
                    fileCategory: fileCategory, // "resume" or "document"
                    userId: user.userId
                }
            });
            const {url, key} = data.getUploadUrl;

            console.log("Received upload URL and key from server:", {url, key});

            // 3) Upload file directly to S3 from client
            try {
            await fetch(url, {
                method: "PUT",
                headers: {"Content-Type": file.type},
                body: file
            });
        } catch (uploadError) {
            console.error("Error uploading file to S3:", uploadError);
            throw new Error("File upload to S3 failed.");
        }
            console.log("File uploaded: " + key);

            // 4) Notify GraphQL server to add the file to the user's profile
            console.log("Notifying server to add file to user profile:", {
                userId: user.userId,
                fileName: file.name,
                fileUrl: key,
                fileType: fileCategory
            });

            // 4) Add entry to user's resumes OR documents field {name: link}
            await addUserFile({
                variables: {
                    userId: user.userId,
                    fileName: file.name,
                    fileUrl: key,
                    fileType: fileCategory
                }
            })
            // Refresh the page to update the user's info
            router.refresh();
        } catch (e) {
            console.error(`File upload error: ${e.message}`);
            alert(`File upload failed: ${e.message}`);
        } finally {
            setFileErrorMessage("");
            setUploading(false);
        }
    }

    // View files
    async function viewFile(url) {
        // Call Apollo query to GraphQL resolver
        const res = await getViewUrl({
            variables: {key: url}
        });
        window.open(res.data.getViewUrl.url, "_blank");
    }

    // Delete a file from S3 and DynamoDB
    async function deleteFile(name, key, fileType) {
        // Call Apollo query to GraphQL resolver
        await deleteUserFile({
            variables: {
                userId: user.userId,
                fileName: name,
                fileType,
                key
            }
        });
        router.refresh();
    }


  return (
    <div className="profile-page max-w-4xl mx-auto p-6">

        {/* Head (includes: name, username, email, joined date) */}
        <div className="bg-white shadow-md rounded-lg p-6 mb-8">
            <h1 className="text-3xl font-bold mb-2">Welcome, {user.firstName} {user.lastName}!</h1>
            <p className="text-gray-600">Username: @{user.username}</p>
            <p className="text-gray-600">Email: {user.email}</p>
            <p className="text-gray-600">Joined: {new Date(user.createdAt).toLocaleDateString()}</p>
        </div>


        {/* Only allow file uploads if this is their profile */}
        {isOwner && (
            <div className="mb-8 bg-white shadow-md rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Upload Resume / Document</h2>
                <div>
                    <input type="file" onChange={(e) => setFile(e.target.files[0])} className="border border-gray-300 p-3 rounded-md" />

                    <select value={fileCategory} onChange={(e) => setFileCategory(e.target.value)}>
                        <option value="document">Document</option>
                        <option value="resume">Resume</option>
                    </select>

                    {fileErrorMessage && (
                        <p className="text-red-500 font-medium">Error: {fileErrorMessage}</p>
                    )}
                    <button
                    onClick={handleFileUpload}
                    disabled={uploading}
                    className={`w-full p-3 rounded-md text-white font-semibold transition ${uploading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}>
                        {uploading ? "Uploading..." : "Upload"}
                    </button>
                </div>
            </div>
        )}

        {/* Display the user's resume(s) */}
        <div className="bg-white shadow-md rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Resumes</h2>
            <ul className="space-y-3">
                {/* No resumes uploaded */}
                {Object.entries(user.resumes || {}).length === 0 && (
                    <p className="text-gray-500">No resumes uploaded.</p>
                )}
                {/* Display resumes */}
                {Object.entries(user.resumes || {}).map(([name, resume]) => (
                    <li
                    key={name}
                    className="flex justify-between items-center border p-3 rounded-md shadow-sm">
                        <div className="flex justify-between items-center">
                            <span className="font-medium" style={{ padding: '0.5em' }}>{name}</span>
                            <div className="flex gap-4">
                                {/* View resume button */}
                                <button onClick={() => viewFile(resume)} className="text-blue-600 underline mr-4">View</button>
                                {/* Delete resume button */}
                                <button onClick={() => deleteFile(name, resume, "resume")} className="text-red-600 underline">Delete</button>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>

        {/* Display the user's document(s) */}
        <div className="bg-white shadow-md rounded-lg p-6 mb-8">
            {/* Display the user's other documents */}
            <h2 className="text-xl font-semibold mb-4">Documents</h2>
            <ul className="space-y-3">
                {Object.entries(user.documents || {}).length === 0 && (
                    <p className="text-gray-500">No documents uploaded.</p>
                )}
                {/* Display documents */}
                {Object.entries(user.documents || {}).map(([name, doc]) => (
                    <li
                    key={name}
                    className="flex justify-between items-center border p-3 rounded-md shadow-sm">
                        <div className="flex justify-between items-center">
                            <span className="font-medium" style={{ padding: '0.5em' }}>{name}</span>
                            <div className="flex gap-4">
                                {/* View resume button */}
                                <button onClick={() => viewFile(doc)} className="text-blue-600 underline mr-4">View</button>
                                {/* Delete resume button */}
                                <button onClick={() => deleteFile(name, doc, "document")} className="text-red-600 underline">Delete</button>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>


        {/* Display the user's applications */}
        <ApplicationsTable user={user} applications={applicationData?.getUserApplications || []} />
        {/*
        <div className="bg-white shadow-md rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Applications</h2>
            <ul className="space-y-2">
                {/* No applications
                {user.applications?.length === 0 && (
                    <p className="text-gray-500">No applications yet.</p>
                )}
                {/* Display applications
                {user.applications?.map((app) => (
                    <li
                    key={app}
                    className="p-3 border rounded-md shadow-sm bg-gray-50">
                        {app}
                    </li>
                ))}
            </ul>
        </div>
        */}

    </div>
  );
}

export default ProfilePage;