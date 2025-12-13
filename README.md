NxtLaunch

NxtLaunch is a platform designed to help students and professionals track their job and internship applications in one place. Many applicants rely on spreadsheets, emails, and various websites to manage their search, which often leads to missed updates or lost information. NxtLaunch brings everything together in a single, organized dashboard.

Users can store important documents, record application statuses, keep track of interviews, and view upcoming deadlines. The platform also includes a job board with verified postings and a discussion hub where people can share their experiences and advice.

Group Members (Transfers)

Jack Nolan
Jennifer Alexander
Elina Rezaeian
Alexander Lupia

Project Technologies

Next.js

Used as the main framework for building the application. It provides server-side rendering for key pages and supports client-side interactivity for the dashboard, discussion hub, and other user features. All routing and API endpoints are handled within Next.js.

Redis

Acts as the in-memory data store for session management and caching. It improves performance when loading repeated data such as job listings or discussion posts.

GraphQL

Provides the API layer between the frontend and backend. GraphQL makes it possible to request only the fields needed by each component, reducing unnecessary data transfer.

Independent Technologies
Docker

Used to containerize the application to ensure consistent environments across development and deployment, especially when working with Redis.

Amazon Web Services (AWS)

DynamoDB
Stores non-file data such as user information, job posts, and discussion threads. It’s a NoSQL database suited for scalable applications.

S3
Used for storing user-uploaded files like resumes, cover letters, and transcripts, along with platform assets.

Lambda
Used for automating background tasks such as sending reminders for upcoming interviews or deadlines.


# 🚀 Running the Project with Docker

This project includes a complete Docker setup for both **development** and **production**.  
With Docker, you do **not** need to install Node.js or any dependencies — everything runs inside containers.

---

## Requirements

Before running the project, install:

- **Docker Desktop**  
  https://www.docker.com/products/docker-desktop/

Windows users must run Docker in **Linux container mode** (this is the default).

---

# 🛠 Development Mode (Hot Reload)

Use this mode while actively working on the project.  
This uses `npm run dev`, enabling automatic reloads when you change code.

### **Build the development image**
```sh

docker compose up --build 

docker build -f Dockerfile.dev -t nxtlaunch-dev .

docker run --env-file .env.local -p 3000:3000 nxtlaunch-dev
```

***Deploy Lambda Function***
Run this in a seperate terminal so the lambda function is active
Unfortunately our code cannot connect to lambda since we are running it inside of docker. If i find a seperate way to do this then will update this
```sh

docker run -p 9000:8080 \
  -e GRAPHQL_URL=http://host.docker.internal:3000/api/graphql \
  local-lambda
```
### **Build the production image**
```sh
docker build -f Dockerfile -t nxtlaunch .

docker run -p 3000:3000 nxtlaunch
```
