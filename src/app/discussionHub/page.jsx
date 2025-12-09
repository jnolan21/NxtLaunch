"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutation from "@/app/graphql/mutations";
import styles from "./styling.module.css";
import { useAuth } from "@/context/AuthContext";
import CreateDiscussion from "./components/createDiscussion";

function DiscussionHub() {
  const { data, loading, error } = useQuery(queries.GET_ALL_DISCUSSIONS);
  const [showModal, setShowModal] = useState(false);
  const { user } = useAuth();
  const [isVisible, setIsVisible] = useState(25);

  

  //const { data: userData, loading: userLoading } = useQuery(queries.GET_USER_PROFILE);

  if (loading) return <p>Loading discussions...</p>;
  if (error) return <p>Error loading discussions: {error.message}</p>;

  // console.log("User Data in Discussion Hub:");
  // console.log(userData);



  return (
    <div className={styles.pageContainer}>
      <h1 className={styles.title}>Discussion Hub</h1>
      <p className={styles.subtitle}>
        Here you can communicate with fellow peers about jobs
      </p>

      {user && user.role !== "COMPANY" &&  (
                <button
                    className={styles.buttonPrimary}
                    onClick={() => setShowModal(true)}
                >
                    Create Discussion
                </button>
            )}

      {/* <button
        className={styles.buttonPrimary}
        onClick={() => setShowModal(true)}
      >
        Create Discussion
      </button> */}

      {showModal && user && user.role !== "COMPANY" && (
        <div className={styles.modalDiv}>
          <div className={styles.modalcontent}>
            <span className={styles.close} onClick={() => setShowModal(false)}>
              &times;
            </span>
            <CreateDiscussion closeModal={() => setShowModal(false)} />
          </div>
        </div>
      )}

      <div className={styles.discussionList}>
        {data.getAllDiscussions.slice(0, isVisible).map((discussion) => (
          <div key={discussion.discussionId} className={styles.discussionItem}>
            <h2 className={styles.discussionTitle}>{discussion.title}</h2>
            <p className={styles.discussionContent}>{discussion.content.slice(0, 50)}{discussion.content.length > 50 ? '...' : ''}</p>

            <p className={styles.subtitle}>
              By User:{" "}
              <Link href={`/profile/${discussion.author.userId}`} className={styles.viewLink}>
              {discussion.author.firstName}{" "}{discussion.author.lastName}
              </Link>
              {" "}| Posted on:{" "}
              {new Date(discussion.createdAt).toLocaleDateString()}
            </p>

            <Link
              className={styles.viewLink}
              href={`/discussionHub/${discussion.discussionId}`}
            >
              View Discussion
            </Link>
          </div>
        ))}
      </div>
      {isVisible < data.getAllDiscussions.length && (
        <button
          className={styles.buttonSecondary}
          onClick={() => setIsVisible(isVisible + 25)}
        >
          Load More
        </button>
      )}
    </div>
  );
}

export default DiscussionHub;

