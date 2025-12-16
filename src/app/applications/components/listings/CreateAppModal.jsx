'use client';

import {useState} from 'react'
import {useMutation} from "@apollo/client/react"
import mutations from "@/app/graphql/queries"
import {useAuth} from "@/context/AuthContext"
import styles from './styling.module.css'
import helpers from '@/lib/helpers.js'

export default function CreateApplicationModal({isOpen, onClose, refetch }){
    const auth = useAuth() //get user
    const userId = auth.user?.userId

    const [company,setCompany] = useState("")
    const [position, setPosition] = useState("")
    const [formLoading, setFormLoading] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(false)

    //validation state
    const [companyError, setCompanyError ] = useState('')
    const [positionError, setPositionError] = useState('')
    
    //see if a string has letters
    function containsLetters(str) {
        return /[a-zA-Z]/.test(str);
    }

    const [createApplication] = useMutation(mutations.CREATE_APPLICATION, {
        refetchQueries: [
            {
                query: mutations.GET_USER_APPLICATIONS,
                variables: {userId}
            },
        ],
        onCompleted: () =>{
            setSuccess(true)
            alert("Application created!")
            onClose()

        },
        onError: (e) => setError(e)

    })
    function capitalizeFirst(str){
        if(!str) return str;
        const trimmed = str.trim()
        return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
    }


    const validate = () => {
        let isValid = true 
        /*
        if (company.trim()=== ""){
            setCompanyError('Company name is required.')
            isValid = false
        }
        else if (company.length < 2){
            setCompanyError("Company name should be at least 2 characters.")
            isValid = false
        }
        else if (company.length > 25){
            setCompanyError("Company name is too long.")
            isValid = false
        }
        else if (!containsLetters(company)){
            setCompanyError("Company name must contain letters.")
            isValid = false
        }
        else{
            setCompanyError('')
        }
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
        */
        // Check company
        try {
            helpers.checkCompanyName(company.trim());
            setCompanyError("");
        } catch (e) {
            console.log("Company:", e.message);
            setCompanyError(e.message);
            isValid = false;
        }
        // Check position
        try {
            helpers.checkPosition(position.trim());
            setPositionError("");
        } catch (e) {
            console.log("Position:", e.message);
            setPositionError(e.message);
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
        const formattedCompany = capitalizeFirst(company)
        const formattedPosition = capitalizeFirst(position)
        try{
            await createApplication({
                variables: {
                    userId,
                    company: formattedCompany, 
                    position: formattedPosition,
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
                <h2>Create Application</h2>
                <form onSubmit={handleSubmit}>
                    <div className = {styles.formGroup}>
                        <label>Company Name</label>
                        <input 
                        value={company}
                        onChange = {(e)=>setCompany(e.target.value)}
                        required />
                        {companyError && <p className={styles.error}>{companyError}</p>}
                    </div>
                    <div className = {styles.formGroup}>
                        <label>Position:</label>
                        <input
                        value={position}
                        onChange={(e)=>setPosition(e.target.value)}
                        required />
                        {positionError&& <p className={styles.error}>{positionError}</p>}
                    </div>
                    <div className = {styles.buttonRow}>
                        <button type="button" className={styles.buttonn} onClick={()=>onClose()}>
                            Cancel
                        </button>
                        <button type="submit" className= {styles.button} disabled={formLoading}>
                            {formLoading? "Submitting...": "Create"}
                        </button>
                    </div>
                    {error && <p className={styles.error}>{error.message}</p>}
                    {success && <p className={styles.success}>Application Created!</p>}
                </form>

            </div>
        </div>
    )
}