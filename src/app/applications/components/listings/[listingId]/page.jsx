"use client";

import { useQuery } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import { useParams } from "next/navigation";
import styles from '../styling.module.css'

export default function ListingDetailsPage() {
    console.log("useParams():", useParams());

    const params = useParams();
    const listingId = typeof params.listingId === "string" ? params.listingId : undefined

    const { data, loading, error } = useQuery(
    queries.GET_APPLICATION_LISTING,
        {
            variables: {listingId },
            skip: !listingId,
        }
    );
    if (!listingId) return <p>Loading...</p>
    if (loading) return <p>Loading...</p>;
    if (error) return <p>Error loading listing.</p>;
    

    const listing = data?.getApplicationListing;

    return (
        <div className={styles.container}>
            <h1 className={styles.position}>{listing.position}</h1>
            <h3 className={styles.company}>{listing.companyName}</h3>
            <div className={styles.details}>
                <p><strong>Description:</strong> {listing.description}</p>
                <p><strong>Deadline:</strong> {new Date(listing.deadline).toLocaleDateString()}</p>
                {listing.pay && <p><strong>Pay:</strong> {listing.pay}</p>}
            </div>
            <p><strong>Created:</strong> {new Date(listing.createdAt).toLocaleDateString()}</p>
            <p><strong>Updated:</strong> {new Date(listing.updatedAt).toLocaleDateString()}</p>
        </div>
    );
}
