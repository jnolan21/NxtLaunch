"use client";

import { React, useState, useEffect } from 'react';
import styles from './components/styling.module.css'
import Link from 'next/link';
import defaultProfilePic from '../../../../public/default_profile_pic2.jpg'
import edit from '../../../../public/edit.jpg'
import close from '../../../../public/close.png'
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {useParams} from "next/navigation";
import Image from "next/image";
import ApplicationsTable from './components/ApplicationsTable';
import ProfilePicModal from './components/ProfilePicModal';
import ProfileCropModal from './components/ProfileCropModal'
import ViewProfilePicModal from './components/ViewProfilePicModal'
import EditProfileModal from './components/EditProfileModal'
import MyDiscussions from './components/MyDiscussions';

function ProfilePage() {
    const router = useRouter();
    const auth = useAuth(); // Get currently logged-in user from AuthContext
    const {id} = useParams();

    // Get the profile data for the user being viewed
    const {data, loading, error, refetch} = useQuery(queries.GET_USER_PROFILE, {
        variables: {id}
    });
    // GraphQL mutations
    const [getUploadUrl] = useMutation(queries.GET_UPLOAD_URL);
    const [addUserFile] = useMutation(queries.ADD_USER_FILE);
    const [getViewUrl] = useMutation(queries.GET_VIEW_URL);
    const [deleteUserFile] = useMutation(queries.DELETE_USER_FILE);
    const [updateProfilePicture] = useMutation(queries.SET_USER_PROFILE_PICTURE);
    const [deleteUserProfilePicture] = useMutation(queries.DELETE_USER_PROFILE_PICTURE);
   
    // Update profile states
    const [profileComplete, setProfileComplete] = useState(true);
    const [profileCompleteIgnored, setProfileCompleteIgnored] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    // File + uploading states
    const [file, setFile] = useState(null); // Stores the selected files from input
    const [fileErrorMessage, setFileErrorMessage] = useState("");
    const [fileCategory, setFileCategory] = useState("document");
    const [uploading, setUploading] = useState(false);

    // Profile picutre states
    const [profilePicUrl, setProfilePicUrl] = useState(null);
    const [loadingProfilePic, setLoadingProfilePic] = useState(true);
    const [showProfilePicModal, setShowProfilePicModal] = useState(false);
    
    // Holds a temporary preview URL for cropping
    const [cropImage, setCropImage] = useState(null);

    // Extract the user's data from the GraphQL query
    const user = data?.user;
    console.log("Loaded user:", user);
    console.log('user page id: ', id)

    // Fetch the user's applications from DynamoDB
    const {data: applicationData, loading: applicationsLoading, refetch: refetchApplications} = useQuery(queries.GET_USER_APPLICATIONS, {
        variables: {
            userId: user?.userId,
            skip: !user?.userId,
        },
        skip: !user?.userId // skip call until user is loaded
    });

    // Load the user's profile pic from S3
    useEffect(() => {
        async function loadPic() {
            // If the user has no picture, show the default one
            if (!user?.profilePicture) {
                setProfilePicUrl(null);
                setLoadingProfilePic(false);
                return
            }
            
            try {
                // Get the signed S3 URL from backend to view the image
                const res = await getViewUrl({
                    variables: {key: user.profilePicture}
                });
                // Save S3 URL in state so <Image> can display it
                setProfilePicUrl(res.data.getViewUrl.url);
            } catch (e) {
                console.error(`Error loading profile picture: ${e.message}`);
            } finally {
                setLoadingProfilePic(false);
            }
        }
        loadPic();
    }, [user]);

    // Determine if the user's profile is complete
    useEffect(() => {
        if (!user) return;
        setProfileComplete(
            user.email && user.phone && user.firstName && user.lastName && user.school && user.major && user.location && user.graduationDate && user.bio && user.company && Array.isArray(user.desiredRoles) && user.desiredRoles.length > 0 && Array.isArray(user.interests) && user.interests.length > 0 && Array.isArray(user.links) && user.links.length > 0 
        );
    }, [user]);
    /* USER FIELDS added
        - school
        - major
        - location
        - graduation date
        - bio
        - company
        - desired roles
        - interests
        - links (like GitHub, website, etc.)
    */

    // Show the loading and error outputs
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

    // Check if the current user owns this profile
    const isOwner = auth.user?.userId === id;

    // Upload documents (resumes / documents)
    async function handleFileUpload() {
        setFileErrorMessage("");
        if (!file) {
            setFileErrorMessage("You must select a file to upload.");
            return;
        }
        setUploading(true);
        try {
            // 1) Ask the server for a signed S3 upload URL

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
            console.log("File uploaded to: " + key);

            // If this upload IS a profile picture, return the key early
            if (fileCategory === "profile") return key;

            // 5) Add entry to user's resumes OR documents field {name: link}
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
            // Refresh the UI so the new file appears
            refetch();
            return key;
        } catch (e) {
            console.error(`File upload error: ${e.message}`);
            alert(`File upload failed: ${e.message}`);
        } finally {
            setFileErrorMessage("");
            setUploading(false);
        }
    }

    // Upload the cropped profile picture
    async function uploadProfilePicture(selectedFile) {
        if (!selectedFile) return alert("Select a profile image first.");
        setUploading(true);
    
        try {
            // 1) Delete the old profile picture
            if (user.profilePicture) {
                await deleteUserProfilePicture({
                    variables: {
                        userId: user.userId,
                        fileType: 'profile',
                        key: user.profilePicture
                    }
                })
            }

            // 2) Get a signed S3 upload link from the server
            const {data} = await getUploadUrl({
                variables: {
                    fileName: selectedFile.name,
                    fileMimeType: selectedFile.type,
                    fileCategory: "profile",
                    userId: user.userId
                }
            })
            const {url, key} = data.getUploadUrl;

            // 3) Upload the cropped file directly to S3
            await fetch(url, {
                method: "PUT",
                headers: {"Content-Type": selectedFile.type},
                body: selectedFile
            });

            // 3) Tell the backend to save this file as the user's profile picture
            await updateProfilePicture({
                variables: {
                    userId: user.userId,
                    key
                }
            });

            // 4) Load an S3 view URL so the image displays on the page
            const signed = await getViewUrl({variables: {key}});
            setProfilePicUrl(signed.data.getViewUrl.url);
        } catch (e) {
            console.error(e);
            alert(`Error upaloding profile picture: ${e.message}`);
        } finally {
            setUploading(false);
        }
    }

    // View files (resumes / documents) in a new tab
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
        await refetch();
    }

    // Open a hidden file input for the profile picture
    function openProfilePictureSelection() {
        document.getElementById("profilePicInput").click();
    }


    /****************************************************************************************/
    /********************************** THIS USER'S PAGE ************************************/
    /****************************************************************************************/
    if (isOwner) {
        return (
            <div className="profile-page max-w-7xl mx-auto p-6">
                {/* Alert for users with incomplete profiles */}
                {!profileCompleteIgnored && !profileComplete && (
                    <div className="bg-blue-50 border border-blue-300 text-blue-800 rounded-lg p-4 mb-6 flex justify-between items-center">
                        <span>Your profile is incomplete. Add missing information here.</span>
                        <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                            onClick={() => setShowEditModal(true)}
                        >Complete Profile</button>
                        <Image src={close} alt="Exit" width={28} height={28} className={styles.closeIcon} onClick={() => setProfileCompleteIgnored(true)} />
                    </div>
                )}

                {/*********************************** USER HEADER ***********************************/}
                <div className="relative overflow-hidden bg-white/90 backdrop-blur-sm shadow-md border rounded-lg p-6 mb-8 flex items-center gap-6">
                    <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-blue-500 to-blue-300" />

                    {/* PROFILE PICTURE */}
                    <div className="relative group w-[150px] h-[150px] cursor-pointer"
                        onClick={() => setShowProfilePicModal(true)}
                    >
                        {/* IMAGE */}
                        {!loadingProfilePic? (
                            <Image src={profilePicUrl || defaultProfilePic} alt="Profile Picture" width={150} height={150}
                                className="rounded-full object-cover border-4 border-gray-200 shadow-md"
                            />
                        ) : (
                            <Image src="/loading.gif" alt="Loading" width={150} height={150}
                                className="rounded-full object-cover border-4 border-gray-200 shadow-md"
                            />
                        )}
                        {/* HOVER OVERLAY FOR PICS */}
                        <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-sm font-semibold transition-opacity">
                            Change
                        </div>

                        {/* Hidden Upload Input that gets triggered when the "Update Picture" button is clicked */}
                        <input id="profilePicInput" type="file" accept="image/*" className="hidden"
                            onChange={async (e) => {
                                // Get the file the user inputted
                                const selectedFile = e.target.files[0];
                                if (!selectedFile) return;

                                // Make sure the file is a JPEG, PNG, or WEBP
                                if (!["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
                                    alert("Profile pictures must be JPG, PNG, or WebP. HEIC is not supported.");
                                    return;
                                }

                                // Convert to preview URL
                                const url = URL.createObjectURL(selectedFile);
                                // Close the image modal
                                setShowProfilePicModal(false);
                                // Open the crop modal
                                setCropImage(url);
                            }}
                        />
                    </div>
                    
                    {/*********************************** USER MAIN INFO ***********************************/}
                    <div className="relative flex-1">
                        {/* EDIT BUTTON (top right) */}
                        <button className="absolute top-0 right-0 p-2 rounded-full hover:bg-gray-200 transition" onClick={() => setShowEditModal(true)}>
                            <Image src={edit} alt="Edit Profile" width={30} height={30}/>
                        </button>

                        <h1 className="text-3xl font-bold">Welcome, {user.firstName} {user.lastName}!</h1>
                        <p className="text-gray-600 font-semibold">Username: @{user.username}</p>
                        <p className="text-gray-600">Email: {user.email}</p>
                        {user.phone && (
                            <p className="text-gray-600">Phone Number: {user.phone}</p>
                        )}
                        <p className="text-gray-500 text-sm mb-3">Joined {new Date(user.createdAt).toLocaleDateString()}</p>
                        {/* User bio */}
                        {user.bio && (
                            <p className="text-gray-700 leading-relaxed max-w-xl">{user.bio}</p>
                        )}
                    </div>
                </div>

                {/*********************************** ABOUT SECTION ***********************************/}
                {(user.school || user.major || user.graduationDate || user.company || user.location || (user.desiredRoles && user.desiredRoles.length > 0)) && (
                    <div className="bg-white/90 backdrop-blur-sm shadow-md border rounded-lg p-6 space-y-4 mb-4">
                        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
                            <span className="bg-blue-500 w-1.5 h-6 rounded-full"></span>
                            About
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {user.school && (
                                <p><span className="font-medium">School:</span> {user.school}</p>
                            )}
                            {user.major && (
                                <p><span className="font-medium">Major:</span> {user.major}</p>
                            )}
                            {user.graduationDate && (
                                <p><span className="font-medium">Graduation:</span> {user.graduationDate}</p>
                            )}
                            {user.company && (
                                <p><span className="font-medium">Company:</span> {user.company}</p>
                            )}
                            {user.location && (
                                <p><span className="font-medium">Location:</span> {user.location}</p>
                            )}
                            {user.desiredRoles && user.desiredRoles.length > 0 && (
                                <p><span className="font-medium">Desired Roles:</span> {user.desiredRoles.join(", ")}</p>
                            )}
                        </div>
                    </div>
                )}
                

                {/*********************************** INTERESTS SECTION ***********************************/}
                {user.interests && user.interests.length > 0 && (
                    <div className="bg-white/90 backdrop-blur-sm shadow-md border rounded-lg p-6 mb-4">
                        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
                            <span className="bg-blue-500 w-1.5 h-6 rounded-full"></span>
                            Interests
                        </h2>

                        <div className="flex flex-wrap gap-2">
                            {user.interests.map((interest, i) => (
                                <span key={i} className="bg-blue-100/70 text-blue-800 text-sm rounded-full px-3 py-1 font-semibold shadow-sm">
                                    {interest}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/*********************************** LINKS ***********************************/}
                {user.links && user.links.length > 0 && (
                    <div className="bg-white/90 backdrop-blur-sm shadow-md border rounded-lg p-6 mb-4">
                        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
                            <span className="bg-blue-500 w-1.5 h-6 rounded-full"></span>
                            Links
                        </h2>

                        <div className="flex flex-wrap gap-3">
                            {user.links.map((link, i) => (
                                <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md border text-blue-700 font-medium">
                                    {link.label}
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                {/*********************************** FILE UPLOAD SECTION ***********************************/}
                <div className="mb-8 bg-white/90 backdrop-blur-sm shadow-md border rounded-lg p-6">
                        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
                            <span className="bg-blue-500 w-1.5 h-6 rounded-full"></span>
                            Upload Resumes / Documents
                        </h2>
                    <div>
                        {/* Input to pick a file */}
                        <input type="file" onChange={(e) => setFile(e.target.files[0])} className="border border-black-300 p-3 rounded-md mb-2" />

                        {/* Select a file type */}
                        <select value={fileCategory} onChange={(e) => setFileCategory(e.target.value)} className="border ms-2">
                            <option value="document">Document</option>
                            <option value="resume">Resume</option>
                        </select>

                        {/* Display file errors */}
                        {fileErrorMessage && (
                            <p className="text-red-500 font-medium">Error: {fileErrorMessage}</p>
                        )}
                        
                        {/* Upload file button */}
                        <button
                        onClick={handleFileUpload}
                        disabled={uploading}
                        className={`w-full p-3 rounded-md text-white font-semibold transition ${uploading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}>
                            {uploading ? "Uploading..." : "Upload"}
                        </button>
                    </div>
                </div>

                {/*********************************** Display the user's resume(s) ***********************************/}
                <div className="bg-white/90 backdrop-blur-sm shadow-md rounded-lg border p-6 mb-8">
                        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
                            <span className="bg-blue-500 w-1.5 h-6 rounded-full"></span>
                            Resumes
                        </h2>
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

                {/*********************************** Display the user's document(s) ***********************************/}
                <div className="bg-white/90 backdrop-blur-sm shadow-md rounded-lg p-6 border mb-8">
                    {/* Display the user's other documents */}
                        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
                            <span className="bg-blue-500 w-1.5 h-6 rounded-full"></span>
                            Documents
                        </h2>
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


                {/*********************************** Display the user's applications ***********************************/}
                <ApplicationsTable user={user} applications={applicationData?.getUserApplications || []} />
                {/* Display the user's discussions */}
                <MyDiscussions userId={user.userId} />
                {/* Display profile pic modal */}
                {showProfilePicModal && (
                    <ProfilePicModal
                        deleteFile={deleteFile}
                        profilePicUrl={profilePicUrl}
                        setShowModal={setShowProfilePicModal}
                        user={user}
                        onUpdateClicked={openProfilePictureSelection}
                    />
                )}

                {/* Crop modal */}
                {cropImage && (
                    <ProfileCropModal
                        image={cropImage}
                        onCancel={() => setCropImage(null)}
                        onSave={async (croppedFile) => {
                            if (!croppedFile) return;
                            setCropImage(null);
                            await uploadProfilePicture(croppedFile);
                        }}
                    />
                )}

                {/* Edit profile modal */}
                {showEditModal && (
                    <EditProfileModal
                        user={user}
                        setShowModal={setShowEditModal}
                    />
                )}

            </div>
        );
    } else {
        /****************************************************************************************/
        /******************************** NOT THIS USER'S PAGE **********************************/
        /****************************************************************************************/
        return (
            <div className="profile-page max-w-7xl mx-auto p-6">

                {/* USER HEADER (includes: name, username, email, joined date) */}
                <div className="bg-white/90 backdrop-blur-sm shadow-md border rounded-lg p-6 mb-8 flex items-center gap-6">

                    {/* PROFILE PICTURE */}
                    <div className="relative group w-[150px] h-[150px] cursor-pointer"
                        onClick={() => setShowProfilePicModal(true)}
                    >
                        {/* IMAGE */}
                        {!loadingProfilePic? (
                            <Image src={profilePicUrl || defaultProfilePic} alt="Profile Picture" width={150} height={150}
                                className="rounded-full object-cover border-4 border-gray-200 shadow-md"
                            />
                        ) : (
                            <Image src="/loading.gif" alt="Loading" width={150} height={150}
                                className="rounded-full object-cover border-4 border-gray-200 shadow-md"
                            />
                        )}
                        {/* HOVER OVERLAY FOR PICS */}
                        <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-sm font-semibold transition-opacity">
                            View
                        </div>
                    </div>
                    
                    {/*********************************** USER MAIN INFO ***********************************/}
                    <div className="relative flex-1">

                        <h1 className="text-3xl font-bold">{user.firstName} {user.lastName}&apos;s Page</h1>
                        <p className="text-gray-600 font-semibold">Username: @{user.username}</p>
                        <p className="text-gray-500 text-sm mb-3">Joined {new Date(user.createdAt).toLocaleDateString()}</p>
                        {/* User bio */}
                        {user.bio && (
                            <p className="text-gray-700 leading-relaxed max-w-xl">{user.bio}</p>
                        )}
                    </div>
                </div>

                {/*********************************** ABOUT SECTION ***********************************/}
                {(user.school || user.major || user.graduationDate || user.company || user.location || (user.desiredRoles && user.desiredRoles.length > 0)) && (
                    <div className="bg-white/90 backdrop-blur-sm shadow-md border rounded-lg p-6 space-y-4 mb-4">
                        <h2 className="text-xl font-semibold mb-2">About</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {user.school && (
                                <p><span className="font-medium">School:</span> {user.school}</p>
                            )}
                            {user.major && (
                                <p><span className="font-medium">Major:</span> {user.major}</p>
                            )}
                            {user.graduationDate && (
                                <p><span className="font-medium">Graduation:</span> {user.graduationDate}</p>
                            )}
                            {user.company && (
                                <p><span className="font-medium">Company:</span> {user.company}</p>
                            )}
                            {user.location && (
                                <p><span className="font-medium">Location:</span> {user.location}</p>
                            )}
                            {user.desiredRoles && user.desiredRoles.length > 0 && (
                                <p><span className="font-medium">Desired Roles:</span> {user.desiredRoles.join(", ")}</p>
                            )}
                        </div>
                    </div>
                )}
                

                {/*********************************** INTERESTS SECTION ***********************************/}
                {user.interests && user.interests.length > 0 && (
                    <div className="bg-white/90 backdrop-blur-sm shadow-md border rounded-lg p-6 mb-4">
                        <h2 className="text-xl font-semibold mb-3">Interests</h2>

                        <div className="flex flex-wrap gap-2">
                            {user.interests.map((interest, i) => (
                                <span key={i} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                                    {interest}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/*********************************** LINKS ***********************************/}
                {user.links && user.links.length > 0 && (
                    <div className="bg-white/90 backdrop-blur-sm shadow-md border rounded-lg p-6">
                        <h2 className="text-xl font-semibold mb-3">Links</h2>

                        <div className="flex flex-wrap gap-3">
                            {user.links.map((link, i) => (
                                <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md border text-blue-700 font-medium">
                                    {link.label}
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                {/* Display the user's resume(s) */}
                <div className="bg-white/90 backdrop-blur-sm shadow-md rounded-lg p-6 mb-8">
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
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Display the user's document(s) */}
                <div className="bg-white/90 backdrop-blur-sm shadow-md rounded-lg p-6 mb-8">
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
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                
                


                {/* Display profile pic modal */}
                {showProfilePicModal && (
                    <ViewProfilePicModal
                        profilePicUrl={profilePicUrl}
                        setShowModal={setShowProfilePicModal}
                        user={user}
                    />
                )}

                {/* Display edit profile modal */}
                {showEditModal && (
                    <EditProfileModal
                        user={user}
                        setShowModal={setShowEditModal}
                    />
                )}

            </div>
        );
    }
}

export default ProfilePage;