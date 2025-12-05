"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutation from "@/app/graphql/mutations";
import styles from "../styling.module.css";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

function DiscussionById() {
  const { id } = useParams();
    
  const { data, loading, error } = useQuery(queries.GET_DISCUSSION_BY_ID, {
    variables: { id },
  });
  const { data: repliesData, loading: repliesLoading, error: repliesError } = useQuery(queries.GET_REPLIES_BY_DISCUSSION_ID, {
    variables: { discussionId: id },
  });
  
console.log("Discussion Data:");
console.log(data);
  if (loading) return <p>Loading discussion...</p>;
  if (error) return <p>Error loading discussion: {error.message}</p>;

  return (
    <div className={styles.threadContainer}>
      <div className={styles.threadMeta}>
        <Link href={`/profile/${data.getDiscussionById.author.userId}`} className={`${styles.authorName} hover:underline text-blue-600`}>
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

        <div className={styles.commentSection}>
            <h2 className={styles.commentsTitle}>Replies</h2>

        </div>

        {repliesLoading ? (
            <p>Loading replies...</p>
        ) : repliesError ? (
            <p>Error loading replies: {repliesError.message}</p>
        ) : (
            repliesData.getRepliesByDiscussionId.map((reply) => (
                <div key={reply.replyId} className={styles.threadItem}>
                    <div className={styles.threadMeta}>
                        <Link href={`/profile/${reply.author.userId}`} className="hover:underline text-blue-600">
                            {reply.author.firstName} {reply.author.lastName}
                        </Link>
                        <span className={styles.dot}>•</span>
                        <span className={styles.time}>
                            {new Date(reply.updatedAt).toLocaleString()}
                        </span>
                    </div>
                    <div className={styles.threadBody}>{reply.content}</div>
                </div>
            ))
        )}

        <div className={styles.createReplySection}>
            <CreateReply discussionId={id} parentId={id} onReplyCreated={() => {
            }} />
        </div>
    </div>


  );
}

export default DiscussionById;


function CreateReply({ discussionId, parentId, onReplyCreated }) {
    const { user } = useAuth();
    const [replyContent, setReplyContent] = useState("");



    const [createReply, { loading, error }] = useMutation(mutation.CREATE_REPLY, {
        refetchQueries: [{ query: queries.GET_REPLIES_BY_DISCUSSION_ID, variables: { discussionId } }],
        awaitRefetchQueries: true,
        onCompleted: () => {
            setReplyContent("");
            onReplyCreated();
        },
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            alert("You must be logged in to reply.");
            return;
        }

        console.log("Creating reply with content:", user.userId);
        try {
            await createReply({
                variables: {
                    discussionId,
                    content: replyContent,
                    authorId: user.userId,
                    parentId,
                    depth: 0,
                },
            });
        } catch (err) {
            console.error("Error creating reply:", err);
        }
    };

    return (
        <div>
            <h1 className={styles.createReplyTitle}>Create Reply</h1>
        <form onSubmit={handleSubmit} className={styles.formGroup}>
            <label className={styles.formLabel} htmlFor="replyContent">Reply:</label>
            <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write your reply..."
                className={styles.formGroupInput}
                required
            />      
            <button type="submit" className={styles.buttonPrimary} disabled={loading}>
                {loading ? "Posting..." : "Post Reply"}
            </button>
            {error && <p className={styles.errorText}>Error posting reply: {error.message}</p>}
        </form>
        </div>
    );
}          
