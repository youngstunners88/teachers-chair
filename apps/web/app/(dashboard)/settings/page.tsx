'use client';

import { useState } from 'react';
import { Icons } from '../../../components/Icons';

const settingsTabs = [
  { id: 'profile', name: 'Profile', icon: Icons.User },
  { id: 'integrations', name: 'Integrations', icon: Icons.Link },
  { id: 'notifications', name: 'Notifications', icon: Icons.Bell },
  { id: 'billing', name: 'Billing', icon: Icons.CreditCard },
];

const integrations = [
  { id: 'classin', name: 'ClassIn', status: 'connected', description: 'Live classroom sessions' },
  { id: 'paricall', name: 'Paricall', status: 'disconnected', description: 'Privacy-focused alternative' },
  { id: 'twinkl', name: 'Twinkl', status: 'connected', description: 'Educational resources' },
  { id: 'pinterest', name: 'Pinterest', status: 'connected', description: 'Pin and share lessons' },
  { id: 'canva', name: 'Canva', status: 'disconnected', description: 'Visual content creation' },
  { id: 'skool', name: 'Skool', status: 'disconnected', description: 'Community management' },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState({
    name: 'Sarah Johnson',
    email: 'sarah@teachershub.com',
    bio: 'Primary school teacher passionate about making math fun!',
    subjects: ['Mathematics', 'Science'],
    gradeLevels: ['Grade 3', 'Grade 4', 'Grade 5'],
  });

  return (
    <div className="p-6 lg:p-8" style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '2rem', marginBottom: 8 }}>Settings</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Manage your profile, integrations, and preferences
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 24 }}>
        {/* Sidebar */}
        <div className="glass-card" style={{ padding: 12, height: 'fit-content' }}>
          {settingsTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 16px',
                  borderRadius: 10,
                  border: 'none',
                  background: activeTab === tab.id ? 'var(--gold-glow)' : 'transparent',
                  color: activeTab === tab.id ? 'var(--gold-dark)' : 'var(--text-secondary)',
                  fontWeight: 600,
                  fontSize: '0.9375rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s ease'
                }}
              >
                <Icon />
                {tab.name}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div>
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="glass-card" style={{ padding: 32 }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: 24 }}>Profile Information</h2>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 }}>
                <div style={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'var(--gold)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '1.75rem',
                  fontWeight: 600
                }}>
                  SJ
                </div>
                <button className="btn-secondary">Change Photo</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ 
                      display: 'block', 
                      fontSize: '0.875rem', 
                      fontWeight: 600,
                      marginBottom: 8,
                      color: 'var(--text-primary)'
                    }}>
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label style={{ 
                      display: 'block', 
                      fontSize: '0.875rem', 
                      fontWeight: 600,
                      marginBottom: 8,
                      color: 'var(--text-primary)'
                    }}>
                      Email
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      className="input"
                    />
                  </div>
                </div>

                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: 600,
                    marginBottom: 8,
                    color: 'var(--text-primary)'
                  }}>
                    Bio
                  </label>
                  <textarea
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    rows={3}
                    className="input"
                    style={{ resize: 'none' }}
                  />
                </div>

                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: 600,
                    marginBottom: 8,
                    color: 'var(--text-primary)'
                  }}>
                    Subjects
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {profile.subjects.map((subject) => (
                      <span
                        key={subject}
                        style={{
                          padding: '6px 14px',
                          background: 'var(--gold-glow)',
                          color: 'var(--gold-dark)',
                          borderRadius: 20,
                          fontSize: '0.875rem',
                          fontWeight: 500
                        }}
                      >
                        {subject}
                      </span>
                    ))}
                    <button style={{
                      padding: '6px 14px',
                      border: '1px dashed rgba(31, 26, 20, 0.2)',
                      color: 'var(--text-muted)',
                      borderRadius: 20,
                      fontSize: '0.875rem',
                      background: 'transparent',
                      cursor: 'pointer'
                    }}>
                      + Add
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 16 }}>
                  <button className="btn-secondary">Cancel</button>
                  <button className="btn-primary">Save Changes</button>
                </div>
              </div>
            </div>
          )}

          {/* Integrations Tab */}
          {activeTab === 'integrations' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Connected Integrations</h2>
              {integrations.map((integration) => (
                <div key={integration.id} className="glass-card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: 'var(--cream-dark)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-secondary)'
                      }}>
                        <Icons.Link />
                      </div>
                      <div>
                        <h3 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{integration.name}</h3>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{integration.description}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: 20,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        background: integration.status === 'connected' ? 'rgba(107, 155, 107, 0.12)' : 'var(--cream-dark)',
                        color: integration.status === 'connected' ? 'var(--success)' : 'var(--text-muted)'
                      }}>
                        {integration.status === 'connected' ? 'Connected' : 'Disconnected'}
                      </span>
                      <button className="btn-secondary" style={{ 
                        color: integration.status === 'connected' ? 'var(--error)' : undefined 
                      }}>
                        {integration.status === 'connected' ? 'Disconnect' : 'Connect'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="glass-card" style={{ padding: 32 }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: 24 }}>Notification Preferences</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[
                  { id: 'class-reminders', label: 'Class Reminders', description: 'Get notified 30 minutes before your live classes' },
                  { id: 'new-students', label: 'New Student Joins', description: 'When a new student joins your class' },
                  { id: 'comments', label: 'Community Comments', description: 'When someone comments on your posts' },
                  { id: 'mentor-sessions', label: 'Mentor Session Reminders', description: 'Reminders for upcoming mentor bookings' },
                  { id: 'weekly-digest', label: 'Weekly Digest', description: 'Summary of your weekly activity' },
                ].map((item) => (
                  <div 
                    key={item.id} 
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px 0',
                      borderBottom: '1px solid rgba(31, 26, 20, 0.06)'
                    }}
                  >
                    <div>
                      <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{item.label}</h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{item.description}</p>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-flex', cursor: 'pointer' }}>
                      <input type="checkbox" defaultChecked style={{ display: 'none' }} />
                      <div style={{
                        width: 44,
                        height: 24,
                        background: 'var(--gold)',
                        borderRadius: 12,
                        position: 'relative',
                        transition: 'all 0.2s ease'
                      }}>
                        <div style={{
                          width: 20,
                          height: 20,
                          background: 'white',
                          borderRadius: '50%',
                          position: 'absolute',
                          top: 2,
                          right: 2,
                          transition: 'all 0.2s ease'
                        }} />
                      </div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Billing Tab */}
          {activeTab === 'billing' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{
                padding: 28,
                background: 'linear-gradient(135deg, var(--gold) 0%, var(--sage) 100%)',
                borderRadius: 'var(--radius-lg)',
                color: 'white'
              }}>
                <h3 style={{ fontSize: '1.125rem', marginBottom: 8 }}>Current Plan</h3>
                <p style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: 4 }}>
                  R1,500<span style={{ fontSize: '1rem', fontWeight: 400 }}>/month</span>
                </p>
                <p style={{ opacity: 0.9, marginBottom: 16 }}>Teacher Pro Plan</p>
                <button style={{
                  padding: '10px 20px',
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  borderRadius: 8,
                  color: 'white',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}>
                  Upgrade Plan
                </button>
              </div>

              <div className="glass-card" style={{ padding: 28 }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 16 }}>Payment Methods</h3>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: 16,
                  background: 'var(--cream-dark)',
                  borderRadius: 12,
                  marginBottom: 16
                }}>
                  <Icons.CreditCard />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Visa ending in 4242</p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Expires 12/25</p>
                  </div>
                  <span style={{ fontSize: '0.875rem', color: 'var(--success)', fontWeight: 600 }}>Default</span>
                </div>
                <button className="btn-secondary" style={{ width: '100%' }}>
                  <Icons.Plus />
                  Add Payment Method
                </button>
              </div>

              <div className="glass-card" style={{ padding: 28 }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 16 }}>Billing History</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { date: 'Mar 1, 2026', amount: 'R1,500', status: 'Paid' },
                    { date: 'Feb 1, 2026', amount: 'R1,500', status: 'Paid' },
                    { date: 'Jan 1, 2026', amount: 'R1,500', status: 'Paid' },
                  ].map((bill, i) => (
                    <div 
                      key={i}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: 16,
                        background: 'var(--cream-dark)',
                        borderRadius: 12
                      }}
                    >
                      <div>
                        <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Teacher Pro Plan</p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{bill.date}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{bill.amount}</p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--success)' }}>{bill.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
