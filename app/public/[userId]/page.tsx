'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId as string;

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        setCurrentUser(user);

        if (!userId) {
          setError('User ID not provided');
          setLoading(false);
          return;
        }

        // Fetch the public profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .single();

        if (profileError || !profileData) {
          setError('Profile not found');
          setLoading(false);
          return;
        }

        // Check if profile is public
        if (!profileData.public_profile) {
          setError('This profile is private');
          setLoading(false);
          return;
        }

        // Fetch user email from auth.users if profile shows email
        let userEmail = '';
        if (profileData.show_email) {
          // Try to fetch from auth API (this will work if user is authenticated)
          try {
            const { data: { user: authUser } } = await supabase.auth.getUser();
            if (authUser?.id === userId) {
              userEmail = authUser.email || '';
            } else {
              // For other users, we need the email stored in the profile
              userEmail = profileData.email_address || 'User email private';
            }
          } catch {
            userEmail = profileData.email_address || 'User email private';
          }
        }

        // Add email to profile data
        profileData.email_address = userEmail;

        setProfile(profileData);
      } catch (err) {
        console.error('Error loading profile:', err);
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [userId]);

  const handleSendMessage = () => {
    // TODO: Implement messaging functionality
    alert('Messaging feature coming soon!');
  };

  if (loading) {
    return (
      <div className="public-profile-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="public-profile-container">
        <div className="error-box">
          <h2>⚠️ {error}</h2>
          <p>The profile you're looking for is not available.</p>
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="public-profile-page">
      <div className="public-profile-header">
        <Link href="/" className="header-back">
          ← Back to Home
        </Link>
      </div>

      <div className="public-profile-container">
        <div className="public-profile-card">
          {/* Profile Header */}
          <div className="public-profile-header-section">
            <div className="profile-avatar-large">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.full_name} className="profile-avatar-image" />
              ) : (
                <span>{profile.full_name?.charAt(0).toUpperCase() || 'U'}</span>
              )}
            </div>

            <div className="profile-header-info">
              <h1>{profile.full_name || 'User'}</h1>
              
              {profile.show_email && (
                <p className="profile-email">📧 {profile.email_address}</p>
              )}

              {profile.bio && (
                <p className="profile-bio">{profile.bio}</p>
              )}

              <div className="profile-actions">
                {profile.allow_messages && (
                  <button onClick={handleSendMessage} className="btn-message">
                    💬 Send Message
                  </button>
                )}
                {currentUser && currentUser.id === userId && (
                  <Link href="/profile" className="btn-edit">
                    Edit Profile
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Profile Info */}
          <div className="public-profile-sections">
            {/* About Section */}
            {(profile.bio || profile.phone) && (
              <div className="public-profile-section">
                <h2>About</h2>
                
                {profile.bio && (
                  <div className="info-item">
                    <label>Bio</label>
                    <p>{profile.bio}</p>
                  </div>
                )}

                {profile.phone && (
                  <div className="info-item">
                    <label>Phone</label>
                    <p>{profile.phone}</p>
                  </div>
                )}
              </div>
            )}

            {/* Contact Section */}
            {(profile.show_email || profile.allow_messages) && (
              <div className="public-profile-section">
                <h2>Contact</h2>
                
                {profile.show_email && (
                  <div className="info-item">
                    <label>Email</label>
                    <p className="email-contact">{profile.email_address}</p>
                  </div>
                )}

                {profile.allow_messages && (
                  <div className="info-item">
                    <label>Messages</label>
                    <p>You can send messages to this user</p>
                    <button onClick={handleSendMessage} className="btn-message-inline">
                      Send a Message
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Stats */}
          <div className="public-profile-stats">
            <div className="stat-item">
              <span className="stat-label">Member Since</span>
              <span className="stat-value">
                {new Date(profile.inserted_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Last Updated</span>
              <span className="stat-value">
                {new Date(profile.updated_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
