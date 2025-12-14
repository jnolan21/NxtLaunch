"use client";

import { useState, useEffect } from 'react';
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {useParams} from "next/navigation";
import mutations from "@/app/graphql/mutations";
import Image from "next/image";
import useAdminPagination from "./hooks/useAdminPagination";

function AdminPage() {
    const auth = useAuth(); // Get currently logged-in user from AuthContext

    // State for searching "Users" and "Companies" sections
    const [userSearch, setUserSearch] = useState("");
    const [companySearch, setCompanySearch] = useState("");
    const [unverifiedCompanySearch, setUnverifiedCompanySearch] = useState("");

    // State for filtering "Users" by admin or not
    const [userRoleFilter, setUserRoleFilter] = useState("all");

    // Get the profile data for the user being viewed
    const {data: allUsers, loading: usersLoading, error: usersError} = useQuery(queries.GET_ALL_USERS);
    const {data: allCompanies, loading: companiesLoading, error: companiesError} = useQuery(queries.GET_ALL_COMPANIES);

    // GraphQL mutations
    const [makeAdminMutation] = useMutation(mutations.MAKE_ADMIN, {
        refetchQueries: [{query: queries.GET_ALL_USERS}]
    });
    const [deleteUserMutation] = useMutation(mutations.DELETE_USER, {
        refetchQueries: [{query: queries.GET_ALL_USERS}]
    });
    const [deleteCompanyMutation] = useMutation(mutations.DELETE_COMPANY, {
        refetchQueries: [{query: queries.GET_ALL_COMPANIES}]
    });
    const [approveCompanyMutation] = useMutation(mutations.APPROVE_COMPANY, {
        refetchQueries: [{query: queries.GET_ALL_COMPANIES}]
    });


    // Extract the users and companies from the GraphQL query
    const users = allUsers?.users || [];
    const companies = allCompanies?.companies || [];
    console.log("All users:", users);
    console.log("All companies", companies)
    // Get current user
    const user = auth.user;

    // Get the filtered users by SEARCH TERM and FILTER
    let filteredUsers = users.filter(u => u.userId !== user?.userId); // remove current user
    if (userSearch.trim() !== "") {
        const term = userSearch.toLowerCase().trim();
        filteredUsers = filteredUsers.filter(u => u.username.toLowerCase().includes(term) || u.firstName.toLowerCase().includes(term) || u.lastName.toLowerCase().includes(term));
    }
    if (userRoleFilter === 'admins') {
        filteredUsers = filteredUsers.filter(u => u.isAdmin);
    } else if (userRoleFilter === 'users') {
        filteredUsers = filteredUsers.filter(u => !u.isAdmin);
    }
    // Sort the users alphabetically by first name
    filteredUsers = filteredUsers.sort((user1, user2) => 
        user1.firstName.toLowerCase().localeCompare(user2.firstName.toLowerCase())
    );

    // Get the filtered companies by SEARCH TERM (name, email, or industry)
    let filteredCompanies = companies.filter(c => c.isVerified);
    if (companySearch.trim() !== '') {
        const term = companySearch.toLowerCase().trim();
        filteredCompanies = filteredCompanies.filter(c =>
            c.companyName.toLowerCase().includes(term) || c.email.toLowerCase().includes(term) || c.industry.toLowerCase().includes(term)
        );
    }
    // Sort the companies alphabetically by company name
    filteredCompanies = [...filteredCompanies].sort((c1, c2) => 
        c1.companyName.toLowerCase().localeCompare(c2.companyName.toLowerCase())
    );
    // Get all of the unverified companies
    let unverifiedCompanies = companies.filter(c => !c.isVerified);
    if (unverifiedCompanySearch.trim() !== '') {
        const term = unverifiedCompanySearch.toLowerCase().trim();
        unverifiedCompanies = unverifiedCompanies.filter(c =>
            c.companyName.toLowerCase().includes(term) || c.email.toLowerCase().includes(term) || c.industry.toLowerCase().includes(term)
        );
    }
    // Sort the companies alphabetically by company name
    unverifiedCompanies = [...unverifiedCompanies].sort((c1, c2) => 
        c1.companyName.toLowerCase().localeCompare(c2.companyName.toLowerCase())
    );

    // Get the paginated users and companies
    const {currentPageData: userPage, JSX: userPagination} = useAdminPagination({data: filteredUsers});
    const {currentPageData: companyPage, JSX: companyPagination} = useAdminPagination({data: filteredCompanies});
    const {currentPageData: unverifiedPage, JSX: unverifiedPagination} = useAdminPagination({data: unverifiedCompanies});

    if (usersLoading || companiesLoading) {
        return (
            <Image
                className="profile-page max-w-4xl mx-auto p-6 dark:invert"
                src="/loading.gif"
                alt="NxtLaunch Logo"
                width={250}
                height={40}
                priority
            />
        );
    }

    if (usersError || companiesError) {
        return (
            console.log('error', error),
            <p>Error loading your profile.</p>
        );
    }


    // ********************** Delete User Function **********************
    const deleteUser = async (userId, username) => {
        console.log(`Deleting ${userId}...`)
        const confirmDelete = confirm(`Are you sure you want to delete the following user? : @${username}`);
        if (!confirmDelete) return;
        try {
            await deleteUserMutation({
                variables: {userId}
            })
        } catch (e) {
            console.error("Failed to delete user:", e.message);
            alert(e.message);
        }
    }

    // ********************** Approve Company Function **********************
    const approveCompany = async (companyId, companyName) => {
        console.log(`Approving ${companyId}...`)
        const confirmApprove = confirm(`Are you sure you want to approve the following company? : ${companyName}`);
        if (!confirmApprove) return;
        try {
            await approveCompanyMutation({
                variables: {companyId}
            })
        } catch (e) {
            console.error("Failed to approve company:", e.message);
            alert(e.message);
        }
    }

    // ********************** Delete Company Function **********************
    const deleteCompany = async (companyId, companyName, action) => {
        console.log(`Deleting ${companyId}...`)
        const confirmDelete = confirm(`Are you sure you want to ${action} the following company? : ${companyName}`);
        if (!confirmDelete) return;
        try {
            await deleteCompanyMutation({
                variables: {companyId}
            })
        } catch (e) {
            console.error("Failed to delete company:", e.message);
            alert(e.message);
        }
    }

    // ********************** Make Admin Function **********************
    const makeAdmin = async (userId) => {
        console.log(`Making ${userId} an admin...`)
        try {
            await makeAdminMutation({
                variables: {userId}
            });
        } catch (e) {
            console.error("Failed to make admin:", e.message);
            alert(e.message);
        }
    }



    /****************************************************************************************/
    /************************************* ADMIN PAGE ***************************************/
    /****************************************************************************************/
    return (
        <div className="profile-page max-w-7xl mx-auto p-6">

            {/******************************************* HEADER *********************************************/}
            <div className="bg-white shadow-md border rounded-lg p-6 mb-8 flex items-center gap-6">
                
                {/*********************************** MAIN ADMIN PAGE INFO ***********************************/}
                <div className="relative flex-1">

                    <h1 className="text-3xl font-bold mb-4 text-center">Welcome to the Admin Page</h1>
                    <p className="text-gray-600 font-semibold text-center">This page allows you to manage users, companies, and admin requests!</p>
                </div>
            </div>
            

            {/*********************************** Display all users ***********************************/}
            {users && (
            <div className="bg-white shadow-md rounded-lg border p-6 mb-8 overflow-x-auto">
                <h2 className="text-xl font-semibold mb-4">All Users</h2>
                {filteredUsers.length > 1 ? (
                    <span className="text-gray-500 text-sm">{filteredUsers.length} users</span>
                ): (
                    <span className="text-gray-500 text-sm">{filteredUsers.length} user</span>
                )}

                {/* USER SEARCH BAR & FILTER */}
                <div className="flex items-center justify-between mb-4">
                    {/* Search bar */}
                    <input type="text" className="p-2 border rounded-md w-1/2" value={userSearch} placeholder="Search by name, username..."
                        onChange={(e) => setUserSearch(e.target.value)}
                    />

                    {/* Role filter */}
                    <select className="border rounded px-2 py-2" value={userRoleFilter}
                        onChange={(e) => setUserRoleFilter(e.target.value)}
                    >
                        <option value="all">All Users</option>
                        <option value="users">Regular Users</option>
                        <option value="admins">Admins</option>
                    </select>
                </div>

                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-b bg-gray-50 text-left text-sm font-semibold text-gray-700">
                        <th className="p-3">Name</th>
                        <th className="p-3">Username</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Role</th>
                        <th className="p-3 text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {/* SHOW ALL USERS (EXCEPT CURRENT USER) */}
                        {userPage.map(u => (
                            <tr key={u.userId} className="border-b hover:bg-gray-50 transition">
                            <td className="p-3 font-medium">{u.firstName} {u.lastName}</td>
                            <td className="p-3 text-gray-600">@{u.username}</td>
                            <td className="p-3 text-gray-600">{u.email}</td>

                            <td className="p-3">
                                {u.isAdmin ? (
                                    <span className="px-2 py-1 text-xs rounded bg-green-100 text-green-700">Admin</span>
                                ) : (
                                    <span className="px-2 py-1 text-xs rounded bg-gray-100 text-gray-700">User</span>
                                )}
                            </td>

                            <td className="p-3 text-right">
                                <div className="flex justify-end gap-3">
                                    {/* MAKE ADMIN BUTTON */}
                                    {!u.isAdmin && (
                                        <button className="px-1.5 py-1.5 font-medium text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 transition"
                                            onClick={() => makeAdmin(u.userId)}
                                        >Make Admin</button>
                                    )}

                                    {/* DELETE USER BUTTON */}
                                    {!u.isAdmin && (
                                        <button className="px-1.5 py-1.5 font-medium text-sm rounded-md bg-red-600 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 transition"
                                            onClick={() => deleteUser(u.userId, u.username)}
                                        >Delete</button>
                                    )}
                                </div>
                            </td>
                            </tr>
                        ))}

                        {userPage.length === 0 && (
                            <tr>
                                <td colSpan={4} className="p-4 text-center text-gray-500">No users match your search, or no users found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
                {/* SHOW USER PAGINATION CONTROLS */}
                {userPagination}
            </div>
            )}


            {/*********************************** Display all VERIFIED companies ***********************************/}
            {companies && (
            <div className="bg-white shadow-md rounded-lg border p-6 mb-8 overflow-x-auto">
                <h2 className="text-xl font-semibold mb-4">All Verified Companies</h2>
                {filteredCompanies.length > 1 ? (
                    <span className="text-gray-500 text-sm">{filteredCompanies.length} companies</span>
                ): (
                    <span className="text-gray-500 text-sm">{filteredCompanies.length} companies</span>
                )}

                {/* COMPANY SEARCH BAR */}
                <div className="flex items-center justify-between mb-4">
                    {/* Search bar */}
                    <input type="text" className="p-2 border rounded-md w-1/2" value={companySearch} placeholder="Search by name, email, and industry..."
                        onChange={(e) => setCompanySearch(e.target.value)}
                    />
                </div>

                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-b bg-gray-50 text-left text-sm font-semibold text-gray-700">
                        <th className="p-3">Name</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Industry</th>
                        <th className="p-3 text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {/* SHOW ALL COMPANIES */}
                        {companyPage.map(company => (
                            <tr key={company.companyId} className="border-b hover:bg-gray-50 transition">
                            <td className="p-3 font-medium">{company.companyName}</td>
                            <td className="p-3 text-gray-600">{company.email}</td>
                            <td className="p-3 text-gray-600">{company.industry}</td>

                            <td className="p-3 text-right">
                                <div className="flex justify-end gap-3">
                                    {/* DELETE COMPANY BUTTON */}
                                    <button className="px-1.5 py-1.5 font-medium text-sm rounded-md bg-red-600 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 transition"
                                        onClick={() => deleteCompany(company.companyId, company.companyName, 'delete')}
                                    >Delete</button>
                                </div>
                            </td>
                            </tr>
                        ))}

                        {companyPage.length === 0 && (
                            <tr>
                                <td colSpan={4} className="p-4 text-center text-gray-500">There are no approved companies.</td>
                            </tr>
                        )}
                    </tbody>
                    
                </table>
                {/* SHOW COMPANY PAGINATION CONTROLS */}
                {companyPagination}
            </div>
            )}



            {/*********************************** Display all UNVERIFIED companies ***********************************/}
            {companies && (
            <div className="bg-white shadow-md rounded-lg border p-6 mb-8 overflow-x-auto">
                <h2 className="text-xl font-semibold mb-4">All Unverified Companies</h2>
                {unverifiedCompanies.length > 1 ? (
                    <span className="text-gray-500 text-sm">{unverifiedCompanies.length} companies</span>
                ): (
                    <span className="text-gray-500 text-sm">{unverifiedCompanies.length} companies</span>
                )}

                {/* COMPANY SEARCH BAR */}
                <div className="flex items-center justify-between mb-4">
                    {/* Search bar */}
                    <input type="text" className="p-2 border rounded-md w-1/2" value={unverifiedCompanySearch} placeholder="Search by name, email, and industry..."
                        onChange={(e) => setUnverifiedCompanySearch(e.target.value)}
                    />
                </div>

                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-b bg-gray-50 text-left text-sm font-semibold text-gray-700">
                        <th className="p-3">Name</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Industry</th>
                        <th className="p-3 text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {/* SHOW ALL COMPANIES */}
                        {unverifiedPage.map(company => (
                            <tr key={company.companyId} className="border-b hover:bg-gray-50 transition">
                            <td className="p-3 font-medium">{company.companyName}</td>
                            <td className="p-3 text-gray-600">{company.email}</td>
                            <td className="p-3 text-gray-600">{company.industry}</td>

                            <td className="p-3 text-right">
                                <div className="flex justify-end gap-3">
                                    {/* DELETE COMPANY BUTTON */}
                                    <button className="px-1.5 py-1.5 font-medium text-sm rounded-md bg-green-600 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-1 transition"
                                        onClick={() => approveCompany(company.companyId, company.companyName)}
                                    >Approve</button>
                                    {/* DENY COMPANY BUTTON */}
                                    <button className="px-1.5 py-1.5 font-medium text-sm rounded-md bg-red-600 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 transition"
                                        onClick={() => deleteCompany(company.companyId, company.companyName, 'deny')}
                                    >Deny</button>
                                </div>
                            </td>
                            </tr>
                        ))}

                        {unverifiedPage.length === 0 && (
                            <tr>
                                <td colSpan={4} className="p-4 text-center text-gray-500">There are no companies awaiting admin approval.</td>
                            </tr>
                        )}
                    </tbody>
                    
                </table>
                {/* SHOW COMPANY PAGINATION CONTROLS */}
                {unverifiedPagination}
            </div>
            )}

        </div>
    );

}

export default AdminPage;