"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../styling.module.css";
import CreateReplyReply from "./createReplyReply";
import { useMutation } from "@apollo/client/react";
import mutations from "@/app/graphql/mutations";
import { useAuth } from "@/context/AuthContext";
import ReplyConfirmModal from "./ReplyConfirmModal";

function ReplyItem({ reply, discussionId, onReplyCreated }) {
  const { user } = useAuth();

  const [showReplyBox, setShowReplyBox] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(reply.content);
  const [displayContent, setDisplayContent] = useState(reply.content);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [liked, setLiked] = useState(reply.likedByUser);
  const [likeCount, setLikeCount] = useState(reply.likeCount);

  const [isDeleted, setIsDeleted] = useState(false);

  const [createReplyLike] = useMutation(mutations.CREATE_REPLY_LIKE);
  const [unlikeReply] = useMutation(mutations.UNLIKE_REPLY);
  const [editReply] = useMutation(mutations.EDIT_REPLY);

  const [error, setError] = useState("");

  const handleLike = async () => {
    if (!user) return;
    try {
      if (liked) {
        setLiked(false);
        setLikeCount((c) => c - 1);

        await unlikeReply({
          variables: {
            discussionId,
            replyId: reply.replyId,
            userId: user.userId,
          },
        });

        return;
      }

      // IF NOT LIKED CREATE LIKE
      setLiked(true);
      setLikeCount((c) => c + 1);

      await createReplyLike({
        variables: {
          discussionId,
          replyId: reply.replyId,
          userId: user.userId,
        },
      });
    } catch (err) {
      console.error("Reply like error:", err);
    }
  };

  const handleEditSubmit = async () => {
    if (editContent.length < 10 || editContent.length > 10000) {
      setError("Reply must be between 10 and 10,000 characters long");
      return;
    }

    try {
      await editReply({
        variables: {
          discussionId,
          replyId: reply.replyId,
          content: editContent,
        },
      });
      // Update local state to show the new content
      setDisplayContent(editContent);
      setIsEditing(false);
      setError("");
    } catch (err) {
      console.error("Edit reply error:", err);
      setError("Failed to edit reply");
    }
  };

  const handleDeletionSuccess = (replyId) => {
    setIsDeleted(true);
  };

  // Don't render if deleted
  if (isDeleted) {
    return null;
  }

  return (
    <div
      className={styles.threadItem}
      style={{ marginLeft: reply.depth * 20, position: "relative" }}
    >
      {user && !isEditing && reply.author.userId === user.userId && (
        <>
          <button
            onClick={() => setIsEditing(true)}
            className={styles.editReplyButton}
          >
            Edit
          </button>
        </>
        )}
          {(user.isAdmin || reply.author.userId === user.userId) && (
            <>
            <button
              onClick={() => setShowDeleteModal(true)}
              className={styles.deleteReplyButton}
            >
              Delete
            </button>
            </>
          )}
        
      

      {/* Meta */}
      <div className={styles.threadMeta}>
        <Link
          href={`/profile/${reply.author.userId}`}
          className="hover:underline text-blue-600"
        >
          {reply.author.firstName} {reply.author.lastName}
        </Link>

        <span className={styles.dot}>•</span>

        <span className={styles.time}>
          {new Date(reply.updatedAt).toLocaleString()}
        </span>
      </div>

      {/* Body - Show textarea when editing, otherwise show content */}
      {isEditing ? (
        <div className={styles.replyExpanded}>
          <textarea
            className={styles.replyTextarea}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            placeholder="Edit your reply..."
          />
          <div className={styles.replyButtons}>
            <button
              className={styles.cancelButton}
              onClick={() => {
                setEditContent(displayContent);
                setIsEditing(false);
              }}
            >
              Cancel
            </button>
            <button className={styles.commentButton} onClick={handleEditSubmit}>
              Save
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.threadBody}>{displayContent}</div>
      )}

      {/* Like + Reply Row */}
      {user && user.role !== "COMPANY" && (
        <div className={styles.replyToolbar}>
          <button
            className={liked ? styles.likeButtonActive : styles.likeButton}
            onClick={handleLike}
            disabled={!user}
          >
            {liked ? "♥" : "♡"}
          </button>

          <span className={styles.likeCountSmall}>
            {likeCount} {likeCount === 1 ? "Like" : "Likes"}
          </span>

          <button
            className={styles.smallReplyButton}
            onClick={() => setShowReplyBox(!showReplyBox)}
          >
            Reply
          </button>
        </div>
      )}

      {/* Reply Box */}
      {showReplyBox && user && user.role !== "COMPANY" && (
        <CreateReplyReply
          discussionId={discussionId}
          parentId={reply.replyId}
          onReplyCreated={() => {
            setShowReplyBox(false);
            if (onReplyCreated) onReplyCreated();
          }}
          closeBox={() => setShowReplyBox(false)}
        />
      )}

      {/* Render children recursively */}
      {reply.children?.map((child) => (
        <ReplyItem
          key={child.replyId}
          reply={child}
          discussionId={discussionId}
          onReplyCreated={onReplyCreated}
        />
      ))}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <ReplyConfirmModal
          discussionId={discussionId}
          replyId={reply.replyId}
          setShowModal={setShowDeleteModal}
          onDeletionSuccess={handleDeletionSuccess}
        />
      )}
    </div>
  );
}

export default ReplyItem;
