# Database Setup Guide

## Step 1: Create Profiles Table

Run this SQL in your Supabase SQL Editor:

```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  bio TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Create index for faster queries
CREATE INDEX profiles_user_id_idx ON profiles(user_id);

-- Enable RLS (Row Level Security)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create RLS policy so users can only see their own profile
CREATE POLICY "Users can view their own profile" 
  ON profiles 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Create RLS policy so users can update their own profile
CREATE POLICY "Users can update their own profile" 
  ON profiles 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create RLS policy so users can insert their own profile
CREATE POLICY "Users can insert their own profile" 
  ON profiles 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);
```

## Step 2: Create Storage Bucket

1. Go to Supabase Dashboard → Storage
2. Click "Create a new bucket"
3. Name it: `profiles`
4. Make it **PUBLIC** (toggle on)
5. Click "Create bucket"

## Step 3: Set Storage Policy

In the Supabase SQL Editor, run:

```sql
-- Allow users to upload to their own folder
CREATE POLICY "Users can upload profile pictures"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'profiles' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Allow public read access
CREATE POLICY "Public profile pictures are readable"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'profiles');
```

## Done! ✅

Now your app will save all profile data to the database:
- Full Name ✅
- Phone Number ✅
- Bio ✅
- Profile Picture (URL) ✅
- All data is secure with Row Level Security ✅

The profile page will now:
1. Load profile data from the database
2. Save changes to the database
3. Upload profile pictures to Supabase Storage
4. Store image URLs in the database
