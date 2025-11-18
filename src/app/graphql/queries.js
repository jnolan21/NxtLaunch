import {gql} from '@apollo/client';

const LOGIN = gql`
    mutation Login(
        $email: String!
        $password: String!
    ) {
        login(
            email: $email
            password: $password
        ) {
            token
            user {
                userId
                email
                firstName
                lastName
                username
                createdAt
                isVerified
                resumes
                documents
                applications
            }
        }
    }
`;

const REGISTER = gql`
    mutation Register(
        $email: String!
        $username: String!
        $firstName: String!
        $lastName: String!
        $password: String!
        $confirmPassword: String!
    ) {
        register(
            email: $email
            username: $username
            firstName: $firstName
            lastName: $lastName
            password: $password
            confirmPassword: $confirmPassword
        ) {
            userId
            email
            firstName
            lastName
            username
            createdAt
            isVerified
            resumes
            documents
            applications
        }
    }
`;

// Log the user out
const LOGOUT = gql`
    mutation Logout {
        logout
    }
`;

// Try to get the current user
const ME_QUERY = gql`
   query Me {
        me {
            userId
            email
            firstName
            lastName
            username
            createdAt
            isVerified
            resumes
            documents
            applications
        }
}
`;

const GET_USER_PROFILE = gql`
    query GetUserProfile($id: ID!) {
        user(id: $id) {
        userId
        email
        firstName
        lastName
        username
        createdAt
        isVerified
        resumes
        documents
        applications
    }
}
`;


// Get S3 upload signed url and key
const GET_UPLOAD_URL = gql`
   mutation GetUploadUrl(
    $fileName: String!
    $fileType: String!
    $userId: String!
    ) {
        getUploadUrl(fileName: $fileName, fileType: $fileType, userId: $userId) {
            url
            key
    }
}
`;
// Get S3 delete signed url and key
const GET_DELETE_URL = gql`
   mutation GetDeleteUrl(
    $key: String!
    ) {
        getDeleteUrl(key: $key) {
            url
    }
}
`;



let exported = {
  LOGIN,
  REGISTER,
  LOGOUT,
  ME_QUERY,
  GET_USER_PROFILE,
  GET_UPLOAD_URL,
  GET_DELETE_URL
};

export default exported;