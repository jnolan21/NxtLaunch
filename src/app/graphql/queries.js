import { gql } from "@apollo/client";

const LOGIN_APPLICANT = gql`
  mutation LoginApplicant($email: String!, $password: String!) {
    loginApplicant(email: $email, password: $password) {
      token
      user {
        PK
        userId
        email
        username
        firstName
        lastName
        createdAt
        isVerified
        resumes
        documents
        profilePicture
        school
        major
        location
        graduationDate
        bio
        company
        desiredRoles
        interests
        links {
          label
          url
        }
        phone
      }
    }
  }
`;

const REGISTER_APPLICANT = gql`
  mutation RegisterApplicant(
    $email: String!
    $username: String!
    $firstName: String!
    $lastName: String!
    $password: String!
    $confirmPassword: String!
  ) {
    registerApplicant(
      email: $email
      username: $username
      firstName: $firstName
      lastName: $lastName
      password: $password
      confirmPassword: $confirmPassword
    ) {
        userId
        email
        username
        firstName
        lastName
        createdAt
        isVerified
        resumes
        documents
        profilePicture
        school
        major
        location
        graduationDate
        bio
        company
        desiredRoles
        interests
        links {
          label
          url
        }
        phone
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
      username
      firstName
      lastName
      createdAt
      isVerified
      resumes
      documents
      profilePicture
      school
      major
      location
      graduationDate
      bio
      company
      desiredRoles
      interests
      links {
        label
        url
      }
    }
  }
`;
export const REGISTER_COMPANY = gql`
  mutation RegisterCompany(
    $companyName: String!
    $industry: String!
    $website: String!
    $email: String!
    $location: String!
    $password: String!
    $confirmPassword: String!
  ) {
    registerCompany(
      companyName: $companyName
      industry: $industry
      website: $website
      email: $email
      location: $location
      password: $password
      confirmPassword: $confirmPassword
    ) {
      PK
      companyId
      companyName
      industry
      website
      email
      location
      createdAt
      isVerified
    }
  }
`;

export const LOGIN_COMPANY = gql`
  mutation LoginCompany($email: String!, $password: String!) {
    loginCompany(email: $email, password: $password) {
      token
      company {
        PK
        companyId
        companyName
        industry
        website
        email
        location
        createdAt
        isVerified
      }
    }
  }
`;

const ME_COMPANY = gql`
  query MeCompany {
    meCompany {
      companyId
      companyName
      email
      website
      industry
      location
      createdAt
      isVerified
      profilePicture
    }
  }
`;



const GET_USER_PROFILE = gql`
  query GetUserProfile($id: ID!) {
    user(id: $id) {
      userId
      email
      username
      firstName
      lastName
      createdAt
      isVerified
      resumes
      documents
      profilePicture
      school
      major
      location
      graduationDate
      bio
      company
      desiredRoles
      interests
      links {
        label
        url
      }
      phone
    }
  }
`;

// Get S3 upload signed url and key
const GET_UPLOAD_URL = gql`
  mutation GetUploadUrl(
    $fileName: String!
    $fileMimeType: String!
    $fileCategory: String!
    $userId: String!
  ) {
    getUploadUrl(
      fileName: $fileName
      fileMimeType: $fileMimeType
      fileCategory: $fileCategory
      userId: $userId
    ) {
      url
      key
    }
  }
`;
// Get S3 delete signed url and key
const GET_DELETE_URL = gql`
  mutation GetDeleteUrl($key: String!) {
    getDeleteUrl(key: $key) {
      url
    }
  }
`;
// Add file to the User
const ADD_USER_FILE = gql`
  mutation AddUserFile(
    $userId: ID!
    $fileName: String!
    $fileUrl: String!
    $fileType: String!
  ) {
    addUserFile(
      userId: $userId
      fileName: $fileName
      fileUrl: $fileUrl
      fileType: $fileType
    ) {
      userId
      resumes
      documents
    }
  }
`;
// Delete file from S3 and Dynamo
const DELETE_USER_FILE = gql`
  mutation DeleteUserFile(
    $userId: ID!
    $fileName: String!
    $fileType: String!
    $key: String!
  ) {
    deleteUserFile(
      userId: $userId
      fileName: $fileName
      fileType: $fileType
      key: $key
    )
  }
`;
// Get the S3 url to view the resume/document
const GET_VIEW_URL = gql`
  mutation GetViewUrl($key: String!) {
    getViewUrl(key: $key) {
      url
    }
  }
`;

const CREATE_APPLICATION = gql`
  mutation CreateApplication(
    $userId: ID!
    $company: String!
    $position: String!
  ) {
    createApplication(userId: $userId, company: $company, position: $position) {
      userId
      appId
      company
      position
      status
      created_at
      updated_at
    }
  }
`;

// Get all 'applications' entries for a user
const GET_USER_APPLICATIONS = gql`
  query GetUserApplications($userId: ID!) {
    getUserApplications(userId: $userId) {
      appId
      userId
      company
      position
      status
      created_at
      updated_at
    }
  }
`;
// Update a field in an application in 'applications' table
const UPDATE_APPLICATION = gql`
  mutation UpdateApplicationField(
    $userId: ID!
    $appId: ID!
    $key: String!
    $value: String!
  ) {
    updatedApplicationField(
      userId: $userId
      appId: $appId
      key: $key
      value: $value
    ) {
      appId
      userId
      company
      position
      status
      created_at
      updated_at
    }
  }
`;

const GET_APPLICATION_LISTINGS = gql`
  query GetApplicationListings {
    getApplicationListings {
      listingId
      companyId
      companyName
      position
      description
      deadline
      pay
      createdAt
      updatedAt
    }
  }
`;

const GET_APPLICATION_LISTING = gql`
  query GetApplicationListing($listingId: ID!) {
    getApplicationListing(listingId: $listingId) {
      listingId
      companyId
      companyName
      position
      description
      deadline
      pay
      createdAt
      updatedAt
    }
  }
`;

const CREATE_APPLICATION_LISTING = gql`
  mutation CreateApplicationListing(
    $companyId: ID!
    $companyName: String!
    $position: String!
    $description: String!
    $deadline: String!
    $pay: String
  ) {
    createApplicationListing(
      companyId: $companyId
      companyName: $companyName
      position: $position
      description: $description
      deadline: $deadline
      pay: $pay
    ) {
      listingId
      companyId
      companyName
      position
      description
      deadline
      pay
      createdAt
      updatedAt
    }
  }
`;

const UPDATE_APPLICATION_LISTING = gql`
  mutation UpdateApplicationListing(
    $listingId: ID!
    $companyName: String
    $position: String
    $description: String
    $deadline: String
    $pay: String
  ) {
    updateApplicationListing(
      listingId: $listingId
      companyName: $companyName
      position: $position
      description: $description
      deadline: $deadline
      pay: $pay
    ) {
      listingId
      companyId
      companyName
      position
      description
      deadline
      pay
      createdAt
      updatedAt
    }
  }
`;

const DELETE_APPLICATION_LISTING = gql`
  mutation DeleteApplicationListing($listingId: ID!) {
    deleteApplicationListing(listingId: $listingId)
  }
`;

const GET_ALL_DISCUSSIONS = gql`
  query GetAllDiscussions {
    getAllDiscussions {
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

const GET_DISCUSSION_BY_ID = gql`
  query GetDiscussionById($id: ID!) {
    getDiscussionById(id: $id) {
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

const DELETE_USER_PROFILE_PICTURE = gql`
    mutation DeleteUserProfilePicture($userId: ID!, $key: String!) {
        deleteUserProfilePicture(userId: $userId, key: $key)
    }
`;

const SET_USER_PROFILE_PICTURE = gql`
    mutation SetUserProfilePicture($userId: ID!, $key: String!) {
        setUserProfilePicture(userId: $userId, key: $key) {
            userId
            profilePicture
        }
    }
`;






const GET_REPLIES_BY_DISCUSSION_ID = gql`
  query GetRepliesByDiscussionId($discussionId: ID!) {
    getRepliesByDiscussionId(discussionId: $discussionId) {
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
    }
  }
`;

let exported = {
  LOGIN_APPLICANT,
  REGISTER_APPLICANT,
  LOGIN_COMPANY,
  REGISTER_COMPANY,
  LOGOUT,
  ME_QUERY,
  ME_COMPANY,
  GET_USER_PROFILE,
  GET_UPLOAD_URL,
  GET_DELETE_URL,
  ADD_USER_FILE,
  DELETE_USER_FILE,
  GET_VIEW_URL,
  CREATE_APPLICATION,
  GET_USER_APPLICATIONS,
  UPDATE_APPLICATION,
  GET_ALL_DISCUSSIONS,
  GET_DISCUSSION_BY_ID,
  CREATE_APPLICATION_LISTING,
  GET_APPLICATION_LISTINGS,
  GET_APPLICATION_LISTING,
  UPDATE_APPLICATION_LISTING,
  DELETE_APPLICATION_LISTING,
  SET_USER_PROFILE_PICTURE,
  GET_REPLIES_BY_DISCUSSION_ID,
  DELETE_USER_PROFILE_PICTURE
};

export default exported;
