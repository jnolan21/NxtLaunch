

// File to seed Users and Companies for testing - calls our resolvers
// Source: https://fakerjs.dev/api/faker.html

import {GraphQLClient, gql} from "graphql-request";
import {faker} from "@faker-js/faker";
import dotenv from "dotenv";
dotenv.config()

// Set up a GraphQL client connected to our endpoint
const client = new GraphQLClient("http://localhost:3000/api/graphql");

// *************************** Copy and paste our register mutations ***************************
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
            email
        }
  }
`;


// *************************** Generate the random users ***************************
function generateRandomUser() {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const username = faker.internet.username().toLowerCase();
    return {
        email: faker.internet.email({firstName, lastName}),
        username,
        firstName,
        lastName,
        password: "Password123!"
    }
}


// *************************** Generate the random companies ***************************
function generateRandomCompany() {
    return {
        companyName: faker.company.name(),
        industry: faker.commerce.department(),
        website: faker.internet.url(),
        email: faker.internet.email(),
        location: faker.location.city(),
        password: "Password123!"
    }
}


// *************************** Seed Functions ***************************
async function seedUsers(count = 10) {
    console.log(`\nSeeding ${count} users...`);
    for (let i = 0; i < count; i++) {
        const user = generateRandomUser();
        try {
            const res = await client.request(REGISTER_APPLICANT, {
                email: user.email,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                password: user.password,
                confirmPassword: user.password
            });
            console.log("Created user:", res.registerApplicant.username);
        } catch (e) {
            console.error("Failed to create user:", e.response?.errors?.[0]?.message || e.message);
        }
    }
}
async function seedCompanies(count = 5) {
    console.log(`\nSeeding ${count} companies...`);
    for (let i = 0; i < count; i++) {
        const company = generateRandomCompany();
        try {
            const res = await client.request(REGISTER_COMPANY, {
                companyName: company.companyName,
                industry: company.industry,
                website: company.website,
                email: company.email,
                location: company.location,
                password: company.password,
                confirmPassword: company.password
            });
            console.log("Created company:", res.registerCompany.companyName);
        } catch (e) {
            console.error("Failed to create company:", e.response?.errors?.[0]?.message || e.message);
        }
    }
}



// *************************** MAIN ***************************
async function main() {
    //await seedUsers(20);
    await seedCompanies(10);
    console.log("**** Seeding complete ****");
}
main();


