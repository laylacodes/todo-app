# To-Do List Application

This is a simple to-do list application with a Node.js backend and a plain JavaScript frontend. The application allows users to create, read, update, and delete to-do items.

## Features

-   Create, Read, Update, and Delete (CRUD) operations for to-do items.
-   A simple web interface to interact with the to-do list.
-   Backend API built with Node.js and Express.
-   Uses an Oracle database for data storage.
-   Connection pooling for efficient database connection management.

## Prerequisites

-   Node.js and npm
-   An Oracle database
-   A `.env` file with the following database credentials:
    ```
    DB_USER=your_db_user
    DB_PASSWORD=your_db_password
    DB_CONNECTION_STRING=your_db_connection_string
    ```

## Setup

1.  Clone the repository.
2.  Install the dependencies:
    ```
    npm install
    ```
3.  Create a `.env` file in the root of the project and add your Oracle database credentials.
4.  Start the server:
    ```
    node server.js
    ```
5.  Open your browser and navigate to `http://localhost:3000`.

## API Endpoints

The following API endpoints are available:

-   `GET /items`: Fetches all to-do items.
-   `POST /insert`: Creates a new to-do item.
    -   Request body: `{ "description": "A new to-do item", "status": "Pending" }`
-   `DELETE /item/:id`: Deletes a to-do item with the specified ID.
-   `PUT /update/:id`: Updates a to-do item with the specified ID.
    -   Request body: `{ "description": "Updated description", "status": "Completed" }`
