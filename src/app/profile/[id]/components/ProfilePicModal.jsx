"use client";

// Additional Source: https://reactcommunity.org/react-modal/

import {useState} from 'react'
import ReactModal from 'react-modal'
import {useMutation} from '@apollo/client'
import queries from "@/app/graphql/queries";

// React-modal styling
ReactModal.setAppElement("#root");

function ProfilePicModal(props) {
    const [formErrors, setFormErrors] = useState([]);
    const [file, setFile] = useState(null);
    const [fileErrorMessage, setFileErrorMessage] = useState("");
    const [uploading, setUploading] = useState(false);
    
    // Apollo edit instructor query
    const [editInstructor] = useMutation(queries.EDIT_INSTRUCTOR, {
        update(cache, {data}) {
            if (!data || !data.editInstructor) {
                console.error(`Error: 'editInstructor' useMutation failed, no data returned`);
                return;
            }
            // Get the instructor that was edited
            const updatedInstructor = data.editInstructor;
            cache.modify({
                fields: {
                    instructors(existingInstructors, {readField}) {
                        return existingInstructors.map((ref) => {
                            return (updatedInstructor._id === readField("_id", ref)) ? {...ref, ...updatedInstructor} : ref;
                        });
                    }
                }
            })
        }
    });

    // Handle 'edit' form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        // 1) Validate the form input
        console.log("Form has been submitted!")
        let errors = [];
        let firstName;
        try {
            firstName = helpers.checkString(formData.first_name, 'first name');
            helpers.checkName(firstName, 'first name');
        } catch (e) {
            errors.push(e.message);
        }
        let lastName;
        try {
            lastName = helpers.checkString(formData.last_name, 'last name');
            helpers.checkName(lastName, 'last name');
        } catch (e) {
            errors.push(e.message);
        }
        let department;
        try {
            department = helpers.checkString(formData.department, 'department');
            helpers.checkDepartment(department);
        } catch (e) {
            errors.push(e.message);
        }
        let email;
        try {
            email = helpers.checkEmail(formData.email);
        } catch (e) {
            errors.push(e.message);
        }
        let phone;
        try {
            phone = helpers.checkPhone(formData.phone);
        } catch (e) {
            errors.push(e.message);
        }
        let office;
        try {
            office = helpers.checkString(formData.office, 'office');
            helpers.checkOffice(office);
        } catch (e) {
            errors.push(e.message);
        }
        let dateHired;
        try {
            dateHired = helpers.checkString(formData.date_hired, 'date hired');
            helpers.checkDate(dateHired);
        } catch (e) {
            errors.push(e.message);
        }
        console.log(errors)
        if (errors && errors.length > 0) {
            setFormErrors(errors);
            return;
        }
        console.log("All data was validated for edit!")

        // 2) Call 'editInstructor' query and send the form data
        try {
            console.log(props.instructor._id)
            await editInstructor({
                variables: {
                    id: props.instructor._id,
                    firstName,
                    lastName,
                    department,
                    email,
                    phone,
                    office,
                    date_hired: dateHired
                }
            });
            // Close the modal, since edit was successful
            props.handleClose();
        } catch (e) {
            setFormErrors([e.message]);
            console.error(`Error editing the instructor: ${e.message}`);
        }
    }

    return (
        <ReactModal name="editModal" isOpen={props.isOpen} contentLabel="Edit Instructor">
            <h3>Edit Instructor</h3>

            <form onSubmit={handleSubmit}>
                
                {/* First name */}
                <div className="mb-3">
                    <label>First Name:</label>
                    <input type="text" name="first_name" className="form-control" value={formData.first_name} required
                        onChange={(e) => setFormData({...formData, first_name: e.target.value})} />
                </div>

                {/* Last name */}
                <div className="mb-3">
                    <label>Last Name:</label>
                    <input type="text" name="last_name" className="form-control" value={formData.last_name} required
                        onChange={(e) => setFormData({...formData, last_name: e.target.value})} />
                </div>

                {/* Department */}
                <div className="mb-3">
                    <label>Department:</label>
                    <input type="text" name="department" className="form-control" value={formData.department} required
                        onChange={(e) => setFormData({...formData, department: e.target.value})} />
                </div>

                {/* Email */}
                <div className="mb-3">
                    <label>Email:</label>
                    <input type="email" name="email" className="form-control" value={formData.email} required
                        onChange={(e) => setFormData({...formData, email: e.target.value})} />
                </div>

                {/* Phone */}
                <div className="mb-3">
                    <label>Phone:</label>
                    <input type="text" name="phone" className="form-control" value={formData.phone} required placeholder="###-###-####"
                        onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                </div>
        
                {/* Office */}
                <div className="mb-3">
                    <label>Office:</label>
                    <input type="text" name="office" className="form-control" value={formData.office} required
                        onChange={(e) => setFormData({...formData, office: e.target.value})} />
                </div>
        
                {/* Date hired */}
                <div className="mb-3">
                    <label>Date Hired:</label>
                    <input type="text" name="date_hired" className="form-control" value={formData.date_hired} required
                        onChange={(e) => setFormData({...formData, date_hired: e.target.value})} />
                </div>

                {/* Buttons to submit, or cancel the edit! */}
                <button type="submit">Save</button>
                <button type="button" onClick={props.handleClose}>Cancel</button>

                {/* Display errors */}
                <ul className="mt-4">
                    {formErrors.map((e) => (
                        <li key={e} className="text-danger">{e}</li>
                    ))}
                </ul>

            </form>
        </ReactModal>
    )
}

export default ProfilePicModal