# Database

The database service runs the official `mcr.microsoft.com/mssql/server:2022-latest` image from the root `docker-compose.yml`. Its data files are persisted in the `sqlserver_data` named volume.

The API creates the `ForFunDb` database and `Products` table on startup. There is intentionally no custom SQL Server Dockerfile or initialization script.

Connect from the host using SQL Server Authentication at `localhost:${MSSQL_PORT:-1433}`, user `sa`, and the password from the root `Secret.env` or `.env` file.
