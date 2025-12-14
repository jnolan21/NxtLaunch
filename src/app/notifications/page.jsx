"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutations from "@/app/graphql/mutations";
import styles from "./styling.module.css";
import { useAuth } from "@/context/AuthContext";
import NotificationModal from "./components/notificationModal";

function NotificationsPage() {
  const { user } = useAuth();
  const userId = user?.userId || "";
  const [selectedNotification, setSelectedNotification] = useState(null);

  const { data, loading, error } = useQuery(queries.GET_USER_PROFILE, {
    variables: { id: userId },
    fetchPolicy: "network-only",
    skip: !userId,
  });

  const [markAsRead] = useMutation(mutations.MARK_NOTIFICATION_AS_READ, {
    refetchQueries: [
      {
        query: queries.GET_USER_PROFILE,
        variables: { id: userId },
      },
    ],
  });

  if (!userId) return <p>Loading user...</p>;
  if (loading) return <p>Loading notifications...</p>;
  if (error) return <p>Error loading notifications</p>;

  const notifications = data?.user?.notifications || [];

  return (
    <div className={styles.pageContainer}>
      <h1 className={styles.pageTitle}>Inbox</h1>
      <p className={styles.pageSubtitle}>Your activity and updates</p>

      {notifications.length === 0 ? (
        <p className={styles.emptyState}>No notifications yet.</p>
      ) : (
        <div className={styles.list}>
          {notifications.map((n) => (
            <div
              key={n.notificationId}
              className={`${styles.row} ${
                n.isRead ? styles.read : styles.unread
              }`}
              onClick={async () => {
                setSelectedNotification(n);

                if (!n.isRead) {
                  await markAsRead({
                    variables: {
                      notificationId: n.notificationId,
                      userId,
                    },
                  });
                }
              }}
            >

              <span className={styles.title}>{n.title}</span>

              <span className={styles.date}>
                {new Date(n.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}

      <NotificationModal
        notification={selectedNotification}
        onClose={() => setSelectedNotification(null)}
      />
    </div>
  );
}

export default NotificationsPage;
