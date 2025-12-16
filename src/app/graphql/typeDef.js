export const typeDefs = `#graphql
    type Query {

        user(id: ID!): User
        users: [User]
        me: User

        company(id: ID!): Company!
        companies: [Company]
        meCompany: Company

        getUserApplications(userId: ID!): [Application]

        getApplicationListings: [ApplicationListing!]!
        getApplicationListing(listingId: ID!): ApplicationListing
        getApplicationListingsByCompany(companyId: ID!): [ApplicationListing!]!
        getAllDiscussions: [DiscussionPost!]!
        getDiscussionById(
            id: ID!
        ): DiscussionPost

        getRepliesByDiscussionId(
            discussionId: ID!
        ): [Reply!]!

        getLikesByDiscussionId(discussionId: ID!): [Like!]!
        getLikesByReplyId(discussionId: ID!, replyId: ID!): [Like!]!

        getApplicantsByListing(listingId: ID!): [User!]!

        getAllDiscussionsByUserId(
            userId: ID!
        ): [DiscussionPost!]

    }

    type User {
        userId: ID!
        email: String!
        username: String!
        firstName: String!
        lastName: String!
        createdAt: String!
        updatedAt: String
        isVerified: Boolean!
        isAdmin: Boolean!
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
        notifications: [Notification!]
    }

    type Company {
        companyId: ID!
        companyName: String!
        industry: String!
        website: String!
        email: String!
        location: String!
        bio: String
        createdAt: String!
        isVerified: Boolean!
        documents: JSON
        profilePicture: String

        applications: [ApplicationListing!]!
    }

    type Application {
        appId: ID!
        userId: ID!
        listingId: ID
        company: String!
        companyId: ID
        position: String!
        status: String!
        created_at: String!
        updated_at: String!
        interview_date: String
    }

    type DiscussionPost {
        discussionId: ID!
        title: String!
        content: String!
        author: User
        company: String
        createdAt: String!
        updatedAt: String!
        likeCount: Int!
        replyCount: Int!
        tags: [String!]!
        views: Int!
        likedByUser: Boolean!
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
        likeCount: Int!
        likedByUser: Boolean!
    }

    type Like {
        userId: ID!
        discussionId: ID!
        replyId: ID
        createdAt: String!
    }

    type Notification {
        notificationId: ID!
        userId: ID!
        senderId: ID
        discussionId: ID
        type: String!
        title: String!
        message: String!
        isRead: Boolean!
        createdAt: String!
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
        listingId: ID
        interview_date: String
        companyId: ID
    }

    
    type ApplicationListing{
        listingId: ID! 
        companyId: ID!
        companyName: String!
        position: String!
        description: String! 
        deadline: String!
        pay: String
        link: String!
        createdAt: String!
        updatedAt: String!
        savedBy: [ID!]!
        savedCount: Int!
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

        deleteUser(userId: ID!): Boolean!
        deleteCompany(companyId: ID!): Boolean!
        makeAdmin(userId: ID!): User!
        approveCompany(companyId: ID!): Company!

        logout: Boolean!

        getUploadUrl(
            fileName: String!
            fileMimeType: String!
            fileCategory: String!
            userId: String!
        ): S3UploadResponse!

        getCompanyUploadUrl(
            fileName: String!
            fileMimeType: String!
            fileCategory: String!
            companyId: String!
        ): S3UploadResponse!

        getDeleteUrl(key: String!): S3DeleteResponse!

        getViewUrl(key: String!): S3ViewResponse!

        addUserFile(
            userId: ID!
            fileName: String!
            fileUrl: String!
            fileType: String! # resume or document
        ): User!
        addCompanyFile(
            companyId: ID!
            fileName: String!
            fileUrl: String!
            fileType: String! 
        ): Company!

        deleteUserFile(
            userId: ID!
            fileName: String!
            fileType: String!
            key: String!
        ): Boolean!

        deleteCompanyFile(
            companyId: ID!
            fileName: String!
            fileType: String!
            key: String!
        ): Boolean!

        createApplication(
            userId: ID!
            listingId: ID
            companyId: ID
            company: String!
            position: String!
        ): CreateApplicationResponse!

        updateApplicationField(
            userId: ID!
            appId: ID!
            key: String!
            value: String!
            interview_date: String
        ): Application!

        createApplicationListing(
            companyId: ID!
            companyName: String!
            position: String!
            description: String!
            deadline: String!
            pay: String
            link: String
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
            company: String
            tags: [String!]
        ): DiscussionPost!

        deleteUserProfilePicture(
            userId: ID!
            key: String!
        ): Boolean!

        deleteCompanyProfilePicture(
            companyId: ID!
            key: String!
        ): Boolean!

        setUserProfilePicture(
            userId: ID!
            key: String!
        ): User!

        setCompanyProfilePicture(
            companyId: ID!
            key: String!
        ): Company!
        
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

        editCompanyProfile(
            companyId: ID!
            companyName: String
            industry: String
            website: String
            email: String
            location: String
            bio: String
        ): Company!

        createDiscussionLike(
            discussionId: ID!, 
            userId: ID!
        ): Like!
        createReplyLike(
            discussionId: ID!, 
            replyId: ID!, 
            userId: ID!
        ): Like!
        unlikeDiscussion(
            discussionId: ID!, 
            userId: ID!
        ): Boolean!
        unlikeReply(
            discussionId: ID!, 
            replyId: ID!, 
            userId: ID!
        ): Boolean!
        incrementDiscussionViews(
            discussionId: ID!
        ): Boolean!


        createNotification(
            userId: ID!
            type: String!
            title: String!
            message: String!
        ): Notification!

        deleteNotification(
            notificationId: ID!
            userId: ID!
        ): Boolean!

        markNotificationAsRead(
            notificationId: ID!
            userId: ID!
        ): Notification!

        editDiscussion(
            discussionId: ID!
            title: String
            content: String
            company: String
            tags: [String!]
        ): DiscussionPost!

        deleteDiscussion(
            discussionId: ID!
        ): Boolean!

        editReply(
            discussionId: ID!
            replyId: ID!
            content: String!
        ): Reply!

        deleteReply(
            discussionId: ID!
            replyId: ID!
        ): Boolean!


    }

`;
