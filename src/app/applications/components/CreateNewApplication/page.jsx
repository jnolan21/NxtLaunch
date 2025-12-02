'use client'

import { useState, useEffect } from 'react';
import { useMutation, useQuery } from "@apollo/client/react";
import mutations from "@/app/graphql/queries";
import { useRouter } from "next/navigation";
import { useAuth } from '@/context/AuthContext';
import './styling.css'

export default function CreateNewApplication() {

    const router = useRouter();
    const auth = useAuth(); // Get user from AuthContext
    const userId = auth.user?.userId;
    
    const [company, setCompany] = useState("");
    const [position, setPosition] = useState("");
    const [formLoading, setFormLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);


  const [createApplication, { loading }] = useMutation(
    mutations.CREATE_APPLICATION,
    {
      onCompleted: () => setSuccess(true),
      onError: (e) => setError(e),
    }
  );

  // Redirect if not logged in
//   useEffect(() => {
//     if (!userLoading && !user) {
//       router.push("/login");
//     }
//   }, [user, userLoading, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    console.log("Variables: ", { userId, company, position });
    try {
      await createApplication({
        variables: {
          userId: userId, 
          company,
          position,
        },
      });
    } catch (e){
        console.error("Error creating application:", e);
        setError(e);
    }
        finally {
      setFormLoading(false);
    }
  };

  return (
    <>
      <div className = "createApplicationContainer">
        <h1 className="createApplicationHeader">Create New Application Page</h1>
        <p>Here you can create a new application!</p>
      </div>
      <div className="formContainer">
        <form onSubmit={handleSubmit}>
          <div className="formGroup">
            <label>Company Name:</label>
            <input
              id="company"
              type="text"
              name="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
            />
          </div>
      
        <div className="formGroup">
          <label>Position:</label>
          <input
            id="position"
            type="text"
            name="position"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            required
          />
        </div>

        <div className="buttongroup">
          <button className="buttonPrimary" type="submit" disabled={formLoading || loading}>
            {formLoading || loading ? "Submitting…" : "Create Application"}
          </button>
        </div>

          {error && <p className= "error">Error: {error.message}</p>}
          {success && <p className="success">Application created successfully!</p>}
        </form>
      </div>
    </>
  );
}
