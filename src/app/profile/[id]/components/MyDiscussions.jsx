import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client/react';
import queries from '@/app/graphql/queries';
import styles from '../../../discussionHub/styling.module.css';
import ConfirmModal from './ConfirmModal.jsx';
import EditModal from './EditModal.jsx';

function MyDiscussions({ userId }) {
    
    const [discussions, setDiscussions] = useState([]);
    const { data, loading, error, refetch } = useQuery(queries.GET_ALL_DISCUSSIONS_BY_USER_ID, {
        variables: { userId: userId },
    });

    const [showModal, setShowModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);



    useEffect(() => {
        if (data && data.getAllDiscussionsByUserId) {
            setDiscussions(data.getAllDiscussionsByUserId);
        }
    }, [data]);

    const handleEditSuccess = (updatedDiscussion) => {
        setDiscussions(prevDiscussions =>
            prevDiscussions.map(d =>
                d.discussionId === updatedDiscussion.discussionId ? updatedDiscussion : d
            )
        );
    };

    const handleDeleteSuccess = (deletedDiscussionId) => {
        setDiscussions(prevDiscussions =>
            prevDiscussions.filter(d => d.discussionId !== deletedDiscussionId)
        );
    };

    console.log("My Discussions Data:", data);

    if (loading) return <p>Loading your discussions...</p>;
    if (error) return <p>Error loading discussions: {error.message}</p>;

    return (
        <div className={styles.discussionHubContainer}>
            <h2 className={styles.sectionTitle}>My Discussions</h2>
            {discussions.length === 0 ? (
                <p>You have not created any discussions yet.</p>
            ) : (
                <ul className={styles.discussionList}>
                    {discussions.map((discussion) => (
                        <li key={discussion.discussionId} className={styles.discussionItem} style={{ position: 'relative' }}>
                            <button 
                                className={styles.editButton} 
                                onClick={() => setShowEditModal(discussion)}
                            >
                                Edit
                            </button>
                            <button 
                                className={styles.deleteButton} 
                                onClick={() => setShowModal({ discussionId: discussion.discussionId })}
                            >
                                Delete
                            </button>
                            <a href={`/discussionHub/${discussion.discussionId}`} className={styles.discussionLink}>
                                <h3 className={styles.discussionTitle}>{discussion.title}</h3>
                                <p className={styles.discussionMeta}>
                                    Created on: {new Date(discussion.createdAt).toLocaleDateString()} | Replies: {discussion.replyCount} | Likes: {discussion.likeCount}
                                </p>
                            </a>
                        </li>
                    ))}
                </ul>
            )}

                {showModal && (
                <ConfirmModal
                    discussionId={showModal.discussionId}
                    userId={userId}
                    onDeletionSuccess={handleDeleteSuccess}
                    setShowModal={setShowModal}
                />
            )}

            {showEditModal && (
                <EditModal
                    discussion={showEditModal}
                    onEditSuccess={handleEditSuccess}
                    setShowEditModal={setShowEditModal}
                />
            )}
        </div>

            

    );
}

export default MyDiscussions;