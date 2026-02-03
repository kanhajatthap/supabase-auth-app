-- Migration: Add email_address column to profiles table
-- This allows storing user emails in the profiles table for displaying on public profiles

ALTER TABLE profiles ADD COLUMN email_address TEXT;

-- Create an index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_email_address ON profiles(email_address);
