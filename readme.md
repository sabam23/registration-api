# Registration App Backend

A simple backend API for user registration built with **Express.js** and **PostgreSQL**, orchestrated via **Docker Compose**.

---

## Features

- User registration with username, password, and email
- Fetch all users
- Fetch single user by ID
- Update user by ID
- Delete user by ID
- Fully containerized—no local installation needed except Docker

---

## Tech Stack

- **Backend:** Express.js (Node.js)
- **Database:** PostgreSQL
- **Containerization:** Docker, Docker Compose

---

## Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)
- (Optional) [DBeaver](https://dbeaver.io/) or any other PostgreSQL client

---

### Clone the Repository

```bash
git clone https://github.com/yourusername/registration-app.git
cd registration-app
```

### Run The project
```
docker-compose up --build
```

### API Reference 
```
POST /users/register

Body:
{
  "username": "exampleuser",
  "password": "yourpassword",
  "email": "user@example.com"
}
```

```
GET /users
```

```
GET /users/:id
```

```
PUT /users/:id
```

```
DELETE /users/:id
```

## DB Access 
| Host      | Port | Database | User   | Password   |
| --------- | ---- | -------- | ------ | ---------- |
| localhost | 5432 | mydb     | myuser | mypassword |


