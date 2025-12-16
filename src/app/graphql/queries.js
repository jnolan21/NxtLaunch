import { gql } from "@apollo/client";

const LOGIN_APPLICANT = gql`
  mutation LoginApplicant($email: String!, $password: String!) {
    loginApplicant(email: $email, password: $password) {
      token
      user {
        userId
        email
        username
        firstName
        lastName
        createdAt
        isVerified
        isAdmin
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
        isAdmin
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
      isAdmin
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
const REGISTER_COMPANY = gql`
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

const LOGIN_COMPANY = gql`
  mutation LoginCompany($email: String!, $password: String!) {
    loginCompany(email: $email, password: $password) {
      token
      company {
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
      bio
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
      isAdmin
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
const GET_ALL_USERS = gql`
  query GetAllUsers {
    users {
      userId
      firstName
      lastName
      username
      email
      isAdmin
    }
  }
`

const GET_COMPANY_PROFILE = gql`
  query GetCompanyProfile($id: ID!) {
    company(id: $id) {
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
      # applications {
      #   listingId
      #   companyId
      #   companyName
      #   position
      #   description
      #   deadline
      #   pay
      #   createdAt
      #   updatedAt
      # }
    }
  }
`;
const GET_ALL_COMPANIES = gql`
  query GetAllCompanies {
    companies {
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

const GET_COMPANY_UPLOAD_URL = gql`
  mutation GetCompanyUploadUrl(
    $fileName: String!
    $fileMimeType: String!
    $fileCategory: String!
    $companyId: String!
  ) {
    getCompanyUploadUrl(
      fileName: $fileName
      fileMimeType: $fileMimeType
      fileCategory: $fileCategory
      companyId: $companyId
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
      isAdmin
      resumes
      documents
    }
  }
`;
const ADD_COMPANY_FILE = gql`
  mutation AddCompanyFile(
    $companyId: ID!
    $fileName: String!
    $fileUrl: String!
    $fileType: String!
  ) {
    addCompanyFile(
      companyId: $companyId
      fileName: $fileName
      fileUrl: $fileUrl
      fileType: $fileType
    ) {
      companyId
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
const DELETE_COMPANY_FILE = gql`
  mutation DeleteCompanyFile(
    $companyId: ID!
    $fileName: String!
    $fileType: String!
    $key: String!
  ) {
    deleteCompanyFile(
      companyId: $companyId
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
    $listingId: ID
    $companyId: ID
  ) {
    createApplication(userId: $userId, company: $company, position: $position, listingId: $listingId, companyId: $companyId) {
      userId
      appId
      company
      companyId
      position
      status
      created_at
      updated_at
      listingId
      interview_date
    }
  }
`;

// Get all 'applications' entries for a user
const GET_USER_APPLICATIONS = gql`
  query GetUserApplications($userId: ID!) {
    getUserApplications(userId: $userId) {
      appId
      userId
      listingId
      company
      companyId
      position
      status
      created_at
      updated_at
      interview_date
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
    $interview_date: String
  ) {
    updateApplicationField(
      userId: $userId
      appId: $appId
      key: $key
      value: $value
      interview_date: $interview_date
    ) {
      appId
      userId
      company
      position
      status
      created_at
      updated_at
      interview_date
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
      link
      createdAt
      updatedAt
    }
  }
`;

const GET_APPLICATION_LISTINGS_BY_COMPANY = gql`
  query GetApplicationListingsByCompany($companyId: ID!){
    getApplicationListingsByCompany(companyId: $companyId){
      listingId
      companyId
      companyName
      position
      description
      deadline
      pay
      link
      createdAt
      updatedAt
      savedCount
      savedBy
    }
  }
`

const CREATE_APPLICATION_LISTING = gql`
  mutation CreateApplicationListing(
    $companyId: ID!
    $companyName: String!
    $position: String!
    $description: String!
    $deadline: String!
    $pay: String
    $link: String!
  ) {
    createApplicationListing(
      companyId: $companyId
      companyName: $companyName
      position: $position
      description: $description
      deadline: $deadline
      pay: $pay
      link: $link
    ) {
      listingId
      companyId
      companyName
      position
      description
      deadline
      pay
      link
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
      company
      author {
        userId
        firstName
        lastName
        isAdmin
      }
      createdAt
      updatedAt
      likeCount
      replyCount
      tags
      views
    }
  }
`;

const GET_DISCUSSION_BY_ID = gql`
  query GetDiscussionById($id: ID!) {
    getDiscussionById(id: $id) {
      discussionId
      title
      content
      company
      author {
        userId
        firstName
        lastName
        isAdmin
      }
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

const GET_ALL_DISCUSSIONS_BY_USER_ID = gql`
  query GetAllDiscussionsByUserId($userId: ID!) {
    getAllDiscussionsByUserId(userId: $userId) {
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

const DELETE_USER_PROFILE_PICTURE = gql`
  mutation DeleteUserProfilePicture($userId: ID!, $key: String!) {
    deleteUserProfilePicture(userId: $userId, key: $key)
  }
`;
const DELETE_COMPANY_PROFILE_PICTURE = gql`
  mutation DeleteCompanyProfilePicture($companyId: ID!, $key: String!) {
    deleteCompanyProfilePicture(companyId: $companyId, key: $key)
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
const SET_COMPANY_PROFILE_PICTURE = gql`
  mutation SetCompanyProfilePicture($companyId: ID!, $key: String!) {
    setCompanyProfilePicture(companyId: $companyId, key: $key) {
      companyId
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
        isAdmin
      }
      parentId
      createdAt
      updatedAt
      likeCount
      likedByUser
    }
  }
`;

const GET_LIKES_BY_DISCUSSION_ID = gql`
  query GetLikesByDiscussionId($discussionId: ID!) {
    getLikesByDiscussionId(discussionId: $discussionId) {
      userId
      discussionId
      createdAt
    }
  }
`;

const GET_LIKES_BY_REPLY_ID = gql`
  query GetLikesByReplyId($discussionId: ID!, $replyId: ID!) {
    getLikesByReplyId(discussionId: $discussionId, replyId: $replyId) {
      userId
      discussionId
      replyId
      createdAt
    }
  }
`;
const GET_APPLICANTS_BY_LISTING = gql`
  query GetApplicantsByListing($listingId: ID!) {
    getApplicantsByListing(listingId: $listingId) {
      userId
      firstName
      lastName
      username
      profilePicture
      school
      major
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
  GET_ALL_USERS,
  GET_COMPANY_PROFILE,
  GET_ALL_COMPANIES,

  GET_UPLOAD_URL,
  GET_COMPANY_UPLOAD_URL,

  GET_DELETE_URL,

  ADD_USER_FILE,
  ADD_COMPANY_FILE,

  DELETE_USER_FILE,
  DELETE_COMPANY_FILE,

  GET_VIEW_URL,

  CREATE_APPLICATION,

  GET_USER_APPLICATIONS,

  UPDATE_APPLICATION,

  GET_ALL_DISCUSSIONS,
  GET_DISCUSSION_BY_ID,

  CREATE_APPLICATION_LISTING,
  GET_APPLICATION_LISTINGS,
  GET_APPLICATION_LISTING,
  GET_APPLICATION_LISTINGS_BY_COMPANY,

  UPDATE_APPLICATION_LISTING,
  DELETE_APPLICATION_LISTING,

  SET_USER_PROFILE_PICTURE,
  SET_COMPANY_PROFILE_PICTURE,

  GET_REPLIES_BY_DISCUSSION_ID,

  DELETE_USER_PROFILE_PICTURE,
  DELETE_COMPANY_PROFILE_PICTURE,
  GET_LIKES_BY_DISCUSSION_ID,
  GET_LIKES_BY_REPLY_ID,

  GET_APPLICANTS_BY_LISTING,
  GET_ALL_DISCUSSIONS_BY_USER_ID,

};

export default exported;
