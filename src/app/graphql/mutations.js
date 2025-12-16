import { gql } from '@apollo/client';

const CREATE_DISCUSSION = gql`
    mutation CreateDiscussion(
        $title: String!
        $content: String!
        $authorId: ID!
        $company: String
        $tags: [String!]
    ) {
        createDiscussion(
            title: $title
            content: $content
            authorId: $authorId
            company: $company
            tags: $tags
        ) {
            discussionId
            title
            content
            author {
                userId
                firstName
                lastName
                isAdmin
            }
            company
            createdAt
            updatedAt
            likeCount
            replyCount
            tags
            views
            likedByUser
        }
    }
`;

const EDIT_DISCUSSION = gql`
    mutation EditDiscussion(
        $discussionId: ID!
        $title: String
        $content: String
        $company: String
        $tags: [String!]
    ) {
        editDiscussion(
            discussionId: $discussionId
            title: $title
            content: $content
            company: $company
            tags: $tags
        ) {
            discussionId
            title
            content
            author {
                userId
                firstName
                lastName
                isAdmin
            }
            company
            createdAt
            updatedAt
            likeCount
            replyCount
            tags
            views
            likedByUser
        }
    }
`;

const DELETE_DISCUSSION = gql`
    mutation DeleteDiscussion($discussionId: ID!) {
        deleteDiscussion(discussionId: $discussionId)
    }
`;

const EDIT_REPLY = gql`
    mutation EditReply(
        $discussionId: ID!
        $replyId: ID!
        $content: String!
    ) {
        editReply(
            discussionId: $discussionId
            replyId: $replyId 
            content: $content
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
            createdAt
            updatedAt
            likeCount
            likedByUser
        }
    }
`;

const DELETE_REPLY = gql`
    mutation DeleteReply($discussionId: ID!, $replyId: ID!) {
        deleteReply(discussionId: $discussionId, replyId: $replyId)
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
        likeCount
        likedByUser
    }
  }
`;

const CREATE_DISCUSSION_LIKE = gql`
  mutation CreateDiscussionLike($discussionId: ID!, $userId: ID!) {
    createDiscussionLike(discussionId: $discussionId, userId: $userId) {
      userId
      discussionId
      createdAt
    }
  }
`;

const CREATE_REPLY_LIKE = gql`
  mutation CreateReplyLike($discussionId: ID!, $replyId: ID!, $userId: ID!) {
    createReplyLike(discussionId: $discussionId, replyId: $replyId, userId: $userId) {
      userId
      discussionId
      replyId
      createdAt
    }
  }
`;

const DELETE_USER = gql`
  mutation DeleteUser($userId: ID!) {
    deleteUser(userId: $userId)
  }
`

const DELETE_COMPANY = gql`
  mutation DeleteCompany($companyId: ID!) {
    deleteCompany(companyId: $companyId)
  }
`

const MAKE_ADMIN = gql`
  mutation MakeAdmin($userId: ID!) {
    makeAdmin (userId: $userId) {
      userId
      firstName
      lastName
      email
      isAdmin
    }
  }
`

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
      isAdmin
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
      notifications {
        notificationId
        type
        title
        senderId
        discussionId
        message
        isRead
        createdAt
      }
    }
  }
`;
const EDIT_COMPANY_PROFILE = gql`
  mutation EditCompanyProfile(
    $companyId: ID!
    $companyName: String
    $industry: String
    $website: String
    $email: String
    $location: String
    $bio: String
  ) {
    editCompanyProfile(
      companyId: $companyId
      companyName: $companyName
      industry: $industry
      website: $website
      email: $email
      location: $location
      bio: $bio
    ) {
        companyId
        companyName
        industry
        website
        email
        location
        bio
        createdAt
        documents
        profilePicture
    }
  }
`;

const UNLIKE_DISCUSSION = gql`
  mutation UnlikeDiscussion(
  $discussionId: ID!, 
  $userId: ID!) {
    unlikeDiscussion(
    discussionId: $discussionId, 
    userId: $userId
    )
  }
`;

const UNLIKE_REPLY = gql`
  mutation UnlikeReply(
  $discussionId: ID!, 
  $replyId: ID!, 
  $userId: ID!) {
    unlikeReply(
    discussionId: $discussionId, 
    replyId: $replyId, 
    userId: $userId
    )
  }
`;

const INCREMENT_DISCUSSION_VIEWS = gql`
  mutation IncrementDiscussionViews($discussionId: ID!) {
    incrementDiscussionViews(discussionId: $discussionId)
  }
`;

const CREATE_NOTIFICATION = gql`
  mutation CreateNotification(
    $userId: ID!
    $type: String!
    $title: String!
    $message: String!
  ) {
    createNotification(
      userId: $userId
      type: $type
      title: $title
      message: $message
    ) {
      notificationId
      userId
      type
      title
      message
      isRead
      createdAt
    }
  }
`;

const DELETE_NOTIFICATION = gql`
  mutation DeleteNotification(
    $notificationId: ID!
    $userId: ID!
  ) {
    deleteNotification(
      notificationId: $notificationId
      userId: $userId
    )
  }
`;

const MARK_NOTIFICATION_AS_READ = gql`
  mutation markNotificationAsRead(
    $notificationId: ID!
    $userId: ID!
  ) {
    markNotificationAsRead(
      notificationId: $notificationId
      userId: $userId
    ) {
      notificationId
      isRead
    }
  }
`;

const APPROVE_COMPANY = gql`
  mutation ApproveCompany($companyId: ID!) {
    approveCompany(companyId: $companyId) {
      companyId
      companyName
      email
      industry
      website
      location
      createdAt
      isVerified
    }
  }
`;

let exported = {  
    CREATE_DISCUSSION,
    CREATE_REPLY,
    EDIT_USER_PROFILE,
    DELETE_USER,
    DELETE_COMPANY,
    MAKE_ADMIN,
    CREATE_DISCUSSION_LIKE,
    CREATE_REPLY_LIKE,
    UNLIKE_DISCUSSION,
    UNLIKE_REPLY,
    INCREMENT_DISCUSSION_VIEWS,
    EDIT_COMPANY_PROFILE,
    CREATE_NOTIFICATION,
    DELETE_NOTIFICATION,
    MARK_NOTIFICATION_AS_READ,
    APPROVE_COMPANY,
    EDIT_DISCUSSION,
    DELETE_DISCUSSION,
    EDIT_REPLY,
    DELETE_REPLY,
};

export default exported;