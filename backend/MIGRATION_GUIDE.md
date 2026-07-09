# Talk2School - Better Auth Migration Guide

## 🎯 Migration Overview

You're migrating from **Firebase Auth + Firestore** to **Better Auth + Supabase PostgreSQL** with full TypeScript support.

## ✅ What's Been Completed

### 1. Better Auth Setup
- ✅ Better Auth installed and configured
- ✅ Dash plugin integrated for monitoring
- ✅ SQLite database for Better Auth sessions
- ✅ Ngrok tunnel configured for development

### 2. TypeScript Infrastructure
- ✅ Type definitions created (`types/auth.types.ts`)
- ✅ Supabase TypeScript client (`utils/supabase.ts`)

### 3. New Auth Controllers (TypeScript)
- ✅ School auth controller (`controllers/betterAuth/schoolAuthController.ts`)
- ✅ Teacher auth controller (`controllers/betterAuth/teacherAuthController.ts`)
- ✅ Parent auth controller (`controllers/betterAuth/parentAuthController.ts`)
- ✅ Password reset controller (`controllers/betterAuth/passwordResetController.ts`)

### 4. New API Routes
- ✅ `/api/v2/school/*` - School registration, login, profile
- ✅ `/api/v2/teacher/*` - Teacher registration, login
- ✅ `/api/v2/parent/*` - Parent registration, login
- ✅ `/api/v2/password/*` - Password reset flow

## 🔄 What Still Needs to Be Done

### 1. Database Migration
```sql
-- Run this in Supabase SQL Editor
-- File: backend/db/migrations/001_add_password_resets.sql
```

### 2. Update Frontend
- Update API endpoints from `/api/auth/*` to `/api/v2/school/*`, etc.
- Update authentication flow to use Better Auth session tokens
- Test all registration and login flows

### 3. Data Migration
- Migrate existing Firebase users to Supabase
- Link existing data to new user IDs
- Verify data integrity

### 4. Remove Old Code
- Delete Firebase dependencies after migration is complete
- Remove old auth controllers
- Clean up unused routes

## 📋 API Endpoints

### School Admin Routes
```
POST /api/v2/school/register
POST /api/v2/school/login
GET  /api/v2/school/me
```

### Teacher Routes
```
GET  /api/v2/teacher/school/:schoolKey/classes
POST /api/v2/teacher/signup
POST /api/v2/teacher/login
```

### Parent Routes
```
GET  /api/v2/parent/school/:schoolKey/classes
POST /api/v2/parent/signup
POST /api/v2/parent/login
```

### Password Reset
```
POST /api/v2/password/request-reset
POST /api/v2/password/verify-otp
```

## 🔧 Configuration Required

### 1. Environment Variables (Already Set)
```env
BETTER_AUTH_SECRET=...
BETTER_AUTH_URL=https://crushing-explain-education.ngrok-free.dev
BETTER_AUTH_API_KEY=...
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
EMAIL_USER=...
EMAIL_PASSWORD=...
EMAIL_FROM=...
```

### 2. Supabase Setup
1. Go to Supabase SQL Editor
2. Run the migration: `backend/db/migrations/001_add_password_resets.sql`
3. Verify tables exist:
   - schools
   - users
   - classes
   - sections
   - students
   - password_resets

## 🚀 Testing the New System

### Test School Registration
```bash
curl -X POST http://localhost:5000/api/v2/school/register \
  -H "Content-Type: application/json" \
  -d '{
    "schoolName": "Test School",
    "email": "school@test.com",
    "phoneNumber": "1234567890",
    "password": "Test@123456",
    "description": "Test school description"
  }'
```

### Test School Login
```bash
curl -X POST http://localhost:5000/api/v2/school/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "school@test.com",
    "password": "Test@123456"
  }'
```

## 📊 Database Schema Changes

### New Tables Needed
1. ✅ `password_resets` - For OTP storage
2. 🔄 `teacher_assignments` - Link teachers to classes/sections (TODO)
3. 🔄 `access_codes` - Store access codes for teachers/parents (TODO)

### Modified Tables Needed
1. 🔄 Add `access_code` column to `students` table
2. 🔄 Add `school_key` column to `schools` table (for easy lookup)

## 🔐 Security Improvements
- ✅ Password hashing handled by Better Auth
- ✅ Session management via Better Auth
- ✅ OTP-based password reset
- ✅ Email verification support
- ✅ Row-level security in Supabase

## 📝 Next Steps

1. **Run Database Migration**
   ```bash
   # Copy the SQL from backend/db/migrations/001_add_password_resets.sql
   # Run it in Supabase SQL Editor
   ```

2. **Test All Endpoints**
   - Test school registration ✅
   - Test school login ✅
   - Test teacher signup
   - Test parent signup
   - Test password reset flow

3. **Update Frontend**
   - Change API base URL from `/api/auth` to `/api/v2/school`
   - Update authentication state management
   - Test all user flows

4. **Data Migration Script**
   - Create a script to migrate existing Firebase users
   - Map Firebase UIDs to Better Auth user IDs
   - Preserve all existing data relationships

5. **Cleanup**
   - Remove Firebase dependencies
   - Delete old controllers
   - Update documentation

## 🐛 Known Issues

1. **Better Auth API Methods**
   - Some Better Auth API methods are internal and may need alternative approaches
   - Password reset currently uses custom OTP system (may need refinement)

2. **Teacher/Parent Access Codes**
   - Need to implement access code verification in database
   - Currently simplified for initial implementation

## 💡 Recommendations

1. **Gradual Migration**: Keep old endpoints running during transition
2. **Version Your API**: Use `/api/v2/` for new endpoints
3. **Test Thoroughly**: Create comprehensive test suite before switching
4. **Backup Data**: Export all Firebase data before migration
5. **Monitor Errors**: Use Better Auth Dash to monitor authentication issues

## 📞 Support

- Better Auth Docs: https://www.better-auth.com/docs
- Supabase Docs: https://supabase.com/docs
- GitHub Issues: Create issues for migration problems
