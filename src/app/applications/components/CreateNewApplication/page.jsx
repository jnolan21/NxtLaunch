'use client'

import { useState, useEffect } from 'react';
import { useMutation, useQuery } from "@apollo/client/react";
import mutations from "@/app/graphql/queries";
import { useRouter } from "next/navigation";
import { useAuth } from '@/context/AuthContext';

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
      <div>
        <h1>Create New Application Page</h1>
        <p>Here you can create a new application!</p>
      </div>

      <form onSubmit={handleSubmit}>
        <label>Company Name:</label>
        <input
          type="text"
          name="company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          required
        />

        <label>Position:</label>
        <input
          type="text"
          name="position"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          required
        />

        <button type="submit" disabled={formLoading || loading}>
          {formLoading || loading ? "Submitting…" : "Create Application"}
        </button>

        {error && <p>Error: {error.message}</p>}
        {success && <p>Application created successfully!</p>}
      </form>
    </>
  );
}
