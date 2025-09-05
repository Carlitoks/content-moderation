# Content Moderation Service Boilerplate

This project provides a boilerplate for a content moderation service built with TypeScript and Express. It includes a basic content moderation middleware, a logging setup, and a comprehensive test suite.

## Features

*   **Express.js**: Fast, unopinionated, minimalist web framework for Node.js.
*   **TypeScript**: Strongly typed language that builds on JavaScript, offering improved code quality and maintainability.
*   **Winston**: A versatile logging library for Node.js, configured for console and file logging.
*   **Jest**: A delightful JavaScript Testing Framework with a focus on simplicity.
*   **Supertest**: A library for testing HTTP assertions, making it easy to test Express routes.
*   **Nodemon**: Automatically restarts the node application when file changes are detected.
*   **PNPM**: A fast, disk space efficient package manager.

## Project Structure

```
.
├── src/
│   ├── app.ts             # Main Express application setup
│   ├── logger.ts          # Winston logger configuration
│   └── middleware/
│       └── contentModerator.ts # Basic content moderation middleware
├── tests/
│   └── contentModerator.test.ts # Unit tests for the moderation API
├── package.json           # Project metadata and scripts
├── tsconfig.json          # TypeScript compiler configuration
├── jest.config.js         # Jest test runner configuration
└── README.md              # This file
```

## Getting Started

### Prerequisites

Make sure you have Node.js and pnpm installed on your system.

*   [Node.js](https://nodejs.org/en/download/) (LTS version recommended)
*   [pnpm](https://pnpm.io/installation)

### Installation

1.  Clone this repository:
    ```bash
    git clone <repository-url>
    cd content-moderation
    ```
2.  Install the dependencies:
    ```bash
    pnpm install
    ```

## Available Scripts

In the project directory, you can run:

### `pnpm run dev`

Starts the application in development mode using `nodemon`. It watches for changes in `src` files and automatically restarts the server.
The server will be running on `http://localhost:3000`.

### `pnpm test`

Runs the Jest test suite. This will execute all `.test.ts` files in the `tests` directory.

### `pnpm run build`

Compiles the TypeScript source code (`src/**/*.ts`) into JavaScript (`dist/**/*.js`).

### `pnpm run start`

Starts the application directly using `ts-node` without building first. This is useful for quick local runs.

### `pnpm run serve`

Starts the compiled JavaScript application from the `dist` directory. This is how you would run the application in a production environment after building.

## API Endpoints

### `POST /moderate`

Moderates the provided text content.

*   **Example Usage (cURL)**:
    ```bash
    curl -X POST http://localhost:3000/moderate \
    -H "Content-Type: application/json" \
    -d '{"text": "This is a clean message."}'
    ```
    ```bash
    curl -X POST http://localhost:3000/moderate \
    -H "Content-Type: application/json" \
    -d '{"text": "This message contains badword1."}'
    ```

*   **Request Body**:
    ```json
    {
      "text": "Your content to be moderated."
    }
    ```
*   **Responses**:
    *   `200 OK`: If the content is clean.
        ```json
        {
          "message": "Content is clean and approved."
        }
        ```
    *   `403 Forbidden`: If the content contains prohibited words.
        ```json
        {
          "message": "Content contains prohibited elements.",
          "prohibitedElements": ["badword1", "Phone Number: \"123-456-7890\""]
        }
        ```
    *   `400 Bad Request`: If `text` is missing from the request body.
        ```json
        {
          "message": "Text content is required for moderation."
        }
        ```


### `GET /health`

A basic health check endpoint.

*   **Responses**:
    *   `200 OK`:
        ```json
        {
          "status": "ok"
        }
        ```

## Logging

The application uses `winston` for logging. Logs are output to the console and also saved to:
*   `error.log`: For error-level messages.
*   `combined.log`: For all info-level and above messages.

## Extending the Moderation Logic

The core moderation logic is located in `src/middleware/contentModerator.ts`. You can extend `blacklistedWords` or implement more sophisticated moderation techniques (e.g., using external APIs, machine learning models) within this middleware.
