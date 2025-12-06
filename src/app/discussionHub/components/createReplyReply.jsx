import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutation from "@/app/graphql/mutations";
import styles from "../styling.module.css";
import { useAuth } from "@/context/AuthContext";

function CreateReplyReply({ discussionId, parentId, onReplyCreated, closeBox }) {
  const { user } = useAuth();
  const [replyContent, setReplyContent] = useState("");

  const [createReply, { loading, error }] = useMutation(
    mutation.CREATE_REPLY,
    {
      refetchQueries: [
        {
          query: queries.GET_REPLIES_BY_DISCUSSION_ID,
          variables: { discussionId },
        },
      ],
      awaitRefetchQueries: true,
      onCompleted: () => {
        setReplyContent("");
        setExpanded(false);
        onReplyCreated();
      },
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return alert("You must be logged in to reply.");

    await createReply({
      variables: {
        discussionId,
        content: replyContent,
        authorId: user.userId,
        parentId,
        depth: 0,
      },
    });
  };

  return (
    <div className={styles.replyWrapper}>

      {/* --- EXPANDED COMMENT BOX --- */}
        <form onSubmit={handleSubmit} className={styles.replyExpanded}>
          <textarea
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            placeholder="Write a reply..."
            className={styles.replyTextarea}
            autoFocus
            required
          />

          <div className={styles.replyButtons}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => {
                setReplyContent("");
                closeBox();
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              className={styles.commentButton}
              disabled={loading}
            >
              {loading ? "Posting…" : "Comment"}
            </button>
          </div>

          {error && (
            <p className={styles.errorText}>Error: {error.message}</p>
          )}
        </form>
    </div>
  );
}


export default CreateReplyReply;
