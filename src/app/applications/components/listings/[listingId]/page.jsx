"use client";

import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import { useParams } from "next/navigation";
import styles from '../styling.module.css';
import {useAuth} from "@/context/AuthContext";
import {useState} from 'react'
import Link from "next/link";
import {notFound} from "next/navigation"


export default function ListingDetailsPage() {
    const {user} = useAuth();
    const params = useParams();
    const listingId = typeof params.listingId === "string" ? params.listingId : undefined;

    const [appliedLocally, setAppliedLocally] = useState(false);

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
        const listing = data?.getApplicationListing;
    


    const isCompanyOwner =
        user?.role === "COMPANY" && user?.companyId === listing?.companyId;

    const {
        data: applicantsData,
        loading: applicantsLoading,
    } = useQuery(queries.GET_APPLICANTS_BY_LISTING, {
        variables: { listingId },
        skip: !isCompanyOwner,
    });

    if (!listingId) return <p>Loading...</p>;
    if (listingLoading) return <p>Loading...</p>;
    if (!listing){
        notFound()}
    if (error) return <p>Error loading listing.</p>;
    


    const handleApply = async () => {
        if(!user || !listing) return;
        try{
            setAppliedLocally(true)
            await createApplication({
                variables: {
                    userId: user.userId,
                    company: listing.companyName,
                    position: listing.position,
                    listingId: listing.listingId,
                    companyId: listing.companyId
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
    
    const today = new Date()
    today.setHours(0,0,0,0)
    function isActive(deadline) {
        deadline = new Date(listing.deadline)
        return deadline >= today;
    }
   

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
                <p className={styles.deadline}><strong>Deadline:</strong> {new Date(listing.deadline).toLocaleDateString()}</p>
                {listing.pay && <p><strong>Pay:</strong> {listing.pay}</p>}
            </div>



            <p className={styles.createUpd}><strong>Created:</strong> {new Date(listing.createdAt).toLocaleDateString()}</p>
            <p ><strong>Updated:</strong> {new Date(listing.updatedAt).toLocaleDateString()}</p>
            
            <div className={styles.applyActions}>
            {user?.role !== "COMPANY" && (
                <button onClick = {handleApply} className={styles.appliedButton} disabled = {applying || hasApplied || appliedLocally || !isActive(listing.deadline)}>
                    {hasApplied || appliedLocally ? "Already Added" : applying? "Adding...": !isActive(listing.deadline)? "Expired": "Add to Applications"}
                </button>
            )}
            {user?.role === "COMPANY" && !isActive(listing.deadline) && (
                 <span
                    className={styles.expiredBadge}
                >Expired</span>
            )}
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
        </div>
        {isCompanyOwner && (
            <div className={styles.applicantsSection}>
            <h2 className={styles.applicantsTitle}>Applicants</h2>

            {applicantsLoading ? (
                <p>Loading applicants...</p>
            ) : applicantsData?.getApplicantsByListing.length === 0 ? (
                <p>No applicants yet.</p>
            ) : (
                <ul className={styles.applicantList}>
                {applicantsData.getApplicantsByListing.map((u) => (
                    <li key={u.userId} className={styles.applicantItem}>
                    <Link
                        href={`/profile/${u.userId}`}
                        className={styles.applicantLink}
                    >
                        {u.firstName} {u.lastName}
                    </Link>
                    </li>
                ))}
                </ul>
            )}
            </div>
        )}
        </div>
    );
}
