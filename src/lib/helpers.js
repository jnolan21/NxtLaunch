import { validate } from "uuid";

const exportedMethods = {
    checkString(str, str_name) {
        if (str === undefined) {
            throw new Error(`${str_name} cannot be empty.`);
        }
        if (typeof str !== "string") {
            throw new Error(`${str_name} must be a string.`);
        }
        if (str.trim().length === 0) {
            throw new Error(`${str_name} cannot be just spaces.`);
        }
        return str.trim();
    },

    checkId(id) {
        if (id === undefined) {
            throw new Error(`Id cannot be empty.`);
        }
        if (typeof id !== "string") {
            throw new Error(`Id must be a string.`);
        }
        id = id.trim();
        if (id.length === 0) {
            throw new Error("Id cannot be a blank string.");
        }
        if (!validate(id)) {
            throw new Error(`Invalid UUID: ${id}`);
        }
        return id.trim();
    },

    checkName(name, str_name) {
        if (name === undefined) {
            throw new Error(`${str_name} cannot be empty.`);
        }
        if (typeof name !== "string") {
            throw new Error(`${str_name} must be a string.`);
        }
        name = name.trim();
        if (name.length === 0) {
            throw new Error(`${str_name} cannot be an empty string.`);
        }
        for (let i = 0; i < name.length; i++) {
            if (name[i] !== " " && !isNaN(name[i])) {
                throw new Error(`Error: ${str_name} cannot contain numbers.`);
            }
        }
        return name.trim();
    },

    checkUsername(username) {
        if (username === undefined) {
            throw new Error(`Username cannot be empty.`);
        }
        if (typeof username !== "string") {
            throw new Error(`Username must be a string.`);
        }
        username = username.trim();
        if (username.length === 0) {
            throw new Error(`Username cannot be an empty string.`);
        }
        if (username.length > 50) {
            throw new Error(`Username can have no more than 50 characters.`);
        }
        for (let char of username) {
            if (!/[a-zA-Z0-9]/.test(char)) {
                throw new Error(`Username can only contain letters and numbers.`);
            }
        }
        return username.trim();
    },

    checkEmail(email) {
        if (email === undefined) {
            throw new Error("Email cannot be blank");
        }
        if (typeof email !== "string") {
            throw new Error("Email must be a string.");
        }
        email = email.trim();
        if (email.length === 0) {
            throw new Error("Email cannot be an empty string.");
        }
        if (email.length > 256) {
            throw new Error("Email must be less than 256 characters.");
        }
        const regex = /\S+@\S+\.\S+/;
        if (!regex.test(email)) {
            throw new Error("Invalid email format.");
        }
        return email.trim();
    },

    checkPassword(password) {
        if (password === undefined) {
            throw new Error("Password cannot be empty.");
        }
        if (typeof password !== "string") {
            throw new Error("Password must be a string.");
        }
        password = password.trim();
        if (password.length === 0) {
            throw new Error("Password cannot be an empty string.");
        }
        if (password.length < 12) {
            throw new Error("Password must have at least 12 characters.");
        }

        let upper = false,
            lower = false,
            number = false,
            symbol = false;

        for (let c of password) {
            if (/[0-9]/.test(c)) number = true;
            if (/[a-z]/.test(c)) lower = true;
            if (/[A-Z]/.test(c)) upper = true;
            if (/[^a-zA-Z0-9\s]/.test(c)) symbol = true;
        }

        if (!upper || !lower || !number || !symbol) {
            throw new Error(
                "Password must contain at least one lowercase letter, uppercase letter, number, and symbol."
            );
        }
        return password.trim();
    },

    checkDate(date) {
        if (typeof date !== "string") {
            throw new Error("'date' must be a string in the format mm/dd/yyyy");
        }

        const maxYear = new Date().getFullYear();
        const options = { month: "2-digit", day: "2-digit", year: "numeric" };
        const maxDate = new Date().toLocaleDateString("en-US", options);

        const month = Number(date.substring(0, 2));
        const day = Number(date.substring(3, 5));
        const year = Number(date.substring(6, 10));

        if (date.length !== 10 || isNaN(month) || isNaN(day) || isNaN(year)) {
            throw new Error("'date' must be of the format: mm/dd/yyyy");
        }
        if (date[2] !== "/" || date[5] !== "/") {
            throw new Error("'date' must be of the format: mm/dd/yyyy");
        }

        if (year < 2000 || year > maxYear) {
            throw new Error(`'date' must be between 01/01/2000 - ${maxDate}`);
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

        const currentMonth = Number(maxDate.substring(0, 2));
        const currentDay = Number(maxDate.substring(3, 5));
        const currentYear = Number(maxDate.substring(6, 10));

        if (
            year > currentYear ||
            (year === currentYear && month > currentMonth) ||
            (year === currentYear &&
                month === currentMonth &&
                day > currentDay)
        ) {
            throw new Error(
                `'date' must be on or before the current date: '${maxDate}'`
            );
        }

        return date.trim();
    },

    checkFileName(fileName) {
        if (fileName === undefined || fileName === null) {
            throw new Error("File name must be provided.");
        }
        if (typeof fileName !== "string") {
            throw new Error("File name must be a string.");
        }
        fileName = fileName.trim();
        if (fileName.length === 0) {
            throw new Error("File name cannot be an empty string.");
        }
        if (fileName.startsWith("/") || fileName.startsWith("\\") || fileName.includes("..")) {
            throw new Error(
                "Invalid file name: directory injection and path traversal not allowed."
            );
        }

        const validChars = /^[\p{L}0-9 ._-]+$/u;
        if (!validChars.test(fileName)) {
            throw new Error(
                "File name can only include letters, numbers, spaces, periods, dashes, and underscores."
            );
        }

        if (fileName.endsWith(".")) {
            throw new Error("File name cannot end with a space or period.");
        }

        if (!fileName.includes(".")) {
            throw new Error(
                "File name must include a file extension (i.e. '.pdf', '.doc', etc.)"
            );
        }

        return fileName.trim();
    },

    checkFileType(fileType) {
        const validFileTypes = [
            "image/jpeg",
            "image/png",
            "application/pdf",
            "text/plain",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ];

        if (fileType === undefined) {
            throw new Error("File type cannot be empty.");
        }
        if (typeof fileType !== "string") {
            throw new Error("File type must be a string.");
        }
        fileType = fileType.trim();

        if (!validFileTypes.includes(fileType)) {
            throw new Error(`Unsupported file type: ${fileType}`);
        }

        return fileType.trim();
    },

    fileNameMatchesType(fileName, fileType) {
        const ext = fileName.split(".").pop().toLowerCase();

        const table = {
            "application/pdf": ["pdf"],
            "text/plain": ["txt"],
            "image/png": ["png"],
            "image/jpeg": ["jpg", "jpeg"],
            "application/msword": ["doc"],
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
        };

        const allowed = table[fileType];
        return allowed ? allowed.includes(ext) : false;
    },

    checkApplicationField(key) {
        key = this.checkString(key, "application key");

        if (!["company", "position", "updated_at", "status", "created_at", "interview_date"].includes(key)) {
            throw new Error(`Invalid application field '${key}'.`);
        }

        return key.trim();
    },

    checkApplicationValue(key, value) {
        if (key === "company" || key === "position") {
            value = this.checkString(value, `new ${key} value`);
            if (value.length > 64) {
                throw new Error(`Value for '${key}' must be <= 64 characters.`);
            }
        } else if (key === "created_at" || key === "updated_at") {
            value = this.checkString(value, "Value");
            value = this.checkDate(value);
        } else if (key === "status") {
            value = this.checkString(value, "Value");
            if (!["Offer", "Applied", "Rejected"].includes(value)) {
                throw new Error(
                    "Application status can be: Applied, Offer, or Rejected"
                );
            } else if (key === "interview_date") {
                value = this.checkFutureDate(value);
            }
        } else {
            throw new Error(
                `Invalid key:value pair for an application -> ${key}:${value}`
            );
        }

        return value.trim();
    },

    checkTitleName(title) {
        if (title === undefined) {
            throw new Error("Title cannot be empty.");
        }
        if (typeof title !== "string") {
            throw new Error("Title must be a string.");
        }
        title = title.trim();
        if (title.length < 5 || title.length > 100) {
            throw new Error("Title must be between 5 and 100 characters.");
        }
        return title.trim();
    },

    checkSchool(school) {
        school = this.checkString(school, "School");
        if (school.length > 100) {
            throw new Error("School cannot be greater than 100 characters.");
        }
        return school.trim();
    },

    checkMajor(major) {
        major = this.checkString(major, "Major");
        if (major.length > 100) {
            throw new Error("Major cannot be greater than 100 characters.");
        }
        return major.trim();
    },

    checkLocation(location) {
        location = this.checkString(location, "Location");

        const regex = /^[a-zA-Z0-9 ,.-]+$/;
        if (!regex.test(location)) {
            throw new Error(
                "Location can only include letters, numbers, spaces, commas, periods, and hyphens."
            );
        }

        if (location.length > 100) {
            throw new Error("Location cannot be greater than 100 characters.");
        }

        return location.trim();
    },

    checkGraduationDate(date) {
        if (date === undefined || date === null) {
            throw new Error("Graduation date is required.");
        }
        date = date.trim();
        const gradYear = Number(date);
        const currentYear = new Date().getFullYear();

        if (date.length !== 4) {
            throw new Error("Graduation date must be a 4-digit year.");
        }
        if (gradYear < 1950 || gradYear > currentYear + 10) {
            throw new Error(
                `Graduation year must be between 1950 and ${currentYear + 10}.`
            );
        }
        return date.trim();
    },

    checkBio(bio) {
        bio = this.checkString(bio, "Bio");
        if (bio.length > 500) {
            throw new Error("Bio cannot be greater than 500 characters.");
        }

        const htmlInjection = /<[^>]*>|<\/[^>]*>/;
        if (htmlInjection.test(bio)) {
            throw new Error("Bio cannot contain <script> tags or HTML.");
        }

        return bio.trim();
    },

    checkCompany(company) {
        company = this.checkString(company, "Company");
        if (company.length > 100) {
            throw new Error("Company cannot be greater than 100 characters.");
        }
        return company.trim();
    },

    checkCompanyName(companyName) {
        companyName = this.checkString(companyName, "Company Name");
        if (companyName.length > 100) {
            throw new Error("Company Name cannot be greater than 100 characters.")
        }
        const regex = /^[a-zA-Z0-9 &.,'-]+$/;
        if (!regex.test(companyName)) {
            throw new Error("Company Name can only include letters, numbers, spaces, and the characters & . , ' -");
        }
        return companyName.trim();
    },

    checkIndustry(industry) {
        industry = this.checkString(industry, "Industry");
        if (industry.length > 100) {
            throw new Error("Industry cannot be greater than 100 characters.");
        }
        const regex = /^[a-zA-Z0-9 &.,'-]+$/;
        if (!regex.test(industry)) {
            throw new Error("industry can only include letters, numbers, spaces, and the characters & . , ' -");
        }
        return industry.trim();
    },

    checkDesiredRoles(roles) {
        if (!Array.isArray(roles)) {
            throw new Error("Desired roles must be an array of strings.");
        }

        let final = [];
        for (let role of roles) {
            role = this.checkString(role, "Each desired role");
            if (role.length > 100) {
                throw new Error(
                    "Each desired role cannot be greater than 100 characters."
                );
            }
            final.push(role);
        }

        return final.trim();
    },

    checkInterests(interests) {
        if (!Array.isArray(interests)) {
            throw new Error("Interests must be an array of strings.");
        }

        let final = [];
        for (let interest of interests) {
            interest = this.checkString(interest, "Each interest");
            if (interest.length > 100) {
                throw new Error(
                    "Each interest cannot be greater than 100 characters."
                );
            }
            final.push(interest);
        }

        return final.trim();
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
            throw new Error(`Invalid URL link format for URL: ${link}`)
        }
        if (link.length > 300) {
            throw new Error("A URL link cannot be greater than 300 characters.");
        }
        return link.trim();
    },

    checkLinks(links) {
        if (!Array.isArray(links)) {
            throw new Error("Links must be an array.");
        }

        let final = [];
        const regex =
            /^(https?:\/\/)([\w-]+\.)+[\w-]{2,}(\/[\w\-._~:/?#[\]@!$&'()*+,;=]*)?$/i;

        for (let link of links) {
            if (typeof link !== "object" || link === null) {
                throw new Error(
                    "Each link must be an object with {label, url}."
                );
            }

            let { label, url } = link;

            label = this.checkString(label, "Link label");
            if (label.length > 100) {
                throw new Error(
                    "Label cannot be greater than 100 characters."
                );
            }

            url = this.checkString(url, "Link URL");

            // Auto prepend https:// if it's missing in the URL
            if (!/^https?:\/\//i.test(url)) {
                url = "https://" + url;
            }
            if (!regex.test(url)) {
                throw new Error(`Invalid URL link format for URL: ${url}`);
            }
            if (url.length > 300) {
                throw new Error(
                    "Each URL cannot be greater than 300 characters."
                );
            }

            final.push({ label, url });
        }

        return final.trim();
    },

    checkPhone(phone, id) {
        if (id !== undefined) id = checkId(id.toString());
        if (phone === undefined) {
            throw new Error('Phone cannot be blank.');
        }
        if (typeof phone !== 'string') {
            throw new Error('Phone must be a string.');
        }
        phone = phone.trim();
        if (phone.length === 0) {
            throw new Error('Phone cannot be an empty string.');
        }
        if (phone.length != 12) {
            throw new Error('Phone must be 12 characters long.');
        }
        // Validate format: '###-###-####'
        for (let i = 0; i < phone.length; i++) {
            // Checking for '-' character
            if ((i === 3 || i === 7)) {
                if (!(phone[i] === '-')) {
                    throw new Error('Invalid phone format: ###-###-####');
                }
            } else if (!('0' <= phone[i] && phone[i] <= '9')) {
                throw new Error('Invalid phone format: ###-###-####');
            }
        }
        return phone.trim();
    },

    checkCompany(company) {
        company = this.checkString(company, "Company name");

        // Ensure length requirement: 2 <= length <= 100
        if (company.length < 2) {
            throw new Error("Company name must be at least 2 characters long.");
        }
        if (company.length > 100) {
            throw new Error("Company name cannot exceed 100 characters.");
        }

        // Only allow letters, numbers, spaces, and common punctuation like '.' ',' etc.
        const regex = /^[a-zA-Z0-9 .,&'()-]+$/;
        if (!regex.test(company)) {
            throw new Error(
                "Company name contains invalid characters."
            );
        }

        // Prevent HTML/script injection
        const htmlInjection = /<[^>]*>|<\/[^>]*>/;
        if (htmlInjection.test(company)) {
            throw new Error("Company name cannot contain HTML.");
        }
        return company.trim();
    },

    checkStatus(status) {
        status = this.checkString(status, "Application status");
        if (status !== "Offer" && status !== "Rejected" && status !== "Applied") {
            throw new Error('Invalid application status, must be "Applied", "Offer", or "Rejected".')
        }
        return status.trim();
    },

    checkPosition(position) {
        position = this.checkString(position, "Position title");

        // Ensure length requirement: 2 <= length <= 100
        if (position.length < 2) {
            throw new Error("Position title must be at least 2 characters long.");
        }
        if (position.length > 100) {
            throw new Error("Position title cannot exceed 100 characters.");
        }

        // Allow common job-title characters like letters, numbers, '.' ',' etc.
        const regex = /^[a-zA-Z0-9 .,&'()\-\/]+$/;
        if (!regex.test(position)) {
            throw new Error(
                "Position title contains invalid characters."
            );
        }

        // Prevent HTML/script injection
        const htmlInjection = /<[^>]*>|<\/[^>]*>/;
        if (htmlInjection.test(position)) {
            throw new Error("Position title cannot contain HTML.");
        }

        return position.trim();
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

        return date.trim();
    },
    // yyyy-MM-dd → mm/dd/yyyy
    toMMDDYYYY(dateStr) {
        const [year, month, day] = dateStr.split("-");
        return `${month}/${day}/${year}`;
    },
    // mm/dd/yyyy → yyyy-MM-dd
    toYYYYMMDD(dateStr) {
        const [month, day, year] = dateStr.split("/");
        return `${year}-${month}-${day}`;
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
        return dateTime.trim();
    },

    toDatetimeLocal(dateString) {
        const d = new Date(dateString);

        // Shift UTC → local time
        const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);

        return local.toISOString().slice(0, 16);
    }
};

export default exportedMethods;
