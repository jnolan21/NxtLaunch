import { useEffect, useState } from 'react';
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { v4 as uuid } from 'uuid';
import { dynamo } from '@/config/awsClients';


const client = new DynamoDBClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export default function CreateNewApplication() {

    const [company, setCompany] = useState('');
    const [position, setPosition] = useState('');
    const [status, setStatus] = useState('Applied');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        // Any client-side logic can go here
    }, []);

    const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
        const app_id = uuidv4();
        const created_at = new Date().toISOString();

        const params = {
            TableName: "applications",
            Item: {
            user_id: { S: userId },
            app_id: { S: app_id },
            company: { S: company },
            position: { S: position },
            status: { S: status },
            created_at: { S: created_at },
            updated_at: { S: created_at }
            }
        };

        await client.send(new PutItemCommand(params));
        setSuccess(true);

        setCompany("");
        setPosition("");
        setStatus("Applied");

    } catch (error) {
        console.error("DynamoDB error:", error);
        alert("Failed to submit application.");
        setError(error);
    } 
        setIsLoading(false);
    };



    return (
        <>
            <div>
                <h1>Create New Application Page</h1>
                <p>Here you can create a new application!</p>
            </div>
            <div>
                <form>
                    <label>Company Name:</label>
                    <input type="text" name="company" required />
                    <label>Position:</label>
                    <input type="text" name="position" required />
                    <button type="submit" onClick={handleSubmit}>Create Application</button>
                    {isLoading && <p>Submitting...</p>}
                    {error && <p>Error: {error.message}</p>}
                    {success && <p>Application created successfully!</p>}
                </form>
            </div>
        </>
    );
}