"use client";


import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import styles from "../styling.module.css";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";


function NotificationModal({ notification, onClose }) {
  if (!notification) return null;


  const { data, loading, error } = useQuery(queries.GET_USER_PROFILE, {
    variables: { id: notification.senderId },
    fetchPolicy: "network-only",
  });


  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className={styles.modalTitle}>
          {notification.title}
        </h2>

        <p className={styles.modalMessage}>
          {notification.message}
        </p>

        <div className={styles.modalMeta}>
          <span>Type: {notification.type}</span>
          <span>
            {new Date(notification.createdAt).toLocaleString()}
          </span>
        </div>

        <Link href={`/profile/${notification.senderId}`} className={styles.modalSenderLink}>
          <span className={styles.modalSender}>
            From User: {data?.user.username || "System"}
          </span>
        </Link>
        

        <div className={styles.modalButtons}>
          {notification.discussionId && (
            <Link href={`/discussionHub/${notification.discussionId}`}>
              <button className={styles.buttonPrimary}>
                Open Discussion
              </button>
            </Link>
          )}

          <button
            className={styles.buttonSecondary}
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotificationModal;
