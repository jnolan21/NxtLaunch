'use client';

import {useState} from 'react'
import {useMutation} from "@apollo/client/react"
import mutations from "@/app/graphql/mutations";
import queries from "@/app/graphql/queries";
import Image from "next/image";
import add from '../../../../../public/add.png'
import remove from '../../../../../public/remove.png'
import close from '../../../../../public/close.png'
import styles from './styling.module.css'
import helpers from '@/lib/helpers.js'

function EditProfileModal(props){
    // Convert 'links' object of objects = {label: link} into array of objects [{'label':'link'}, ...]
    const links = props.user?.links || {};
    const initialLinks = Object.entries(links).map(([label, url]) => ({label, url}));
    const [formData, setFormData] = useState({
        username: props.user?.username || "",
        email: props.user?.email || "",
        firstName: props.user?.firstName || "",
        lastName: props.user?.lastName || "",
        bio: props.user?.bio || "",
        school: props.user?.school || "",
        major: props.user?.major || "",
        location: props.user?.location || "",
        graduationDate: props.user?.graduationDate || "",
        company: props.user?.company || "",
        desiredRoles: props.user?.desiredRoles || [],
        interests: props.user?.interests || [],
        links: initialLinks,
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [editUserProfile] = useMutation(mutations.EDIT_USER_PROFILE);


    // Submit Edit User Profile function
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        console.log("Edit Profile Form Data:", formData);
        
        // 1) Validate all fields
        let validationErrors = {};
        let username, email, firstName, lastName, bio, school, major, location, graduationDate, company, desiredRoles, interests, links;
        try {
            username = helpers.checkUsername(formData.username);
        } catch (e) {
            validationErrors['username'] = e.message;
        }
        try {
            email = helpers.checkEmail(formData.email);
        } catch (e) {
            validationErrors['email'] = e.message;
        }
        try {
            firstName = helpers.checkName(formData.firstName);
        } catch (e) {
            validationErrors['firstName'] = e.message;
        }
        try {
            lastName = helpers.checkName(formData.lastName);
        } catch (e) {
            validationErrors['lastName'] = e.message;
        }
        try {
            if (formData.bio) bio = helpers.checkBio(formData.bio);
        } catch (e) {
            validationErrors['bio'] = e.message;
        }
        try {
            if (formData.school) school = helpers.checkSchool(formData.school);
        } catch (e) {
            validationErrors['school'] = e.message;
        }
        try {
            if (formData.major) major = helpers.checkMajor(formData.major);
        } catch (e) {
            validationErrors['major'] = e.message;
        }
        try {
            if (formData.location) location = helpers.checkLocation(formData.location);
        } catch (e) {
            validationErrors['location'] = e.message;
        }
        try {
            if (formData.graduationDate) graduationDate = helpers.checkGraduationDate(formData.graduationDate);
        } catch (e) {
            validationErrors['graduationDate'] = e.message;
        }
        try {
            if (formData.company) company = helpers.checkCompany(formData.company);
        } catch (e) {
            validationErrors['company'] = e.message;
        }
        try {
            if (formData.desiredRoles) desiredRoles = helpers.checkDesiredRoles(formData.desiredRoles);
        } catch (e) {
            validationErrors['desiredRol'] = e.message;
        }
        try {
            if (formData.interests) interests = helpers.checkInterests(formData.interests);
        } catch (e) {
            validationErrors['interests'] = e.message;
        }
        // Convert [{label:url}, ...] back into object of objects
        console.log("formData.links:", formData.links)
        try {
            if (formData.links) links = helpers.checkLinks(formData.links);
        } catch (e) {
            validationErrors['links'] = e.message;
        }

        if (Object.entries(validationErrors).length > 0) {
            console.error(`Invalid edit form. ${Object.entries(validationErrors).length} error(s).`)
            console.log(`Form errors:`, validationErrors)
            setErrors(validationErrors);
            setLoading(false);
            return;
        }
        let linkObject = Object.fromEntries(
            links.map(item => [item.label, item.url])
        );

        // 2) Send data to backend for editing
        try {
            await editUserProfile({
                variables: {
                    userId: props.user?.userId,
                    email,
                    username,
                    firstName,
                    lastName,
                    school,
                    major,
                    location,
                    graduationDate,
                    bio,
                    company,
                    desiredRoles,
                    interests,
                    links
                },
                update(cache, {data: {editUserProfile}}) {
                    cache.writeQuery({
                        query: queries.GET_USER_PROFILE,
                        variables: {id: props.user.userId},
                        data: {user: editUserProfile}
                    })
                }
            });
            props.setShowModal(false);
        } catch (e) {
            console.error(`Error in 'handleSubmit: ${e.message}`);
            setErrors(e);
        } finally {
            setLoading(false);
        }

    }
    

    if (loading) {
        return (
            <Image
                className="profile-page max-w-4xl mx-auto p-6 dark:invert"
                src="/loading.gif"
                alt="NxtLaunch Logo"
                width={250}
                height={40}
                priority
            />
        );
    }

    return(
        <div className={styles.modalDiv}>
            <div className = {styles.modalContent}>
                {/* Header of the modal */}
                <div className={styles.header}>
                    <h2>Edit Profile Information</h2>
                    <Image src={close} alt="Exit" width={28} height={28} className={styles.closeIcon} onClick={() => props.setShowModal(false)} />
                </div>

                {/* All of the profiles fields */}
                <div className={styles.formContainer}>
                    <form onSubmit={handleSubmit} className={styles.form}>
                        <div className={styles.formGroup}>
                            {/* USERNAME */}
                            <label className={styles.label}>Username: </label>
                            <input 
                                type="text" 
                                value={formData.username} 
                                onChange={(e) => setFormData(prev => ({...prev, username: e.target.value}))}
                                required
                                className={styles.input}
                            />
                            {/* EMAIL */}
                            <label className={styles.label}>Email: </label>
                            <input 
                                type="email" 
                                value={formData.email} 
                                onChange={(e) => setFormData(prev => ({...prev, email: e.target.value}))}
                                required
                                className={styles.input}
                            />
                            {/* FIRST NAME */}
                            <label className={styles.label}>First Name: </label>
                            <input 
                                type="text" 
                                value={formData.firstName} 
                                onChange={(e) => setFormData(prev => ({...prev, firstName: e.target.value}))}
                                required
                                className={styles.input}
                            />
                            {/* LAST NAME */}
                            <label className={styles.label}>Last Name: </label>
                            <input 
                                type="text" 
                                value={formData.lastName} 
                                onChange={(e) => setFormData(prev => ({...prev, lastName: e.target.value}))}
                                required
                                className={styles.input}
                            />
                            {/* BIO */}
                            <label className={styles.label}>Bio: </label>
                            <textarea 
                                type="text" 
                                value={formData.bio} 
                                onChange={(e) => setFormData(prev => ({...prev, bio: e.target.value}))}
                                className={styles.input}
                            />
                            {/* SCHOOL */}
                            <label className={styles.label}>School: </label>
                            <input 
                                type="text" 
                                value={formData.school} 
                                onChange={(e) => setFormData(prev => ({...prev, school: e.target.value}))}
                                className={styles.input}
                            />
                            {/* MAJOR */}
                            <label className={styles.label}>Major: </label>
                            <input 
                                type="text" 
                                value={formData.major} 
                                onChange={(e) => setFormData(prev => ({...prev, major: e.target.value}))}
                                className={styles.input}
                            />
                            {/* LOCATION */}
                            <label className={styles.label}>Location: </label>
                            <input 
                                type="text" 
                                value={formData.location} 
                                onChange={(e) => setFormData(prev => ({...prev, location: e.target.value}))}
                                className={styles.input}
                            />
                            {/* GRADUATION DATE */}
                            <label className={styles.label}>Graduation Year: </label>
                            <input 
                                type="text" 
                                value={formData.graduationDate} 
                                onChange={(e) => setFormData(prev => ({...prev, graduationDate: e.target.value}))}
                                className={styles.input}
                            />
                            {/* COMPANY */}
                            <label className={styles.label}>Company: </label>
                            <input 
                                type="text" 
                                value={formData.company} 
                                onChange={(e) => setFormData(prev => ({...prev, company: e.target.value}))}
                                className={styles.input}
                            />
                            {/* DESIRED ROLES */}
                            <label className={styles.label}>Desired Roles: </label>
                            <input
                                type="text" 
                                value={formData.desiredRoles} 
                                onChange={(e) => setFormData(prev => ({...prev, desiredRoles: e.target.value}))}
                                className={styles.input}
                            />

                            <label className={styles.label}>Interests (max 10):</label>
                            {/* ADD INTERESTS */}
                            {formData.interests.length < 10 && (
                                <div className={styles.addLinkRow}>
                                    <Image src={add} alt="Add Link" width={22} height={22} className={styles.addLinkIcon}
                                        onClick={() => {
                                            setFormData(prev => ({...prev, interests: [...prev.interests, ""]}));
                                        }}
                                    />
                                    <span className={styles.addText}>Add Interest</span>
                                </div>
                            )}
                            {/* NO INTERESTS YET */}
                            {formData.interests.length === 0 && (
                                <p className="mb-4">No interests added yet.</p>
                            )}
                            {/* INTERESTS LIST */}
                            {formData.interests.length > 0 && formData.interests.map((interest, i) => (
                                <div key={i} className={styles.linkRow}>
                                    {/* INTEREST FIELD */}
                                    <div className={styles.linkField}>
                                        <label className={styles.smallLabel}>Interest:</label>
                                        <input
                                            type="text" 
                                            value={interest} 
                                            onChange={(e) => {
                                                const newInterests = [...formData.interests];
                                                newInterests[i] = e.target.value;
                                                setFormData(prev => ({...prev, interests: newInterests}));
                                            }}
                                            required
                                            className={styles.input}
                                        />
                                    </div>

                                    {/* REMOVE BUTTON */}
                                    <Image src={remove} alt="Remove Interest" width={22} height={22} className={styles.removeLinkIcon}
                                        onClick={() => {
                                            const updatedInterests = formData.interests.filter((_, index) => index !== i);
                                            setFormData(prev => ({...prev, interests: updatedInterests}));
                                        }}
                                    />
                                </div>
                            ))}
                            
                            {/* ADD DIVIDER BELOW ALL INTERESTS ROWS */}
                            {formData.interests.length > 0 && (
                                <hr className={styles.linkDivider} />
                            )}

                            <label className={styles.label}>Links (max 5):</label>
                            {/* ADD LINK */}
                            {Object.entries(formData.links).length < 5 && (
                                <div className={styles.addLinkRow}>
                                    <Image src={add} alt="Add Link" width={22} height={22} className={styles.addLinkIcon}
                                        onClick={() => {
                                            setFormData(prev => ({...prev, links: [...prev.links, {label: "", url: ""}]}));
                                        }}
                                    />
                                    <span className={styles.addText}>Add Link</span>
                                </div>
                            )}
                            {/* NO LINKS YET */}
                            {formData.links.length === 0 && (
                                <p>No links added yet.</p>
                            )}
                            {/* LINKS LIST */}
                            {formData.links.length > 0 && formData.links.map((linkObj, i) => (
                                <div key={i} className={styles.linkRow}>
                                    {/* LABEL FIELD */}
                                    <div className={styles.linkField}>
                                        <label className={styles.smallLabel}>Label:</label>
                                        <input
                                            type="text" 
                                            value={linkObj.label} 
                                            onChange={(e) => {
                                                const newLinks = [...formData.links];
                                                newLinks[i].label = e.target.value;
                                                setFormData(prev => ({...prev, links: newLinks}));
                                            }}
                                            required
                                            className={styles.input}
                                        />
                                    </div>

                                    {/* URL FIELD */}
                                    <div className={styles.linkField}>
                                        <label className={styles.smallLabel}>URL:</label>
                                        <input
                                            type="text" 
                                            value={linkObj.url} 
                                            onChange={(e) => {
                                                const newLinks = [...formData.links];
                                                newLinks[i].url = e.target.value;
                                                setFormData(prev => ({...prev, links: newLinks}));
                                            }}
                                            required
                                            className={styles.input}
                                        />
                                    </div>
                                    {/* REMOVE BUTTON */}
                                    <Image src={remove} alt="Remove Link" width={22} height={22} className={styles.removeLinkIcon}
                                        onClick={() => {
                                            const updatedLinks = formData.links.filter((_, index) => index !== i);
                                            setFormData(prev => ({...prev, links: updatedLinks}));
                                        }}
                                    />
                                </div>
                            ))}
                            {/* ADD DIVIDER BELOW ALL LINK ROWS */}
                            {formData.links.length > 0 && (
                                <hr className={styles.linkDivider} />
                            )}
                        </div>
                        {/* Save and cancel buttons */}
                        <div className={styles.actions}>
                            <button type="submit" className={styles.actionButton}
                            >Save</button>
                            <button className={styles.actionButton} onClick={() => props.setShowModal(false)}>Cancel</button>
                        </div>
                    </form>
                </div>

                {/* ERRORS */}
                <ul>
                {errors.length > 0 && errors.map((error, i) => (
                    <li key={i} className={styles.errorText}>{error}</li>
                ))}
                </ul>

            </div>
        </div>
    )
}

export default EditProfileModal