import styles from "../styling.module.css";

function SortBar({ sortType, setSortType, searchTerm, setSearchTerm, searchCompanyTerm, setSearchCompanyTerm }) {
  return (
    <div className={styles.sortContainer}>
      <label className={styles.sortLabel}>Sort by:</label>

      <select
        className={styles.sortSelect}
        value={sortType}
        onChange={(e) => setSortType(e.target.value)}
      >
        <option value="">Select</option>
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="mostLikes">Most Likes</option>
        <option value="mostReplies">Most Replies</option>
        <option value="mostViews">Most Views</option>
      </select>
      <label className={styles.sortLabel}>Search:</label>
        <input
          className={styles.sortSelect}
          type="text"
          placeholder="Search discussions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
       <label className={styles.sortLabel}>Company:</label>
        <input
          className={styles.sortSelect}
          type="text"
          placeholder="Search by company..."
          value={searchCompanyTerm}
          onChange={(e) => setSearchCompanyTerm(e.target.value)}
        />
    </div>
  );
}

export default SortBar;
