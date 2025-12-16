'use client'

import { useState } from 'react';
import { useQuery } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import CreateApplicationModal from "./CreateAppModal";
import {useAuth} from "@/context/AuthContext"
import styles from './styling.module.css'
import Link from "next/link"
import CreateJobPostingModal from "./CreateJobPostingModal";

export default function ApplicationsPage(){
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isJobModalOpen, setIsJobModalOpen] = useState(false)
    const auth = useAuth() //get user
    const { user } = useAuth();
    const isCompany = user?.role === "COMPANY"

    //get exisiting applications ***change to fetch actual app listings not the users
    const allListingsQuery =  useQuery(
        queries.GET_APPLICATION_LISTINGS,{
            skip: !user || isCompany,
        }
    )

    const companyListingsQuery = useQuery(
        queries.GET_APPLICATION_LISTINGS_BY_COMPANY,{
            variables: {companyId: user?.companyId},
            skip: !user || !isCompany,
        }
    )

    const data = isCompany ? companyListingsQuery.data?.getApplicationListingsByCompany : allListingsQuery.data?.getApplicationListings
    const loading = isCompany ? companyListingsQuery.loading : allListingsQuery.loading
    const error = isCompany ? companyListingsQuery.error : allListingsQuery.error 
    const refetch = isCompany ? companyListingsQuery.refetch : allListingsQuery.refetch

/*
      {user && user.role !== "COMPANY" &&  (
        <button
            className={styles.buttonPrimary}
            onClick={() => setShowModal(true)}
        >
            Create Discussion
        </button>
      )}

*/
    if(loading) return <p>Loading...</p>
    if (error) return <p>Error: {error.message}</p>
    if(!user){
        return <p>Loading user...</p>
    }

    //get lisitings that havent expired yet
    const today = new Date()
    today.setHours(0,0,0,0)
    const activeListings = data?.filter(post =>{
        const deadline = new Date(post.deadline)
        return deadline >= today
    }) || []
    return(
        <div className={styles.allApplicationsDiv}>
            <div className={styles.applicationsHeader}>
            {user && user.role !== "COMPANY" &&  (<button
                className = {styles.buttonPrimary}
                onClick={()=>setIsModalOpen(true)}
            >
                + Create Personal Application 
            </button>)}
            {user && user.role === "COMPANY" &&  (
                <button
                className = {styles.buttonPrimary}
                onClick={()=>setIsJobModalOpen(true)}
                >
                    + Create Job Posting {auth.user.userId}
                </button>)}
            </div>
            <br></br>
            <h1 className={styles.title}> {user?.companyName} Active Job Postings:</h1>
            {/* APPLICATIONS: TODO*/}
            <div className = {styles.listingsDiv}>
                {activeListings.map((app)=> (
                    <Link
                        href={`applications/components/listings/${app.listingId}`}
                        key={app.listingId}
                        className={styles.listingCard}
                    >
                        <h3 className={styles.position}><strong>{app.position}</strong></h3>
                        <p className={styles.company2}>{app.companyName}</p>
                        <p className={styles.deadline}><strong>Deadline:</strong>{new Date(app.deadline).toLocaleDateString()}</p>
                    </Link>
                ))}
            </div>
            <CreateApplicationModal
                isOpen={isModalOpen}
                onClose={()=> setIsModalOpen(false)}
                refetch = {refetch}
            />
            <CreateJobPostingModal
                isOpen={isJobModalOpen}
                onClose={()=> setIsJobModalOpen(false)}
                refetch = {refetch}
            />
        </div>
    )


}