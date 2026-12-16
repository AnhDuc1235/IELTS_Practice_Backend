# IELTS Practice Backend

## Note

Necessary before running

```sh
docker compose up --build -d
npx prisma generate
npx prisma db push

npm install cors
npm install dotenv
npm run build
```
run server
```sh
npm run dev
```

## Database demo data

Start the local dependencies and automatically create the Prisma schema and demo IELTS tests ttesst:

```sh
docker compose up --build -d
docker compose logs -f db-seed
```

The seed creates a demo author and sample listening and reading tests, including their parts,
question groups, questions, options, and answers. It can be rerun safely; the demo tests are
recreated while other tests are left untouched.

For a locally installed backend, copy `.env.example` to `.env`, then run:

```sh
npm ci
npx prisma generate
npm run db:push
npm run db:seed
```

## GitHub Actions: CI/CD

The workflow builds the backend on every push and pull request. After a successful build,
a push to the repository's default branch builds the Docker image and publishes
`<Docker Hub username>/ielts-practice-backend:latest`.

Add these repository secrets in **Settings > Secrets and variables > Actions**:

- `DOCKERHUB_USERNAME`: your Docker Hub username
- `DOCKERHUB_TOKEN`: a Docker Hub access token

Publishing the image does not run the application on a server. A deployment environment
must separately provide the backend's runtime environment variables, database, and Redis.


# Route for history test detail

localhost3001/test-history/{TestId}?attemptId=?