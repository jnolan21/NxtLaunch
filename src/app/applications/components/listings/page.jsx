'use client'

import { useState } from 'react';
import { useQuery } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import CreateApplicationModal from "./CreateAppModal";
import {useAuth} from "@/context/AuthContext"
import styles from './styling.module.css'
import Link from "next/link"

export default function ApplicationsPage(){
    const [isModalOpen, setIsModalOpen] = useState(false)
    const auth = useAuth() //get user
    const userId = auth.user?.userId

    //get exisiting applications ***change to fetch actual app listings not the users
    const {data,loading,error,refetch} = useQuery(queries.GET_APPLICATION_LISTINGS,{
        variables: {userId:auth.user?.userId}}
    )

    if(loading) return <p>Loading...</p>
    if (error) return <p>Error: {error.message}</p>
    return(
        <div className={styles.allApplicationsDiv}>
            <div className={styles.applicationsHeader}>
            <button
            className = {styles.buttonPrimary}
            onClick={()=>setIsModalOpen(true)}
            >
                + Create Application
            </button>
            </div>
            <h1 className={styles.title}>Job Postings:</h1>
            {/* APPLICATIONS: TODO*/}
            <div className = {styles.listingsDiv}>
                {data?.getApplicationListings?.map((app)=> (
                    <Link
                        href={`applications/components/listings/${app.listingId}`}
                        key={app.listingId}
                        className={styles.listingCard}
                    >
                        <h3 className={styles.position}><strong>{app.position}</strong></h3>
                        <p className={styles.company}>{app.companyName}</p>
                    </Link>
                ))}
            </div>
            <CreateApplicationModal
                isOpen={isModalOpen}
                onClose={()=> setIsModalOpen(false)}
                refetch = {refetch}
            />

        </div>
    )


}