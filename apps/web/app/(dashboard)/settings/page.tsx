'use client';

import { useState } from 'react';

const settingsTabs = [
  { id: 'profile', name: 'Profile', icon: '👤' },
  { id: 'integrations', name: 'Integrations', icon: '🔌' },
  { id: 'notifications', name: 'Notifications', icon: '🔔' },
  { id: 'billing', name: 'Billing', icon: '💳' },
];

const integrations = [
  { id: 'classin', name: 'ClassIn', icon: '🎥', status: 'connected', description: 'Live classroom sessions' },
  { id: 'paricall', name: 'Paricall', icon: '🔒', status: 'disconnected', description: 'Privacy-focused alternative' },
  { id: 'twinkl', name: 'Twinkl', icon: '📚', status: 'connected', description: 'Educational resources' },
  { id: 'pinterest', name: 'Pinterest', icon: '📌', status: 'connected', description: 'Pin and share lessons' },
  { id: 'canva', name: 'Canva', icon: '🎨', status: 'disconnected', description: 'Visual content creation' },
  { id: 'skool', name: 'Skool', icon: '🎓', status: 'disconnected', description: 'Community management' },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState({
    name: 'Sarah Johnson',
    email: 'sarah@teachershub.com',
    bio: 'Primary school teacher passionate about making math fun! 🍎',
    subjects: ['Mathematics', 'Science'],
    gradeLevels: ['Grade 3', 'Grade 4', 'Grade 5'],
  });

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
          Settings
        </h1>
        <p className="text-[var(--foreground-muted)]">
          Manage your profile, integrations, and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card p-2">
            {settingsTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all ${
                  activeTab === tab.id
                    ? 'bg-[var(--primary-light)] text-[var(--primary-hover)]'
                    : 'text-[var(--foreground-muted)] hover:bg-[var(--background-secondary)]'
                }`}
              >
                <span>{tab.icon}</span>
                <span className="font-medium">{tab.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="card">
              <h2 className="text-xl font-semibold text-[var(--foreground)] mb-6">Profile Information</h2>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-3xl font-bold">
                  SJ
                </div>
                <div>
                  <button className="btn-secondary">Change Photo</button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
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
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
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
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                    Bio
                  </label>
                  <textarea
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    rows={3}
                    className="input resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                    Subjects
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {profile.subjects.map((subject) => (
                      <span
                        key={subject}
                        className="px-3 py-1 bg-[var(--primary-light)] text-[var(--primary)] rounded-full text-sm"
                      >
                        {subject}
                      </span>
                    ))}
                    <button className="px-3 py-1 border border-dashed border-[var(--border)] text-[var(--foreground-muted)] rounded-full text-sm hover:border-[var(--primary)]">
                      + Add
                    </button>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button className="btn-outline">Cancel</button>
                  <button className="btn-primary">Save Changes</button>
                </div>
              </div>
            </div>
          )}

          {/* Integrations Tab */}
          {activeTab === 'integrations' && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4">Connected Integrations</h2>
              {integrations.map((integration) => (
                <div key={integration.id} className="card flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[var(--background-secondary)] flex items-center justify-center text-2xl">
                      {integration.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-[var(--foreground)]">{integration.name}</h3>
                      <p className="text-sm text-[var(--foreground-muted)]">{integration.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      integration.status === 'connected'
                        ? 'bg-[#7A9E7A]/15 text-[#7A9E7A]'
                        : 'bg-[var(--background-secondary)] text-[var(--foreground-muted)]'
                    }`}>
                      {integration.status === 'connected' ? '✓ Connected' : 'Disconnected'}
                    </span>
                    <button className={`btn-secondary text-sm ${
                      integration.status === 'connected' ? 'text-[var(--error)]' : ''
                    }`}>
                      {integration.status === 'connected' ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="card">
              <h2 className="text-xl font-semibold text-[var(--foreground)] mb-6">Notification Preferences</h2>
              <div className="space-y-4">
                {[
                  { id: 'class-reminders', label: 'Class Reminders', description: 'Get notified 30 minutes before your live classes' },
                  { id: 'new-students', label: 'New Student Joins', description: 'When a new student joins your class' },
                  { id: 'comments', label: 'Community Comments', description: 'When someone comments on your posts' },
                  { id: 'mentor-sessions', label: 'Mentor Session Reminders', description: 'Reminders for upcoming mentor bookings' },
                  { id: 'weekly-digest', label: 'Weekly Digest', description: 'Summary of your weekly activity' },
                ].map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-3 border-b border-[var(--border)] last:border-0">
                    <div>
                      <h4 className="font-medium text-[var(--foreground)]">{item.label}</h4>
                      <p className="text-sm text-[var(--foreground-muted)]">{item.description}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--primary)]"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Billing Tab */}
          {activeTab === 'billing' && (
            <div className="space-y-4">
              <div className="card bg-gradient-to-r from-[var(--primary)] to-[#5B8A8A] text-white">
                <h3 className="text-lg font-semibold mb-2">Current Plan</h3>
                <p className="text-3xl font-bold mb-1">R1,500<span className="text-lg font-normal">/month</span></p>
                <p className="opacity-90 mb-4">Teacher Pro Plan</p>
                <button className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors">
                  Upgrade Plan
                </button>
              </div>

              <div className="card">
                <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4">Payment Methods</h2>
                <div className="flex items-center justify-between p-4 bg-[var(--background-secondary)] rounded-lg mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">💳</span>
                    <div>
                      <p className="font-medium text-[var(--foreground)]">Visa ending in 4242</p>
                      <p className="text-sm text-[var(--foreground-muted)]">Expires 12/25</p>
                    </div>
                  </div>
                  <span className="text-sm text-[#7A9E7A] font-medium">Default</span>
                </div>
                <button className="btn-outline w-full">+ Add Payment Method</button>
              </div>

              <div className="card">
                <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4">Billing History</h2>
                <div className="space-y-3">
                  {[
                    { date: 'Mar 1, 2026', amount: 'R1,500', status: 'Paid' },
                    { date: 'Feb 1, 2026', amount: 'R1,500', status: 'Paid' },
                    { date: 'Jan 1, 2026', amount: 'R1,500', status: 'Paid' },
                  ].map((bill, i) => (
                    <div key={i} className="flex items-center justify-between py-3 border-b border-[var(--border)] last:border-0">
                      <div>
                        <p className="font-medium text-[var(--foreground)]">Teacher Pro Plan</p>
                        <p className="text-sm text-[var(--foreground-muted)]">{bill.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-[var(--foreground)]">{bill.amount}</p>
                        <p className="text-sm text-[#7A9E7A]">{bill.status}</p>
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
