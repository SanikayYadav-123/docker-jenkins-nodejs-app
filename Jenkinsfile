
pipeline {
    agent any

    environment {
        DOCKER_HOST_IP = '172.31.31.253'
        APP_DIR = '/home/ec2-user/nodejs-app'
        IMAGE_NAME = 'taskflow-nodejs'
        CONTAINER_NAME = 'taskflow-app'
    }

    stages {

        stage('Git Checkout') {
            steps {
                checkout scm
                echo 'Source code downloaded successfully'
            }
        }

        stage('Copy Code to Docker Host') {
            steps {
                withCredentials([
                    sshUserPrivateKey(
                        credentialsId: 'ansible-ssh-key',
                        keyFileVariable: 'SSH_KEY',
                        usernameVariable: 'SSH_USER'
                    )
                ]) {
                    sh '''
                        ssh -i "$SSH_KEY" \
                        -o StrictHostKeyChecking=no \
                        $SSH_USER@$DOCKER_HOST_IP \
                        "mkdir -p $APP_DIR"

                        tar --exclude=.git -czf - . | \
                        ssh -i "$SSH_KEY" \
                        -o StrictHostKeyChecking=no \
                        $SSH_USER@$DOCKER_HOST_IP \
                        "tar -xzf - -C $APP_DIR"
                    '''
                }
            }
        }

        stage('Build and Deploy') {
            steps {
                withCredentials([
                    sshUserPrivateKey(
                        credentialsId: 'ansible-ssh-key',
                        keyFileVariable: 'SSH_KEY',
                        usernameVariable: 'SSH_USER'
                    )
                ]) {
                    sh '''
                        ssh -i "$SSH_KEY" \
                        -o StrictHostKeyChecking=no \
                        $SSH_USER@$DOCKER_HOST_IP \
                        "cd $APP_DIR &&
                        docker build -t $IMAGE_NAME:$BUILD_NUMBER . &&
                        (docker rm -f $CONTAINER_NAME || true) &&
                        docker run -d --restart unless-stopped \
                        --name $CONTAINER_NAME \
                        -p 3000:3000 \
                        $IMAGE_NAME:$BUILD_NUMBER"
                    '''
                }
            }
        }
    }
}
