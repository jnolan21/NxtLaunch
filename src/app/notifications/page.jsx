"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutations from "@/app/graphql/mutations";
import styles from "./styling.module.css";
import { useAuth } from "@/context/AuthContext";
import NotificationModal from "./components/notificationModal";
import NotificationSearchBar from "./components/searchBar";

function NotificationsPage() {
  const { user } = useAuth();
  const userId = user?.userId || "";

  const [selectedNotification, setSelectedNotification] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");

  const { data, loading, error } = useQuery(queries.GET_USER_PROFILE, {
    variables: { id: userId },
    fetchPolicy: "network-only",
    skip: !userId,
  });

  const [markAsRead] = useMutation(mutations.MARK_NOTIFICATION_AS_READ, {
    refetchQueries: [{ query: queries.GET_USER_PROFILE, variables: { id: userId } }],
  });

  const [deleteNotification] = useMutation(mutations.DELETE_NOTIFICATION, {
    refetchQueries: [{ query: queries.GET_USER_PROFILE, variables: { id: userId } }],
  });

  const notifications = data?.user?.notifications || [];

  const filteredNotifications = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return notifications;

    return notifications.filter((n) =>
      (n.title && n.title.toLowerCase().includes(term)) ||
      (n.message && n.message.toLowerCase().includes(term))
    );
  }, [notifications, search]);

  const allSelected =
    filteredNotifications.length > 0 &&
    filteredNotifications.every((n) => selectedIds.includes(n.notificationId));

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredNotifications.map((n) => n.notificationId));
    }
  };

  const markSelectedAsRead = async () => {
    for (const id of selectedIds) {
      await markAsRead({ variables: { notificationId: id, userId } });
    }
    setSelectedIds([]);
  };

  if (!userId) return <p>Loading user...</p>;
  if (loading) return <p>Loading notifications...</p>;
  if (error) return <p>Error loading notifications</p>;

  return (
    <div className={styles.pageContainer}>
      <h1 className={styles.pageTitle}>Inbox</h1>
      <p className={styles.pageSubtitle}>Your activity and updates</p>

      <NotificationSearchBar search={search} setSearch={setSearch} />

      <div className={styles.toolbar}>
        <label className={styles.selectAll}>
          <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} />
          Select all
        </label>

        <button
          className={styles.bulkButton}
          disabled={selectedIds.length === 0}
          onClick={markSelectedAsRead}
        >
          Mark selected as read
        </button>
      </div>

      {filteredNotifications.length === 0 ? (
        <p className={styles.emptyState}>No notifications found.</p>
      ) : (
        <div className={styles.list}>
          {filteredNotifications.map((n) => (
            <div
              key={n.notificationId}
              className={`${styles.row} ${n.isRead ? styles.read : styles.unread}`}
              onClick={() => setSelectedNotification(n)}
            >
              <label
                className={styles.checkboxWrapper}
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(n.notificationId)}
                  onChange={() => toggleSelect(n.notificationId)}
                />
                <span className={styles.fakeCheckbox} />
              </label>

              <span className={styles.title}>{n.title}</span>

              <span className={styles.date}>
                {new Date(n.createdAt).toLocaleDateString()}
              </span>

              <div className={styles.deleteButtonContainer}>
                <button
                  className={styles.deleteButton}
                  onClick={async (e) => {
                    e.stopPropagation();
                    await deleteNotification({
                      variables: { notificationId: n.notificationId, userId },
                    });
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <NotificationModal
        notification={selectedNotification}
        onClose={() => {
          if (selectedNotification && !selectedNotification.isRead) {
            markAsRead({
              variables: {
                notificationId: selectedNotification.notificationId,
                userId,
              },
            });
          }
          setSelectedNotification(null);
        }}
      />
    </div>
  );
}

export default NotificationsPage;
