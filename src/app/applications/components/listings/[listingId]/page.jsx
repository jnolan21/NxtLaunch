"use client";

import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import { useParams } from "next/navigation";
import styles from '../styling.module.css';
import {useAuth} from "@/context/AuthContext";
import {useState} from 'react'
import Link from "next/link";


export default function ListingDetailsPage() {
    const {user} = useAuth();
    const params = useParams();
    const listingId = typeof params.listingId === "string" ? params.listingId : undefined
    const [appliedLocally, setAppliedLocally] = useState(false)
    const { data, loading: listingLoading, error } = useQuery(
    queries.GET_APPLICATION_LISTING,
        {
            variables: {listingId },
            skip: !listingId,
        }
    );
    const{data: userAppsData,loading: appsLoading, refetch: refetchUserApplications} = 
    useQuery (queries.GET_USER_APPLICATIONS,{
            variables: {userId: user?.userId},
            skip: !user || user.role === "COMPANY"
        })

    const [createApplication, {loading: applying}] = useMutation(
        queries.CREATE_APPLICATION
    )
    
    if (!listingId) return <p>Loading...</p>
    if(listingLoading) return <p>Loading...</p>
    if (error) return <p>Error loading listing.</p>;
    

    const listing = data?.getApplicationListing;
    const handleApply = async () => {
        if(!user || !listing) return;
        try{
            setAppliedLocally(true)
            await createApplication({
                variables: {
                    userId: user.userId,
                    company: listing.companyName,
                    position: listing.position,
                    listingId: listing.listingId 
                }
            })
            await refetchUserApplications(); // refetch the users' applications to prevent stale data
            alert("Application submitted!")
        }
        catch(e){
            console.error(e)
            setAppliedLocally(false)
            alert("Failed to apply.")
        }
    }
    const userApplications = userAppsData?.getUserApplications || [];
    const hasApplied = userApplications.some(
        (app) =>
            app.company === listing.companyName && 
            app.position === listing.position
    )


    return (
        <div className={styles.container}>
            <h1 className={styles.position}>{listing.position}</h1>
            <h3 className={styles.company0}>
                <Link
                    href={`/companyProfile/${listing.companyId}`}
                    className={styles.companyLink}
                >
                    {listing.companyName}
                </Link>
                </h3>
            <div className={styles.details}>
                <p><strong>Description:</strong> {listing.description}</p>
                <p><strong>Deadline:</strong> {new Date(listing.deadline).toLocaleDateString()}</p>
                {listing.pay && <p><strong>Pay:</strong> {listing.pay}</p>}
            </div>
            {listing.link && (
                <div className={styles.applySection}>
                    <a
                    href={listing.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.externalApplyButton}
                    >
                    Official Application Link
                    </a>
                </div>
                )}


            <p><strong>Created:</strong> {new Date(listing.createdAt).toLocaleDateString()}</p>
            <p><strong>Updated:</strong> {new Date(listing.updatedAt).toLocaleDateString()}</p>
            {user?.role !== "COMPANY" && (
                <button onClick = {handleApply} className={styles.appliedButton} disabled = {applying || hasApplied || appliedLocally}>
                    {hasApplied || appliedLocally ? "Already Applied" : applying? "Applying...": "Apply"}
                </button>
            )}
        </div>
    );
}
