"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutation from "@/app/graphql/mutations";
import styles from "./styling.module.css";
import { useAuth } from "@/context/AuthContext";

function NotificationsPage() {
  const { user } = useAuth();
  const userId = user?.userId || "";

  const [selectedNotification, setSelectedNotification] = useState(null);

  const { data, loading, error } = useQuery(queries.GET_USER_PROFILE, {
    variables: { id: userId },
    fetchPolicy: "network-only",
  });

  if (!userId) return <p>Loading user...</p>;
  if (loading) return <p>Loading notifications...</p>;
  if (error) return <p>Error loading notifications: {error.message}</p>;

  const notifications = data?.user?.notifications || [];

  return (
    <div className={styles.pageContainer}>

      {/* PAGE HEADER */}
      <h1 className={styles.pageTitle}>Inbox</h1>
      <p className={styles.pageSubtitle}>Your activity and updates</p>

      {/* NOTIFICATIONS LIST */}
      {notifications.length === 0 ? (
        <p className={styles.emptyState}>No notifications yet.</p>
      ) : (
        <div className={styles.list}>
          {notifications.map((n) => (
            <div
              key={n.notificationId}
              className={`${styles.row} ${n.isRead ? styles.read : styles.unread}`}
            >
              <input type="checkbox" className={styles.checkbox} />
              <span className={styles.title}>{n.title}</span>

              <span className={styles.snippet}>
                {n.message.length > 60
                  ? n.message.slice(0, 60) + "..."
                  : n.message}
              </span>

              <span className={styles.date}>
                {new Date(n.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ----- MODAL ----- */}
      {selectedNotification && (
        <div className={styles.modalOverlay} onClick={() => setSelectedNotification(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>

            <h2 className={styles.modalTitle}>{selectedNotification.title}</h2>
            <p className={styles.modalMessage}>{selectedNotification.message}</p>

            <div className={styles.modalMeta}>
              <span>Type: {selectedNotification.type}</span>
              <span>{new Date(selectedNotification.createdAt).toLocaleString()}</span>
            </div>

            <div className={styles.modalButtons}>
              <button
                className={styles.buttonSecondary}
                onClick={() => setSelectedNotification(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;
