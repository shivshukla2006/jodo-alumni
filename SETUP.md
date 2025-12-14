# JodoAlumni - Detailed Setup Guide

This guide provides step-by-step instructions to set up the JodoAlumni platform on your local machine.

## Prerequisites

### Required Software

1. **Node.js** (v14 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version` and `npm --version`

2. **PostgreSQL** (v12 or higher)
   - Download from: https://www.postgresql.org/download/
   - Verify installation: `psql --version`

3. **MongoDB** (v4 or higher)
   - Download from: https://www.mongodb.com/try/download/community
   - Verify installation: `mongo --version`

4. **Git**
   - Download from: https://git-scm.com/downloads

## Step 1: PostgreSQL Setup

### Windows

1. Install PostgreSQL from the official website
2. During installation, set a password for the `postgres` user
3. Add PostgreSQL to your PATH

### macOS

```bash
# Using Homebrew
brew install postgresql
brew services start postgresql
```

### Linux

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib

# Start service
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Create Database

```bash
# Access PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE jodoalumni;

# Create user (optional)
CREATE USER jodo_admin WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE jodoalumni TO jodo_admin;

# Exit
\q
```

## Step 2: MongoDB Setup

### Windows

1. Install MongoDB from the official website
2. Create data directory: `C:\data\db`
3. Start MongoDB: `mongod`

### macOS

```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### Linux

```bash
# Ubuntu/Debian
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Verify MongoDB

```bash
# Check if MongoDB is running
mongosh
# or
mongo

# In MongoDB shell
show dbs
exit
```

## Step 3: Razorpay Setup (Optional for Testing)

1. Go to https://razorpay.com/
2. Sign up for an account
3. Navigate to Settings > API Keys
4. Generate API keys (Test mode)
5. Save your `Key ID` and `Key Secret`

## Step 4: Backend Configuration

### Install Dependencies

```bash
cd backend
npm install
```

### Configure Environment Variables

Create `.env` file in the backend directory:

```env
# Server
PORT=5000
NODE_ENV=development

# PostgreSQL
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=jodoalumni
PG_USER=postgres
PG_PASSWORD=your_postgres_password

# MongoDB
MONGODB_URI=mongodb://localhost:27017/jodoalumni

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d

# Encryption
ENCRYPTION_KEY=your_32_character_encryption_key!!

# Razorpay (Optional - use test keys)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### Initialize Database Schema

```bash
# From backend directory
psql -U postgres -d jodoalumni -f scripts/initPostgres.sql
```

### Seed Sample Data

```bash
npm run seed
```

This creates:
- 1 Admin user
- 5 Students
- 5 Alumni (verified)
- Sample mentorships
- Sample job referrals
- Badges
- Interview questions

### Start Backend Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

Backend should now be running on http://localhost:5000

## Step 5: Frontend Configuration

### Install Dependencies

```bash
cd frontend
npm install
```

### Configure Environment Variables

Create `.env` file in the frontend directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### Start Frontend Server

```bash
npm start
```

Frontend should now open automatically at http://localhost:3000

## Step 6: Test the Application

### Login with Sample Accounts

1. **Admin Dashboard**
   - Email: `admin@jodoalumni.com`
   - Password: `password123`
   - Access: Full admin panel

2. **Student Dashboard**
   - Email: `student1@college.edu`
   - Password: `password123`
   - Features: Browse mentors, apply for jobs

3. **Alumni Dashboard**
   - Email: `alumni1@company.com`
   - Password: `password123`
   - Features: Accept mentorship requests, post jobs

### Test Features

1. **Registration**: Create a new student/alumni account
2. **Mentorship**: 
   - Student: Request a mentor
   - Alumni: Accept/reject requests
3. **Jobs**: 
   - Alumni: Create job referral
   - Student: Apply for job
4. **Leaderboard**: View rankings and XP
5. **Chat**: Test real-time messaging (basic implementation)

## Troubleshooting

### PostgreSQL Connection Error

```bash
# Check if PostgreSQL is running
# Windows
pg_ctl status

# macOS/Linux
sudo systemctl status postgresql
```

### MongoDB Connection Error

```bash
# Check if MongoDB is running
# Windows
tasklist | findstr mongod

# macOS/Linux
ps aux | grep mongod
```

### Port Already in Use

```bash
# Kill process on port 5000
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

### Module Not Found Errors

```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### CORS Errors

- Ensure `FRONTEND_URL` in backend .env matches your frontend URL
- Check that backend is running before starting frontend

## Development Tips

### Hot Reload

Both frontend and backend support hot reload:
- Frontend: Changes reflect immediately
- Backend: Using `nodemon` for auto-restart

### Database Reset

```bash
# Reset PostgreSQL
psql -U postgres -d jodoalumni -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
psql -U postgres -d jodoalumni -f scripts/initPostgres.sql
npm run seed

# Reset MongoDB
mongosh jodoalumni --eval "db.dropDatabase()"
```

### View Logs

Backend logs appear in the terminal. For detailed debugging:
```bash
DEBUG=* npm run dev
```

## Production Deployment

### Environment Setup

1. Update environment variables for production
2. Use strong JWT secrets and encryption keys
3. Configure production database URLs
4. Enable HTTPS
5. Set up process manager (PM2)

### Build Frontend

```bash
cd frontend
npm run build
```

### Deploy Backend

```bash
cd backend
npm install --production
npm start
```

### Recommended Hosting

- **Frontend**: Vercel, Netlify, AWS S3
- **Backend**: Heroku, AWS EC2, DigitalOcean
- **Database**: 
  - PostgreSQL: AWS RDS, Heroku Postgres
  - MongoDB: MongoDB Atlas

## Security Checklist

- [ ] Change all default passwords
- [ ] Use strong JWT secrets (32+ characters)
- [ ] Enable HTTPS in production
- [ ] Set up firewall rules
- [ ] Regular database backups
- [ ] Monitor application logs
- [ ] Keep dependencies updated
- [ ] Implement rate limiting
- [ ] Enable database encryption at rest

## Need Help?

- Check the main README.md for detailed feature documentation
- Review the API endpoints section
- Check GitHub issues
- Contact: info@jodoalumni.com

---

**Happy Coding! 🚀**


