import {validate} from "uuid";
import {GraphQLError} from 'graphql';
import jwt from "jsonwebtoken";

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

    // Verifies that a string input is string, and returns the trimmed string
    checkNonMandatoryString(str, str_name) {
        if (str === undefined) return undefined;
        if (typeof str !== "string") {
            throw new GraphQLError(`${str_name} must be a string.`, {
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
        return date;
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
        key = this.checkString(key, 'application key');

        // 2) Make sure it's a valid field for an application
        if (!(key === 'company') && !(key === 'position') && !(key === 'updated_at') && !(key === 'status') && !(key === 'created_at') && !(key === 'interview_date')) {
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
            value = this.checkString(value, `new ${key} value`);
            if (value.length > 64) {
                throw new GraphQLError(`Value for the field '${key}' of application must be <= 64 characters.`, {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
        } else if (key === 'created_at' || key === 'updated_at') {
            // must be a valid date in the past, or today
            value = this.checkFutureDate(value);
        } else if (key === 'status') {
            // must be a 'Offer', 'Applied', or 'Rejected'
            value = this.checkString(value, "Value");
            if (!(value === 'Offer') && !(value === 'Applied') && !(value === 'Rejected')) {
                throw new GraphQLError(`Application status can be: Applied, Offer, or Rejected`, {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
        } else if (key === 'interview_date') {
            // must be a valid date in the future
            value = this.checkFutureDateAndTime(value);
        } else {
            // Invalid key value pair
            throw new GraphQLError(`Invalid key:value pair for an application -> ${key}:${value}`, {
                extensions: {code: "BAD_USER_INPUT"}
            });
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
    checkSchool(school) {
        school = this.checkString(school, "School");
        if (school.length > 100) {
            throw new GraphQLError("School cannot be greater than 100 characters.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return school;
    },
    checkMajor(major) {
        major = this.checkString(major, 'Major');
        if (major.length > 100) {
            throw new GraphQLError("Major cannot be greater than 100 characters.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return major;
    },
    checkLocation(location) {
        location = this.checkString(location, "Location");
        const regex = /^[a-zA-Z0-9 ,.-]+$/;
        if (!regex.test(location)) {
            throw new GraphQLError("Location can only include letters, numbers, spaces, commas, periods, and hyphens.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        if (location.length > 100) {
            throw new GraphQLError("Location cannot be greater than 100 characters.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return location;
    },
    checkGraduationDate(date) {
        // Just store the year they graduated
        if (date === undefined || date === null) {
            throw new GraphQLError("Graduation date is required.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        date = date.trim();
        const gradYear = Number(date);
        const currentYear = new Date().getFullYear();
        if (date.length != 4) {
            throw new GraphQLError("Graduation date must be a 4-digit year.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        if (gradYear < 1950 || gradYear > currentYear + 10) {
            throw new GraphQLError(`Graduation year must be between 1950 and ${currentYear + 10}.`, {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return date;
    },
    checkBio(bio) {
        bio = this.checkString(bio, "Bio");
        if (bio.length > 500) {
            throw new GraphQLError("Bio cannot be greater than 500 characters.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        // Protect again HTML injection code
        // https://stackoverflow.com/questions/20855482/preventing-html-and-script-injections-in-javascript
        const htmlInjection = /<[^>]*>|<\/[^>]*>/;
        if (htmlInjection.test(bio)) {
            throw new GraphQLError("Bio cannot contain <script> tags or HTML.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return bio;
    },
    checkCompany(company) {
        company = this.checkString(company, "Company");
        if (company.length > 100) {
            throw new GraphQLError("Company cannot be greater than 100 characters.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return company;
    },
    checkDesiredRoles(roles) {
        if (!Array.isArray(roles)) {
            throw new GraphQLError("Desired roles must be an array of strings.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        let finalRoles = [];
        for (let role of roles) {
            role = this.checkString(role, "Each desired role");
            if (role.length > 100) {
                throw new GraphQLError("Each desired role cannot be greater than 100 characters.", {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
            finalRoles.push(role);
        }
        return finalRoles;
    },
    checkInterests(interests) {
        if (!Array.isArray(interests)) {
            throw new GraphQLError("Interests must be an array of strings.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        let finalInterests = [];
        for (let interest of interests) {
            interest = this.checkString(interest, "Each interest");
            if (interest.length > 100) {
                throw new GraphQLError("Each interest cannot be greater than 100 characters.", {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
            finalInterests.push(interest);
        }
        return finalInterests;
    },
    checkLinks(links) {
        if (!Array.isArray(links)) {
            throw new GraphQLError("Links must be an array of strings.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        let finalLinks = [];
        // Regex source: https://stackoverflow.com/questions/8667070/javascript-regular-expression-to-validate-url
        const regex = /^(https?:\/\/)([\w-]+\.)+[\w-]{2,}(\/[\w\-._~:/?#[\]@!$&'()*+,;=]*)?$/i;
        for (let link of links) {
            if (typeof link !== 'object' || link === null) {
                throw new GraphQLError("Each link must be an object with {label: url}.", {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
            // link = {label: url}
            let {label, url} = link;
            // Check label
            label = this.checkString(label, "Link label");
            if (label.length > 100) {
                throw new GraphQLError("Label cannot be greater than 100 characters.", {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
            // Check URL
            url = this.checkString(url, "Link URL");
            if (!regex.test(url)) {
                throw new GraphQLError(`Invalid URL link format for URL: ${url}`, {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
            if (url.length > 300) {
                throw new GraphQLError("Each URL cannot be greater than 300 characters.", {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
            finalLinks.push({label, url});
        }
        return finalLinks;
    },
    checkPhone(phone, id) {
        if (id !== undefined) id = checkId(id.toString());
        if (phone === undefined) {
            throw new GraphQLError('Phone cannot be blank.', {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (typeof phone !== 'string') {
            throw new GraphQLError('Phone must be a string.', {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        phone = phone.trim();
        if (phone.length === 0) {
            throw new GraphQLError('Phone cannot be an empty string.', {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        if (phone.length != 12) {
            throw new GraphQLError('Phone must be 12 characters long.', {
                extensions: {code: 'BAD_USER_INPUT'}
            });
        }
        // Validate format: '###-###-####'
        for (let i = 0; i < phone.length; i++) {
            // Checking for '-' character
            if ((i === 3 || i === 7)) {
                if (!(phone[i] === '-')) {
                    throw new GraphQLError('Invalid phone format: ###-###-####', {
                        extensions: {code: 'BAD_USER_INPUT'}
                    });
                }
            } else if (!('0' <= phone[i] && phone[i] <= '9')) {
                throw new GraphQLError('Invalid phone format: ###-###-####', {
                    extensions: {code: 'BAD_USER_INPUT'}
                });
            }
        }
        return phone;
    },

    isAdmin(req) {
        // Processes a request header to check the JWT and see if the user is an admin
        const cookie = req.headers.get("cookie") || "";
        const token = cookie.split("auth_token=")[1]?.split(";")[0];
        if (!token) {
            throw new GraphQLError("User is not authenticated", {
                extensions: { code: "UNAUTHENTICATED" }
            });
        }
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        if (!payload.isAdmin) {
            throw new GraphQLError("User is not authorized", {
                extensions: { code: "UNAUTHENTICATED" }
            });
        }
        return payload;
    },

    checkTags(tags) {
        if (!Array.isArray(tags)) {
            throw new GraphQLError("Tags must be an array of strings.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        let finalTags = [];
        for (let tag of tags) {
            if (finalTags.length !== 0 && tag === "") continue;
            if (typeof tag !== 'string') {
                throw new GraphQLError("Each tag must be a string.", {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
            tag = tag.trim();
            if (tag.length === 0) {
                throw new GraphQLError("Tags cannot be empty strings.", {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
            if (tag.length > 30) {
                throw new GraphQLError("Each tag cannot be greater than 30 characters.", {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
            if (tag.includes(" ")) {
                throw new GraphQLError("Tags cannot contain spaces.", {
                    extensions: {code: "BAD_USER_INPUT"}
                });
            }
            if (finalTags.includes(tag)) continue; // prevent duplicate tags
            finalTags.push(tag);
        }

        if (finalTags.length === 0) {
            throw new GraphQLError("Tags cannot be an empty array.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        if (finalTags.length > 10) {
            throw new GraphQLError("Cannot have more than 10 tags.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return finalTags;
    },

    checkContent(content) {
        content = this.checkString(content, "Content");
        if (content.length < 1 || content.length > 10000) {
            throw new GraphQLError("Content must be between 1 and 10000 characters.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return content;
    }, 
    checkCompanyName(companyName) {
        companyName = this.checkString(companyName, "Company Name");
        if (companyName.length > 100) {
            throw new GraphQLError("Company Name cannot be greater than 100 characters.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        const regex = /^[a-zA-Z0-9 &.,'-]+$/;
        if (!regex.test(companyName)) {
            throw new GraphQLError("Company Name can only include letters, numbers, spaces, and the characters & . , ' -", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return companyName;
    },
    checkIndustry(industry) {
        industry = this.checkString(industry, "Industry");
        if (industry.length > 100) {
            throw new GraphQLError("Industry cannot be greater than 100 characters.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        const regex = /^[a-zA-Z0-9 &.,'-]+$/;
        if (!regex.test(industry)) {
            throw new GraphQLError("industry can only include letters, numbers, spaces, and the characters & . , ' -", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return industry;
    },
    checkReply(content) {
        content = this.checkString(content, "Reply");
        if (content.length < 1 || content.length > 5000) {
            throw new GraphQLError("Reply must be between 1 and 5000 characters.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return content;
    },
    checkLink(link) {
        link = this.checkString(link, "Link");
        // If missing https:// protocol, automatically prepend https://
        if (!/^https?:\/\//i.test(link)) {
            link = "https://" + link;
        }
        // Make sure the 'link' is a valid URL
        const regex = /^(https?:\/\/)([\w-]+\.)+[\w-]{2,}(\/[\w\-._~:/?#[\]@!$&'()*+,;=]*)?$/i;
        if (!regex.test(link)) {
            throw new GraphQLError(`Invalid URL link format for URL: ${link}`, {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        if (link.length > 300) {
            throw new GraphQLError("A URL link cannot be greater than 300 characters.", {
                extensions: {code: "BAD_USER_INPUT"}
            });
        }
        return link
    },

    checkFutureDate(date) {
        if (typeof date !== "string") {
            throw new Error("'date' must be a string in the format mm/dd/yyyy");
        }

        const maxYear = new Date().getFullYear() + 10;
        const options = { month: "2-digit", day: "2-digit", year: "numeric" };
        const maxDate = new Date(
            new Date().setFullYear(new Date().getFullYear() + 10)
        ).toLocaleDateString("en-US", options);

        const month = Number(date.substring(0, 2));
        const day = Number(date.substring(3, 5));
        const year = Number(date.substring(6, 10));

        if (date.length !== 10 || isNaN(month) || isNaN(day) || isNaN(year)) {
            throw new Error("'date' must be of the format: mm/dd/yyyy");
        }
        if (date[2] !== "/" || date[5] !== "/") {
            throw new Error("'date' must be of the format: mm/dd/yyyy");
        }

        if (year < new Date().getFullYear() || year > maxYear) {
            throw new Error(`'date' must be between today and ${maxDate}`);
        }

        if (month < 1 || month > 12) {
            throw new Error(`'date' has an invalid month`);
        }

        let monthToDays = {
            1: 31,
            2: 28,
            3: 31,
            4: 30,
            5: 31,
            6: 30,
            7: 31,
            8: 31,
            9: 30,
            10: 31,
            11: 30,
            12: 31,
        };

        if ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) {
            monthToDays[2] = 29;
        }

        if (day < 1 || day > monthToDays[month]) {
            throw new Error(
                `'date', '${day}' is not a valid day for the month '${month}'`
            );
        }

        const currentMonth = Number(
            new Date().toLocaleDateString("en-US", options).substring(0, 2)
        );
        const currentDay = Number(
            new Date().toLocaleDateString("en-US", options).substring(3, 5)
        );
        const currentYear = Number(
            new Date().toLocaleDateString("en-US", options).substring(6, 10)
        );

        if (
            year < currentYear ||
            (year === currentYear && month < currentMonth) ||
            (year === currentYear &&
                month === currentMonth &&
                day < currentDay)
        ) {
            throw new Error(
                `'date' must be today or a future date up to: '${maxDate}'`
            );
        }

        return date;
    },

    checkFutureDateAndTime(dateTime) {
        if (typeof dateTime !== "string") {
            throw new Error(
                "'dateTime' must be a string in the format mm/dd/yyyyTHH:MM"
            );
        }

        const [datePart, timePart] = dateTime.split("T");
        if (!timePart || timePart.length !== 5 || timePart[2] !== ":") {
            throw new Error(
                "'dateTime' must be a string in the format mm/dd/yyyyTHH:MM"
            );
        }
        
        const [year, month, day] = datePart.split("-");

        const hour = Number(timePart.substring(0, 2));
        const minute = Number(timePart.substring(3, 5));

        if (datePart.length !== 10 || isNaN(month) || isNaN(day) || isNaN(year)) {
            throw new Error("'dateTime' must be of the format: mm/dd/yyyyTHH:MM");
        }
        if (year < new Date().getFullYear()) {
            throw new Error(`'dateTime' year cannot be in the past`);
        }

        if (month < 1 || month > 12) {
            throw new Error(`'dateTime' has an invalid month`);
        }

        let monthToDays = {
            1: 31,
            2: 28,
            3: 31,
            4: 30,
            5: 31,
            6: 30,
            7: 31,
            8: 31,
            9: 30,
            10: 31,
            11: 30,
            12: 31,
        };

        if ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) {
            monthToDays[2] = 29;
        }

        if (day < 1 || day > monthToDays[month]) {
            throw new Error(
                `'dateTime', '${day}' is not a valid day for the month '${month}'`
            );
        }

        if (isNaN(hour) || hour < 0 || hour > 23) {
            throw new Error(`'dateTime' has an invalid hour`);
        }

        if (isNaN(minute) || minute < 0 || minute > 59) {
            throw new Error(`'dateTime' has an invalid minute`);
        }

        const inputDate = new Date(year, month - 1, day, hour, minute);
        const currentDate = new Date();

        if (inputDate < currentDate) {
            throw new Error(
                `'dateTime' must be the current date/time or a future date/time`
            );
        }
        console.log("Validated dateTime:", dateTime);
        return dateTime;
    },
};

export default exportedMethods;