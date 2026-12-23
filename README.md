# Automated Node.js Application Deployment Using Jenkins, Docker and AWS EC2

## 1. Project Overview

This project demonstrates the automated deployment of a Node.js application using Jenkins CI/CD, Docker, GitHub, and AWS EC2.

The main objective is to automate the application deployment process. Jenkins fetches the application source code from GitHub, establishes an SSH connection to the Application Server, transfers the project files, builds a Docker image, and deploys the application inside a Docker container.

## 2. Technologies Used

- AWS EC2
- Ubuntu Linux
- Amazon Linux 2023
- Jenkins
- Docker
- Node.js
- Git and GitHub
- SSH

## 3. AWS Infrastructure Setup

First, we launched three EC2 instances in AWS.

| Instance Name | Operating System | Purpose |
|---|---|---|
| Jenkins-Server | Ubuntu | Runs Jenkins and executes the CI/CD pipeline |
| Docker-Host | Amazon Linux | Additional server in the project infrastructure |
| Application-Server | Amazon Linux 2023 | Hosts Docker and runs the Node.js application |

All three instances were launched and verified in the AWS EC2 console.

### Screenshot 1: Three EC2 Instances

![Three EC2 Instances](screenshots/three-ec2.png)

## 4. SSH Connectivity Between Jenkins and Application Server

After launching the instances, we connected to the Jenkins Server using SSH.

The `LinuxServer.pem` private key was available on the Jenkins Server. We used this key to establish an SSH connection from Jenkins Server to Application Server.

Command used:

```bash
ssh -i ~/LinuxServer.pem ec2-user@172.31.6.5
```

Here:
- `-i` specifies the private key file.
- `LinuxServer.pem` is the SSH private key.
- `ec2-user` is the Amazon Linux username.
- `172.31.6.5` is the private IP of the Application Server.

We successfully established SSH connectivity between both servers.

We also verified remote Docker command execution through SSH:

```bash
ssh -i ~/LinuxServer.pem ec2-user@172.31.6.5 "docker ps"
```

### Screenshot 2: SSH Connectivity

![SSH Connectivity](screenshots/ssh.png)

## 5. Docker Installation on Application Server

After verifying SSH connectivity, we logged in to the Application Server through the Jenkins Server.

We installed Docker on the Application Server and configured the Docker service to start automatically.

We verified the Docker installation using:

```bash
docker --version
```

We checked the Docker service status using:

```bash
sudo systemctl status docker
```

We also verified Docker container access using:

```bash
docker ps
```

Docker was successfully installed and running on the Application Server.

### Screenshot 3: Docker Installation and Status

![Docker Installation](screenshots/dk-install.png)

## 6. GitHub Repository Setup

We created and maintained the Node.js application project in GitHub.

GitHub Repository:

[Docker Jenkins Node.js Application](https://github.com/SanikayYadav-123/docker-jenkins-nodejs-app)

The repository contains the following files:

| File | Purpose |
|---|---|
| `app.js` | Main Node.js application |
| `package.json` | Contains project dependencies and application information |
| `Dockerfile` | Instructions to build the Docker image |
| `Jenkinsfile` | Defines the Jenkins CI/CD pipeline |
| `README.md` | Project documentation |

## 7. Jenkins Pipeline Configuration

After preparing the GitHub repository, we logged in to the Jenkins dashboard.

### Step 1: Create a New Jenkins Item

- Opened the Jenkins dashboard.
- Clicked on **New Item**.
- Entered the pipeline name: `NodeJS-Docker-CI-CD`.
- Selected **Pipeline** as the project type.
- Clicked OK.

### Step 2: Configure GitHub Repository

Inside the pipeline configuration:

- Selected **Pipeline script from SCM**.
- Selected **Git** as the source control management system.
- Added the GitHub repository URL.
- Configured the branch as `*/main`.
- Set the script path to `Jenkinsfile`.

This allows Jenkins to retrieve the pipeline definition and application source code from GitHub.

### Step 3: Configure Jenkins SSH Credentials

We configured SSH credentials in Jenkins to allow the pipeline to connect to the Application Server.

Credential configuration:

- Kind: SSH Username with private key
- Username: `ec2-user`
- Private key: `LinuxServer.pem`
- Credential ID: `ansible-ssh-key`

The pipeline uses these stored credentials through Jenkins' `withCredentials` functionality.

This allows Jenkins to securely authenticate with the Application Server without manually entering the SSH key during deployment.

## 8. Jenkins CI/CD Pipeline Execution

After completing the configuration, we executed the pipeline using **Build Now**.

Our Jenkins pipeline contains three main stages.

### Stage 1: Git Checkout

- Jenkins connects to the GitHub repository.
- Retrieves the latest application source code.
- Checks out the configured `main` branch.

### Stage 2: Copy Code to Docker Host

- Jenkins uses the configured SSH credentials.
- Establishes an SSH connection to the Application Server.
- Creates the application directory:

```bash
/home/ec2-user/nodejs-app
```

- Transfers the application files from the Jenkins workspace to the Application Server using `tar` over SSH.

### Stage 3: Build and Deploy

Jenkins connects to the Application Server and executes the deployment commands.

**Build Docker Image:**

```bash
docker build -t taskflow-nodejs:$BUILD_NUMBER .
```

**Remove Previous Container:**

```bash
docker rm -f taskflow-app
```

The pipeline allows the first deployment to continue even if the container does not already exist.

**Run New Container:**

```bash
docker run -d --restart unless-stopped \
--name taskflow-app \
-p 3000:3000 \
taskflow-nodejs:$BUILD_NUMBER
```

This command:
- Runs the container in detached mode.
- Configures automatic restart.
- Assigns the container name `taskflow-app`.
- Maps port 3000 of the host to port 3000 of the container.

## 9. Successful Jenkins Pipeline Execution

After executing the pipeline, all three stages completed successfully.

### Screenshot 4: Jenkins Stage View

![Jenkins Stage View](screenshots/stage-view.png)

### Screenshot 5: Successful Console Output

The Jenkins console output confirms successful Docker image creation and container deployment.

![Successful Jenkins Build](screenshots/console-output.png)

## 10. Docker Container Verification

After successful deployment, we connected to the Application Server and verified the running container.

Command:

```bash
docker ps
```

The output showed the running container:

- Container Name: `taskflow-app`
- Image Name: `taskflow-nodejs`
- Port Mapping: `3000:3000`

We also verified the container logs using:

```bash
docker logs taskflow-app
```

### Screenshot 6: Running Docker Container

![Running Container](screenshots/docker-container.png)

## 11. Final Application Access

After successful deployment, the Node.js application can be accessed through a web browser using the Application Server's public IP address.

Application URL:

```text
http://<APPLICATION-SERVER-PUBLIC-IP>:3000
```

### Screenshot 7: Application Output

![Node.js Application](screenshots/app-deploy.png)

## 12. Project Workflow

The complete deployment process is:

```text
       AWS EC2 Infrastructure
                 |
       Three EC2 Instances
                 |
          Jenkins Server
                 |
       SSH Connectivity Check
                 |
        Application Server
                 |
          Install Docker
                 |
       Configure Jenkins Job
                 |
        Connect GitHub Repo
                 |
        Configure SSH Key
                 |
          Build Pipeline
                 |
           Git Checkout
                 |
          Copy Application
                 |
         Build Docker Image
                 |
         Run Docker Container
                 |
       Successful Deployment
                 |
        Access Application
           on Port 3000
```

## 13. Key Learnings

Through this project, I gained practical experience in:

- Launching and configuring AWS EC2 instances.
- Connecting Linux servers using SSH.
- Managing SSH private keys and Jenkins credentials.
- Installing and managing Docker services.
- Creating Docker images and running containers.
- Integrating GitHub with Jenkins.
- Creating and executing Jenkins declarative pipelines.
- Automating application deployment using SSH.
- Deploying a Node.js application inside a Docker container.

## 14. Conclusion

Successfully implemented an automated CI/CD pipeline for a Node.js application using Jenkins, Docker, GitHub, and AWS EC2.

Jenkins automates the complete deployment workflow, starting from fetching the source code from GitHub to building the Docker image and running the application container on the Application Server.

This project provided practical hands-on experience with AWS infrastructure, Linux administration, Docker containerization, Jenkins pipeline automation, and CI/CD concepts.