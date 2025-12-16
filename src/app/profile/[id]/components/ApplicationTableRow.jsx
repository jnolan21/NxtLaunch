import { useState } from "react";
import styles from "./styling.module.css";
import helpers from "@/lib/helpers";
import Link from "next/link";


function ApplicationTableRow({ currentPageData, updateAppField, fieldErrors }) {
  const [editingDict, setEditingDict] = useState({});
  const [hoveringDict, setHoveringDict] = useState({});
  const [inputValues, setInputValues] = useState({});

  console.log(`currentPageData: `);
  console.log(currentPageData);

  const generateCellContent = (app, col) => {
    const key = `${app.appId}_${col.key}`;
    const value = col.value;
    const isEditing = editingDict[key] ?? false;
    const isHovering = hoveringDict[key] ?? false;
    const isListingLocked = app.listingId && (col.key === "company" || col.key === "position");
    // If the column is either 'updated_at' or 'created_at' don't let the user edit them
    //user can click on company and view company profile or on position to view the listing  
    if (isListingLocked) {
        const href =
          col.key === "company"
            ? `/companyProfile/${app.companyId}`
            : `/applications/components/listings/${app.listingId}`;

        const title =
          col.key === "company"
            ? "View company profile"
            : "View job listing";

        return (
          <td
            key={key}
            className="px-4 py-2 border border-gray-200 text-blue-600 hover:underline"
            title={title}
          >
            <Link href={href}>
              {value}
            </Link>
          </td>
        );
      }


if (col.editable === false) {
  return (
    <td
      key={key}
      className="px-4 py-2 border border-gray-200 text-gray-600"
    >
      {value}
    </td>
  );
}


    // Output to display if the user is editing vs. not editing the cell
    return (
      <td
        key={key}
        className="relative px-4 py-2 border border-gray-200"
        onMouseEnter={() =>
          setHoveringDict((prev) => ({ ...prev, [key]: true }))
        }
        onMouseLeave={() =>
          setHoveringDict((prev) => ({ ...prev, [key]: false }))
        }
      >
        {/* DISPLAY THE FOLLOWING WHEN USER IS EDITING THE CELL */}
        {isEditing ? (
          <div className={styles.editingContainer}>
            <input
              className={styles.editInput}
              value={inputValues[key] ?? value}
              autoFocus
              onChange={(e) =>
                setInputValues((prev) => ({ ...prev, [key]: e.target.value }))
              }
            />

            <div className={styles.editButtons}>
              <button
                className={styles.saveButton}
                onClick={async () => {
                  const validUpdate = await updateAppField(
                    app,
                    col.key,
                    inputValues[key] ?? value
                  );
                  if (validUpdate)
                    setEditingDict((prev) => ({ ...prev, [key]: false }));
                }}
              >
                Save
              </button>

              <button
                className={styles.cancelButton}
                onClick={() =>
                  setEditingDict((prev) => ({ ...prev, [key]: false }))
                }
              >
                Cancel
              </button>
            </div>
            {fieldErrors[key] && (
              <p className="text-red-600 text-xs mt-1">{fieldErrors[key]}</p>
            )}
          </div>
        ) : (
          <div
            className={`${styles.editableCell} ${
              isHovering ? styles.editableCellHover : ""
            }`}
            onClick={() => setEditingDict((prev) => ({ ...prev, [key]: true }))}
          >
            <span className={styles.cellText}>{value}</span>
          </div>
        )}
      </td>
    );
  };

  return (
    <>
      {currentPageData.map((app) => {
        const columns = [
          { key: "company", value: app.company },
          { key: "position", value: app.position },
          {
            key: "created_at",
            value: new Date(app.created_at).toLocaleDateString(),
            editable: false,
          },
          {
            key: "updated_at",
            value: new Date(app.updated_at).toLocaleDateString(),
            editable: false,
          },
        ];

        return (
          <tr key={app.appId} className="hover:bg-gray-50">
            {/* Map each columns to it's own cell with the row */}
            
            {columns.map((col) => generateCellContent(app, col))}

            {/* 'status' cell content */}
            <td className="px-4 py-2 border border-gray-200">
              <select
                value={app.status}
                onChange={(event) =>
                  updateAppField(app, "status", event.target.value)
                }
                className={`border rounded px-2 py-1 font-medium
                                            ${
                                              app.status === "Offer"
                                                ? "text-green-600"
                                                : ""
                                            }
                                            ${
                                              app.status === "Rejected"
                                                ? "text-red-600"
                                                : ""
                                            }
                                            ${
                                              app.status === "Applied"
                                                ? "text-blue-600"
                                                : ""
                                            }`}
              >
                <option value="Applied">APPLIED</option>
                <option value="Offer">OFFER</option>
                <option value="Rejected">REJECTED</option>
              </select>
            </td>
            {/* 'interview_date' cell content */}
            <td className="px-4 py-2 border border-gray-200">
              <input
                type="datetime-local"
                value={
                  app.interview_date
                    ? helpers.toDatetimeLocal(app.interview_date)
                    : ""
                }
                onChange={(e) =>
                  updateAppField(app, "interview_date", e.target.value)
                }
                className="border rounded px-2 py-1 w-full"
              />

              {fieldErrors[`${app.appId}_interview_date`] && (
                <p className="text-red-600 text-xs mt-1">
                    Interview Time must be in the future.
                </p>
              )}
            </td>
          </tr>
       );
      })}
    </>
   
  );
}

export default ApplicationTableRow;
