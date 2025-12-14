# JodoAlumni API Documentation

Complete API reference for the JodoAlumni platform.

## Base URL

```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

Get token by logging in via `/api/auth/login`

---

## Authentication Endpoints

### Register User

```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "role": "student",
  "additionalData": {
    "studentId": "STU2023",
    "graduationYear": 2025,
    "currentYear": 3,
    "branch": "Computer Science"
  }
}
```

**Response:**
```json
{
  "message": "Registration successful",
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "student"
  }
}
```

### Login

```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "student"
  }
}
```

### Get Profile

```http
GET /api/auth/profile
Authorization: Bearer <token>
```

**Response:**
```json
{
  "profile": {
    "id": 1,
    "email": "user@example.com",
    "role": "student",
    "full_name": "John Doe",
    "studentData": {
      "id": 1,
      "student_id": "STU2023",
      "graduation_year": 2025,
      "branch": "Computer Science",
      "xp_points": 150
    }
  }
}
```

### Update Profile

```http
PUT /api/auth/profile
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fullName": "John Updated",
  "phone": "1234567890",
  "roleData": {
    "branch": "Information Technology",
    "bio": "Updated bio"
  }
}
```

---

## Mentorship Endpoints

### Get Available Mentors

```http
GET /api/mentorships/mentors?expertise=Software&company=Google&page=1&limit=10
Authorization: Bearer <token>
```

**Query Parameters:**
- `expertise` (optional): Filter by expertise
- `company` (optional): Filter by company
- `minExperience` (optional): Minimum years of experience
- `page` (optional): Page number (default: 1)
- `limit` (optional): Results per page (default: 10)

**Response:**
```json
{
  "mentors": [
    {
      "id": 1,
      "full_name": "Jane Smith",
      "company": "Google",
      "job_title": "Senior Engineer",
      "expertise": ["Software Development", "System Design"],
      "experience_years": 7,
      "available_slots": 3,
      "xp_points": 850
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
}
```

### Request Mentorship (Student Only)

```http
POST /api/mentorships/request
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "alumniId": 1,
  "message": "I would love to learn about system design from you!"
}
```

**Response:**
```json
{
  "message": "Mentorship request sent successfully",
  "mentorship": {
    "id": 1,
    "student_id": 1,
    "alumni_id": 1,
    "status": "pending",
    "created_at": "2024-01-15T10:00:00Z"
  }
}
```

### Respond to Mentorship (Alumni Only)

```http
POST /api/mentorships/respond
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "mentorshipId": 1,
  "status": "active",
  "responseMessage": "Happy to help you!"
}
```

**Response:**
```json
{
  "message": "Mentorship accepted successfully",
  "mentorship": {
    "id": 1,
    "status": "active",
    "start_date": "2024-01-15T10:30:00Z"
  }
}
```

### Get My Mentorships

```http
GET /api/mentorships/my-mentorships?status=active
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional): Filter by status (pending, active, completed, rejected)

**Response:**
```json
{
  "mentorships": [
    {
      "id": 1,
      "status": "active",
      "alumni_name": "Jane Smith",
      "student_name": "John Doe",
      "sessions_completed": 3,
      "start_date": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Complete Mentorship

```http
POST /api/mentorships/complete
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "mentorshipId": 1,
  "rating": 5,
  "feedback": "Excellent mentor! Learned a lot."
}
```

---

## Payment Endpoints

### Create Payment Order

```http
POST /api/payments/create-order
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "recipientId": 2,
  "amount": 5000,
  "purpose": "Scholarship donation"
}
```

**Response:**
```json
{
  "orderId": "order_xyz123",
  "amount": 500000,
  "currency": "INR",
  "payment": {
    "id": 1,
    "donor_id": 1,
    "recipient_id": 2,
    "amount": 5000,
    "status": "pending"
  }
}
```

### Verify Payment

```http
POST /api/payments/verify
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "orderId": "order_xyz123",
  "paymentId": "pay_abc456",
  "signature": "signature_hash"
}
```

**Response:**
```json
{
  "message": "Payment verified successfully",
  "payment": {
    "id": 1,
    "status": "completed",
    "amount": 5000
  }
}
```

### Get Payment History

```http
GET /api/payments/history?type=sent
Authorization: Bearer <token>
```

**Query Parameters:**
- `type` (optional): Filter by type (all, sent, received)

---

## Gamification Endpoints

### Get Leaderboard

```http
GET /api/gamification/leaderboard?role=student&limit=50
```

**Query Parameters:**
- `role` (optional): Filter by role (all, student, alumni)
- `limit` (optional): Number of results (default: 50)

**Response:**
```json
{
  "leaderboard": [
    {
      "rank": 1,
      "id": 5,
      "full_name": "Top Student",
      "xp_points": 2500,
      "level": 12,
      "role": "student"
    }
  ]
}
```

### Get All Badges

```http
GET /api/gamification/badges
```

**Response:**
```json
{
  "badges": [
    {
      "id": 1,
      "name": "First Mentorship",
      "description": "Complete your first mentorship",
      "xp_reward": 50,
      "rarity": "common"
    }
  ]
}
```

### Get User Badges

```http
GET /api/gamification/my-badges
Authorization: Bearer <token>
```

**Response:**
```json
{
  "badges": [
    {
      "id": 1,
      "name": "First Mentorship",
      "description": "Complete your first mentorship",
      "earned_at": "2024-01-20T10:00:00Z"
    }
  ]
}
```

---

## Job Endpoints

### Get Job Referrals

```http
GET /api/jobs?company=Google&position=Engineer&page=1
Authorization: Bearer <token>
```

**Query Parameters:**
- `company` (optional): Filter by company
- `position` (optional): Filter by position
- `page` (optional): Page number

**Response:**
```json
{
  "jobReferrals": [
    {
      "id": 1,
      "company": "Google",
      "position": "Software Engineer",
      "location": "Bangalore",
      "salary_range": "15-25 LPA",
      "max_referrals": 5,
      "current_applications": 2,
      "alumni_name": "Jane Smith"
    }
  ]
}
```

### Create Job Referral (Alumni Only)

```http
POST /api/jobs/create
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "company": "Google",
  "position": "Software Engineer Intern",
  "jobDescription": "Work on cutting-edge projects",
  "requirements": "Strong DSA, Python/Java",
  "location": "Bangalore",
  "salaryRange": "50k-80k/month",
  "deadline": "2024-03-31",
  "maxReferrals": 5
}
```

### Apply for Job (Student Only)

```http
POST /api/jobs/apply
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "referralId": 1,
  "coverLetter": "I am very interested in this position...",
  "resumeUrl": "https://example.com/resume.pdf"
}
```

### Get My Applications (Student)

```http
GET /api/jobs/my-applications
Authorization: Bearer <token>
```

---

## Admin Endpoints

### Get Dashboard Stats

```http
GET /api/admin/dashboard
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "users": [
    {"role": "student", "count": 500, "active_count": 450},
    {"role": "alumni", "count": 200, "active_count": 180}
  ],
  "mentorships": [
    {"status": "active", "count": 150, "avg_rating": 4.5}
  ],
  "payments": {
    "total_donations": 100,
    "total_amount": 500000,
    "avg_amount": 5000
  }
}
```

### Get All Users

```http
GET /api/admin/users?role=student&search=john&page=1
Authorization: Bearer <admin_token>
```

**Query Parameters:**
- `role` (optional): Filter by role
- `isActive` (optional): Filter by active status
- `search` (optional): Search by name or email
- `page` (optional): Page number
- `limit` (optional): Results per page

### Verify Alumni

```http
POST /api/admin/verify-alumni
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "alumniId": 1,
  "status": "verified",
  "notes": "LinkedIn profile verified"
}
```

### Toggle User Status

```http
PUT /api/admin/users/:userId/toggle-status
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "isActive": false
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Invalid input data"
}
```

### 401 Unauthorized
```json
{
  "error": "No authentication token, access denied"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied. Insufficient permissions.",
  "requiredRoles": ["admin"],
  "userRole": "student"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "details": "Error message"
}
```

---

## Rate Limiting

- **Public endpoints**: 100 requests per 15 minutes
- **Authenticated endpoints**: 1000 requests per 15 minutes
- **Admin endpoints**: Unlimited

## WebSocket Events

### Connection

```javascript
socket.on('connect', () => {
  console.log('Connected to server');
});
```

### Send Message

```javascript
socket.emit('send_message', {
  conversationId: 'user1_user2',
  receiverId: 2,
  message: 'Hello!',
  messageType: 'text'
});
```

### Receive Message

```javascript
socket.on('new_message', (data) => {
  console.log('New message:', data);
});
```

### Video Call

```javascript
// Initiate call
socket.emit('call_user', {
  targetUserId: 2,
  signalData: peerSignal,
  mentorshipId: 1
});

// Receive call
socket.on('incoming_call', (data) => {
  console.log('Incoming call from:', data.from);
});
```

---

## Best Practices

1. **Always include Authorization header** for protected routes
2. **Handle token expiration** - implement refresh token logic
3. **Validate input** on client-side before sending requests
4. **Handle errors gracefully** - show user-friendly messages
5. **Implement retry logic** for failed requests
6. **Use pagination** for large datasets
7. **Cache responses** where appropriate

---

For more information, see the main README.md file.


