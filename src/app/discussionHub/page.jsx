"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutation from "@/app/graphql/mutations";
import styles from "./styling.module.css";
import { useAuth } from "@/context/AuthContext";

function DiscussionHub() {
  const { data, loading, error } = useQuery(queries.GET_ALL_DISCUSSIONS);
  const [showModal, setShowModal] = useState(false);
  const { user } = useAuth();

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

      {user && (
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

      {showModal && (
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
        {data.getAllDiscussions.map((discussion) => (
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
    </div>
  );
}

export default DiscussionHub;

function CreateDiscussion( { closeModal } ) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const { data: userData, loading: userLoading } = useQuery(queries.ME_QUERY);

  const [runCreateDiscussion, { data, loading, error }] = useMutation(
    mutation.CREATE_DISCUSSION,
    {
      refetchQueries: [{ query: queries.GET_ALL_DISCUSSIONS }],
      awaitRefetchQueries: true,
      onCompleted: () => {
        setTitle("");
        setContent("");
        closeModal();
      }
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    await runCreateDiscussion({
      variables: {
        title,
        content,
        authorId: userData?.me?.userId,
      },
    });
  };

  return (
    <div>
      <h2 className={styles.title}>Create a Discussion</h2>

      <form className={styles.formGroup} onSubmit={handleSubmit}>
        <label className={styles.formLabel} htmlFor="title">
          Title:
          <input
            className={styles.formGroupInput}
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <label className={styles.formLabel} htmlFor="content">
          Content:
          <textarea
            className={styles.formGroupInput}
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </label>

        <button
          type="submit"
          className={styles.buttonPrimary}
          disabled={loading}
        >
          Create Discussion
        </button>
      </form>
    </div>
  );
}
