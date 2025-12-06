import { useState } from "react";
import Link from "next/link";
import styles from "../styling.module.css";
import CreateReplyReply from "./createReplyReply";

function ReplyItem({ reply, discussionId }) {
  const [showReplyBox, setShowReplyBox] = useState(false);

  return (
    <div style={{ marginLeft: reply.depth * 20 }} className={styles.threadItem}>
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

      <div className={styles.threadBody}>{reply.content}</div>

      {/* <CreateReplyReply
        discussionId={reply.discussionId}
        parentId={reply.replyId}
        onReplyCreated={() => {}}
      /> */}

      <button
        className={styles.smallReplyButton}
        onClick={() => setShowReplyBox(!showReplyBox)}
      >
        Reply
      </button>

      {showReplyBox && (
        <CreateReplyReply
          discussionId={discussionId}
          parentId={reply.replyId}
          onReplyCreated={() => setShowReplyBox(false)}
          closeBox={() => setShowReplyBox(false)}
        />
      )}

      {/* Render children recursively */}
      {reply.children?.map((child) => (
        <ReplyItem
          key={child.replyId}
          reply={child}
          discussionId={discussionId}
        />
      ))}
    </div>
  );
}
export default ReplyItem;
