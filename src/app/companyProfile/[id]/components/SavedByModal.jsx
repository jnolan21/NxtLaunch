"use client";

import Link from "next/link";
import styles from "./styling.module.css";
import { useQuery } from "@apollo/client/react";
import queries from "@/app/graphql/queries";


function SavedUser({userId}){
    const { data, loading } = useQuery(queries.GET_USER_PROFILE, {
    variables: { id: userId },
  });

  if (loading) return <li>Loading...</li>;
  if (!data?.user) return null;

  const user = data.user;

  return (
    <li>
      <Link className = {styles.userr} href={`/profile/${user.userId}`}>
        {user.firstName} {user.lastName}
      </Link>
    </li>
  );
}

export default function SavedByModal({ userIds, onClose }) {
  if (!userIds.length) {
    return (
      <div className={styles.modalBackdrop}>
        <div className={styles.modal}>
          <h3>No applicants yet</h3>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.modalBackdrop}>
      <div className={styles.modal}>
        <h3 className={styles.applicants}>Applicants</h3>
        <hr className="my-2 border-gray-200" />
        <ul className={styles.modalList}>
          {userIds.map((id) => (
            <SavedUser key={id} userId={id} />
          ))}
        </ul>

        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
