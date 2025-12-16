"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutation from "@/app/graphql/mutations";
import styles from "./styling.module.css";
import { useAuth } from "@/context/AuthContext";
import CreateDiscussion from "./components/createDiscussion";
import SortBar from "./components/sortBar";
import ConfirmModal from "@/app/profile/[id]/components/ConfirmModal";
import { motion, AnimatePresence } from "framer-motion";

function DiscussionHub() {
  const { data, loading, error } = useQuery(queries.GET_ALL_DISCUSSIONS);
  console.log("DiscussionHub render", { loading, error, data });

  const [showModal, setShowModal] = useState(false);
  const { user } = useAuth();
  const [isVisible, setIsVisible] = useState(25);
  const [sortType, setSortType] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchCompanyTerm, setSearchCompanyTerm] = useState("");
  const [deleteDiscussionId, setDeleteDiscussionId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  //const { data: userData, loading: userLoading } = useQuery(queries.GET_USER_PROFILE);

  const handleDeletionSuccess = (discussionId) => {
    // Refetch discussions after successful deletion
    window.location.reload();
  };

  const openDeleteModal = (discussionId) => {
    setDeleteDiscussionId(discussionId);
    setShowDeleteModal(true);
  };

  if (loading) return <p>Loading discussions...</p>;
  if (error) return <p>Error loading discussions: {error.message}</p>;

  //console.log("User Data in Discussion Hub:");
  //console.log(userData);

  const discussions = data.getAllDiscussions || [];
  console.log("DISCUSSIONS DIRECT:", discussions);
  let sortedDiscussions = [...discussions];

  switch (sortType) {
    case "mostLikes":
      sortedDiscussions.sort((a, b) => b.likeCount - a.likeCount);
      break;
    case "mostReplies":
      sortedDiscussions.sort((a, b) => b.replyCount - a.replyCount);
      break;
    case "mostViews":
      sortedDiscussions.sort((a, b) => b.views - a.views);
      break;
    case "newest":
      sortedDiscussions.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      break;
    case "oldest":
      sortedDiscussions.sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
      break;
    default:
      break;
  }

  if (searchTerm) {
    sortedDiscussions = sortedDiscussions.filter((discussion) =>
      discussion.tags.some((tag) =>
        tag.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }

  if (searchCompanyTerm) {
    sortedDiscussions = sortedDiscussions.filter(
      (discussion) =>
        discussion.company &&
        discussion.company
          .toLowerCase()
          .includes(searchCompanyTerm.toLowerCase())
    );
  }

  return (
    <motion.div className={styles.pageContainer}
      initial={{opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <h1 className={styles.title}>Discussion Hub</h1>
      <p className={styles.headerSubtitle}>
        Here you can communicate with fellow peers about jobs
      </p>

      {user && user.role !== "COMPANY" && (
        <motion.button
          className={styles.buttonPrimary}
          whileHover={{ scale: 1.05 }}
          whileTap={{scale: 0.97 }}
          onClick={() => setShowModal(true)}
        >
          Create Discussion
        </motion.button>
      )}

      <SortBar
        sortType={sortType}
        setSortType={setSortType}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        searchCompanyTerm={searchCompanyTerm}
        setSearchCompanyTerm={setSearchCompanyTerm}
      />

      <AnimatePresence>
        {showModal && user && user.role !== "COMPANY" && (
          <motion.div className={styles.modalDiv}
            initial={{ opacity: 0 }}
            animate={{opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div className={styles.modalcontent}
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ duration: 0.25, ease: "easeOut"}}
            >
              <span className={styles.close} onClick={() => setShowModal(false)}
              >&times;</span>
              <CreateDiscussion closeModal={() => setShowModal(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {discussions.length === 0 && (
        <p className={styles.noDiscussions}>No discussions found.</p>
      )}

      <div className={styles.discussionList}>
        {sortedDiscussions.slice(0, isVisible).map((discussion) => (
          <motion.div key={discussion.discussionId} className={`${styles.discussionItem} ${styles.discussionItemRelative}`}
            initial={{ opacity: 0, y: 15}}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.01 }}
            transition={{duration: 0.3 }}
          >
            {/* Delete Button - Only for Admins */}
            {user && user.isAdmin && (
              <button
                onClick={() => openDeleteModal(discussion.discussionId)}
                className={`${styles.deleteButton} ${styles.deleteButtonAbsolute}`}
              >
                Delete
              </button>
            )}
            
            <h2 className={styles.discussionTitle}>{discussion.title}</h2>
            {discussion.company && (
              <p className={styles.companyName}>
                Company: {discussion.company}
              </p>
            )}
            <p className={styles.discussionContent}>
              {discussion.content.slice(0, 50)}
              {discussion.content.length > 50 ? "..." : ""}
            </p>
            {discussion.tags && discussion.tags.length > 0 && (
              <div className={styles.tagsContainer}>
                {discussion.tags.slice(0, 5).map((tag, idx) => (
                  <span key={idx} className={styles.tag}>
                    {tag.slice(0, 10)}
                    {tag.length > 10 ? "..." : ""}
                  </span>
                ))}
              </div>
            )}
            {discussion.company && (
              <p className={styles.subtitle}>Company: {discussion.company}</p>
            )}
            <p className={styles.subtitle}>
              By User:{" "}
              <Link
                href={`/profile/${discussion.author.userId}`}
                className={styles.viewLink}
              >
                {discussion.author.firstName} {discussion.author.lastName}
              </Link>{" "}
              | Posted on: {new Date(discussion.createdAt).toLocaleDateString()}{" "}
              | Likes: {discussion.likeCount} | Replies: {discussion.replyCount}{" "}
              | Views: {discussion.views} |
            </p>
            


            <Link
              className={styles.viewLink}
              href={`/discussionHub/${discussion.discussionId}`}
            >
              View Discussion
            </Link>
          </motion.div>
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

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <ConfirmModal
          discussionId={deleteDiscussionId}
          setShowModal={setShowDeleteModal}
          onDeletionSuccess={handleDeletionSuccess}
        />
      )}
    </motion.div>

  );
}

export default DiscussionHub;
