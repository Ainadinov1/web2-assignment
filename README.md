# Assignment 1 — Tasks REST API

**Student:** Adilet Ainadinov  
**Group:** SE-2537  
**Last digit of student ID:** 0  
**Variant:** 0 — Tasks

A REST-style JSON API built with native Node.js and no runtime dependencies.
Tasks are stored in `data/tasks.json`.

## Run the project

Requirements: Node.js 22 or newer and npm.

```bash
npm install
npm start
```

Development mode (automatic restart):

```bash
npm run dev
```

The default address is http://localhost:3000. Set `PORT` to use another port.

## API endpoints

Replace `<id>` with an ID returned by the list or create endpoint.

| Method | Endpoint | Action | Example |
| --- | --- | --- | --- |
| GET | / | API info | `curl http://localhost:3000/` |
| GET | /api/tasks | List tasks | `curl http://localhost:3000/api/tasks` |
| GET | /api/tasks/:id | Get one task | `curl http://localhost:3000/api/tasks/<id>` (quote URL after replacing ID) |
| POST | /api/tasks | Create | `curl -X POST http://localhost:3000/api/tasks -H 'Content-Type: application/json' -d '{"title":"Study Node.js","status":"todo"}'` |
| PUT | /api/tasks/:id | Full replacement | `curl -X PUT 'http://localhost:3000/api/tasks/<id>' -H 'Content-Type: application/json' -d '{"title":"Study HTTP","status":"in-progress"}'` |
| PATCH | /api/tasks/:id | Partial update | `curl -X PATCH 'http://localhost:3000/api/tasks/<id>' -H 'Content-Type: application/json' -d '{"status":"done"}'` |
| DELETE | /api/tasks/:id | Delete | `curl -X DELETE 'http://localhost:3000/api/tasks/<id>'` |

Filter example: `curl 'http://localhost:3000/api/tasks?status=TODO'`.
The filter matches the whole status regardless of letter case.

## Task fields

- `title` (required): nonblank string, 1–100 characters.
- `status` (required): todo, in-progress or done.
- `description` (optional): string.
- `dueDate` (optional): valid calendar date in YYYY-MM-DD format.
- `id`, `createdAt`, `updatedAt`: generated and managed by the server.
  Client-provided values for these and unknown fields are ignored.

PUT replaces the editable fields; omitted optional fields are removed.
PATCH only modifies supplied editable fields. Both preserve id and createdAt.
The storage file is created with an empty array if missing.

## Structure

- `server.js`: HTTP server, logging and top-level error handling.
- `router.js`: routes requests by HTTP method and URL path.
- `handlers.js`: CRUD and filtering.
- `storage.js`: asynchronous JSON storage and serialized mutations.
- `validate.js`: field rules and validation.
- `utils.js`: stream body parsing and JSON responses.

All six modules are inside `src/`.

## Postman

Import `postman/assignment1.postman_collection.json` (Collection v2.1).
Start the server and run the collection in order. The POST request saves its
new ID to a collection variable for the following requests. The DELETE request
removes the demo task. The collection also includes filtering and four error cases.

Expected status codes: 200, 201, 204, 400, 404, 405, and 500 for unexpected errors.

## AI usage statement

ChatGPT was used to generate the initial implementation, sample records,
README, Postman collection, and to review and test the API against the assignment
requirements.
