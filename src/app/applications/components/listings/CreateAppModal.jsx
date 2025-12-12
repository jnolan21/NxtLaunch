'use client';

import {useState} from 'react'
import {useMutation} from "@apollo/client/react"
import mutations from "@/app/graphql/queries"
import {useAuth} from "@/context/AuthContext"
import styles from './styling.module.css'

export default function CreateApplicationModal({isOpen, onClose, refetch }){
    const auth = useAuth() //get user
    const userId = auth.user?.userId

    const [company,setCompany] = useState("")
    const [position, setPosition] = useState("")
    const [formLoading, setFormLoading] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(false)

    const [createApplication] = useMutation(mutations.CREATE_APPLICATION, {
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
            await createApplication({
                variables: {
                    userId, company, position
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
                <h2>Create Application {userId}</h2>
                <form onSubmit={handleSubmit}>
                    <div className = {styles.formGroup}>
                        <label>Company Name</label>
                        <input 
                        value={company}
                        onChange = {(e)=>setCompany(e.target.value)}
                        required />
                    </div>
                    <div className = {styles.formGroup}>
                        <label>Position:</label>
                        <input
                        value={position}
                        onChange={(e)=>setPosition(e.target.value)}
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