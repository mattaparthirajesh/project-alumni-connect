# Alumni Connect Backend API

Flask-based REST API for the Alumni Connect application with MySQL database.

## Features

- **Authentication**: JWT-based authentication with registration and login
- **User Management**: Profile management for students and alumni
- **Connections**: Send, accept, and manage connection requests
- **Messaging**: Real-time messaging between users
- **Events**: Create and manage alumni events
- **Jobs**: Post and search for job opportunities
- **Posts**: Social feed with posts and likes

## Setup Instructions

### 1. Install MySQL

Make sure MySQL is installed and running on your system.

### 2. Create Database

```sql
CREATE DATABASE alumni_connect;
```

### 3. Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Edit `.env` and update:
- `DATABASE_URL`: Your MySQL connection string
- `JWT_SECRET_KEY`: A secure random string

### 5. Initialize Database

The database tables will be created automatically when you run the application for the first time.

### 6. Run the Application

```bash
python app.py
```

The API will be available at `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires JWT)

### Users
- `GET /api/users` - Get all users (with filters)
- `GET /api/users/<id>` - Get user by ID
- `PUT /api/users/profile` - Update current user profile
- `GET /api/users/stats` - Get user statistics

### Connections
- `GET /api/connections` - Get user connections
- `POST /api/connections/send` - Send connection request
- `PUT /api/connections/<id>/accept` - Accept connection
- `PUT /api/connections/<id>/reject` - Reject connection
- `GET /api/connections/pending` - Get pending requests

### Messages
- `GET /api/messages` - Get messages
- `POST /api/messages/send` - Send message
- `PUT /api/messages/<id>/read` - Mark as read
- `GET /api/messages/conversations` - Get all conversations

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create event
- `GET /api/events/<id>` - Get event by ID
- `PUT /api/events/<id>` - Update event
- `DELETE /api/events/<id>` - Delete event

### Jobs
- `GET /api/jobs` - Get all jobs
- `POST /api/jobs` - Post a job
- `GET /api/jobs/<id>` - Get job by ID
- `PUT /api/jobs/<id>` - Update job
- `DELETE /api/jobs/<id>` - Delete job

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create post
- `DELETE /api/posts/<id>` - Delete post
- `POST /api/posts/<id>/like` - Like a post

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Example Requests

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@example.com",
    "password": "password123",
    "full_name": "John Doe",
    "role": "student",
    "major": "Computer Science",
    "graduation_year": 2025
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@example.com",
    "password": "password123"
  }'
```

## Database Schema

The application uses the following main tables:
- `users` - User accounts (students and alumni)
- `connections` - Connection relationships
- `messages` - Direct messages between users
- `events` - Alumni events
- `jobs` - Job postings
- `posts` - Social feed posts

## Development

To run in development mode with auto-reload:

```bash
export FLASK_ENV=development
python app.py
```

## Production Deployment

1. Set `FLASK_ENV=production` in `.env`
2. Use a production WSGI server like Gunicorn:
   ```bash
   pip install gunicorn
   gunicorn -w 4 -b 0.0.0.0:5000 app:app
   ```
3. Set up a reverse proxy with Nginx
4. Use a secure JWT secret key
5. Enable HTTPS

## License

MIT
