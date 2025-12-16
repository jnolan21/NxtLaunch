"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutations from "@/app/graphql/mutations";
import styles from "../styling.module.css";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import ReplyItem from "../components/replyItem";
import CreateReply from "../components/createReply";
import EditModal from "../../profile/[id]/components/EditModal.jsx";
import { motion } from "framer-motion";

function DiscussionById() {
  const { id } = useParams();
  const { user } = useAuth();

  const [incrementViews] = useMutation(mutations.INCREMENT_DISCUSSION_VIEWS);

  useEffect(() => {
    const incrementDiscussionViews = async () => {
      if (id) {
        try {
          console.log("Incrementing views for discussion ID:", id);
          await incrementViews({ variables: { discussionId: id } });
        } catch (err) {
          console.error("Error incrementing discussion views:", err);
        }
      }
    };
    incrementDiscussionViews();
  }, [id]);

  const {
    data,
    loading,
    error,
    refetch: refetchDiscussion,
  } = useQuery(queries.GET_DISCUSSION_BY_ID, {
    variables: { id },
  });

  const {
    data: repliesData,
    loading: repliesLoading,
    error: repliesError,
    refetch: refetchReplies,
  } = useQuery(queries.GET_REPLIES_BY_DISCUSSION_ID, {
    variables: { discussionId: id },
  });

  const [likedByUser, setLikedByUser] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (data?.getDiscussionById) {
      setLikedByUser(data.getDiscussionById.likedByUser);
      setLikeCount(data.getDiscussionById.likeCount);
    }
  }, [data]);

  const [createDiscussionLike, { loading: likeLoading }] = useMutation(
    mutations.CREATE_DISCUSSION_LIKE
  );

  const [unlikeDiscussion, { loading: unlikeLoading }] = useMutation(
    mutations.UNLIKE_DISCUSSION
  );

  const buildReplyTree = (replies, parentId) => {
    return replies
      .filter((r) => r.parentId === parentId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .map((r) => ({
        ...r,
        children: buildReplyTree(replies, r.replyId),
      }));
  };

  if (loading) return <p>Loading discussion...</p>;
  if (error) return <p>Error loading discussion: {error.message}</p>;

  const discussion = data?.getDiscussionById;
  if (!discussion) return <p>Discussion not found.</p>;

  const flatReplies = repliesData?.getRepliesByDiscussionId || [];
  const replyTree = buildReplyTree(flatReplies, discussion.discussionId);

  // --- Optimistic like handler ---
  const handleLikeDiscussion = () => {
    if (!user || likeLoading || unlikeLoading) return;

    if (likedByUser) {
      // Optimistic UNLIKE
      setLikedByUser(false);
      setLikeCount((prev) => prev - 1);

      unlikeDiscussion({
        variables: {
          discussionId: discussion.discussionId,
          userId: user.userId,
        },
      }).catch((err) => {
        console.error("Error unliking discussion:", err);
        // rollback
        setLikedByUser(true);
        setLikeCount((prev) => prev + 1);
      });
    } else {
      // Optimistic LIKE
      setLikedByUser(true);
      setLikeCount((prev) => prev + 1);

      createDiscussionLike({
        variables: {
          discussionId: discussion.discussionId,
          userId: user.userId,
        },
      }).catch((err) => {
        console.error("Error liking discussion:", err);
        // rollback
        setLikedByUser(false);
        setLikeCount((prev) => prev - 1);
      });
    }
  };

  return (
    <motion.div
      className={styles.threadContainer}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Edit Button - Only show if user owns this discussion */}

      {user && discussion.author.userId === user.userId && (
        <button
          onClick={() => setShowEditModal(true)}
          className={`${styles.editButton} ${styles.editButtonAbsolute}`}
        >
          Edit
        </button>
      )}

      {/* Meta info: author + company + time */}
      <div className={styles.threadMeta}>
        {/* Author */}
        <Link
          href={`/profile/${discussion.author.userId}`}
          className={`${styles.authorName} ${styles.hoverUnderline} ${styles.textBlue600}`}
        >
          {discussion.author.firstName} {discussion.author.lastName}
        </Link>

        {/* Company if present */}
        {discussion.company && (
          <>
            <span className={styles.dot}>•</span>
            <span className={`${styles.companyName} `}>
              {discussion.company}
            </span>
          </>
        )}

        {/* Updated time */}
        <span className={styles.dot}>•</span>
        <span className={styles.time}>
          Updated {new Date(discussion.updatedAt).toLocaleString()}
        </span>

        {/* Views + reply count */}
        <span className={styles.dot}>•</span>
        <span className={styles.time}>
          {discussion.views} {discussion.views === 1 ? "view" : "views"}
        </span>

        <span className={styles.dot}>•</span>
        <span className={styles.time}>
          {discussion.replyCount}{" "}
          {discussion.replyCount === 1 ? "reply" : "replies"}
        </span>
      </div>

      {/* Title + body */}
      <h1 className={styles.threadTitle}>{discussion.title}</h1>
      <div className={styles.threadBody}>{discussion.content}</div>

      {/* Tags */}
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

      {user && user.role !== "COMPANY" && (
        <>
          <div className={styles.likeBar}>
            <button
              className={
                likedByUser ? styles.likeButtonActive : styles.likeButton
              }
              disabled={!user || likeLoading || unlikeLoading}
              onClick={handleLikeDiscussion}
            >
              {likedByUser ? "♥" : "♡"}
            </button>

            <span className={styles.likeCount}>
              {likeCount} {likeCount === 1 ? "Like" : "Likes"}
            </span>

            {!user && (
              <span className={styles.loginHint}>
                Log in to like this discussion.
              </span>
            )}
          </div>
        </>
      )}

      {/* Create top-level reply */}
      {user && user.role !== "COMPANY" && (
        <div className={styles.createReplySection}>
          <CreateReply
            discussionId={discussion.discussionId}
            parentId={discussion.discussionId} // root replies use discussionId as parent
            depth={0}
            onReplyCreated={() => {}}
          />
        </div>
      )}

      {/* Replies */}
      {user && user.role !== "COMPANY" && (
        <div className={styles.commentSection}>
          <h2 className={styles.commentsTitle}>Replies</h2>
        </div>
      )}

      {repliesLoading ? (
        <p>Loading replies...</p>
      ) : repliesError ? (
        <p>Error loading replies: {repliesError.message}</p>
      ) : replyTree.length === 0 && user.role !== "COMPANY" ? (
        <p className={styles.noReplies}>No replies yet. Be the first!</p>
      ) : (
        replyTree.map((reply, i) => (
          <motion.div
            key={reply.replyId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <ReplyItem reply={reply} discussionId={id} />
          </motion.div>
        ))
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <EditModal
          discussion={discussion}
          onEditSuccess={(updatedDiscussion) => {
            // Refetch to get the updated discussion
            refetchDiscussion();
            setShowEditModal(false);
          }}
          setShowEditModal={setShowEditModal}
        />
      )}
    </motion.div>
  );
}

export default DiscussionById;
