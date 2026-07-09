# Migration TODO Checklist

## 🎯 Phase 1: Database Setup (PRIORITY)

- [ ] **Run Supabase Migration**
  - [ ] Open Supabase SQL Editor
  - [ ] Run `backend/db/migrations/001_add_password_resets.sql`
  - [ ] Verify `password_resets` table exists
  
- [ ] **Add Missing Columns**
  ```sql
  -- Add school_key for easy lookup
  ALTER TABLE schools ADD COLUMN IF NOT EXISTS school_key TEXT UNIQUE;
  CREATE INDEX IF NOT EXISTS idx_schools_key ON schools(school_key);
  
  -- Add access_code to students for parent signup
  ALTER TABLE students ADD COLUMN IF NOT EXISTS access_code TEXT;
  CREATE INDEX IF NOT EXISTS idx_students_access_code ON students(access_code);
  ```

- [ ] **Create Teacher Assignments Table**
  ```sql
  CREATE TABLE IF NOT EXISTS teacher_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID REFERENCES users(id) ON DELETE CASCADE,
    school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
    section_id UUID REFERENCES sections(id) ON DELETE CASCADE,
    is_homeroom BOOLEAN DEFAULT FALSE,
    access_code TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );
  ```

## 📱 Phase 2: Backend Updates

- [ ] **Fix Better Auth Controllers**
  - [ ] Update `schoolAuthController.ts` to handle Better Auth API properly
  - [ ] Implement proper access code verification for teachers
  - [ ] Implement proper access code verification for parents
  - [ ] Test all registration flows
  - [ ] Test all login flows
  - [ ] Test password reset flow

- [ ] **Create Helper Functions**
  - [ ] `generateAccessCode()` - Generate unique access codes
  - [ ] `verifyAccessCode()` - Verify access code validity
  - [ ] `generateSchoolKey()` - Generate unique school keys
  - [ ] `linkParentToStudent()` - Link parent account to student

- [ ] **Update Middleware**
  - [ ] Create Better Auth session middleware
  - [ ] Create role-based authorization middleware
  - [ ] Update all protected routes to use new middleware

- [ ] **Update Other Controllers**
  - [ ] Migrate `classController.js` to TypeScript
  - [ ] Migrate `gradeController.js` to TypeScript
  - [ ] Migrate `attendanceController.js` to TypeScript
  - [ ] Migrate `chatController.js` to TypeScript
  - [ ] Update all controllers to use Supabase instead of Firestore

## 🌐 Phase 3: Frontend Integration

- [ ] **Update API Clients**
  - [ ] Create Better Auth client for web app
  - [ ] Update all auth API calls to use new endpoints
  - [ ] Implement session management
  - [ ] Add token refresh logic

- [ ] **Update Auth Flows**
  - [ ] School registration form → `/api/v2/school/register`
  - [ ] School login form → `/api/v2/school/login`
  - [ ] Teacher registration → `/api/v2/teacher/signup`
  - [ ] Teacher login → `/api/v2/teacher/login`
  - [ ] Parent registration → `/api/v2/parent/signup`
  - [ ] Parent login → `/api/v2/parent/login`
  - [ ] Password reset flow → `/api/v2/password/*`

- [ ] **Mobile App Updates**
  - [ ] Update mobile auth endpoints
  - [ ] Test mobile registration
  - [ ] Test mobile login
  - [ ] Update mobile session management

## 🧪 Phase 4: Testing

- [ ] **Unit Tests**
  - [ ] Test school registration
  - [ ] Test teacher registration
  - [ ] Test parent registration
  - [ ] Test login flows
  - [ ] Test password reset
  - [ ] Test session management

- [ ] **Integration Tests**
  - [ ] Test complete user journeys
  - [ ] Test data relationships
  - [ ] Test access code system
  - [ ] Test email delivery

- [ ] **Load Testing**
  - [ ] Test concurrent registrations
  - [ ] Test session handling under load
  - [ ] Monitor database performance

## 🔄 Phase 5: Data Migration

- [ ] **Create Migration Scripts**
  - [ ] Export all Firebase users
  - [ ] Export all Firestore data
  - [ ] Create mapping table (Firebase UID → Better Auth ID)

- [ ] **Migrate Users**
  - [ ] Migrate school admins
  - [ ] Migrate teachers
  - [ ] Migrate parents
  - [ ] Migrate students

- [ ] **Verify Data Integrity**
  - [ ] Check all relationships preserved
  - [ ] Verify all data migrated correctly
  - [ ] Test sample user accounts

## 🗑️ Phase 6: Cleanup

- [ ] **Remove Old Code**
  - [ ] Delete `controllers/authController.js`
  - [ ] Delete `controllers/ParentAuthController.js`
  - [ ] Delete `controllers/TeacherAuthController.js`
  - [ ] Delete `controllers/SchoolAuthController.js`
  - [ ] Delete `utils/firebaseAdmin.js`
  - [ ] Delete `config/firebase.js`

- [ ] **Update Dependencies**
  - [ ] Remove `firebase-admin` from package.json
  - [ ] Remove `firebase` from package.json
  - [ ] Run `npm prune` to remove unused packages

- [ ] **Update Routes**
  - [ ] Remove old `/api/auth/*` routes (or redirect to new)
  - [ ] Remove old mobile auth routes
  - [ ] Update all route imports

## 📊 Phase 7: Monitoring & Optimization

- [ ] **Setup Monitoring**
  - [ ] Monitor Better Auth Dash for errors
  - [ ] Setup Supabase monitoring
  - [ ] Add error tracking (Sentry/similar)
  - [ ] Monitor email delivery

- [ ] **Optimize Performance**
  - [ ] Add database indexes where needed
  - [ ] Optimize queries
  - [ ] Cache frequently accessed data
  - [ ] Review and optimize API response times

- [ ] **Security Audit**
  - [ ] Review all authentication flows
  - [ ] Check CORS settings
  - [ ] Verify rate limiting
  - [ ] Review RLS policies in Supabase
  - [ ] Test for common vulnerabilities

## 📝 Phase 8: Documentation

- [ ] **Update Documentation**
  - [ ] Update README.md
  - [ ] Document new API endpoints
  - [ ] Create developer setup guide
  - [ ] Document deployment process

- [ ] **Create Guides**
  - [ ] User registration guide
  - [ ] Admin setup guide
  - [ ] Troubleshooting guide
  - [ ] FAQ document

## 🚀 Phase 9: Deployment

- [ ] **Staging Deployment**
  - [ ] Deploy to staging environment
  - [ ] Run full test suite
  - [ ] Test with sample data
  - [ ] Get user feedback

- [ ] **Production Deployment**
  - [ ] Backup all current data
  - [ ] Schedule maintenance window
  - [ ] Deploy to production
  - [ ] Run smoke tests
  - [ ] Monitor for errors

- [ ] **Post-Deployment**
  - [ ] Monitor system health
  - [ ] Check error logs
  - [ ] Verify all features working
  - [ ] Send announcement to users

## ⚠️ Critical Items (Do These First!)

1. **Run database migrations** - Without this, nothing will work
2. **Test school registration** - Verify basic flow works
3. **Setup access code system** - Required for teacher/parent signup
4. **Test email delivery** - Critical for password reset

## 📞 Need Help?

- Better Auth Discord: https://discord.gg/better-auth
- Supabase Discord: https://discord.supabase.com
- Create GitHub issues for bugs

---

**Started:** [Date]
**Target Completion:** [Date]
**Status:** In Progress 🚧
