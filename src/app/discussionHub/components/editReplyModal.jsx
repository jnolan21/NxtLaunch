import { useState, useEffect } from 'react';
import { useMutation } from '@apollo/client/react';
import mutations from '@/app/graphql/mutations';
import styles from '../styling.module.css';

function EditReplyModal({ discussionId, reply, setShowEditModal, onEditSuccess }) {
    const [content, setContent] = useState(reply?.content || '');
    const [error, setError] = useState('');
    
    const [editReply, { loading }] = useMutation(mutations.EDIT_REPLY, {
        onCompleted: () => {
            onEditSuccess();
            setShowEditModal(false);
        },
        onError: (err) => {
            setError(err.message);
        }
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (content.length < 10 || content.length > 10000) {
            setError('Content must be between 10 and 10,000 characters long.');
            return;
        }

        await editReply({
            variables: {
                discussionId: discussionId,
                replyId: reply.replyId,
                content: content,
            }
        });
    };

    return (
        <div 
            className="fixed inset-0 flex items-center justify-center z-50"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            onClick={() => setShowEditModal(false)}
        >
            <div 
                className="bg-white rounded-lg p-6 w-full max-w-md shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-xl font-bold mb-4">Edit Reply</h2>
                {error && <p className={styles.errorText}>{error}</p>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold mb-1">
                            Content:
                        </label>
                        <textarea 
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
                            required
                        />
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button 
                            type="button" 
                            onClick={() => setShowEditModal(false)}
                            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 font-semibold"
                        > 
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default EditReplyModal;