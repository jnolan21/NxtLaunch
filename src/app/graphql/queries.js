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
        }
}
`;



let exported = {
  LOGIN,
  REGISTER,
  LOGOUT,
  ME_QUERY
};

export default exported;