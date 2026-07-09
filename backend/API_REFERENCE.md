# Talk2School API Reference - Better Auth Version

## Base URL
```
Development: http://localhost:5000
Production: https://your-domain.com
```

## Authentication
All authenticated endpoints require a session token from Better Auth in the headers or cookies.

---

## 🏫 School Admin Endpoints

### Register New School
```http
POST /api/v2/school/register
Content-Type: application/json

{
  "schoolName": "Green Valley School",
  "email": "admin@greenvalley.edu",
  "phoneNumber": "+1234567890",
  "password": "SecurePass123!",
  "description": "A premier educational institution"
}
```

**Response:**
```json
{
  "success": true,
  "message": "School registered successfully",
  "user": {
    "id": "uuid",
    "email": "admin@greenvalley.edu",
    "name": "Green Valley School",
    "schoolId": "uuid"
  }
}
```

### School Login
```http
POST /api/v2/school/login
Content-Type: application/json

{
  "email": "admin@greenvalley.edu",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "admin@greenvalley.edu",
    "name": "Green Valley School",
    "role": "school_admin",
    "schoolId": "uuid",
    "school": {
      "id": "uuid",
      "name": "Green Valley School",
      "email": "admin@greenvalley.edu",
      "phone": "+1234567890"
    }
  },
  "session": {
    "token": "session_token",
    "expiresAt": "2024-12-31T23:59:59Z"
  }
}
```

### Get Current User Profile
```http
GET /api/v2/school/me
Authorization: Bearer {session_token}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "admin@greenvalley.edu",
    "name": "Green Valley School",
    "role": "school_admin",
    "schoolId": "uuid",
    "phone": "+1234567890",
    "status": "active",
    "school": {
      "id": "uuid",
      "name": "Green Valley School"
    }
  }
}
```

---

## 👨‍🏫 Teacher Endpoints

### Get School Classes (Before Signup)
```http
GET /api/v2/teacher/school/{schoolId}/classes
```

**Response:**
```json
{
  "success": true,
  "schoolId": "uuid",
  "schoolName": "Green Valley School",
  "classes": [
    {
      "id": "uuid",
      "name": "Grade 1",
      "code": "G1",
      "sections": [
        { "id": "uuid", "name": "Section A" },
        { "id": "uuid", "name": "Section B" }
      ]
    }
  ]
}
```

### Teacher Signup
```http
POST /api/v2/teacher/signup
Content-Type: application/json

{
  "email": "teacher@school.edu",
  "accessCode": "TEACH123",
  "schoolKey": "school-uuid",
  "classId": "class-uuid",
  "sectionId": "section-uuid",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Teacher registration successful",
  "user": {
    "id": "uuid",
    "email": "teacher@school.edu",
    "role": "teacher"
  }
}
```

### Teacher Login
```http
POST /api/v2/teacher/login
Content-Type: application/json

{
  "email": "teacher@school.edu",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "teacher": {
    "id": "uuid",
    "email": "teacher@school.edu",
    "name": "John Doe",
    "role": "teacher",
    "schoolId": "uuid",
    "school": {
      "name": "Green Valley School"
    }
  },
  "session": {
    "token": "session_token"
  }
}
```

---

## 👨‍👩‍👧 Parent Endpoints

### Get School Classes (Before Signup)
```http
GET /api/v2/parent/school/{schoolId}/classes
```

**Response:** Same as teacher endpoint

### Parent Signup
```http
POST /api/v2/parent/signup
Content-Type: application/json

{
  "email": "parent@email.com",
  "accessCode": "PARENT123",
  "schoolKey": "school-uuid",
  "classId": "class-uuid",
  "sectionId": "section-uuid",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "user": {
    "id": "uuid",
    "email": "parent@email.com",
    "role": "parent",
    "studentId": "uuid"
  }
}
```

### Parent Login
```http
POST /api/v2/parent/login
Content-Type: application/json

{
  "email": "parent@email.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "student": {
    "id": "uuid",
    "full_name": "Student Name",
    "email": "student@email.com",
    "class_id": "uuid",
    "section_id": "uuid"
  },
  "homeroomTeacher": {
    "id": "uuid",
    "name": "Teacher Name",
    "email": "teacher@school.edu"
  },
  "session": {
    "token": "session_token"
  }
}
```

---

## 🔐 Password Reset Endpoints

### Request Password Reset (Send OTP)
```http
POST /api/v2/password/request-reset
Content-Type: application/json

{
  "email": "user@email.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent to your email address"
}
```

**Email Received:**
- Subject: "Your Password Reset OTP - Talk2School"
- Contains 6-digit OTP
- Valid for 5 minutes

### Verify OTP and Reset Password
```http
POST /api/v2/password/verify-otp
Content-Type: application/json

{
  "email": "user@email.com",
  "otp": "123456",
  "newPassword": "NewSecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

---

## ❌ Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message description"
}
```

### Common Error Codes
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid credentials)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

---

## 🔑 Better Auth Native Endpoints

Better Auth also provides native endpoints under `/api/auth/`:

- `POST /api/auth/sign-up/email` - Direct signup
- `POST /api/auth/sign-in/email` - Direct signin
- `GET /api/auth/get-session` - Get current session
- `POST /api/auth/sign-out` - Sign out
- `POST /api/auth/forget-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

See [Better Auth Documentation](https://www.better-auth.com/docs) for more details.

---

## 📝 Notes

1. **Session Management**: Sessions are managed by Better Auth and stored in cookies/headers
2. **Password Requirements**: Minimum 8 characters
3. **Email Format**: Must be valid email format
4. **OTP Expiry**: Password reset OTPs expire after 5 minutes
5. **Access Codes**: Teachers and parents need valid access codes to signup

---

## 🧪 Testing with cURL

### Example: Complete Registration Flow

```bash
# 1. Register a school
curl -X POST http://localhost:5000/api/v2/school/register \
  -H "Content-Type: application/json" \
  -d '{
    "schoolName": "Test School",
    "email": "test@school.com",
    "phoneNumber": "1234567890",
    "password": "TestPass123!"
  }'

# 2. Login
curl -X POST http://localhost:5000/api/v2/school/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@school.com",
    "password": "TestPass123!"
  }'

# 3. Get profile (replace TOKEN with actual session token)
curl -X GET http://localhost:5000/api/v2/school/me \
  -H "Authorization: Bearer TOKEN"
```
