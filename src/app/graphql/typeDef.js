
export const typeDefs = `#graphql
    type Query {

        user(id: ID!): User
        me: User

        company(id: ID!): Company
        meCompany: Company

        getCompanyApplications(companyId: ID!): [CompanyApplication!]!
        getCompanyApplication(applicationId: ID!): CompanyApplication

        getUserApplications(userId: ID!): [Application]

        getApplicationListings: [ApplicationListing!]!
        getApplicationListing(listingId: ID!): ApplicationListing

        getAllDiscussions: [DiscussionPost!]!
            getDiscussionById(
            id: ID!
        ): DiscussionPost

        getRepliesByDiscussionId(
            discussionId: ID!
        ): [Reply!]!
    }

    type User {
        PK: String!
        userId: ID!
        email: String!
        username: String!
        firstName: String!
        lastName: String!
        createdAt: String!
        updatedAt: String
        isVerified: Boolean!
        resumes: JSON
        documents: JSON
        applications: [Application!]!
        profilePicture: String
        school: String
        major: String
        location: String
        graduationDate: String
        bio: String
        company: String
        desiredRoles: [String]
        interests: [String]
        links: [Link]
        phone: String
    }

    type Company {
        PK: String!
        companyId: ID!
        companyName: String!
        industry: String!
        website: String!
        email: String!
        location: String!
        createdAt: String!
        isVerified: Boolean!
        documents: JSON
        profilePicture: String
        applications: [CompanyApplication!]!
    }

    type CompanyApplication {
        applicationId: ID!
        companyId: ID!
        position: String!
        description: String
        created_at: String!
        updated_at: String!

        applicants: [User!]!   
    }

    type Application {
        appId: ID!
        userId: ID!
        company: String!
        position: String!
        status: String!
        created_at: String!
        updated_at: String!
    }

    type DiscussionPost {
        discussionId: ID!
        title: String!
        content: String!
        author: User!
        createdAt: String!
        updatedAt: String!
    }

    type Reply {
        replyId: ID!
        discussionId: ID!
        content: String!
        depth: Int!
        author: User!
        parentId: ID
        createdAt: String!
        updatedAt: String!
    }

    


    scalar JSON

    type ApplicantAuthPayload {
        user: User!
        token: String!
    }

    type CompanyAuthPayload {
        company: Company!
        token: String!
    }
    
    type S3UploadResponse {
        url: String!
        key: String!
    }
    type S3DeleteResponse {
        url: String!
    }

    type S3ViewResponse {
        url: String!
    }

    type CreateApplicationResponse {
        userId: ID!
        appId: ID!
        company: String!
        position: String!
        status: String!
        created_at: String!
        updated_at: String!
    }
    
    type ApplicationListing{
        listingId: ID! 
        companyId: ID!
        companyName: String!
        position: String!
        description: String! 
        deadline: String!
        pay: String
        createdAt: String!
        updatedAt: String!
    }
    
    type Link {
        label: String!
        url: String!
    }
    
    input LinkInput {
        label: String!
        url: String!
    }

    type Mutation {
        registerApplicant(
            email: String!
            username: String!
            firstName: String!
            lastName: String!
            password: String!
            confirmPassword: String!
        ): User

        loginApplicant(
            email: String!
            password: String!
        ): ApplicantAuthPayload!

        registerCompany(
            companyName: String!
            industry: String!
            website: String!
            email: String!
            location: String!
            password: String!
            confirmPassword: String!
        ): Company

        loginCompany(
            email: String!
            password: String!
        ): CompanyAuthPayload!

        logout: Boolean!

        getUploadUrl(
            fileName: String!
            fileMimeType: String!
            fileCategory: String!
            userId: String!
        ): S3UploadResponse!

        getDeleteUrl(key: String!): S3DeleteResponse!

        getViewUrl(key: String!): S3ViewResponse!

        addUserFile(
            userId: ID!
            fileName: String!
            fileUrl: String!
            fileType: String! # resume or document
        ): User!

        deleteUserFile(
            userId: ID!
            fileName: String!
            fileType: String!
            key: String!
        ): Boolean!

        createApplication(
            userId: ID!
            company: String!
            position: String!
        ): CreateApplicationResponse!

        updateApplicationField(
            userId: ID!
            appId: ID!
            key: String!
            value: String!
        ): Application!

        createApplicationListing(
            companyId: ID!
            companyName: String!
            position: String!
            description: String!
            deadline: String!
            pay: String
        ): ApplicationListing!

        updateApplicationListing(
            listingId: ID!
            companyName: String
            position: String
            description: String
            deadline: String
            pay: String
        ): ApplicationListing!

        deleteApplicationListing(listingId: ID!): Boolean!

        createDiscussion(
            title: String!
            content: String!
            authorId: ID!
        ): DiscussionPost!

        deleteUserProfilePicture(
            userId: ID!
            key: String!
        ): Boolean!

        setUserProfilePicture(
            userId: ID!
            key: String!
        ): User!
        
        createReply(
            discussionId: ID!
            content: String!
            authorId: ID!
            parentId: ID
            depth: Int
        ): Reply!

        editUserProfile(
            userId: ID!
            email: String
            username: String
            firstName: String
            lastName: String
            school: String
            major: String
            location: String
            graduationDate: String
            bio: String
            company: String
            desiredRoles: [String]
            interests: [String]
            links: [LinkInput]
            phone: String
        ): User!

    }

`;