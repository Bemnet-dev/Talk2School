# Troubleshooting Guide

## ✅ Fixed Issues

### 1. Hydration Error - FIXED ✅
**Problem**: "A tree hydrated but some attributes didn't match"
**Solution**: 
- Added `mounted` state to prevent SSR/client mismatch
- Using `usePathname()` instead of `window.location`
- Added `suppressHydrationWarning` to root layout

## 🔍 Login Issues

### Can't Login?

**Step 1: Check Backend is Running**
```bash
# Backend should be on: http://localhost:5000
# Check if this shows anything:
curl http://localhost:5000
```

**Step 2: Do You Have an Account?**
You need to **register first** before you can login!

1. Go to: http://localhost:3000/register
2. Fill in the form:
   - School Name: Test School
   - Email: test@school.com
   - Phone: 1234567890
   - Password: Password123!
3. Click "Create Account"
4. Then go to login page

**Step 3: Test API Connection**
Go to: http://localhost:3000/test-api
- Click "Test Backend Connection"
- Should see: "Unified Backend API for Website and Mobile"

**Step 4: Common Errors**

### Error: "Failed to fetch"
- **Cause**: Backend not running
- **Fix**: Run `npm run dev` in backend folder

### Error: "Invalid email or password"
- **Cause**: Account doesn't exist or wrong credentials
- **Fix**: Register a new account first

### Error: "Network Error"
- **Cause**: CORS or backend not accessible
- **Fix**: Make sure backend is running on port 5000

### Error: "CORS policy"
- **Cause**: CORS not configured
- **Fix**: Backend already has CORS enabled, restart backend

## 🧪 Testing Steps

1. **Check Backend**
   ```bash
   cd backend
   npm run dev
   # Should see: "Server is running on port 5000"
   ```

2. **Check Frontend**
   ```bash
   cd FrontEnd/talk2school-web
   npm run dev
   # Should see: "Local: http://localhost:3000"
   ```

3. **Register Account**
   - Go to http://localhost:3000/register
   - Create account
   - Wait for success message

4. **Login**
   - Go to http://localhost:3000/login
   - Use credentials from step 3
   - Should redirect to dashboard

## 📊 Current Endpoints

### Backend (Port 5000):
- `GET /` - Health check
- `POST /api/v2/school/register` - Register school
- `POST /api/v2/school/login` - Login
- `GET /api/v2/school/me` - Get current user

### Frontend (Port 3000):
- `/` - Landing page
- `/login` - Login page
- `/register` - Register page
- `/forgot-password` - Password reset
- `/dashboard` - Dashboard (requires login)
- `/test-api` - API connection test

## 🐛 Debug Mode

### Check Browser Console (F12)
Look for errors in the Console tab:
- Network errors
- API errors
- JavaScript errors

### Check Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Try to login
4. Look for `/api/v2/school/login` request
5. Check the response

### Backend Logs
Check the terminal where backend is running:
- Should show incoming requests
- Shows any errors

## ✅ Verification Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000  
- [ ] Can access http://localhost:3000
- [ ] Can access http://localhost:5000
- [ ] No hydration errors
- [ ] Registered an account
- [ ] Can login with registered account
- [ ] Redirects to dashboard after login

## 🆘 Still Having Issues?

1. **Clear browser cache** (Ctrl+Shift+Delete)
2. **Restart both servers**
3. **Check .env.local file** has correct NEXT_PUBLIC_API_URL
4. **Use test page**: http://localhost:3000/test-api

---

**Most Common Issue**: Trying to login without registering first!
**Solution**: Go to /register and create an account first! 🎉
