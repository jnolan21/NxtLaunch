Running NxtLaunch
This guide explains how to run NxtLaunch locally in development mode.

Requirements

Before starting, make sure you have:

Docker Desktop installed
https://www.docker.com/products/docker-desktop/

Windows users: Docker must be running in Linux container mode (default).

Environment Variables

Running the Project
From the project root, run:

docker compose up --build

Once running, open your browser and go to:

http://localhost:3000

Alternative: Run Dev Container Manually
If Docker Compose is unavailable, you can run the dev container directly.

Build the dev image
docker build -f Dockerfile.dev -t nxtlaunch-dev .

Run the container
docker run --env-file .env.local -p 3000:3000 nxtlaunch-dev

Then visit:
http://localhost:3000

Notes for TAs

Redis runs automatically via Docker Compose

Stopping the Project
To stop all containers:
Ctrl + C

Or, if using Docker Compose:
docker compose down




***Logins***

**User**
email: alupia@stevens.edu
password: Abcd1234****

Notes:
- Not an admin user, but can be made an admin. 
- Feel free to make your own user as well, if you want it as an admin you will have to login to the admin account already made. This is by design.

**Admin**
email:
alupia2705@gmail.com
password: Abcd1234****

Notes: 
- Admins can not be created, but that admin can make people admins


**Company**
email: alupia2705@gmail.com
password: Abcd1234****

Notes: Feel Free to make your own company!!


Final Notes:
- If your email is not verified on my AWS account, then the email notification will not work, but you should still get a notification inside of the notifications table.
- If there is ever stale data that needs to be clear, you can open a new terminal and run:
  - docker exec -it redis redis-cli
  - flushall



