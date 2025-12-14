# JodoAlumni - Alumni Management & Mentorship Platform

A comprehensive full-stack web application for connecting students with alumni mentors, facilitating job referrals, gamification, and micro-scholarships.

## 🚀 Features

### User Roles

#### **Students**
- Create and manage profile
- Browse and request mentorship from verified alumni
- Access interview question bank
- Apply for job referrals
- Real-time chat and video calls with mentors
- Earn XP points and badges
- View leaderboard rankings

#### **Alumni**
- Profile verification via LinkedIn/admin
- Mentor up to 5 students (configurable)
- Upload interview questions and resources
- Post job referrals
- Real-time communication with mentees
- Earn badges and certificates
- Donate micro-scholarships to students

#### **Admin**
- Manage users (students, alumni)
- Verify alumni accounts
- Track mentorships and placements
- Monitor fundraising activities
- View comprehensive analytics dashboard
- Manage system-wide badges and rewards

### Core Functionality

- **Authentication**: JWT-based with role-based access control
- **Mentorship System**: Request, approve, and manage mentorship relationships
- **Real-time Communication**: Socket.io powered chat and WebRTC video calls
- **Gamification**: XP points, levels, badges, and leaderboards
- **Job Referral Pipeline**: Alumni can post jobs, students can apply
- **Micro-scholarships**: Razorpay integration for alumni donations
- **Analytics**: Comprehensive dashboards for placements, mentorships, and fundraising

## 🛠️ Technology Stack

### Frontend
- **React.js** - UI library
- **React Router** - Navigation
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client
- **React Icons** - Icon library
- **Framer Motion** - Animations (optional)

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.io** - Real-time bidirectional communication
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Crypto-JS** - AES encryption

### Databases
- **PostgreSQL** - Structured data (users, mentorships, placements)
- **MongoDB** - Unstructured data (chat, logs, events)

### Payment Integration
- **Razorpay** - Payment gateway for donations

### Security
- Role-based access control
- AES encryption for sensitive data
- JWT token authentication
- Helmet.js for HTTP headers
- Input validation

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or higher)
- npm or yarn
- PostgreSQL (v12 or higher)
- MongoDB (v4 or higher)
- Razorpay account (for payment integration)

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd JodoAlumni
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
# Update database credentials, JWT secret, Razorpay keys, etc.
```

### 3. Database Setup

#### PostgreSQL

```bash
# Create database
psql -U postgres
CREATE DATABASE jodoalumni;
\q

# Run schema initialization
psql -U postgres -d jodoalumni -f scripts/initPostgres.sql
```

#### MongoDB

MongoDB will automatically create the database on first connection.

### 4. Seed Sample Data

```bash
# Make sure databases are running
npm run seed
```

This will create sample users:
- **Admin**: admin@jodoalumni.com / password123
- **Student**: student1@college.edu / password123
- **Alumni**: alumni1@company.com / password123

### 5. Start Backend Server

```bash
npm run dev
# Server will start on http://localhost:5000
```

### 6. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with backend URL
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### 7. Start Frontend Server

```bash
npm start
# Application will open at http://localhost:3000
```

## 📁 Project Structure

```
JodoAlumni/
├── backend/
│   ├── config/
│   │   └── database.js           # Database connections
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── mentorshipController.js
│   │   ├── paymentController.js
│   │   ├── gamificationController.js
│   │   ├── jobController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   └── auth.js               # JWT & role-based auth
│   ├── models/
│   │   └── mongoModels.js        # MongoDB schemas
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── mentorshipRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── gamificationRoutes.js
│   │   ├── jobRoutes.js
│   │   └── adminRoutes.js
│   ├── scripts/
│   │   ├── initPostgres.sql      # PostgreSQL schema
│   │   └── seedData.js           # Sample data
│   ├── socket/
│   │   └── socketHandler.js      # Socket.io handlers
│   ├── utils/
│   │   ├── encryption.js         # AES encryption
│   │   └── jwt.js                # JWT utilities
│   ├── package.json
│   └── server.js                 # Entry point
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.js
│   │   ├── context/
│   │   │   ├── AuthContext.js    # Authentication state
│   │   │   └── SocketContext.js  # Socket.io context
│   │   ├── pages/
│   │   │   ├── LandingPage.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── StudentDashboard.js
│   │   │   ├── AlumniDashboard.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── MentorshipPrograms.js
│   │   │   ├── JobReferrals.js
│   │   │   ├── Leaderboard.js
│   │   │   ├── Profile.js
│   │   │   ├── Chat.js
│   │   │   ├── About.js
│   │   │   ├── Contact.js
│   │   │   └── FAQ.js
│   │   ├── utils/
│   │   │   └── api.js            # Axios API client
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Mentorship
- `GET /api/mentorships/mentors` - Get available mentors
- `POST /api/mentorships/request` - Request mentorship (student)
- `POST /api/mentorships/respond` - Respond to request (alumni)
- `GET /api/mentorships/my-mentorships` - Get user's mentorships
- `POST /api/mentorships/complete` - Complete mentorship

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/verify` - Verify payment
- `GET /api/payments/history` - Get payment history
- `GET /api/payments/fundraising-stats` - Get fundraising stats (admin)

### Gamification
- `GET /api/gamification/leaderboard` - Get leaderboard
- `GET /api/gamification/badges` - Get all badges
- `GET /api/gamification/my-badges` - Get user badges
- `POST /api/gamification/award-badge` - Award badge (admin)

### Jobs
- `GET /api/jobs` - Get job referrals
- `POST /api/jobs/create` - Create job referral (alumni)
- `POST /api/jobs/apply` - Apply for job (student)
- `GET /api/jobs/my-applications` - Get applications (student)

### Admin
- `GET /api/admin/dashboard` - Get dashboard stats
- `GET /api/admin/users` - Get all users
- `POST /api/admin/verify-alumni` - Verify alumni
- `GET /api/admin/analytics/placements` - Placement analytics
- `GET /api/admin/analytics/mentorships` - Mentorship analytics

## 🎮 Usage

### For Students

1. **Register** with your college email and create profile
2. **Browse Mentors** on the Mentorship page
3. **Request Mentorship** from available alumni
4. **Connect** via chat or video calls once accepted
5. **Apply** for job referrals posted by alumni
6. **Earn XP** by completing mentorships and activities

### For Alumni

1. **Register** with your details and LinkedIn profile
2. **Wait for Verification** from admin
3. **Accept Mentorship Requests** from students
4. **Post Job Referrals** for your company
5. **Donate** micro-scholarships to deserving students
6. **Earn Badges** for active participation

### For Admins

1. **Login** with admin credentials
2. **Verify Alumni** accounts via LinkedIn
3. **Monitor** mentorships, placements, and fundraising
4. **View Analytics** on the dashboard
5. **Manage Users** and system settings

## 🔒 Security Features

- JWT token-based authentication with expiry
- Role-based access control (RBAC)
- AES encryption for sensitive data
- Password hashing with bcrypt (10 salt rounds)
- Helmet.js for securing HTTP headers
- Input validation and sanitization
- CORS configuration
- SQL injection prevention via parameterized queries
- XSS protection

## 🎨 Design Principles

- **Mobile-first responsive design**
- **Clean and modern UI** with intuitive navigation
- **Professional color scheme** (Primary: Blue, Secondary: Purple, Accent: Orange)
- **Smooth animations** and transitions
- **Accessible** with ARIA labels and semantic HTML
- **Consistent** design patterns across all pages

## 🧪 Testing

### Sample Test Accounts

After running the seed script, you can use these credentials:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@jodoalumni.com | password123 |
| Student | student1@college.edu | password123 |
| Alumni | alumni1@company.com | password123 |

## 📊 Database Schema

### PostgreSQL Tables
- `users` - Core user data
- `students` - Student profiles
- `alumni` - Alumni profiles
- `mentorships` - Mentorship relationships
- `interview_questions` - Question bank
- `job_referrals` - Job postings
- `job_applications` - Student applications
- `badges` - Available badges
- `user_badges` - Earned badges
- `payments` - Donation records
- `placements` - Placement tracking
- `events` - Event management

### MongoDB Collections
- `chatmessages` - Chat history
- `videocalllogs` - Call records
- `activitylogs` - System logs
- `notifications` - User notifications
- `eventdetails` - Event details
- `achievementlogs` - Achievement history
- `analytics` - Time-series analytics

## 🚧 Future Enhancements

- Video interview preparation module
- AI-powered mentor matching
- Mobile app (React Native)
- LinkedIn OAuth integration
- Email notifications
- Advanced analytics with ML insights
- Resource library with searchable documents
- Alumni directory with advanced search
- Event management with virtual events support
- Certification generation for mentors

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Support

For support, email info@jodoalumni.com or join our Slack channel.

## 🙏 Acknowledgments

- React.js team for the amazing frontend library
- Express.js community
- Socket.io for real-time capabilities
- Razorpay for payment integration
- PostgreSQL and MongoDB communities

---

**Built with ❤️ for bridging the gap between students and alumni**


#   J a d o A l u m n i  
 #   J a d o A l u m n i  
 #   R e a c t  
 