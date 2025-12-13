//Since we are on a localhost we have to use this file to simulate calling the lambda function



export const handler = async (event) => {
  console.log("Lambda invoked with event:", event);

  const { userId, type, title, message } = event;

  if (!userId) {
    console.error("Missing userId in event payload");
    return { success: false };
  }

  // 🔥 Hardcoded endpoint for local development
  const GRAPHQL_ENDPOINT = "http://host.docker.internal:3000/api/graphql" || "http://localhost:3000/api/graphql";

  const mutation = `
    mutation CreateNotification($userId: ID!, $type: String!, $title: String!, $message: String!) {
      createNotification(
        userId: $userId
        type: $type
        title: $title
        message: $message
      ) {
        userId
        type
        title
        message
        isRead
        createdAt
      }
    }
  `;

  const variables = {
    userId,
    type,
    title,
    message: message || "",
  };

  try {
    console.log("Sending mutation to GraphQL:", variables);
    console.log("Using endpoint:", GRAPHQL_ENDPOINT);
    const res = await fetch(GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: mutation, variables }),
    });

    const body = await res.json();
    console.log("GraphQL Response:", body);

    if (body.errors) {
      console.error("GraphQL errors:", body.errors);
      return { success: false };
    }

    return { success: true };
  } catch (error) {
    console.error("Lambda Error:", error);
    return { success: false };
  }
};
