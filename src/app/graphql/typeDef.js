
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
    }

    type AuthPayload {
        user: User!
        token: String!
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
    }

`;