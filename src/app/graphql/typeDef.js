
export const typeDefs = `#graphql
    type Query {
        user(id: ID!): User
        me: User
    }

    type User {
        userId: ID!
        email: String!
        username: String!
        firstName: String!
        lastName: String!
        createdAt: String!
        isVerified: Boolean!
        resumes: JSON
        documents: JSON
        applications: [ID!]!
    }

    scalar JSON

    type AuthPayload {
        user: User!
        token: String!
    }
    
    type S3UploadResponse {
        url: String!
        key: String!
    }
    type S3DeleteResponse {
        url: String!
    }

    type Mutation {
        register(
            email: String!
            username: String!
            firstName: String!
            lastName: String!
            password: String!
            confirmPassword: String!
        ): User

        login(
            email: String!
            password: String!
        ): AuthPayload!

        logout: Boolean!

        getUploadUrl(
            fileName: String!
            fileType: String!
            userId: String!
        ): S3UploadResponse!

        getDeleteUrl(
            key: String!
        ): S3DeleteResponse!
    }

`;