
import {useState, useEffect, useMemo} from 'react'

function useAdminPagination({data = [], perPageOptions = [5, 10, 25, 50]}) {
    // States to manage the page count and logic
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [totalPages, setTotalPages] = useState(1);

    // Whenever the 'data' or 'itemsPerPage' changes, alter total page and current page values
    useEffect(() => {
        async function change() {
            const newTotalPages = Math.max(Math.ceil(data.length / itemsPerPage), 1);
            setTotalPages(newTotalPages);
            // Only update the current page if the one they have is out of range
            if (currentPage > newTotalPages) {
                setCurrentPage(1);
            }
        }
        change();
    }, [data.length, itemsPerPage]);

    // Use 'useMemo' to store the current page data
    const currentPageData = useMemo(() => {
        // 1) Make sure data isn't empty
        if (currentPage === 0) return [];
        // 2) Calculate start and end index in 'data' to slice for this page
        const start = itemsPerPage * (currentPage - 1);
        const end = start + itemsPerPage;
        return data.slice(start, end);
    }, [data, itemsPerPage, currentPage]);

    // Function to get the next page - only get next if it's not the last page
    const nextPage = () => {
        if (currentPage < totalPages) setCurrentPage(page => page + 1);
    }
    // Function to get the previous page - only get next if it's not the first page
    const previousPage = () => {
        if (currentPage > 0) setCurrentPage(page => page - 1);
    }


    // JSX code
    const JSX = (
        <div className="flex justify-between items-center mt-4">
            <div className="flex gap-3 items-center">
                {currentPage > 1 && (
                    <button className="px-3 py-1 border rounded" onClick={previousPage}>Previous</button>
                )}
                <span className="text-sm">Page {currentPage} of {totalPages}</span>
                {currentPage < totalPages && (
                    <button className="px-3 py-1 border rounded" onClick={nextPage}>Next</button>
                )}
            </div>

            <div className="flex gap-2 items-center">
                <span className="text-sm">Per page:</span>
                <select value={itemsPerPage} className="border rounded px-2 py-1"
                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                >
                    {perPageOptions.map(number => (
                        <option key={number} value={number}>{number}</option>
                    ))}
                </select>
            </div>
        </div>
    )

    // Return a tuple {currentPageData, JSX code}
    return {currentPageData, JSX}
}

export default useAdminPagination;