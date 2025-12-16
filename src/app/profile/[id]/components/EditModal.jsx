import { useState, useEffect } from 'react';
import { useMutation } from '@apollo/client/react';
import mutations from '@/app/graphql/mutations';
import styles from './styling.module.css';

function EditModal({ discussion, setShowEditModal, onEditSuccess }) {
    const [title, setTitle] = useState(discussion?.title || '');
    const [content, setContent] = useState(discussion?.content || '');
    const [company, setCompany] = useState(discussion?.company || '');
    const [tags, setTags] = useState(discussion?.tags ? discussion.tags.join(', ') : '');
    const [error, setError] = useState('');
    
    const [editDiscussion, { loading }] = useMutation(mutations.EDIT_DISCUSSION, {
        onCompleted: (data) => {
            onEditSuccess(data.editDiscussion);
            setShowEditModal(false);
        },
        onError: (err) => {
            setError(err.message);
        }
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (title.length < 5 || title.length > 100) {
            setError('Title must be between 5 and 100 characters long.');
            return;
        }
        if (content.length < 10 || content.length > 10000) {
            setError('Content must be between 10 and 10,000 characters long.');
            return;
        }
        if (company.length > 100) {
            setError('Company name must be less than 100 characters long.');
            return;
        }
        const tagArray = tags
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0);
        if (tagArray.length > 5) {
            setError('You can specify up to 5 tags only.');
            return;
        }
        for (let tag of tagArray) {
            if (tag.length > 30) {
                setError('Each tag must be less than 30 characters long.');
                return;
            }
        }
        

        await editDiscussion({
            variables: {
                discussionId: discussion.discussionId,
                title,
                content,
                company: company || null,
                tags: tagArray.length > 0 ? tagArray : null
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
                <h2 className="text-xl font-bold mb-4">Edit Discussion</h2>
                {error && <p className={styles.errorText}>{error}</p>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold mb-1">
                            Title:
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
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
                    <div>
                        <label className="block text-sm font-semibold mb-1">
                            Company:
                        </label>
                        <input
                            type="text"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-1">
                            Tags (comma separated):
                        </label>
                        <input
                            type="text"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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

export default EditModal;