"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutation from "@/app/graphql/mutations";
import styles from "../styling.module.css";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import ReplyItem from "../components/replyItem";
import CreateReply from "../components/createReply";

function DiscussionById() {
  const { id } = useParams();

  const { data, loading, error } = useQuery(queries.GET_DISCUSSION_BY_ID, {
    variables: { id },
  });
  const {
    data: repliesData,
    loading: repliesLoading,
    error: repliesError,
  } = useQuery(queries.GET_REPLIES_BY_DISCUSSION_ID, {
    variables: { discussionId: id },
  });

  function buildReplyTree(replies, parentId) {
    return replies
      .filter((r) => r.parentId === parentId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .map((r) => ({
        ...r,
        children: buildReplyTree(replies, r.replyId),
      }));
  }

  console.log("Discussion Data:");
  console.log(data);
  if (loading) return <p>Loading discussion...</p>;
  if (error) return <p>Error loading discussion: {error.message}</p>;

  return (
    <div className={styles.threadContainer}>
      <div className={styles.threadMeta}>
        <Link
          href={`/profile/${data.getDiscussionById.author.userId}`}
          className={`${styles.authorName} hover:underline text-blue-600`}
        >
          {data.getDiscussionById.author.firstName}{" "}
          {data.getDiscussionById.author.lastName}
        </Link>
        <span className={styles.dot}>•</span>
        <span className={styles.time}>
          Updated {new Date(data.getDiscussionById.updatedAt).toLocaleString()}
        </span>
      </div>

      <h1 className={styles.threadTitle}>{data.getDiscussionById.title}</h1>
      <div className={styles.threadBody}>{data.getDiscussionById.content}</div>

      <div className={styles.createReplySection}>
        <CreateReply
          discussionId={id}
          parentId={id}
          onReplyCreated={() => {}}
        />
      </div>

      <div className={styles.commentSection}>
        <h2 className={styles.commentsTitle}>Replies</h2>
      </div>

      {repliesLoading ? (
        <p>Loading replies...</p>
      ) : repliesError ? (
        <p>Error loading replies: {repliesError.message}</p>
      ) : (
        (() => {
          const flat = repliesData.getRepliesByDiscussionId;

          // Build tree starting from root parentId === discussionId
          const replyTree = buildReplyTree(flat, id);

          return replyTree.map((reply) => (
            <ReplyItem
              key={reply.replyId}
              reply={reply}
              discussionId={id}
            />
          ));
        })()
      )}

      
    </div>
  );
}

export default DiscussionById;





