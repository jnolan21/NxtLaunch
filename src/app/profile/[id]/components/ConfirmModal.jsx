import {useState} from 'react';
import {useMutation} from "@apollo/client/react"
import mutation from "@/app/graphql/mutations";
import queries from "@/app/graphql/queries";


function ConfirmModal(props){
    const [isProcessing, setIsProcessing] = useState(false);

    const [deleteDiscussion] = useMutation(
        mutation.DELETE_DISCUSSION,
        {
            variables: { discussionId: props.discussionId },

            update(cache) {
            cache.evict({
                id: cache.identify({
                __typename: "DiscussionPost",
                discussionId: props.discussionId,
                }),
            });

            cache.modify({
                fields: {
                getAllDiscussions(existingRefs = [], { readField }) {
                    return existingRefs.filter(
                    ref => readField("discussionId", ref) !== props.discussionId
                    );
                },
                getAllDiscussionsByUserId(existingRefs = [], { readField }) {
                    return existingRefs.filter(
                    ref => readField("discussionId", ref) !== props.discussionId
                    );
                },
                },
            });
            cache.gc();
            },

            onCompleted: () => {
                setIsProcessing(false);
                props.onDeletionSuccess(props.discussionId);
                props.setShowModal(false);
            },
            onError: (error) => {
                setIsProcessing(false);
                alert(`Error deleting discussion: ${error.message}`);
            },
        }
    );

    const handleConfirm = async () => {
        setIsProcessing(true);
        await deleteDiscussion({
            variables: {
                discussionId: props.discussionId,
            },
        });
    };

    return(
        <div className="fixed inset-0 flex items-center justify-center z-50" onClick={() => props.setShowModal(false)} style={{ backgroundColor: 'rgba(0, 0, 0, 0.15)' }}>
            <div className="bg-white rounded-lg p-6 w-80 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-xl font-semibold mb-4">Confirm Deletion</h2>
                <p className="mb-6">Are you sure you want to delete this discussion? This action cannot be undone.</p>
                <div className="flex justify-end space-x-4">
                    <button
                        className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                        onClick={() => props.setShowModal(false)}
                        disabled={isProcessing}
                    >
                        Cancel
                    </button>
                    <button
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                        onClick={handleConfirm}
                        disabled={isProcessing}
                    >
                        {isProcessing ? 'Deleting...' : 'Confirm'}
                    </button>
                </div>      
            </div>
        </div>
    )
}

export default ConfirmModal