"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../styling.module.css";
import CreateReplyReply from "./createReplyReply";
import { useMutation } from "@apollo/client/react";
import mutations from "@/app/graphql/mutations";
import { useAuth } from "@/context/AuthContext";

function ReplyItem({ reply, discussionId, onReplyCreated }) {
  const { user } = useAuth();

  const [showReplyBox, setShowReplyBox] = useState(false);

  // Local optimistic state
  const [liked, setLiked] = useState(reply.likedByUser);
  const [likeCount, setLikeCount] = useState(reply.likeCount);

  const [createReplyLike] = useMutation(mutations.CREATE_REPLY_LIKE);
  const [unlikeReply] = useMutation(mutations.UNLIKE_REPLY);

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

      // IF NOT LIKED → CREATE LIKE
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

  return (
    <div
      className={styles.threadItem}
      style={{ marginLeft: reply.depth * 20 }}
    >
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

      {/* Body */}
      <div className={styles.threadBody}>{reply.content}</div>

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
    </div>
  );
}

export default ReplyItem;
