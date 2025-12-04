"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutation from "@/app/graphql/mutations";
import styles from "../styling.module.css";
import { useAuth } from "@/context/AuthContext";

function DiscussionById() {
  const { id } = useParams();

  const { data, loading, error } = useQuery(queries.GET_DISCUSSION_BY_ID, {
    variables: { id },
  });

  if (loading) return <p>Loading discussion...</p>;
  if (error) return <p>Error loading discussion: {error.message}</p>;

  return (
    <div className={styles.threadContainer}>
      <div className={styles.threadMeta}>
        <span className={styles.author}>
          {data.getDiscussionById.author.firstName}{" "}
          {data.getDiscussionById.author.lastName}
        </span>
        <span className={styles.dot}>•</span>
        <span className={styles.time}>
          Updated {new Date(data.getDiscussionById.updatedAt).toLocaleString()}
        </span>
      </div>


      <h1 className={styles.threadTitle}>{data.getDiscussionById.title}</h1>
      <div className={styles.threadBody}>{data.getDiscussionById.content}</div>
    </div>
  );
}

export default DiscussionById;
