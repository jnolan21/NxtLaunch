import {validate} from "uuid";
import {GraphQLError} from 'graphql';

const exportedMethods = {
    // Verifies that a string input is non-empty string, and returns the trimmed string
    checkString(str, str_name) {
        if (str === undefined) {
            throw new GraphQLError(`${str_name} cannot be empty.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (typeof str !== "string") {
            throw new GraphQLError(`${str_name} must be a string.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (str.trim().length === 0) {
            throw new GraphQLError(`${str_name} cannot be just spaces.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        return str.trim();
    },

    // Verifies that 'id' is a valid uuid
    checkId(id) {
        if (id === undefined) {
            throw new GraphQLError(`Id cannot be empty.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (typeof id !== "string") {
            throw new GraphQLError(`Id must be a string.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        id = id.trim();
        if (id.length === 0) {
            throw new GraphQLError("Id cannot be a blank string.", {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (!validate(id)) {
            throw new GraphQLError(`Invalid UUID: ${id}`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        return id;
    },

    // Verifies that 'name' is a string with no numbers and returns the trimed version of it
    checkName(name, str_name) {
        if (name === undefined) {
            throw new GraphQLError(`${str_name} cannot be empty.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (typeof name !== 'string') {
            throw new GraphQLError(`${str_name} must be a string.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        name = name.trim();
        if (name.length === 0) {
            throw new GraphQLError(`${str_name} cannot be an empty string.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        for (let i = 0; i < name.length; i++) if (name[i] !== ' ' && !isNaN(name[i])) {
            throw new GraphQLError(`Error: ${str_name} cannot contain numbers.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        return name;
    },

    // Verifies the username provided is valid
    checkUsername(username) {
        if (username === undefined) {
            throw new GraphQLError(`Username cannot be empty.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (typeof username !== 'string') {
            throw new GraphQLError(`Username must be a string.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        username = username.trim();
        if (username.length === 0) {
            throw new GraphQLError(`Username cannot be an empty string.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (username.length > 50) {
            throw new GraphQLError(`Username can have no more than 50 characters.`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        for (let i = 0; i < username.length; i++) {
            if (!('a' <= username[i] && username[i] <= 'z') && !('A' <= username[i] && username[i] <= 'Z') && !('0' <= username[i] && username[i] <= '9')) {
                throw new GraphQLError(`Username can only contain letters and numbers.`, {
                    extensions: {code: 'BAD_USER_INPUT'}
                });
            }
        }
        return username;
    },

    // Verifies that an email is of the form "*@*.*"
    checkEmail(email) {
        if (email === undefined) {
            throw new GraphQLError("Email cannot be blank", {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (typeof email !== 'string') {
            throw new GraphQLError("Email must be a string.", {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        email = email.trim();
        if (email.length === 0) {
            throw new GraphQLError('Email cannot be an empty string.', {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (email.length > 256) {
            throw new GraphQLError('Email must be less than 256 characters.', {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        // Validate email formating
        // Regex help source: https://stackoverflow.com/questions/46155/how-can-i-validate-an-email-address-in-javascript
        const regex = /\S+@\S+\.\S+/;
        if (!regex.test(email)) {
            throw new GraphQLError("Invalid email format.", {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        return email;
    },

    // Verifies that a password is valid: must have at least 12 characters, one uppercase letter, one lowercase letter, one number, and one symbol
    checkPassword(password) {
        if (password === undefined) {
            throw new GraphQLError('Password cannot be empty.', {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (typeof password !== 'string') {
            throw new GraphQLError('Password must be a string.', {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        password = password.trim()
        if (password.length === 0) {
            throw new GraphQLError('Password cannot be an empty string.', {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (password.length < 12) {
            throw new GraphQLError('Password must have at least 12 characters.', {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        let uppercaseFound = false;
        let lowercaseFound = false;
        let numberFound = false;
        let symbolFound = false;
        for (let i = 0; i < password.length; i++) {
            if ('0' <= password[i] && password[i] <= '9') numberFound = true;
            if ('a' <= password[i] && password[i] <= 'z') lowercaseFound = true;
            if ('A' <= password[i] && password[i] <= 'Z') uppercaseFound = true;
            if (/[^a-zA-Z0-9\s]/.test(password[i])) symbolFound = true;
        }
        if (!uppercaseFound || !lowercaseFound || !numberFound || !symbolFound) {
            throw new GraphQLError('Password must contain at least one lowercase letter, uppercase letter, number, and symbol.', {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        return password;
    }
};

export default exportedMethods;



/* PRE GRAPHQL CHANGES

import {validate} from "uuid";
import {GraphQLError} from 'graphql';

const exportedMethods = {
    // Verifies that a string input is non-empty string, and returns the trimmed string
    checkString(str, str_name) {
        if (str === undefined) throw new Error(`${str_name} cannot be empty.`);
        if (typeof str !== "string") throw new Error(`${str_name} must be a string.`);
        if (str.trim().length === 0) throw new Error(`${str_name} cannot be just spaces.`);
        return str.trim();
    },

    // Verifies that 'id' is a valid uuid
    checkId(id) {
        if (id === undefined) throw new Error(`Id cannot be empty.`);
        if (typeof id !== "string") throw new Error(`Id must be a string.`);
        id = id.trim();
        if (id.length === 0) throw new Error("Id cannot be a blank string.");
        if (!validate(id)) throw new Error(`Invalid UUID: ${id}`);
        return id;
    },

    // Verifies that 'name' is a string with no numbers and returns the trimed version of it
    checkName(name, str_name) {
        if (name === undefined) throw new Error(`${str_name} cannot be empty.`);
        if (typeof name !== 'string') throw new Error(`${str_name} must be a string.`);
        name = name.trim();
        if (name.length === 0) throw new Error(`${str_name} cannot be an empty string.`);
        for (let i = 0; i < name.length; i++) if (name[i] !== ' ' && !isNaN(name[i])) throw new Error(`Error in ${func_name}: ${str_name} cannot contain numbers.`);
        return name;
    },

    // Verifies the username provided is valid
    checkUsername(username) {
        if (username === undefined) throw new Error(`Username cannot be empty.`);
        if (typeof username !== 'string') throw new Error(`Username must be a string.`);
        username = username.trim();
        if (username.length === 0) throw new Error(`Username cannot be an empty string.`);
        if (username.length > 50) throw new Error(`Username can have no more than 50 characters.`);
        for (let i = 0; i < username.length; i++) {
            if (!('a' <= username[i] && username[i] <= 'z') && !('A' <= username[i] && username[i] <= 'Z') && !('0' <= username[i] && username[i] <= '9'))
                throw new Error(`Username can only contain letters and numbers.`);
        }
        return username;
    },

    // Verifies that an email is of the form "*@*.*"
    checkEmail(email) {
        if (email === undefined) {
            throw new Error("Email cannot be blank");
        }
        if (typeof email !== 'string') {
            throw new Error("Email must be a string.");
        }
        email = email.trim();
        if (email.length === 0) {
            throw new Error('Email cannot be an empty string.');
        }
        if (email.length > 256) {
            throw new Error('Email must be less than 256 characters.');
        }
        // Validate email formating
        // Regex help source: https://stackoverflow.com/questions/46155/how-can-i-validate-an-email-address-in-javascript
        const regex = /\S+@\S+\.\S+/;
        if (!regex.test(email)) {
            throw new Error("Invalid email format.");
        }
        return email;
    },

    // Verifies that a password is valid: must have at least 12 characters, one uppercase letter, one lowercase letter, one number, and one symbol
    checkPassword(password) {
        if (password === undefined) throw new Error('Password cannot be empty.');
        if (typeof password !== 'string') throw new Error('Password must be a string.');
        password = password.trim()
        if (password.length === 0) throw new Error('Password cannot be an empty string.');
        if (password.length < 12) throw new Error('Password must have at least 12 characters.');
        let uppercaseFound = false;
        let lowercaseFound = false;
        let numberFound = false;
        let symbolFound = false;
        for (let i = 0; i < password.length; i++) {
            if ('0' <= password[i] && password[i] <= '9') numberFound = true;
            if ('a' <= password[i] && password[i] <= 'z') lowercaseFound = true;
            if ('A' <= password[i] && password[i] <= 'Z') uppercaseFound = true;
            if (/[^a-zA-Z0-9\s]/.test(password[i])) symbolFound = true;
        }
        if (!uppercaseFound || !lowercaseFound || !numberFound || !symbolFound) throw new Error('Password must contain at least one lowercase letter, uppercase letter, number, and symbol.');
        return password;
    }
};

export default exportedMethods;


*/