'use client';

import {useState, useRef} from 'react'
import {useMutation} from "@apollo/client/react"
import mutations from "@/app/graphql/mutations";
import queries from "@/app/graphql/queries";
import Image from "next/image";
import add from '../../../../../public/add.png'
import remove from '../../../../../public/remove.png'
import close from '../../../../../public/close.png'
import styles from './styling.module.css'
import helpers from '@/lib/helpers.js'

/* Sources:
    - https://react.dev/reference/react/useRef
    - https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView
*/

function EditProfileModal(props){
    // Convert 'links' object of objects = {label: link} into array of objects [{'label':'link'}, ...]
    function normalizeLinks(rawLinks) {
        if (!rawLinks) return [];

        // Already correct format
        if (Array.isArray(rawLinks)) return rawLinks;

        // Object-of-objects stored in DB → convert to array
        if (typeof rawLinks === "object") return Object.values(rawLinks);

        return [];
    }
    const initialLinks = normalizeLinks(props.user?.links);

    const [formData, setFormData] = useState({
        username: props.user?.username || "",
        email: props.user?.email || "",
        firstName: props.user?.firstName || "",
        lastName: props.user?.lastName || "",
        phone: props.user?.phone || "",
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
    const inputRefs = { // Used to 'jump' to the first error in the form
        username: useRef(null),
        email: useRef(null),
        firstName: useRef(null),
        lastName: useRef(null),
        phone: useRef(null),
        bio: useRef(null),
        school: useRef(null),
        major: useRef(null),
        location: useRef(null),
        graduationDate: useRef(null),
        company: useRef(null),
        desiredRoles: useRef(null),
        interests: useRef(null),
        links: useRef(null)
    };
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [backendErrors, setBackendErrors] = useState([]);
    const [editUserProfile] = useMutation(mutations.EDIT_USER_PROFILE);


    // Submit Edit User Profile function
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        console.log("Edit Profile Form Data:", formData);
        
        // 1) Validate all fields
        let validationErrors = {};
        let username, email, firstName, lastName, phone, bio, school, major, location, graduationDate, company, desiredRoles, interests, links;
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
            firstName = helpers.checkName(formData.firstName, "First name");
        } catch (e) {
            validationErrors['firstName'] = e.message;
        }
        try {
            lastName = helpers.checkName(formData.lastName, "Last name");
        } catch (e) {
            validationErrors['lastName'] = e.message;
        }
        try {
            if (formData.phone) phone = helpers.checkPhone(formData.phone);
            else phone = ""
        } catch (e) {
            validationErrors['phone'] = e.message;
        }
        try {
            if (formData.bio) bio = helpers.checkBio(formData.bio);
            else bio = ""
        } catch (e) {
            validationErrors['bio'] = e.message;
        }
        try {
            if (formData.school) school = helpers.checkSchool(formData.school);
            else school = ""
        } catch (e) {
            validationErrors['school'] = e.message;
        }
        try {
            if (formData.major) major = helpers.checkMajor(formData.major);
            else major = ""
        } catch (e) {
            validationErrors['major'] = e.message;
        }
        try {
            if (formData.location) location = helpers.checkLocation(formData.location);
            else location = ""
        } catch (e) {
            validationErrors['location'] = e.message;
        }
        try {
            if (formData.graduationDate) graduationDate = helpers.checkGraduationDate(formData.graduationDate);
            else graduationDate = ""
        } catch (e) {
            validationErrors['graduationDate'] = e.message;
        }
        try {
            if (formData.company) company = helpers.checkCompany(formData.company);
            else company = "";
        } catch (e) {
            validationErrors['company'] = e.message;
        }
        try {
            if (formData.desiredRoles) desiredRoles = helpers.checkDesiredRoles(formData.desiredRoles);
            else desiredRoles = [];
        } catch (e) {
            validationErrors['desiredRoles'] = e.message;
        }
        try {
            if (formData.interests) interests = helpers.checkInterests(formData.interests);
            else interests = [];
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
            setErrors(validationErrors);

            // Find the first (aka nearest to top of form) input with an error
            const first = Object.keys(validationErrors)[0];
            
            // Cleanly scroll up to it on the form and focus on the input
            if (inputRefs[first]?.current) {
                inputRefs[first].current.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
                inputRefs[first].current.focus();
            }
            setLoading(false);
            return;
        }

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
                    links,
                    phone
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
            console.log('errors:', e)
            // Save all the backend errors in state - parse the error(s)
            let tmpErrors = [];
            if (e.message) {
              // Split each line from the message into an element of the array - filter(Boolean) just filters out empty strings
              tmpErrors = e.message.split('\n').filter(Boolean);
            } else {
              tmpErrors = ["Unknown server error occurred. Sorry, please try again!"];
            }
            setBackendErrors(tmpErrors);
        } finally {
            setLoading(false);
        }

    }

    // Helper function to decide whether to display error for a given field
    function fieldError(field) {
        return errors[field] ? styles.inputError : "";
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
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mt-4 mb-4">
                                Basic Info
                            </h3>
                            {/* USERNAME */}
                            <label className={styles.label}>Username: </label>
                            <input 
                                type="text"
                                ref={inputRefs.username}
                                value={formData.username} 
                                onChange={(e) => setFormData(prev => ({...prev, username: e.target.value}))}
                                required
                                className={`${styles.input} ${fieldError("username")}`}
                            />
                            {errors.username && (
                                <p className={styles.errorText}>{errors.username}</p>
                            )}

                            {/* EMAIL */}
                            <label className={styles.label}>Email: </label>
                            <input 
                                type="email"
                                ref={inputRefs.email} 
                                value={formData.email} 
                                onChange={(e) => setFormData(prev => ({...prev, email: e.target.value}))}
                                required
                                className={`${styles.input} ${fieldError("email")}`}
                            />
                            {errors.email && (
                                <p className={styles.errorText}>{errors.email}</p>
                            )}

                            {/* FIRST NAME */}
                            <label className={styles.label}>First Name: </label>
                            <input 
                                type="text" 
                                ref={inputRefs.firstName}
                                value={formData.firstName} 
                                onChange={(e) => setFormData(prev => ({...prev, firstName: e.target.value}))}
                                required
                                className={`${styles.input} ${fieldError("firstName")}`}
                            />
                            {errors.firstName && (
                                <p className={styles.errorText}>{errors.firstName}</p>
                            )}

                            {/* LAST NAME */}
                            <label className={styles.label}>Last Name: </label>
                            <input 
                                type="text" 
                                ref={inputRefs.lastName}
                                value={formData.lastName} 
                                onChange={(e) => setFormData(prev => ({...prev, lastName: e.target.value}))}
                                required
                                className={`${styles.input} ${fieldError("lastName")}`}
                            />
                            {errors.lastName && (
                                <p className={styles.errorText}>{errors.lastName}</p>
                            )}
                
                            {/* PHONE */}
                            <label className={styles.label}>Phone: </label>
                            <input 
                                type="text" 
                                ref={inputRefs.phone}
                                value={formData.phone} 
                                placeholder="###-###-####"
                                onChange={(e) => setFormData(prev => ({...prev, phone: e.target.value}))}
                                className={`${styles.input} ${fieldError("phone")}`}
                            />
                            {errors.phone && (
                                <p className={styles.errorText}>{errors.phone}</p>
                            )}

                            {/* BIO */}
                            <label className={styles.label}>Bio: </label>
                            <textarea 
                                type="text"
                                ref={inputRefs.bio} 
                                value={formData.bio} 
                                onChange={(e) => setFormData(prev => ({...prev, bio: e.target.value}))}
                                className={`${styles.input} ${fieldError("bio")}`}
                            />
                            {errors.bio && (
                                <p className={styles.errorText}>{errors.bio}</p>
                            )}

                            {/* SCHOOL */}
                            <label className={styles.label}>School: </label>
                            <input 
                                type="text" 
                                ref={inputRefs.school}
                                value={formData.school} 
                                onChange={(e) => setFormData(prev => ({...prev, school: e.target.value}))}
                                className={`${styles.input} ${fieldError("school")}`}
                            />
                            {errors.school && (
                                <p className={styles.errorText}>{errors.school}</p>
                            )}

                            {/* MAJOR */}
                            <label className={styles.label}>Major: </label>
                            <input 
                                type="text" 
                                ref={inputRefs.major}
                                value={formData.major} 
                                onChange={(e) => setFormData(prev => ({...prev, major: e.target.value}))}
                                className={`${styles.input} ${fieldError("major")}`}
                            />
                            {errors.major && (
                                <p className={styles.errorText}>{errors.major}</p>
                            )}

                            {/* LOCATION */}
                            <label className={styles.label}>Location: </label>
                            <input 
                                type="text" 
                                ref={inputRefs.location}
                                value={formData.location} 
                                onChange={(e) => setFormData(prev => ({...prev, location: e.target.value}))}
                                className={`${styles.input} ${fieldError("location")}`}
                            />
                            {errors.location && (
                                <p className={styles.errorText}>{errors.location}</p>
                            )}

                            {/* GRADUATION DATE */}
                            <label className={styles.label}>Graduation Year: </label>
                            <input 
                                type="text"
                                ref={inputRefs.graduationDate}
                                value={formData.graduationDate} 
                                onChange={(e) => setFormData(prev => ({...prev, graduationDate: e.target.value}))}
                                className={`${styles.input} ${fieldError("graduationDate")}`}
                            />
                            {errors.graduationDate && (
                                <p className={styles.errorText}>{errors.graduationDate}</p>
                            )}

                            {/* COMPANY */}
                            <label className={styles.label}>Company: </label>
                            <input 
                                type="text"
                                ref={inputRefs.company} 
                                value={formData.company} 
                                onChange={(e) => setFormData(prev => ({...prev, company: e.target.value}))}
                                className={`${styles.input} ${fieldError("company")}`}
                            />
                            {errors.company && (
                                <p className={styles.errorText}>{errors.company}</p>
                            )}

                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mt-8 mb-4">
                                Careers, Interests, & Links
                            </h3>

                            <label className={styles.label} ref={inputRefs.desiredRoles}>
                                Desired Roles (max 10):</label>
                            {errors.desiredRoles && (
                                <p className={styles.errorText}>{errors.desiredRoles}</p>
                            )}

                            {/* ADD DESIRED ROLES */}
                            {formData.desiredRoles.length < 10 && (
                                <div className={styles.addLinkRow}>
                                    <Image src={add} alt="Add Link" width={22} height={22} className={styles.addLinkIcon}
                                        onClick={() => {
                                            setFormData(prev => ({...prev, desiredRoles: [...prev.desiredRoles, ""]}));
                                        }}
                                    />
                                    <span className={styles.addText}>Add Desired Role</span>
                                </div>
                            )}
                            {/* NO DESIRED ROLES YET */}
                            {formData.desiredRoles.length === 0 && (
                                <p className="mb-4">No desired roles added yet.</p>
                            )}

                            {/* DESIRED ROLES LIST */}
                            {formData.desiredRoles.length > 0 && formData.desiredRoles.map((role, i) => (
                                <div key={i} className={styles.linkRow}>
                                    {/* ROLE FIELD */}
                                    <div className={styles.linkField}>
                                        <label className={styles.smallLabel}>Role:</label>
                                        <input
                                            type="text" 
                                            value={role} 
                                            onChange={(e) => {
                                                const newDesiredRoles = [...formData.desiredRoles];
                                                newDesiredRoles[i] = e.target.value;
                                                setFormData(prev => ({...prev, desiredRoles: newDesiredRoles}));
                                            }}
                                            required
                                            className={styles.input}
                                        />
                                    </div>

                                    {/* REMOVE BUTTON */}
                                    <Image src={remove} alt="Remove Role" width={22} height={22} className={styles.removeLinkIcon}
                                        onClick={() => {
                                            const updatedDesiredRoles = formData.desiredRoles.filter((_, index) => index !== i);
                                            setFormData(prev => ({...prev, desiredRoles: updatedDesiredRoles}));
                                        }}
                                    />
                                </div>
                            ))}
                            
                            {/* ADD DIVIDER BELOW ALL DESIRED ROLES ROWS */}
                            {formData.desiredRoles.length > 0 && (
                                <hr className={styles.linkDivider} />
                            )}

                            <label className={styles.label} ref={inputRefs.interests}>
                                Interests (max 10):</label>
                            {errors.interests && (
                                <p className={styles.errorText}>{errors.interests}</p>
                            )}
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


                            <label className={styles.label} ref={inputRefs.links}>
                                Links (max 5):</label>
                            {errors.links && (
                                <p className={styles.errorText}>{errors.links}</p>
                            )}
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

                        {/* ERRORS FROM SERVER */}
                        {backendErrors.length > 0 && (
                            <div className={styles.backendErrorDiv}>
                                {backendErrors.map((msg, i) => (
                                    <p key={i} className={styles.errorText}>
                                        {msg}
                                    </p>
                                ))}
                            </div>
                        )}
                        {/* Save and cancel buttons */}
                        <div className={styles.actions}>
                            <button type="submit" className={styles.actionButton}
                            >Save</button>
                            <button className={styles.actionButton} onClick={() => props.setShowModal(false)}>Cancel</button>
                        </div>
                    </form>
                </div>

            </div>
        </div>
    )
}

export default EditProfileModal