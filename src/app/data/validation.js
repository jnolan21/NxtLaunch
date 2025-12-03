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

    // Verifies that a proper date was provided 'mm/dd/yyyy' format
    checkDate(date) {
        if (typeof date !== 'string') {
            throw new GraphQLError("'date' must be a string in the format mm/dd/yyyy", {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        let maxYear = new Date().getFullYear();
        // Source for .toLocaleDateString() usage: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleDateString
        const options = {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric'
        }
        let currentDate = new Date();
        const maxDate = currentDate.toLocaleDateString('en-US', options);
        let month = Number(date.substring(0, 2));
        let day = Number(date.substring(3, 5));
        let year = Number(date.substring(6, 10));
        // Verify the structure of the 'date' string
        if ((date.length != 10) || (isNaN(month)) || (isNaN(day)) || (isNaN(year))) {
            throw new GraphQLError("'date' must be of the format: mm/dd/yyyy", {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if ((date[2] != '/') || (date[5] != '/')) {
            throw new GraphQLError(`'date' must be of the format: mm/dd/yyyy`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        // Check the year
        if (year < 2000 || year > maxYear) {
            throw new GraphQLError(`'date' must be between 01/01/2000 - ${maxDate}`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        // Check the month
        if (month < 1 || month > 12) {
            throw new GraphQLError(`'date' has an invalid month`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        // Create an object that stores the amount of days in each month
        let monthToDays = {1: 31, 2: 28, 3: 31, 4: 30, 5: 31, 6: 30, 7: 31, 8: 31, 9: 30, 10: 31, 11: 30, 12: 31};
        
        // Account for leap years
        // Source for calculating a leap year: https://www.geeksforgeeks.org/python/python-program-to-check-if-given-year-is-leap-year/
        if (year % 4 === 0) {
            if (year % 100 === 0) {
                if (year % 400 === 0) {
                    monthToDays[2] = 29;
                }
            } else {
                monthToDays[2] = 29;
            }
        }

        // Check the day, based on the month
        let maxDay = monthToDays[month];
        if (day < 1 || day > maxDay) {
            throw new GraphQLError(`'date', '${day}' is not a valid day for the month '${month}'`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        // Ensure the date is not passed the current date
        const currentMonth = Number(maxDate.substring(0, 2));
        const currentDay = Number(maxDate.substring(3, 5));
        const currentYear = Number(maxDate.substring(6, 10));
        if (year > currentYear || (year === currentYear && (month > currentMonth)) || (year === currentYear && month === currentMonth && day > currentDay)) {
            throw new GraphQLError(`'date' must be on or before the current date: '${maxDate}'`, {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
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
    },

    // Verifies that the 'key' is a valid field of an item in 'applications' table
    checkApplicationField(key) {
        // 1) Make sure it's a valid string
        key = checkSring(key, 'application key');

        // 2) Make sure it's a valid field for an application
        if (!(key === 'company') && !(key === 'position') && !(key === 'updated_at') && !(key === 'status') && !(key === 'created_at')) {
            throw new GraphQLError(`Invalid application field '${key}'.`, {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }

        return key;
    },

    // Verifies that the 'value' is a valid value of an item in 'applications' table based on the field
    checkApplicationValue(key, value) {
        // Check the value based on the key
        if (key === 'company' || key === 'position') {
            // 'company' and 'position' must be a string <= 64 characters
            value = checkString(value, `new ${key} value ${value}`);
            if (value.length > 64) {
                throw new GraphQLError(`Value for the field '${key}' of application must be <= 64 characters.`, {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
        } else if (key === 'created_at' || key === 'updated_at') {
            // must be a valid date in the past, or today
            value = checkString(value);
            value = checkDate(value);
        } else if (key === 'status') {
            // must be a 'Offer', 'Applied', or 'Rejected'
            value = checkString(value);
            if (!(value === 'Offer') && !(value === 'Applied') && !(value === 'Rejected')) {
                throw new GraphQLError(`Application status can be: Applied, Offer, or Rejected`, {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
        } else {
            // Invalid key value pair
            throw new GraphQLError(`Invalid key:value pair for an application -> ${key}:${value}`), {
                extensions: {code: "BAD_USER_INPUT"}
            }
        }

        return value;
    },
    checkTitleName(title) {
        if (title === undefined) {
            throw new GraphQLError("Title cannot be empty.", {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (typeof title !== 'string') {
            throw new GraphQLError("Title must be a string.", {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        title = title.trim();
        if (title.length < 5 || title.length > 100) {
            throw new GraphQLError("Title must be between 5 and 100 characters.", {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        return title;
    },
};

export default exportedMethods;