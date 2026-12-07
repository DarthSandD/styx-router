docker stop styx-router
docker rm styx-router
docker build -t styx-router .
docker run -d --name styx-router -p 20128:20128 --env-file .env -v styx-router-data:/app/data styx-router