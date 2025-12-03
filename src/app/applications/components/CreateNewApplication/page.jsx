'use client'

import { useState } from 'react';
import { useQuery } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import CreateApplicationModal from "./CreateAppModal";
import {useAuth} from "@/context/AuthContext"
import styles from './styling.module.css';

export default function ApplicationsPage(){
    const [isModalOpen, setIsModalOpen] = useState(false)
    const auth = useAuth() //get user
    const userId = auth.user?.userId

    //get exisiting applications ***change to fetch actual app listings not the users
    const {data,loading,error,refetch} = useQuery(queries.GET_USER_APPLICATIONS,{
        variables: {userId:auth.user?.userId}}
    )

    return(
        <div className={styles.allApplicationsDiv}>
            <div className={styles.applicationsHeader}>
            <h1>Job Postings</h1>
            <button
            className = {styles.buttonPrimary}
            onClick={()=>setIsModalOpen(true)}
            >
                + Create Application
            </button>
            </div>
            {/* APPLICATIONS: TODO*/}

            <CreateApplicationModal
            isOpen={isModalOpen}
            onClose={()=> setIsModalOpen(false)}
            refetch = {refetch}
            />

        </div>
    )


}