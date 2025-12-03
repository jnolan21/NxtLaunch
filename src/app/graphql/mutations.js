import { gql } from '@apollo/client';

const CREATE_DISCUSSION = gql`
    mutation CreateDiscussion(
        $title: String!
        $content: String!
        $authorId: ID!
    ) {
        createDiscussion(
            title: $title
            content: $content
            authorId: $authorId
        ) {
            discussionId
            title
            content
            author {
                userId
                firstName
                lastName
            }
            createdAt
            updatedAt
        }
    }
`;


let exported = {  
    CREATE_DISCUSSION,
};

export default exported;