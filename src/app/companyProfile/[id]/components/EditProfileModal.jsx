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
    const initialLinks = normalizeLinks(props.company?.links);
    const company = props.company;

    const [formData, setFormData] = useState({
        companyName: company.companyName || "",
        email: company.email || "",
        industry: company.industry || "",
        website: company.website || "",
        location: company.location || "",
        bio: company.bio || "",
    });
    const inputRefs = { // Used to 'jump' to the first error in the form
        companyName: useRef(null),
        email: useRef(null),
        industry: useRef(null),
        website: useRef(null),
        location: useRef(null),
        bio: useRef(null),
    };
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [backendErrors, setBackendErrors] = useState([]);
    const [editCompanyProfile] = useMutation(mutations.EDIT_COMPANY_PROFILE);


    // Submit Edit User Profile function
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        console.log("Edit Profile Form Data:", formData);
        
        // 1) Validate all fields
        let validationErrors = {};
        let companyName, email, industry, website, location, bio;

        try {
            companyName = helpers.checkName(formData.companyName).trim();
        } catch (e) {
            validationErrors['companyName'] = e.message;
        }
        try {
            email = helpers.checkEmail(formData.email).trim();
        } catch (e) {
            validationErrors['email'] = e.message;
        }
        try {
            industry = helpers.checkName(formData.industry).trim();
        } catch (e) {
            validationErrors['insdustry'] = e.message;
        }
        try {
            website = helpers.checkLink(formData.website).trim();
        } catch (e) {
            validationErrors['website'] = e.message;
        }
        try {
            if (formData.bio) bio = helpers.checkBio(formData.bio).trim();
            else bio = "";
        } catch (e) {
            validationErrors['bio'] = e.message;
        }
        try {
            if (formData.location) location = helpers.checkLocation(formData.location).trim();
        } catch (e) {
            validationErrors['location'] = e.message;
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
            await editCompanyProfile({
                variables: {
                    companyId: company.companyId,
                    companyName,
                    email,
                    industry,
                    website,
                    location,
                    bio
                },
                update(cache, {data: {editCompanyProfile}}) {
                    cache.writeQuery({
                        query: queries.GET_COMPANY_PROFILE,
                        variables: {id: props.company.companyId},
                        data: {company: editCompanyProfile}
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

    return (
    <div className={styles.modalDiv}>
      <div className={styles.modalContent}>
        {/* HEADER */}
        <div className={styles.header}>
          <h2>Edit Company Profile</h2>
          <Image
            src={close}
            alt="Close"
            width={26}
            height={26}
            className={styles.closeIcon}
            onClick={() => props.setShowModal(false)}
          />
        </div>

        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mt-4 mb-4">
          Company Details
        </h3>

        {/* FORM */}
        <form onSubmit={handleSubmit} className={styles.form}>
          {/* COMPANY NAME */}
          <label className={styles.label}>Company Name:</label>
          <input
            type="text"
            ref={inputRefs.companyName}
            value={formData.companyName}
            onChange={(e) =>
              setFormData((p) => ({ ...p, companyName: e.target.value }))
            }
            className={`${styles.input} ${fieldError("companyName")}`}
            required
          />
          {errors.companyName && (
            <p className={styles.errorText}>{errors.companyName}</p>
          )}

          {/* EMAIL */}
          <label className={styles.label}>Email:</label>
          <input
            type="email"
            ref={inputRefs.email}
            value={formData.email}
            onChange={(e) =>
              setFormData((p) => ({ ...p, email: e.target.value }))
            }
            className={`${styles.input} ${fieldError("email")}`}
            required
          />
          {errors.email && (
            <p className={styles.errorText}>{errors.email}</p>
          )}

          {/* INDUSTRY */}
          <label className={styles.label}>Industry:</label>
          <input
            type="text"
            ref={inputRefs.industry}
            value={formData.industry}
            onChange={(e) =>
              setFormData((p) => ({ ...p, industry: e.target.value }))
            }
            className={`${styles.input} ${fieldError("industry")}`}
          />
          {errors.industry && (
            <p className={styles.errorText}>{errors.industry}</p>
          )}

          {/* WEBSITE */}
          <label className={styles.label}>Website:</label>
          <input
            type="text"
            ref={inputRefs.website}
            value={formData.website}
            onChange={(e) =>
              setFormData((p) => ({ ...p, website: e.target.value }))
            }
            className={`${styles.input} ${fieldError("website")}`}
          />
          {errors.website && (
            <p className={styles.errorText}>{errors.website}</p>
          )}

          {/* LOCATION */}
          <label className={styles.label}>Location:</label>
          <input
            type="text"
            ref={inputRefs.location}
            value={formData.location}
            onChange={(e) =>
              setFormData((p) => ({ ...p, location: e.target.value }))
            }
            className={`${styles.input} ${fieldError("location")}`}
          />
          {errors.location && (
            <p className={styles.errorText}>{errors.location}</p>
          )}

          {/* BIO */}
          <label className={styles.label}>Bio:</label>
          <textarea
            ref={inputRefs.bio}
            value={formData.bio}
            onChange={(e) =>
              setFormData((p) => ({ ...p, bio: e.target.value }))
            }
            className={`${styles.input} ${fieldError("bio")}`}
          ></textarea>
          {errors.bio && <p className={styles.errorText}>{errors.bio}</p>}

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

          {/* BUTTONS */}
          <div className={styles.actions}>
            <button type="submit" className={styles.actionButton}>
              Save
            </button>
            <button
              type="button"
              className={styles.actionButton}
              onClick={() => props.setShowModal(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProfileModal
