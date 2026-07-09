# 🚀 Quick Start - Better Auth Migration

## Current Status: ✅ Foundation Complete

Your Better Auth setup is working! Here's what to do next:

---

## 🎯 Immediate Next Steps (30 minutes)

### Step 1: Run Database Migration (5 min)
1. Open [Supabase SQL Editor](https://supabase.com/dashboard)
2. Copy the contents of `backend/db/migrations/001_add_password_resets.sql`
3. Paste and run in SQL Editor
4. Verify table created: `SELECT * FROM password_resets LIMIT 1;`

### Step 2: Add Missing Columns (5 min)
Run this SQL in Supabase:
```sql
-- Add school_key for easy lookup
ALTER TABLE schools ADD COLUMN IF NOT EXISTS school_key TEXT UNIQUE;
CREATE INDEX IF NOT EXISTS idx_schools_key ON schools(school_key);

-- Add access_code to students
ALTER TABLE students ADD COLUMN IF NOT EXISTS access_code TEXT;
CREATE INDEX IF NOT EXISTS idx_students_access_code ON students(access_code);
```

### Step 3: Test School Registration (10 min)
```bash
# Open terminal and run:
curl -X POST http://localhost:5000/api/v2/school/register \
  -H "Content-Type: application/json" \
  -d '{
    "schoolName": "Test School",
    "email": "yourtest@email.com",
    "phoneNumber": "1234567890",
    "password": "TestPassword123!"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "School registered successfully",
  "user": {
    "id": "...",
    "email": "yourtest@email.com",
    "name": "Test School",
    "schoolId": "..."
  }
}
```

### Step 4: Test School Login (5 min)
```bash
curl -X POST http://localhost:5000/api/v2/school/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "yourtest@email.com",
    "password": "TestPassword123!"
  }'
```

### Step 5: Verify in Supabase (5 min)
1. Open Supabase Table Editor
2. Check `schools` table - your school should be there
3. Check `users` table - your user should be there with `role='school_admin'`
4. Check `classes` table - default classes should be created

---

## 📋 What's Working Now

✅ Better Auth installed and configured
✅ Dash plugin connected
✅ Server running on port 5000
✅ Ngrok tunnel active
✅ TypeScript controllers created
✅ New API endpoints (`/api/v2/*`)
✅ Supabase client configured
✅ Email system configured

---

## 📁 Key Files to Know

| File | Purpose |
|------|---------|
| `backend/auth.ts` | Better Auth configuration |
| `backend/app.ts` | Express app with new routes |
| `backend/controllers/betterAuth/schoolAuthController.ts` | School auth logic |
| `backend/types/auth.types.ts` | TypeScript types |
| `MIGRATION_SUMMARY.md` | Complete overview |
| `API_REFERENCE.md` | API documentation |
| `MIGRATION_TODO.md` | Full checklist |

---

## 🔍 How to Check Everything is Working

### 1. Server Status
```bash
# Should see: "Server is running on port 5000"
# Check terminal running: npm run dev
```

### 2. Ngrok Status
```bash
# Open: http://127.0.0.1:4040
# Should show ngrok inspector with active tunnel
```

### 3. Better Auth Dashboard
```bash
# Open: https://dashboard.better-auth.com
# Should show your server connected
```

### 4. Database Connection
```sql
-- Run in Supabase:
SELECT COUNT(*) FROM schools;
-- Should not error
```

---

## 🛠️ Common Issues & Solutions

### Issue: "Failed to create user account"
**Solution:** Check Better Auth configuration in `backend/auth.ts`

### Issue: "Failed to create school record"
**Solution:** Verify Supabase connection and table structure

### Issue: "OTP not sending"
**Solution:** Check email configuration in `.env`:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_SERVICE=gmail
```

### Issue: "Invalid email or password"
**Solution:** Ensure password is at least 8 characters

---

## 📖 Documentation Files

1. **Read First**: `MIGRATION_SUMMARY.md` - Overview of everything
2. **For Development**: `API_REFERENCE.md` - All endpoints and examples
3. **For Planning**: `MIGRATION_TODO.md` - What needs to be done
4. **For Details**: `MIGRATION_GUIDE.md` - Step-by-step guide

---

## 🎓 Understanding the New Structure

### Old Way (Firebase):
```javascript
// Old registration
const userRecord = await admin.auth().createUser({
  email,
  password
});
```

### New Way (Better Auth):
```typescript
// New registration
const signUpResult = await auth.api.signUpEmail({
  body: { email, password, name }
});
```

### Database:
- **Old**: Firestore (NoSQL)
- **New**: Supabase PostgreSQL (SQL with RLS)

### Authentication:
- **Old**: Firebase Auth tokens
- **New**: Better Auth sessions

---

## 🚦 Testing Checklist

Use this to verify everything works:

- [ ] Server starts without errors
- [ ] Ngrok tunnel is active
- [ ] Better Auth Dash shows server connected
- [ ] Can register a school via API
- [ ] Can login with registered school
- [ ] School appears in Supabase `schools` table
- [ ] User appears in Supabase `users` table
- [ ] Default classes created in `classes` table
- [ ] Can request password reset (OTP sent)
- [ ] Can verify OTP and reset password

---

## 💻 Development Workflow

```bash
# Terminal 1: Run backend server
cd backend
npm run dev

# Terminal 2: Run ngrok (already running)
ngrok http 5000

# Terminal 3: Test APIs
curl http://localhost:5000/api/v2/school/register ...

# Browser: Monitor Better Auth
# Open: https://dashboard.better-auth.com
```

---

## 📞 Need Help?

1. **Check the logs**: Look at terminal where `npm run dev` is running
2. **Check Supabase logs**: Go to Supabase Dashboard → Logs
3. **Check Better Auth Dash**: Look for error messages
4. **Review the guides**: All details are in the MD files

---

## 🎯 Your Next 3 Tasks

1. **Run database migrations** (see Step 1 above)
2. **Test school registration** (see Step 3 above)
3. **Update your frontend** to use new endpoints from `API_REFERENCE.md`

---

## 🎉 Success Criteria

You'll know everything is working when:

1. ✅ You can register a new school via the API
2. ✅ You can login with that school account
3. ✅ The school appears in Supabase database
4. ✅ Default classes are created
5. ✅ Better Auth Dashboard shows the new user

---

**Current Services Running:**
- ✅ Backend Server: `localhost:5000`
- ✅ Ngrok Tunnel: `https://crushing-explain-education.ngrok-free.dev`
- ✅ Better Auth Dash: Connected
- ✅ Supabase: Connected

**You're ready to go! Start with Step 1 above.** 🚀
