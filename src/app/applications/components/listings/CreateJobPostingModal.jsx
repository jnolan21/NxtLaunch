'use client';

import {useState} from 'react'
import {useMutation} from "@apollo/client/react"
import mutations from "@/app/graphql/queries"
import {useAuth} from "@/context/AuthContext"
import styles from './styling.module.css'
import { DescribeEndpointsCommand } from '@aws-sdk/client-dynamodb';
import { Payer } from '@aws-sdk/client-s3';
import helpers from '@/lib/helpers.js'

export default function CreateJobPostingModal({isOpen, onClose, refetch }){
    const { user } = useAuth();
    const userId = user?.companyId;

    const [company,setCompany] = useState("")
    const [position, setPosition] = useState("")
    const [description, setDescription] = useState("")
    const [deadline, setDeadline] = useState(new Date().toISOString().split("T")[0])
    const [pay, setPay] = useState("")
    const [formLoading, setFormLoading] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(false)

    //validation state
    const [positionError, setPositionError] = useState('')
    const [descriptionError, setDescriptionError] = useState('')
    const [deadlineError, setdeadlineError] = useState('')
    const [payError, setPayError] = useState('')

    const [link, setLink] = useState("")
    const [linkError, setLinkError] = useState("")


    //see if a string has letters
    function containsLetters(str) {
        return /[a-zA-Z]/.test(str);
    }
    function capitalizeFirst(str, title){
        if(!str) return str;
        const trimmed = str.trim()
        if(!title) return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
        return trimmed
        .split(/\s+/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
    }

    const [createListing] = useMutation(mutations.CREATE_APPLICATION_LISTING, {
        onCompleted: () =>{
            setSuccess(true)
            refetch?.()
            alert("Application created!")
            onClose()
        },
        onError: (e) => setError(e)

    })

    const validate = () => {
        let isValid = true 
        
        if(position.trim() === ''){
            isValid = false
            setPositionError("Position is required.")
        }
        else if (position.length < 5){
            setPositionError("Position should be at least 5 characters.")
            isValid = false
        }
        else if (position > 25){
            setPositionError("Position character count is too long. ")
        }
        else if (!containsLetters(position)){
            setPositionError("Position must contain letters.")
            isValid = false
        }
        else{
            setPositionError('')
        }

        if(description.trim()===''){
            setDescriptionError("Description is required.")
            isValid = false
        }
        else if (description.length < 15){
            setDescriptionError("Description is too short.")
            isValid = false
        }
        else if(description.length > 300){
            setDescriptionError("Description is too long.")
            isValid = false
        }
        else if (!containsLetters(description)){
            setDescriptionError("Description must contain letters.")
            isValid = false
        }
        else{
            setDescriptionError('')
        }

        const today = new Date()
        today.setHours(0,0,0,0)
        const deadlineDate = new Date(`${deadline}T00:00:00`)
        deadlineDate.setHours(0,0,0,0)
        const oneYear = new Date(today)
        oneYear.setFullYear(oneYear.getFullYear()+1)
        if(!deadline){
            setdeadlineError("Deadline is required.")
            isValid = false
        }
        else if (deadlineDate < today){
            setdeadlineError("Deadline cannot be in the past.")
            isValid = false
        }
        else if (deadlineDate > oneYear){
            setdeadlineError("Deadline cannot be more than a year in the future.")
            isValid = false
        }
        else{
            setdeadlineError("")
        }
        if(pay.trim() === ""){
            setPayError("Pay is required.")
            isValid = false
        }
        else if(pay.trim().length < 5){
            setPayError("Pay details are too short.")
            isValid = false
        }
        else if (pay.trim().length > 100){
            setPayError("Pay details are too long.")
            isValid = false
        }

        console.log("LINK:", link);
        /*
        if (link.trim() === "") {
            setLinkError("Application link is required.")
            isValid = false
        }
        else if (!/^https?:\/\/.+/.test(link)) {
            setLinkError("Link must start with http:// or https://")
            isValid = false
        }
        else {
            setLinkError("")
        }
        */
       // Validate link
       try {
        helpers.checkLink(link);
        setLinkError("")
       } catch (e) {
        console.error(`Link error: ${e.message}`);
        setLinkError(e.message)
        isValid = false;
       }

        return isValid
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if(!validate()){
            return;
        }
        setFormLoading(true)
        try{
            //console.error(userId)
            await createListing({
                variables: {
                    companyId: userId, 
                    companyName: user.companyName, 
                    position: capitalizeFirst(position, "title"), 
                    description: capitalizeFirst(description),
                    deadline: new Date(`${deadline}T23:59:59.999Z`).toISOString(), 
                    pay: capitalizeFirst(pay),
                    link: link.trim()
                }
            })
        }
        catch(error){
            setError(error)
        }
        finally{
            setFormLoading(false)
        }
    }
    if(!isOpen) return null;
    return(
        <div className={styles.modalDiv}>

            <div className = {styles.modalcontent}>
                <h2>Create Job Posting </h2>
                <form onSubmit={handleSubmit}>
                    <div className = {styles.formGroup}>
                        <label>Company Name</label>
                        <input 
                        value={user.companyName}
                        readOnly
                         />
                    </div>
                    <div className = {styles.formGroup}>
                        <label>Position:</label>
                        <input
                        value={position}
                        onChange={(e)=>setPosition(e.target.value)}
                        required />
                         {positionError && <p className={styles.error}>{positionError}</p>}
                    </div>
                    <div className = {styles.formGroup}>
                        <label>Description:</label>
                        <input
                        value={description}
                        onChange={(e)=>setDescription(e.target.value)}
                        required />
                         {descriptionError && <p className={styles.error}>{descriptionError}</p>}
                    </div>
                    <div className = {styles.formGroup}>
                        <label>Deadline:</label>
                        <input
                        type="date"
                        value={deadline}
                        onChange={(e)=>setDeadline(e.target.value)}
                        required />
                        {deadlineError && <p className={styles.error}>{deadlineError}</p>}

                    </div>
                    <div className = {styles.formGroup}>
                        <label>Pay:</label>
                        <input
                        value={pay}
                        onChange={(e)=>setPay(e.target.value)}
                        required />
                        {payError && <p className={styles.error}>{payError}</p>}

                    </div>
                    <div className={styles.formGroup}>
                        <label>Application Link:</label>
                        <input
                            type="url"
                            value={link}
                            onChange={(e) => setLink(e.target.value)}
                            placeholder="https://company.com/careers/job-123"
                            required
                        />
                        {linkError && <p className={styles.error}>{linkError}</p>}
                    </div>

                    <div className = {styles.buttonRow}>
                        <button type="button" className={styles.buttonn} onClick={()=>onClose()}>
                            Cancel
                        </button>
                        <button type="submit" className= {styles.button} disabled={formLoading}>
                            {formLoading? "Submitting...": "Create"}
                        </button>
                    </div>
                    {error && <p className={styles.error}>Error:{error.message}</p>}
                     {success && <p className={styles.success}>Application Created!</p>}
                </form>

            </div>
        </div>
    )
}