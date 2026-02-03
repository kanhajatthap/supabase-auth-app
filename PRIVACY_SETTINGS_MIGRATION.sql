-- Add privacy settings columns to profiles table
-- Run this SQL in your Supabase SQL Editor

ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS public_profile BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS show_email BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS allow_messages BOOLEAN DEFAULT FALSE;

-- Create indexes for faster queries on public profiles
CREATE INDEX IF NOT EXISTS profiles_public_profile_idx ON profiles(public_profile);

-- Verify the columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
ORDER BY ordinal_position;
