'use client';

import {useMutation} from "@apollo/client/react"
import queries from "@/app/graphql/queries";
import Image from "next/image";
import defaultProfilePic from '../../../../../public/default_profile_pic.jpg'
import close from '../../../../../public/close.png'
import styles from './styling.module.css'

function ProfilePicModal(props){
    const company = props.company;
    const [deleteUserProfilePicture] = useMutation(queries.DELETE_COMPANY_PROFILE_PICTURE);

    const deleteProfilePic = async () => {
        try {
            if (!company.profilePicture) return;
            // 1) Call backend to delete the user's profile picture
            await deleteUserProfilePicture({
                variables: {
                    companyId: company.companyId,
                    key: company.profilePicture
                }
            })
            // 2) Close modal and reload the window
            props.setShowModal(false);
            window.location.reload();
        } catch (e) {
            console.error(`Error deleting profile picture: ${e.message}`);
        }
    }

    return(
        <div className={styles.modalDiv}>
            <div className = {styles.modalContent}>
                {/* Header of the modal */}
                <div className={styles.header}>
                    <h2>Profile Picture</h2>
                    <Image src={close} alt="Exit" width={28} height={28} className={styles.closeIcon} onClick={() => props.setShowModal(false)} />
                </div>


                {/* Profile picture */}
                <div className={styles.imageDiv}>
                    <Image src={props.profilePicUrl || defaultProfilePic} alt="Profile Picture" width={220} height={220}
                        className={styles.profilePic}
                    />
                </div>

                <div className={styles.actions}>
                    <button className={styles.actionButton}
                        onClick={() => {props.setShowModal(false); props.onUpdateClicked()}}
                    >Update Picture</button>
                    <button className={styles.actionButton} onClick={() => deleteProfilePic()} >Delete</button>
                </div>

            </div>
        </div>
    )
}

export default ProfilePicModal