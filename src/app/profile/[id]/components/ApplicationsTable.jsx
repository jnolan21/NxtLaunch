import {useState, useEffect, useMemo} from 'react'
import ApplicationTableRow from './ApplicationTableRow';
import helpers from '@/lib/helpers.js'
import {useMutation} from "@apollo/client/react";
import queries from "@/app/graphql/queries";

function ApplicationsTable({user, applications}) {
    // Copy the users applications for local use/modification in this component
    const [localData, setLocalData] = useState([]);
    // Keep track of what the user has entered into the search bar
    const [globalFilter, setGlobalFilter] = useState("");

    // Pagination state management
    const [currentPageNumber, setCurrentPageNumber] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [totalPages, setTotalPages] = useState(1);

    // Sort data state management
    const [sortField, setSortField] = useState("company");
    const [sortAscending, setSortAscending] = useState(true);

    // Update data error state
    const [fieldErrors, setFieldErrors] = useState({});
    const [updateApplicationMutation] = useMutation(queries.UPDATE_APPLICATION);

    // Interview time error state
    const [timeError, setTimeError] = useState("");

    // Copy the data from the user's profile into component's local state on mount or change in data
    useEffect(() => {
        setLocalData(applications);
    }, [applications]);


    // Function to filter the data everytime a user presses a key in the global filter
    const findGlobalSearchMatches = (app, search) => {
        // 1) Return 'true' if search bar is empty
        if (!search) {
            return true;
        }

        // 2) Conver the search input to lower case and trim it
        search = search.toLowerCase().trim();
        const companyName = app.company.toLowerCase() || "";
        const jobTitle = app.position.toLowerCase() || "";
        const createdAt = new Date(app.created_at).toLocaleDateString() || "";
        const updatedAt = new Date(app.updated_at).toLocaleDateString() || "";
        const status = app.status.toLowerCase() || "";

        // 3) Return 'true' if any of the fields of the application contain the search term
        return companyName.includes(search) || jobTitle.includes(search) || createdAt.includes(search) || updatedAt.includes(search) || status.includes(search);
    }


    /* Allow the user to sort by any 'field' and ascending or descending */
    const sortApplications = (apps, field, ascending) => {
        // ascending = true or false
        return [...apps].sort((app1, app2) => {
            // 1) Get each val
            let field1 = app1[field];
            let field2 = app2[field];
            // 2) IF ITS A DATE, account for that
            if (field === "created_at" || field === "updated_at") {
                field1 = new Date(field1);
                field2 = new Date(field2);
                return (ascending) ? (field1 - field2) : (field2 - field1);
            }
            // 3) Sort them depending on ascending/descending alphabetically
            field1 = field1?.toString().toLowerCase() || "";
            field2 = field2?.toString().toLowerCase() || "";
            if (field1 < field2) return (ascending) ? -1 : 1;
            if (field1 > field2) return (ascending) ? 1 : -1;
            return 0;
        })
    }


    // List containing the filtered applications, based on the user's search
    // Only update the filteredData on render when either the data or search term have changed
    const filteredData = useMemo(() => {
        // 1) Filter the data based on the search term
        const filteredApps = localData.filter(app => findGlobalSearchMatches(app, globalFilter));
        // 2) Sort the data based on the user's preference
        return sortApplications(filteredApps, sortField, sortAscending);
    }, [localData, globalFilter, sortField, sortAscending]);


    // Reset the current page number based on changing 'filteredData' from searches
    useEffect(() => {
        // Calculate the page info based on the newly filtered data
        setTotalPages(Math.max(1, Math.ceil(filteredData.length / itemsPerPage)));
        setCurrentPageNumber(filteredData.length === 0 ? 0 : 1);
    }, [filteredData, itemsPerPage]);


    // List which stores the current page applications
    const currentPageData = useMemo(() => {
        if (currentPageNumber === 0) return [];
        const startIndex = (currentPageNumber - 1) * itemsPerPage;
        return filteredData.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredData, currentPageNumber, itemsPerPage]);

    // Change the current page
    const changePage = (event) => {
        event.preventDefault();
        const value = event.target.value;
        if (value === "Next" && currentPageNumber < totalPages) {
            setCurrentPageNumber(currentPageNumber + 1);
        } else if (value === "Next 5" && currentPageNumber + 5 <= totalPages) {
            setCurrentPageNumber(currentPageNumber + 5);
        } else if (value === "Previous" && currentPageNumber > 1) {
            setCurrentPageNumber(currentPageNumber - 1);
        } else if (value === "Previous 5" && currentPageNumber - 5 >= 1) {
            setCurrentPageNumber(currentPageNumber - 5);
        }
    }


    // If the user has no applications
    if (!localData || localData.length === 0) {
        return <p className="text-center mt-4 text-muted fs-5">No applications yet!</p>;
    }


    const updateAppField = async (app, field, newValue) => {
        // 1) Validate the input
        const fieldKey = `${app.appId}_${field}`;
        console.log(newValue)
        try {
            if (field === 'company') newValue = helpers.checkCompany(newValue);
            else if (field === 'position') newValue = helpers.checkPosition(newValue);
            else if (field === 'status') newValue = helpers.checkStatus(newValue);
            else if (field === 'interview_date') {
                console.log("Original interview date value:", newValue);
                newValue = helpers.checkFutureDateAndTime(newValue);
                //newValue = helpers.checkFutureDate(helpers.toMMDDYYYY(newValue));
                //newValue = helpers.toYYYYMMDD(newValue);
            }
            // Clear any errors for this field
            setFieldErrors(prev => ({ ...prev, [fieldKey]: null }));
        } catch (e) {
            console.error(`Error updating application field: ${e.message}`);
            setFieldErrors(prev => ({...prev, [fieldKey]: e.message}));
            return false;
        }

        // 2) Update the UI in preparation of successful call
        setLocalData(prev => prev.map(item =>
            item.appId === app.appId ? { ...item, [field]: newValue } : item
        ));
        // 3) Send backend frequest to submit the change to DynamoDB 'applications' table

        try {
            await updateApplicationMutation({
                variables: {
                    userId: user.userId,
                    appId: app.appId,
                    key: field,
                    value: newValue
                }
            });
            console.log("Application updated!");
            return true;
        } catch (e) {
            console.error("Error updating application:", e);
            // Revert the local data on error
            setLocalData(prev => prev.map(item =>
                item.appId === app.appId ? app : item
            ));
            return false;
        }
    };


    return (
        <div className="bg-white shadow-md border rounded-lg p-6 mb-8">

            <h2 className="text-xl font-semibold mb-4">Applications</h2>

            <div className="flex mb-4 gap-4">
                {/* SORT BY FIELD */}
                <div>
                    <label className="text-sm font-medium">Sort By:</label>
                    <select value={sortField} className="ml-2 border px-2 py-1 rounded"
                        onChange={(e) => setSortField(e.target.value)}
                    >
                        <option value="company">Company</option>
                        <option value="position">Position</option>
                        <option value="created_at">Applied On</option>
                        <option value="updated_at">Updated On</option>
                        <option value="status">Status</option>
                        <option value="interview_date">Interview Date</option>
                    </select>
                </div>

                {/* ASCENDING/DESCENDING SELECTION */}
                <div>
                    <label className="text-sm font-medium">Order:</label>
                    <select value={sortAscending ? "ascending" : "descending"} className="ml-2 border px-2 py-1 rounded"
                        onChange={(e) => setSortAscending(e.target.value === "ascending")}
                    >
                        <option value="ascending">Ascending</option>
                        <option value="descending">Descending</option>
                    </select>
                </div>
            </div>

            {/* Global table search bar */}
            <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md mb-4"
                placeholder="Search by any column..."
                value={globalFilter}
                onChange={e => setGlobalFilter(e.target.value)}
            />
            <p className="text-sm text-gray-500 mb-2">
                Tip: Click a company, position, or status to edit your application.
            </p>
            <div className="overflow-x-auto">
                {/* Table with fixed size columns */}
                <table className="min-w-full border border-gray-200 rounded-lg">
                    {/* Table headers */}
                    <thead className="bg-gray-100 text-gray-700">
                        <tr>
                            <th className="px-4 py-2 text-left">Company</th>
                            <th className="px-4 py-2 text-left">Position</th>
                            <th className="px-4 py-2 text-left">Applied On</th>
                            <th className="px-4 py-2 text-left">Updated On</th>
                            <th className="px-4 py-2 text-left">Status</th>
                            <th className="px-4 py-2 text-left">Interview Date</th>
                        </tr>
                    </thead>

                    {/* Filtered applications data to populate the table */}
                    <tbody>
                        {/* Each app row in the table will display an individual apps information */}
                        
                        <ApplicationTableRow
                            currentPageData={currentPageData}
                            updateAppField={updateAppField}
                            fieldErrors={fieldErrors}
                        />
                    </tbody>
                </table>

                {/* Pagination controls */}
                <div className="flex justify-between items-center mt-4">
                    {/* Left: Pagination buttons */}
                    <div className="flex gap-2">
                        {/*
                        <button onClick={changePage} value="Previous 5" disabled={currentPageNumber <= 5 || totalPages === 0}>
                            « 5
                        </button>
                        */}
                        {currentPageNumber > 1 && (
                        <button onClick={changePage} value="Previous" disabled={currentPageNumber <= 1 || totalPages === 0} className="px-2 py-1 border rounded">
                            Previous
                        </button>
                        )}
                        <span> Page {currentPageNumber} of {totalPages}</span>
                        {currentPageNumber < totalPages && (
                            <button onClick={changePage} value="Next" disabled={currentPageNumber >= totalPages || totalPages === 0} className="px-2 py-1 border rounded">
                                Next
                            </button>
                        )}
                        {/*
                        <button onClick={changePage} value="Next 5" disabled={currentPageNumber + 5 > totalPages || totalPages === 0}>
                            5 »
                        </button>
                        */}
                    </div>

                    {/* Right: Items per page */}
                    <div className="flex gap-2 items-center">
                        <span>Per Page:</span>
                        <select 
                        id="itemsPerPage" 
                        value={itemsPerPage} 
                        onChange={event => setItemsPerPage(Number(event.target.value))} 
                        className="border rounded px-2 py-1"
                        >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ApplicationsTable;