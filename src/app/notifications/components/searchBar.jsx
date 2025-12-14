"use client";

import styles from "../styling.module.css";

function NotificationSearchBar({ search, setSearch }) {
  return (
    <input
      className={styles.searchInput}
      type="text"
      placeholder="Search notifications..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />
  );
}

export default NotificationSearchBar;
