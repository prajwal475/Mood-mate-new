# MoodMate Supabase Setup Guide
## Complete Step-by-Step Instructions

## 🚀 Overview

This guide will walk you through setting up Supabase for your MoodMate application, from creating a project to configuring authentication and database tables. Follow these steps carefully to get your backend running.

## 📁 Files Created/Modified

### 1. Database Schema
- `database/schema.sql` - Complete PostgreSQL schema with tables, indexes, RLS policies, and functions

### 2. Supabase Configuration
- `lib/supabase.ts` - Supabase client configuration and TypeScript types
- `.env.local.example` - Environment variables template

### 3. API Routes (Backend)
```
app/api/
├── auth/
│   ├── login/route.ts          # User authentication
│   ├── signup/route.ts         # User registration  
│   ├── logout/route.ts         # User logout
│   └── user/route.ts           # Get current user data
├── moods/
│   ├── route.ts                # CRUD operations for moods
│   └── stats/route.ts          # Mood analytics and statistics
├── profile/
│   └── route.ts                # User profile management
└── location/
    └── route.ts                # User location management
```

### 4. Updated Context Providers
- `lib/auth-context.tsx` - Real Supabase authentication
- `lib/mood-context.tsx` - Database-backed mood management

### 5. Data Migration System
- `lib/data-migration.ts` - Utility to migrate localStorage to Supabase
- `components/migration/data-migration-component.tsx` - UI for data migration

## 🗄️ Database Tables

### Core Tables
1. **users** - Extends Supabase auth with app-specific data
2. **user_profiles** - Detailed user preferences and profile info
3. **user_locations** - GPS coordinates and location history
4. **moods** - Mood entries with full metadata
5. **user_preferences** - Recommendation engine preferences
6. **recommendation_history** - Track recommendation interactions

### Key Features
- **Row Level Security (RLS)** - Users can only access their own data
- **Automatic timestamps** - created_at and updated_at fields
- **Data relationships** - Foreign keys with cascade deletes
- **Indexes** - Optimized for common queries
- **Custom functions** - Mood statistics and analytics

## � Prerequisites

Before starting, make sure you have:
- ✅ A GitHub/Google/Email account for Supabase registration
- ✅ Your MoodMate project code ready
- ✅ Node.js and npm/pnpm installed on your machine
- ✅ A text editor (VS Code recommended)

---

## �🔧 Step-by-Step Setup Instructions

### **Step 1: Create Supabase Account & Project** (5 minutes)

#### 1.1 Create Supabase Account
1. **Visit** [supabase.com](https://supabase.com)
2. **Click** "Start your project" or "Sign In"
3. **Sign up** using GitHub, Google, or email
4. **Verify** your email if using email signup

#### 1.2 Create New Project
1. **Click** "New Project" button
2. **Fill in project details**:
   ```
   Organization: [Select or create new]
   Name: moodmate-app
   Database Password: [Generate strong password - SAVE THIS!]
   Region: [Choose closest to your location]
   Pricing Plan: Free tier (perfect for development)
   ```
3. **Click** "Create new project"
4. **Wait** 2-3 minutes for project initialization
5. **Save** your database password securely!

#### 1.3 Project Ready Confirmation
- ✅ You'll see the Supabase dashboard
- ✅ Project status shows "Active"
- ✅ You can see the sidebar with Database, Authentication, etc.

---

### **Step 2: Configure Database Schema** (10 minutes)

#### 2.1 Access SQL Editor
1. **Navigate** to your Supabase project dashboard
2. **Click** "SQL Editor" in the left sidebar
3. **You'll see** the SQL query interface

#### 2.2 Run Database Schema
1. **Open** the file `database/schema.sql` from your project
2. **Copy** the entire contents (Ctrl+A, Ctrl+C)
3. **In Supabase SQL Editor**:
   - Delete any existing text
   - **Paste** the schema SQL (Ctrl+V)
4. **Click** "Run" button (or Ctrl+Enter)
5. **Wait** for execution (should take 10-20 seconds)

#### 2.3 Verify Tables Created
1. **Click** "Database" → "Tables" in sidebar
2. **You should see** these tables:
   ```
   ✅ users
   ✅ user_profiles  
   ✅ user_locations
   ✅ moods
   ✅ user_preferences
   ✅ recommendation_history
   ```
3. **Click** on each table to verify structure
4. **Check** that Row Level Security is enabled (RLS badge visible)

#### 2.4 Test Database Functions
1. **Go back** to SQL Editor
2. **Run** this test query:
   ```sql
   SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public';
   ```
3. **Verify** you see all 6 tables listed

---

### **Step 3: Configure Authentication Settings** (5 minutes)

#### 3.1 Access Authentication Settings
1. **Click** "Authentication" in the sidebar
2. **Click** "Settings" tab
3. **You'll see** various auth configuration options

#### 3.2 Configure Site URLs
1. **Find** "Site URL" section
2. **Set Site URL** to: `http://localhost:3000` (for development)
3. **Add Redirect URLs**:
   ```
   http://localhost:3000/auth/callback
   http://localhost:3000/dashboard
   ```

#### 3.3 Email Authentication Settings
1. **Scroll** to "Auth Providers" section
2. **Ensure** "Email" is enabled (should be by default)
3. **Optional**: Disable "Confirm email" for easier testing
   - Under "Email" section
   - Toggle off "Enable email confirmations"
   - **Note**: Enable this in production!

#### 3.4 Configure Email Templates (Optional)
1. **Click** "Email Templates" tab
2. **Customize** welcome email if desired
3. **For now**: Keep default templates

---

### **Step 4: Get API Keys & Configure Environment** (5 minutes)

#### 4.1 Access API Settings
1. **Click** "Settings" in sidebar
2. **Click** "API" tab
3. **You'll see** your project credentials

#### 4.2 Copy API Keys
**Copy these values** (you'll need them next):

```bash
# Project URL
Project URL: https://[your-project-id].supabase.co

# API Keys
anon public: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **IMPORTANT**: 
- The `anon` key is safe for client-side use
- The `service_role` key is SECRET - never expose to client!

#### 4.3 Create Environment File
1. **In your MoodMate project root**, create `.env.local`:
   ```bash
   # Copy .env.local.example to .env.local first
   cp .env.local.example .env.local
   ```

2. **Edit `.env.local`** with your values:
   ```bash
   # Replace with your actual values from Supabase dashboard
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
   ```

#### 4.4 Verify Environment Setup
1. **Create** a test file `test-env.js`:
   ```javascript
   console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
   console.log('Anon Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Set ✅' : 'Missing ❌')
   console.log('Service Key:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Set ✅' : 'Missing ❌')
   ```
2. **Run**: `node test-env.js`
3. **Verify** all keys show as "Set ✅"
4. **Delete** test file after verification

---

### **Step 5: Install Dependencies & Test Connection** (5 minutes)

#### 5.1 Install Supabase Client
```bash
# Using npm
npm install @supabase/supabase-js

# Using pnpm
pnpm add @supabase/supabase-js

# Using yarn
yarn add @supabase/supabase-js
```

#### 5.2 Test Supabase Connection
1. **Create** `test-connection.js` in project root:
   ```javascript
   import { createClient } from '@supabase/supabase-js'
   
   const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
   const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
   
   const supabase = createClient(supabaseUrl, supabaseKey)
   
   async function testConnection() {
     try {
       const { data, error } = await supabase.from('users').select('count')
       if (error) {
         console.log('Connection Error:', error.message)
       } else {
         console.log('✅ Supabase connected successfully!')
         console.log('Tables accessible:', data !== null)
       }
     } catch (err) {
       console.log('❌ Connection failed:', err.message)
     }
   }
   
   testConnection()
   ```

2. **Run test**:
   ```bash
   node test-connection.js
   ```

3. **Expected output**:
   ```
   ✅ Supabase connected successfully!
   Tables accessible: true
   ```

#### 5.3 Clean Up Test Files
```bash
rm test-connection.js test-env.js
```

---

### **Step 6: Configure Row Level Security (RLS)** (Already Done! ✅)

The database schema you ran already includes RLS policies, but let's verify:

#### 6.1 Verify RLS is Active
1. **Go to** Database → Tables in Supabase
2. **For each table**, you should see "RLS Enabled" badge
3. **Click** on any table → "Policies" tab
4. **You should see** policies like "Users can view own data"

#### 6.2 Test RLS (Optional)
1. **Go to** SQL Editor
2. **Run** this test:
   ```sql
   -- This should return 0 rows (no authenticated user)
   SELECT * FROM users;
   ```
3. **Expected**: Empty result (RLS working)

---

### **Step 7: Test User Registration** (5 minutes)

#### 7.1 Start Development Server
```bash
# In your MoodMate project directory
npm run dev
# or
pnpm dev
```

#### 7.2 Test User Signup
1. **Open** `http://localhost:3000` in browser
2. **Navigate** to signup page
3. **Create test account**:
   ```
   Email: test@example.com
   Password: testpass123
   Name: Test User
   ```
4. **Submit** form

#### 7.3 Verify in Supabase Dashboard
1. **Go to** Authentication → Users in Supabase
2. **You should see** your test user listed
3. **Check** Database → Tables → users
4. **You should see** user record created

---

### **Step 8: Configure Production Settings** (Optional)

#### 8.1 For Production Deployment
When deploying to production (Vercel, Netlify, etc.):

1. **Update Site URLs** in Authentication → Settings:
   ```
   Site URL: https://your-domain.com
   Redirect URLs: 
   - https://your-domain.com/auth/callback
   - https://your-domain.com/dashboard
   ```

2. **Enable Email Confirmations**:
   - Authentication → Settings
   - Enable "Confirm email"

3. **Set Environment Variables** in your hosting platform:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
   SUPABASE_SERVICE_ROLE_KEY=your-secret-key
   ```

---

## ✅ **Verification Checklist**

Before proceeding, verify all these items:

### Database Setup:
- [ ] ✅ 6 tables created (users, user_profiles, user_locations, moods, user_preferences, recommendation_history)
- [ ] ✅ RLS enabled on all tables
- [ ] ✅ Database functions created (get_mood_stats, etc.)
- [ ] ✅ Indexes and triggers active

### Authentication:
- [ ] ✅ Site URL configured for localhost:3000
- [ ] ✅ Email provider enabled
- [ ] ✅ Test user registration working

### Environment:
- [ ] ✅ `.env.local` file created with all 3 keys
- [ ] ✅ Supabase client library installed
- [ ] ✅ Connection test successful
- [ ] ✅ No environment variables exposed to git

### Application:
- [ ] ✅ Development server starts without errors
- [ ] ✅ User registration creates database records
- [ ] ✅ Authentication flow working end-to-end

---

## � **Troubleshooting Common Issues**

### Issue 1: "Cannot connect to Supabase"
**Symptoms**: Connection test fails, 404 errors

**Solutions**:
1. **Check Project URL**: Ensure no trailing slash in `.env.local`
2. **Verify Keys**: Copy-paste keys again from Supabase dashboard
3. **Project Status**: Ensure project is "Active" in Supabase dashboard
4. **Network**: Try different network/disable VPN

### Issue 2: "Authentication required" errors
**Symptoms**: API calls return 401 errors

**Solutions**:
1. **Check RLS**: Verify Row Level Security policies exist
2. **User Session**: Ensure user is logged in before API calls
3. **API Keys**: Verify correct anon key in environment
4. **Browser**: Clear cookies and localStorage, try again

### Issue 3: Tables not created
**Symptoms**: SQL execution fails, tables missing

**Solutions**:
1. **SQL Syntax**: Check for any syntax errors in schema.sql
2. **Permissions**: Ensure you're project owner/admin
3. **Step-by-step**: Run schema in smaller chunks
4. **Reset**: Drop tables and re-run if needed:
   ```sql
   DROP TABLE IF EXISTS recommendation_history CASCADE;
   DROP TABLE IF EXISTS user_preferences CASCADE;
   DROP TABLE IF EXISTS moods CASCADE;
   DROP TABLE IF EXISTS user_locations CASCADE;
   DROP TABLE IF EXISTS user_profiles CASCADE;
   DROP TABLE IF EXISTS users CASCADE;
   ```

### Issue 4: Environment variables not working
**Symptoms**: `undefined` values in application

**Solutions**:
1. **File Name**: Ensure file is exactly `.env.local` (not `.env.local.txt`)
2. **Restart Server**: Stop and restart `npm run dev`
3. **File Location**: Ensure `.env.local` is in project root (same level as package.json)
4. **Syntax**: No spaces around `=` in environment file

### Issue 5: "Row Level Security violation"
**Symptoms**: Database queries return empty results

**Solutions**:
1. **Authentication**: Ensure user is logged in
2. **Policies**: Check RLS policies in Supabase dashboard
3. **User ID**: Verify auth.uid() matches user_id in queries
4. **Debug**: Temporarily disable RLS for testing (re-enable after!)

---

## 🔧 **Advanced Configuration**

### Custom Email Templates
1. **Go to** Authentication → Email Templates
2. **Customize** templates for your brand:
   - Welcome email
   - Password reset
   - Email confirmation

### Database Backups
1. **Go to** Settings → Database
2. **Enable** automatic backups
3. **Set** backup retention period
4. **Test** restore process

### Performance Monitoring
1. **Go to** Settings → Database
2. **Monitor** query performance
3. **Add indexes** for slow queries
4. **Set up** alerts for issues

### API Rate Limiting
1. **Go to** Settings → API
2. **Configure** rate limits
3. **Set up** usage alerts
4. **Monitor** API usage

---

## 📱 **Testing Your Setup**

### Quick Functionality Test
1. **User Registration**:
   ```
   ✅ Sign up with email/password
   ✅ User appears in Authentication → Users
   ✅ User record created in users table
   ```

2. **Profile Creation**:
   ```
   ✅ Complete profile setup
   ✅ Data saves to user_profiles table
   ✅ Profile displays correctly
   ```

3. **Mood Entry**:
   ```
   ✅ Create mood entry
   ✅ Data saves to moods table
   ✅ Dashboard shows mood history
   ```

4. **Authentication Flow**:
   ```
   ✅ Login with credentials
   ✅ Session persists across page refresh
   ✅ Logout clears session
   ```

### Load Testing (Optional)
For production readiness:
1. **Use** tools like Artillery or k6
2. **Test** API endpoints under load
3. **Monitor** database performance
4. **Optimize** slow queries

---

## 🔒 **Security Best Practices**

### Environment Security
- ✅ Never commit `.env.local` to git
- ✅ Use different keys for development/production
- ✅ Rotate keys periodically
- ✅ Monitor API key usage

### Database Security
- ✅ Keep RLS enabled in production
- ✅ Regular security audits
- ✅ Monitor for suspicious activity
- ✅ Backup data regularly

### Application Security
- ✅ Validate all user inputs
- ✅ Sanitize data before storage
- ✅ Use HTTPS in production
- ✅ Implement rate limiting

---

## 📚 **Additional Resources**

### Supabase Documentation
- **Official Docs**: [supabase.com/docs](https://supabase.com/docs)
- **API Reference**: [supabase.com/docs/reference/javascript](https://supabase.com/docs/reference/javascript)
- **Database Guide**: [supabase.com/docs/guides/database](https://supabase.com/docs/guides/database)

### Next.js Integration
- **Supabase + Next.js**: [supabase.com/docs/guides/getting-started/quickstarts/nextjs](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- **Authentication Guide**: [supabase.com/docs/guides/auth](https://supabase.com/docs/guides/auth)

### Community Support
- **Discord**: [discord.supabase.com](https://discord.supabase.com)
- **GitHub**: [github.com/supabase/supabase](https://github.com/supabase/supabase)
- **Community Forum**: [github.com/supabase/supabase/discussions](https://github.com/supabase/supabase/discussions)

---

## 🎉 **Congratulations!**

If you've followed all steps successfully, you now have:

✅ **Production-ready Supabase backend**  
✅ **Secure user authentication system**  
✅ **Optimized database with RLS**  
✅ **Full integration with your MoodMate app**  
✅ **Scalable cloud infrastructure**  

Your MoodMate application is now ready for:
- **Development and testing**
- **User registration and authentication**
- **Mood tracking and analytics** 
- **Real-time data synchronization**
- **Production deployment**

---

## 🆘 **Need Help?**

If you encounter any issues during setup:

1. **Check** this troubleshooting guide first
2. **Verify** each step was completed correctly
3. **Test** individual components (database, auth, API)
4. **Review** Supabase logs in dashboard
5. **Ask** for help with specific error messages

**Contact Information**:
- **Project Repository**: [Your GitHub Link]
- **Documentation**: Available in project files
- **Support**: [Your contact information]

Remember: The best way to learn is by doing, and every error is a learning opportunity! 🚀

## 🚀 Key Improvements Over localStorage

### 1. **Real Authentication**
- Secure user accounts with Supabase Auth
- Email/password authentication
- Session management
- Password reset functionality

### 2. **Data Persistence**
- Cloud storage - never lose data
- Cross-device synchronization
- Automatic backups
- Scalable storage

### 3. **Enhanced Security**
- Row Level Security (RLS)
- Encrypted connections
- Secure API endpoints
- User data isolation

### 4. **Advanced Features**
- Real-time updates (ready for implementation)
- Analytics and insights
- Data export capabilities
- Multi-user support ready

### 5. **Better Performance**
- Optimized database queries
- Indexed searches
- Efficient data retrieval
- Pagination support

## 📊 New API Endpoints

### Authentication
```typescript
POST /api/auth/login      // User login
POST /api/auth/signup     // User registration
POST /api/auth/logout     // User logout
GET  /api/auth/user       // Get current user
```

### Moods
```typescript
GET  /api/moods           // Get mood history (?limit=30&days=7)
POST /api/moods           // Create new mood entry
GET  /api/moods/stats     // Get mood analytics (?days=30)
```

### Profile & Location
```typescript
GET  /api/profile         // Get user profile
PUT  /api/profile         // Update user profile
GET  /api/location        // Get user location
POST /api/location        // Update user location
```

## 🎯 Usage Examples

### Creating a Mood Entry
```typescript
const { setMood } = useMood()

await setMood({
  mood: 'happy',
  intensity: 8,
  activities: ['exercise', 'music'],
  notes: 'Great workout today!',
  timestamp: new Date()
})
```

### Getting Mood Statistics
```typescript
const response = await fetch('/api/moods/stats?days=30')
const { stats, trend } = await response.json()
// stats: { most_common_mood, avg_intensity, total_entries, mood_distribution }
```

### Updating User Profile
```typescript
const { updateProfile } = useAuth()

await updateProfile({
  age: 25,
  favoriteFood: 'Italian',
  hobbies: ['reading', 'gaming'],
  checkInFrequency: 'daily'
})
```

## 🔧 Advanced Features Ready

### 1. **Real-time Updates**
- Supabase real-time subscriptions ready
- Live mood updates across devices
- Collaborative features possible

### 2. **Analytics Dashboard**
- Mood trends and patterns
- Weekly/monthly reports
- Recommendation effectiveness tracking

### 3. **Social Features**
- Share mood insights (with privacy controls)
- Community mood trends
- Friend connections

### 4. **Machine Learning Ready**
- All data structured for ML algorithms
- Recommendation engine improvements
- Predictive mood analysis

## ⚠️ Important Notes

1. **Environment Variables** - Keep service role key secret, never expose to client
2. **RLS Policies** - All tables have security policies, users only see their data
3. **Migration** - Test migration with backup first
4. **Error Handling** - All API routes include proper error responses
5. **TypeScript** - Full type safety with generated Supabase types

## 🐛 Troubleshooting

### Common Issues

1. **Authentication Error**
   ```
   Check: Environment variables set correctly
   Check: Supabase project is active
   Check: RLS policies are enabled
   ```

2. **Migration Fails**
   ```
   Check: User is logged in first
   Check: Database tables exist
   Check: Internet connection stable
   ```

3. **API Routes Not Working**
   ```
   Check: Next.js app is running in development
   Check: Supabase client configuration
   Check: Environment variables loaded
   ```

## 🎉 You're All Set!

Your MoodMate application now has:
- ✅ Complete Supabase backend
- ✅ Real user authentication  
- ✅ Cloud data storage
- ✅ Seamless data migration
- ✅ Scalable architecture
- ✅ Enhanced security
- ✅ API-first design

The app is now production-ready and can handle multiple users, real-time features, and advanced analytics!