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
    },

    // Verifies a 'fileName' for S3
    checkFileName(fileName) {
        if (fileName === undefined || fileName === null) {
            throw new GraphQLError("File name must be provided.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        if (typeof fileName !== 'string') {
            throw new GraphQLError("File name must be a string.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        fileName = fileName.trim();
        if (fileName.length === 0) {
            throw new GraphQLError("File name cannot be an empty string.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        // Prevent user's from maliciously performing path traversal or directory injection
        if (fileName.startsWith("/") || fileName.startsWith("\\") || fileName.includes("..")) {
            throw new GraphQLError("Invalid file name: directory injection and path traversal not allowed.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        // Only allow letters, numbers, '.', '-', '_', and spaces
        const validChars = /^[\p{L}0-9 ._-]+$/u;
        if (!validChars.test(fileName)) {
            throw new GraphQLError("File name can only include letters, numbers, spaces, periods, dashes, and underscores.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        // Don't allow trailing period at end of file name (i.e. 'resume.pdf.')
        if (fileName.endsWith(".")) {
            throw new GraphQLError("File name cannot end with a space or period.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        // File name must include an extension (i.e. 'resume.pdf', 'Web_dev_cover_letter.doc')
        if (!fileName.includes(".")) {
            throw new GraphQLError("File name must include a file extension (i.e. '.pdf', '.doc', etc.)", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return fileName;
    },

    // Verifies the 'fileType' is valid for S3
    checkFileType(fileType) {
        // Valid MIME types for files - https://docs.aws.amazon.com/AWSJavaSDK/latest/javadoc/com/amazonaws/services/s3/internal/Mimetypes.html
        const validFileTypes = [
            'image/jpeg',
            'image/png',
            'application/pdf',
            'text/plain',
            // Word documents
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        if (fileType === undefined) {
            throw new GraphQLError("File type cannot be empty.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        if (typeof fileType !== 'string') {
            throw new GraphQLError("File type must be a string.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        fileType = fileType.trim();
        if (!validFileTypes.includes(fileType)) {
            throw new GraphQLError(`Unsupported file type: ${fileType}`, {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return fileType;
    },

    // Verifies that file name matches the MIME/file type
    fileNameMatchesType(fileName, fileType) {
        // Get the file extension from the file name (i.e. 'resume.pdf' -> 'pdf')
        const fileExtension = fileName.split('.').pop().toLowerCase();
        const fileTypeToFileExtension = {
            "application/pdf": ["pdf"],
            "text/plain": ["txt"],
            "image/png": ["png"],
            "image/jpeg": ["jpg", "jpeg"],
            "application/msword": ["doc"],
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"]
        };
        const validExtensionsForType = fileTypeToFileExtension[fileType];
        if (validExtensionsForType && validExtensionsForType.includes(fileExtension)) {
            return true;
        }
        return false;
    }
};

export default exportedMethods;