'use client';

import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { v4 as uuid } from "uuid";
import queries from "@/app/graphql/queries";
import mutations from "@/app/graphql/queries"; // assuming your mutations are in the same file

export default function SeedListings() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Mutation to create a new listing
  const [createListing] = useMutation(mutations.CREATE_APPLICATION_LISTING);

  const handleSeed = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await createListing({
        variables: {
          companyId: uuid(),
          companyName: "Pork John",
          position: "Inspector",
          description: "Lock Up Tim Cheese.",
          deadline: new Date().toISOString(),
          pay: "$2,000,000"
        }
      });
      setMessage("Created listing: " + JSON.stringify(res.data.createApplicationListing));
    } catch (e) {
      setMessage("Error: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: "2rem" }}>
      <button onClick={handleSeed} disabled={loading}>
        {loading ? "Seeding..." : "Seed Test Listing"}
      </button>
      {message && <p>{message}</p>}
    </div>
  );
}
