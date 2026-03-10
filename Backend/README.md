# Shopping Monolithic Backend - Beginner Guide

This README explains:

- Why this codebase is a monolith
- What each folder does
- How a request moves through the backend
- How to build this architecture from scratch
- How to slowly move it toward microservices

## 1. What This Project Is

This project is a Node.js + Express + MongoDB backend for a shopping application.
It is organized in domain modules (Customer, Products, Shopping), but all modules run inside one server process.

That is why it is called a monolithic backend.

## 2. Why It Is Monolithic

It is monolithic because:

1. One server process handles all domains.
2. One app entrypoint (`src/index.js`) starts everything.
3. One Express app wires all routes (`src/express-app.js`).
4. One shared database connection is used by all modules.
5. Cross-domain logic can call other services directly in code (in-memory calls), not over the network.

In short: all parts are tightly packaged and deployed together.

## 3. Folder-by-Folder Intuition

### `src/index.js`

- Application entrypoint.
- Starts the server.
- Connects database.
- Boots Express app.

Think: "main switch that turns the backend on."

### `src/express-app.js`

- Registers middlewares (JSON parsing, CORS, static files).
- Attaches route modules (`customer`, `products`, `shopping`).
- Attaches global error handler.

Think: "wiring board for HTTP behavior."

### `src/api/`

- Route handlers and endpoint definitions.
- Reads request input (`req.body`, `req.params`, `req.user`).
- Calls service methods.
- Returns response.

Think: "controller layer / waiter taking orders."

### `src/api/middlewares/`

- Request interceptors, like auth verification.

Think: "security checkpoint before entering protected routes."

### `src/services/`

- Business logic.
- Validations and workflow orchestration.
- Uses repositories and utilities.

Think: "brain of each domain."

### `src/database/models/`

- Mongoose schemas and models (`Customer`, `Product`, `Order`, `Address`).
- Defines data shape and relationships.

Think: "blueprints for stored data."

### `src/database/repository/`

- Database operations only.
- Save, find, update, delete queries.

Think: "data access layer / translator between business logic and DB."

### `src/database/connection.js`

- Opens MongoDB connection using config.

Think: "database cable setup."

### `src/config/`

- Loads environment variables and exports app config.

Think: "runtime settings center."

### `src/utils/`

- Shared helper functions (JWT, password hashing, formatting, app errors).

Think: "toolbox used by multiple layers."

### `.env.dev`

- Local development secrets/config values.
- Includes `PORT`, `MONGODB_URI`, and `APP_SECRET`.

Think: "local machine settings file."

## 4. Request Flow (How Calls Are Processed)

Example: `POST /customer/signup`

1. Request reaches route in `src/api/customer.js`.
2. API layer extracts input and calls `CustomerService.SignUp(...)`.
3. Service applies business logic:
   - create salt
   - hash password
   - check existing user
   - generate JWT
4. Service calls repository methods.
5. Repository executes Mongoose operations via models.
6. Result bubbles back: repository -> service -> api -> client response.

If any error happens, it bubbles to the global error handler middleware.

## 5. Thought Process to Build This From Scratch

Use this order to avoid confusion.

1. Initialize project and dependencies
   - Express, Mongoose, dotenv, bcrypt, JWT, CORS.
2. Setup environment config
   - Create `.env.dev`, `src/config/index.js`.
3. Setup DB connection
   - `src/database/connection.js`.
4. Create one domain model first
   - Start with `Customer` schema.
5. Create repository methods
   - CRUD/find methods for that model.
6. Create utility helpers
   - password hash, token generation, response formatter.
7. Create service methods
   - SignUp, SignIn, profile logic.
8. Create API routes
   - Map endpoints to service methods.
9. Wire app and start server
   - `src/express-app.js` and `src/index.js`.
10. Test with Postman

- Signup, login, protected routes.

11. Repeat same pattern for Products and Shopping.

Key rule: keep layers separate.

- API should not contain DB query code.
- Repository should not contain HTTP logic.
- Service should hold business rules.

## 6. How Minor Changes Lead to Microservices

You do not rewrite everything. You split gradually.

### Current monolith style

- Shopping service can call customer service class directly in the same process.
- Shared DB and shared deployment.

### Microservice style

1. Split domains into separate apps:
   - `customer-service` (port 8001)
   - `products-service` (port 8002)
   - `shopping-service` (port 8003)
2. Give each service its own database/schema ownership.
3. Replace in-memory direct calls with HTTP/event calls.
4. Deploy services independently.
5. Optionally add API Gateway for one public entrypoint.

So the "minor" conceptual change is:

- from direct function calls -> to network calls
- from shared DB -> to service-owned data
- from one deployment unit -> to many deployment units

## 7. Practical Beginner Migration Plan

1. Keep existing monolith stable.
2. Extract Products first (lowest coupling in many projects).
3. Run Products as separate service on a new port.
4. Update monolith/other services to call it via HTTP.
5. Extract Customer next.
6. Extract Shopping last (often highest cross-domain orchestration).
7. Add API Gateway when multiple services are stable.

## 8. Running Locally

1. Ensure MongoDB is running locally.
2. Ensure `.env.dev` has valid values:
   - `MONGODB_URI=mongodb://localhost:27017/amazon_demo`
   - `PORT=8001`
3. Install dependencies:
   - `npm install`
4. Start server:
   - `npm start`

If you use Postman collection variables (`CUSTOMER_BASE`, `PRODUCTS_BASE`, `SHOPPING_BASE`) for this monolith phase, set all to:

- `http://localhost:8001`

## 9. Architecture Summary

Monolith in this project means:

- one codebase
- one runtime process
- one shared infra footprint

Microservices mean:

- multiple focused codebases/processes
- explicit service-to-service communication
- independent deployment and scaling

Both are valid. Monolith is usually better to start; microservices are usually better when scale, team size, or independent deployments demand it.
