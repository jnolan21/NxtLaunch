'use client';

import {useState} from 'react'
import {useMutation} from "@apollo/client/react"
import mutations from "@/app/graphql/queries"
import {useAuth} from "@/context/AuthContext"
import styles from './styling.module.css'

export default function CreateJobPostingModal({isOpen, onClose, refetch }){
    const { user } = useAuth();
    const userId = user?.companyId;
    

    const [company,setCompany] = useState("")
    const [position, setPosition] = useState("")
    const [description, setDescription] = useState("")
    const [deadline, setDeadline] = useState("")
    const [pay, setPay] = useState("")
    const [formLoading, setFormLoading] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(false)

    const [createListing] = useMutation(mutations.CREATE_APPLICATION_LISTING, {
        onCompleted: () =>{
            setSuccess(true)
            refetch?.()
            setTimeout(() =>{
                onClose()
                //reset
                setSuccess(false) 
                setCompany("")
                setPosition("")
            }, 700)
        },
        onError: (e) => setError(e)

    })
    const handleSubmit = async (e) => {
        e.preventDefault()
        setFormLoading(true)
        try{
            //console.error(userId)
            await createListing({
                variables: {
                    companyId: userId, 
                    companyName: user.companyName, 
                    position, 
                    description,
                    deadline: new Date().toISOString(), 
                    pay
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
                    </div>
                    <div className = {styles.formGroup}>
                        <label>Description:</label>
                        <input
                        value={description}
                        onChange={(e)=>setDescription(e.target.value)}
                        required />
                    </div>
                    <div className = {styles.formGroup}>
                        <label>Deadline:</label>
                        <input
                        type="date"
                        value={deadline}
                        onChange={(e)=>setDeadline(e.target.value)}
                        required />
                    </div>
                    <div className = {styles.formGroup}>
                        <label>Pay:</label>
                        <input
                        value={pay}
                        onChange={(e)=>setPay(e.target.value)}
                        required />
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