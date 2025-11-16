"use client";

import { useState } from "react";

export default function UploadPage() {
  const [file, setFile] = useState(null); // holds the selected file from input
  const [uploadedKey, setUploadedKey] = useState(""); // store the S3 key of the uploaded file
  const [loading, setLoading] = useState(false);

  // Function to get the signed url
  async function getSignedUrl(userId) {
    // This URL allows the browser to upload directly to S3 securely
    return await fetch("/api/s3/presign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: file.name.replace(/ /g, "_"), // name of file being uploaded (replace all spaces with _)
        fileType: file.type, // MIME type, like 'image/png', etc.
        userId // user ID to organize uploads in S3 bucket
      })
    });
  }

  // Function called when user clicks the 'Upload' button
  async function handleUpload() {
    // Make sure a file is selected!
    if (!file) return alert("Please select a file first!");

    const userId = "testuser123";
    
    try {
      setLoading(true);
      // Step 1) Ask our API for a signed URL from S3
      const res = await getSignedUrl(userId);

      // Get the signed URL and S3 key from the response
      const { url, key } = await res.json();

      // Step 2) Upload the file directly to S3 using the signed URL
      await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file
      });

      // Save the S3 key in state so it can be displayed to the user
      setUploadedKey(key);
      alert("Upload successful! S3 key: " + key);
    } catch (e) {
      console.error("Error:", e);
      alert("Error occured when uploading a file.");
    } finally {
      setLoading(false);
    }
  }

  // Function to handle delete logic
  async function handleDelete() {
    if (!uploadedKey) return alert("No file to delete!");

    try {
      setLoading(true);
      // Ask backend for a signed URL to delete the file
      const res = await fetch("/api/s3/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: uploadedKey }) // send S3 key
      });

      const { url } = await res.json();

      // Call S3 signed URL to delete
      await fetch(url, { method: "DELETE" });

      // Update frontend state
      setFile(null);
      setUploadedKey("");
      alert("File deleted successfully!");
    } catch (e) {
      console.error("Error:", e);
      alert("Error occurred when deleting the file.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 style={{padding: 20, fontSize: '50px'}}>Test page for uploading file</h1>
      <div style={{ padding: 20 }}>
        <h1>Upload a file to S3</h1>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
          style={{border: '2px solid black'}}
        />
        <button onClick={handleUpload} style={{ border: '2px solid black', color: 'blue', marginLeft: 10 }}>
          Upload
        </button>
        {uploadedKey && <p>Uploaded file key: <code>{uploadedKey}</code></p>}
        {uploadedKey && <button onClick={handleDelete} disabled={loading} style={{ border: '2px solid black', color: 'blue', marginLeft: 10 }}>Delete file</button>}
      </div>
    </div>
  );
}
