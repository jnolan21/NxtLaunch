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

const CREATE_REPLY = gql`
  mutation CreateReply(
    $discussionId: ID!
    $content: String!
    $authorId: ID!
    $parentId: ID!
    $depth: Int!
  ) {
    createReply(
      discussionId: $discussionId
      content: $content
      authorId: $authorId
      parentId: $parentId
      depth: $depth
    ) {
      replyId
      discussionId
      content
      depth
      author {
        userId
        firstName
        lastName
      }
      parentId
      depth
      createdAt
      updatedAt
    }
  }
`;

const EDIT_USER_PROFILE = gql`
  mutation EditUserProfile(
    $userId: ID!
    $email: String
    $username: String
    $firstName: String
    $lastName: String
    $school: String
    $major: String
    $location: String
    $graduationDate: String
    $bio: String
    $company: String
    $desiredRoles: [String]
    $interests: [String]
    $links: [LinkInput]
    $phone: String
  ) {
    editUserProfile(
      userId: $userId
      email: $email
      username: $username
      firstName: $firstName
      lastName: $lastName
      school: $school
      major: $major
      location: $location
      graduationDate: $graduationDate
      bio: $bio
      company: $company
      desiredRoles: $desiredRoles
      interests: $interests
      links: $links
      phone: $phone
    ) {
      userId
      email
      username
      firstName
      lastName
      createdAt
      isVerified
      school
      major
      location
      graduationDate
      bio
      company
      desiredRoles
      interests
      profilePicture
      resumes
      documents
      links {
        label
        url
      }
      phone
      applications {
        appId
        company
        position
        status
        created_at
        updated_at
      }
    }
  }
`;



let exported = {  
    CREATE_DISCUSSION,
    CREATE_REPLY,
    EDIT_USER_PROFILE
};

export default exported;