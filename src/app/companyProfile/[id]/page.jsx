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
import SavedByModal from "./components/SavedByModal"
import {notFound} from "next/navigation";

// import ApplicationsTable from './components/ApplicationsTable';
import ProfilePicModal from './components/ProfilePicModal';
import ProfileCropModal from './components/ProfileCropModal'
import ViewProfilePicModal from './components/ViewProfilePicModal'
import EditProfileModal from './components/EditProfileModal'
import { ReturnValue } from '@aws-sdk/client-dynamodb';

function ProfilePage() {
    const router = useRouter();
    const auth = useAuth(); // Get currently logged-in user from AuthContext
    const {id} = useParams();
    const [showSavedByModal, setShowSavedByModal] = useState(false)
    const [activeSavedBy, setActiveSavedBy] = useState([]);
    
    const [deleteApplicationListing] = useMutation(queries.DELETE_APPLICATION_LISTING)
    // Get the profile data for the user being viewed
    const {data, loading, error} = useQuery(queries.GET_COMPANY_PROFILE, {
        variables: {id}
    });
    const {
        data: listingsData,
        loading: listingsLoading,
        error: listingsError,
    } = useQuery(queries.GET_APPLICATION_LISTINGS_BY_COMPANY, {
        variables: {companyId: id },
        skip: !data?.company
        });

    // GraphQL mutations
    const [getCompanyUploadUrl] = useMutation(queries.GET_COMPANY_UPLOAD_URL);
    const [addCompanyFile] = useMutation(queries.ADD_COMPANY_FILE);
    const [getViewUrl] = useMutation(queries.GET_VIEW_URL);
    const [deleteCompanyFile] = useMutation(queries.DELETE_COMPANY_FILE);
    const [updateProfilePicture] = useMutation(queries.SET_COMPANY_PROFILE_PICTURE);
    const [deleteCompanyProfilePicture] = useMutation(queries.DELETE_COMPANY_PROFILE_PICTURE);
   
    // Update profile states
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

    // Helper for code below
    function endOfDay(date) {
        const newDate = new Date(date);
        newDate.setHours(23, 59, 59, 999);
        return newDate
    }

    // Get all active/inactive applications and determine if the company's hiring
    const listings = listingsData?.getApplicationListingsByCompany || [];
    const currentTime = new Date();
    const activeListings = listings.filter((l) => {
        return endOfDay(l.deadline) > currentTime;
    });
    const closedListings = listings.filter((l) => {
        return endOfDay(l.deadline) <= currentTime;
    });
    const isHiring = activeListings.length > 0;

    // Extract the user's data from the GraphQL query
    const company = data?.company;

    const handleDeleteListing = async (listingId) => {
        const confirmed = window.confirm("Are you sure you want to delete this listing? This cannot be undone.")
        if(!confirmed) return;
        try{
            await deleteApplicationListing({
                variables: {listingId},
                //cache
            })
            alert("Successfully deleted listing!")
        }
        catch(e){
            console.error(e)
            alert("Failed to delete listing.")
        }
    }   
    // // Fetch the user's applications from DynamoDB
    // const {data: applicationData, loading: applicationsLoading} = useQuery(queries.GET_USER_APPLICATIONS, {
    //     variables: {
    //         userId: user?.userId
    //     },
    //     skip: !user?.userId // skip call until user is loaded
    // });

    // Load the company's profile pic from S3
    useEffect(() => {
        async function loadPic() {
            // If the user has no picture, show the default one
            if (!company?.profilePicture) {
                setProfilePicUrl(null);
                setLoadingProfilePic(false);
                return
            }
            
            try {
                // Get the signed S3 URL from backend to view the image
                const res = await getViewUrl({
                    variables: {key: company.profilePicture}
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
    }, [company]);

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
    if (error || listingsError) {
        console.log("Apollo error:", error);
        if (error.message?.includes("Company is not verified") || error.message?.includes("NOT_FOUND")) {
            notFound();
        }
        return <p>Something went wrong loading this profile.</p>;
    }


    // Check if the current user owns this profile
    const isOwner =
        auth.user?.role === "COMPANY" &&
        auth.user?.companyId === id;

    function openProfilePictureSelection() {
        document.getElementById("profilePicInput").click();
    }  

    // Upload the cropped profile picture
    async function uploadProfilePicture(selectedFile) {
        if (!selectedFile) return alert("Select a profile image first.");
        setUploading(true);
    
        try {
            // 1) Delete the old profile picture
            if (company.profilePicture) {
                await deleteCompanyProfilePicture({
                    variables: {
                        companyId: company.companyId,
                        fileType: 'profile',
                        key: company.profilePicture
                    }
                })
            }

            // 2) Get a signed S3 upload link from the server
            const {data} = await getCompanyUploadUrl({
                variables: {
                    fileName: selectedFile.name,
                    fileMimeType: selectedFile.type,
                    fileCategory: "profile",
                    companyId: company.companyId
                }
            })
            const {url, key} = data.getCompanyUploadUrl;

            // 3) Upload the cropped file directly to S3
            await fetch(url, {
                method: "PUT",
                headers: {"Content-Type": selectedFile.type},
                body: selectedFile
            });

            // 3) Tell the backend to save this file as the user's profile picture
            await updateProfilePicture({
                variables: {
                    companyId: company.companyId,
                    key
                },
                update(cache, { data }) {
                    const updatedCompany = data.setCompanyProfilePicture;

                    // merge the new profile picture into existing company data
                    const existing = cache.readQuery({
                        query: queries.GET_COMPANY_PROFILE,
                        variables: { id: company.companyId }
                    });
                    cache.writeQuery({
                        query: queries.GET_COMPANY_PROFILE,
                        variables: { id: company.companyId },
                        data: {
                            company: {
                                ...existing.company,
                                ...updatedCompany
                            }
                        }
                    });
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



    /****************************************************************************************/
    /********************************** THIS USER'S PAGE ************************************/
    /****************************************************************************************/
    if (isOwner) {
        return (
            <div className="profile-page max-w-4xl mx-auto p-6">
                {/* Alert for users with incomplete profiles */}
                {/* {!profileCompleteIgnored && !profileComplete && (
                    <div className="bg-blue-50 border border-blue-300 text-blue-800 rounded-lg p-4 mb-6 flex justify-between items-center">
                        <span>Your profile is incomplete. Add missing information here.</span>
                        <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                            onClick={() => setShowEditModal(true)}
                        >Complete Profile</button>
                        <Image src={close} alt="Exit" width={28} height={28} className={styles.closeIcon} onClick={() => setProfileCompleteIgnored(true)} />
                    </div>
                )} */}

                {/*********************************** USER HEADER ***********************************/}
                <div className="relative overflow-hidden bg-white shadow-md border rounded-lg p-6 mb-8 flex items-center gap-6">
                    <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-blue-500 to-blue-300" />

                    {/* PROFILE PICTURE */}
                    <div className="relative group w-[150px] h-[150px]"
                        onClick={() => {
                            if (!loadingProfilePic) setShowProfilePicModal(true);
                        }}
                    >
                        {loadingProfilePic && (
                            <Image src="/loading.gif" alt="Profile Picture" width={150} height={150}
                                className="rounded-full object-cover border-4 border-gray-200 shadow-md"
                            />
                        )}
                        {!loadingProfilePic && (
                            <Image src={profilePicUrl || defaultProfilePic} alt="Profile Picture" width={150} height={150}
                                className="rounded-full object-cover border-4 border-gray-200 shadow-md"
                            />
                        )}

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

                        {/* HOVER OVERLAY FOR PICS */}
                        <div className=" items-center justify-center absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex text-white text-sm font-semibold transition-opacity">
                            Change
                        </div>
                    </div>
                    
                    {/*********************************** USER MAIN INFO ***********************************/}
                    <div className="relative flex-1">
                        {/* EDIT BUTTON (top right) */}
                        <button className="absolute top-0 right-0 p-2 rounded-full hover:bg-gray-200 transition" onClick={() => setShowEditModal(true)}>
                            <Image src={edit} alt="Edit Profile" width={30} height={30}/>
                        </button>

                        <h1 className="text-3xl font-bold">Welcome, {company.companyName}!</h1>
                        <p className="text-sm text-gray-500 font-medium flex items-center gap-2">
                            Company Profile
                            <Image src="/verified.png" alt="Verified" width={15} height={15} />
                        </p>
                        {isHiring && (
                            <span className={styles.hiringBadge}>Actively Hiring</span>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 mt-2 text-sm">
                            <p><span className="font-semibold text-gray-700">Email:</span> {company.email}</p>
                            <p>
                                <span className="font-semibold text-gray-700">Website:</span>{" "}
                                <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline" >{company.website}</a>
                            </p>
                            <p><span className="font-semibold text-gray-700">Industry:</span> {company.industry}</p>
                            <p><span className="font-semibold text-gray-700">Location:</span> {company.location}</p>
                        </div>
                        <p className="text-gray-500 text-sm mb-3">Joined {new Date(company.createdAt).toLocaleDateString()}</p>
                        {/* company bio */}
                        {company.bio && (
                            <p className="text-gray-700 leading-relaxed max-w-xl">{company.bio}</p>
                        )}
                    </div>
                </div>
                

                
                {/* Display profile pic modal */}
                {showProfilePicModal && (
                    <ProfilePicModal
                        profilePicUrl={profilePicUrl}
                        setShowModal={setShowProfilePicModal}
                        company={company}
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
                        company={company}
                        setShowModal={setShowEditModal}
                    />
                )}


                {/* ACTIVE JOB LISTINGS */}
                <div className={styles.jobPostings}>
                    <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
                        Active Job Postings
                        <span className="text-sm font-normal text-gray-500">({activeListings.length})</span>
                    </h2>

                    {listingsLoading && <p className={styles.muted}>Loading postings…</p>}
                    {listingsError && <p className={styles.error}>Error loading postings</p>}

                    {/* NO ACTIVE LISTINGS */}
                    {activeListings.length === 0 && (
                        <p className={styles.muted}>No active job postings.</p>
                    )}

                    <ul className={styles.list}>
                        {activeListings.map((listing) => (
                            <li key={listing.listingId} className={styles.listItem}>
                                <Link href={`/applications/components/listings/${listing.listingId}`}>
                                    <span className={styles.positionLink}>
                                        {listing.position}
                                    </span>
                                </Link>
                                <div className="flex items-center gap-3">
                                <button
                                    className={styles.savedCountButton}
                                    onClick={() => {
                                    setActiveSavedBy(listing.savedBy || []);
                                    setShowSavedByModal(true);
                                    }}
                                >
                                    Saved by {listing.savedCount ?? 0}
                                </button>

                                <button
                                    onClick={() => handleDeleteListing(listing.listingId)}
                                    className="text-red-600 text-sm hover:underline"
                                >
                                    Delete
                                </button>
                                </div>

                            </li>
                        ))}
                    </ul>
                </div>

                {/* CLOSED JOB LISTINGS */}
                <div className={styles.jobPostings}>
                    <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
                        Closed Job Postings
                        <span className="text-sm font-normal text-gray-500">({closedListings.length})</span>
                    </h2>

                    {listingsLoading && <p className={styles.muted}>Loading postings…</p>}
                    {listingsError && <p className={styles.error}>Error loading postings</p>}

                    {/* NO ACTIVE LISTINGS */}
                    {closedListings.length === 0 && (
                        <p className={styles.muted}>No closed job postings.</p>
                    )}

                    <ul className={styles.list}>
                        {closedListings.map((listing) => (
                            <li key={listing.listingId} className={styles.listItem}>
                                <Link href={`/applications/components/listings/${listing.listingId}`}>
                                    <span className={styles.positionLink}>
                                        {listing.position}
                                    </span>
                                </Link>
                                <span className="text-xs text-gray-500">Closed</span>
                                <button className={styles.savedCountButton}
                                    onClick={()=>{
                                        setActiveSavedBy(listing.savedBy || [])
                                        setShowSavedByModal(true)
                                    }}
                                >Saved by {listing.savedCount ?? 0}</button>
                            </li>
                        ))}
                    </ul>
                </div>

                {showSavedByModal && (
                    <SavedByModal 
                    userIds={activeSavedBy}
                    onClose={()=> setShowSavedByModal(false)}
                    />
                )}
        </div>


        );
    } else {
        /****************************************************************************************/
        /******************************** NOT THIS USER'S PAGE **********************************/
        /****************************************************************************************/
        return (
            <div className="profile-page max-w-4xl mx-auto p-6">

                {/* USER HEADER (includes: name, username, email, joined date) */}
                <div className="bg-white shadow-md border rounded-lg p-6 mb-8 flex items-center gap-6">
                    <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-blue-500 to-blue-300" />

                    {/* PROFILE PICTURE */}
                    <div className="relative group w-[150px] h-[150px]"
                        onClick={() => setShowProfilePicModal(true)}
                    >
                        <Image src={profilePicUrl || defaultProfilePic} alt="Profile Picture" width={150} height={150}
                            className="rounded-full object-cover border-4 border-gray-200 shadow-md"
                        />

                        {/* HOVER OVERLAY FOR PICS */}
                        <div className=" items-center justify-center absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex text-white text-sm font-semibold transition-opacity">
                            View
                        </div>
                    </div>
                    
                    {/* USER INFO */}
                    <div>
                        <h1 className="text-3xl font-bold mb-2">{company.companyName}&apos;s Profile</h1>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 mt-2 text-sm">
                            <p className="text-sm text-gray-500 font-medium flex items-center gap-2">
                                Company Profile
                                <Image src="/verified.png" alt="Verified" width={20} height={20} />
                            </p>
                            {isHiring && (
                                <span className={styles.hiringBadge}>Actively Hiring</span>
                            )}
                            <p><span className="font-semibold text-gray-700">Email:</span> {company.email}</p>
                            <p>
                                <span className="font-semibold text-gray-700">Website:</span>{" "}
                                <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline" >{company.website}</a>
                            </p>
                            <p><span className="font-semibold text-gray-700">Industry:</span> {company.industry}</p>
                            <p><span className="font-semibold text-gray-700">Location:</span> {company.location}</p>
                        </div>
                        <p className="text-gray-600">Joined: {new Date(company.createdAt).toLocaleDateString()}</p>
                    </div>
                </div>

                {/* ACTIVE JOB LISTINGS */}
                <div className={styles.jobPostings}>
                    <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
                        Active Job Postings
                        <span className="text-sm font-normal text-gray-500">({activeListings.length})</span>
                    </h2>

                    {listingsLoading && <p className={styles.muted}>Loading postings…</p>}
                    {listingsError && <p className={styles.error}>Error loading postings</p>}

                    {/* NO ACTIVE LISTINGS */}
                    {activeListings.length === 0 && (
                        <p className={styles.muted}>No active job postings.</p>
                    )}

                    <ul className={styles.list}>
                        {activeListings.map((listing) => (
                            <li key={listing.listingId} className={styles.listItem}>
                                <Link href={`/applications/components/listings/${listing.listingId}`}>
                                    <span className={styles.positionLink}>
                                        {listing.position}
                                    </span>
                                </Link>
                                <button className={styles.savedCountButton}
                                    onClick={()=>{
                                        setActiveSavedBy(listing.savedBy || [])
                                        setShowSavedByModal(true)
                                    }}
                                >Saved by {listing.savedCount ?? 0}</button>
                            </li>
                        ))}
                    </ul>
                </div>
                

                {/* Display profile pic modal */}
                {showProfilePicModal && (
                    <ViewProfilePicModal
                        profilePicUrl={profilePicUrl}
                        setShowModal={setShowProfilePicModal}
                        company={company}
                    />
                )}

                {/* Display edit profile modal */}
                {showEditModal && (
                    <EditProfileModal
                        company={company}
                        setShowModal={setShowEditModal}
                    />
                )}


            </div>
        );
    }
}

export default ProfilePage;