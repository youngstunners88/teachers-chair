'use client';

import { useState } from 'react';

const communityPosts = [
  {
    id: 1,
    author: 'Sarah M.',
    avatar: '👩‍🏫',
    role: 'Primary Teacher',
    content: 'Just discovered an amazing way to teach fractions using pizza slices! 🍕 My grade 3s absolutely loved it. Anyone want the lesson plan?',
    likes: 24,
    comments: 8,
    time: '2 hours ago',
    tags: ['Math', 'Grade 3', 'Lesson Ideas'],
  },
  {
    id: 2,
    author: 'David K.',
    avatar: '👨‍🏫',
    role: 'Science Teacher',
    content: 'Going live tomorrow at 2pm for a virtual science experiment on chemical reactions. Suitable for grades 6-8. Link will be shared 30 mins before! 🔬',
    likes: 45,
    comments: 12,
    time: '5 hours ago',
    tags: ['Science', 'Live Class', 'Grade 6-8'],
  },
  {
    id: 3,
    author: 'Thandi N.',
    avatar: '👩‍🏫',
    role: 'High School Math',
    content: 'Quick question: What tools are you all using for online assessments? Looking for alternatives that don\'t break the bank.',
    likes: 18,
    comments: 15,
    time: '8 hours ago',
    tags: ['Assessment', 'High School', 'Tools'],
  },
];

const activeTeachers = [
  { name: 'Sarah M.', status: 'live', subject: 'Math', viewers: 23 },
  { name: 'David K.', status: 'offline', subject: 'Science', lastSeen: '2h ago' },
  { name: 'Thandi N.', status: 'live', subject: 'Math', viewers: 45 },
  { name: 'James P.', status: 'offline', subject: 'English', lastSeen: '1d ago' },
  { name: 'Maria G.', status: 'live', subject: 'Art', viewers: 12 },
];

export default function CommunityPage() {
  const [newPost, setNewPost] = useState('');
  const [activeTab, setActiveTab] = useState<'feed' | 'live' | 'mentors'>('feed');
  const [likedPosts, setLikedPosts] = useState<number[]>([]);

  const handleLike = (id: number) => {
    setLikedPosts(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
          Community
        </h1>
        <p className="text-[var(--foreground-muted)]">
          Connect, share, and learn with teachers worldwide
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-[var(--background-secondary)] p-1 rounded-xl w-fit">
        {(['feed', 'live', 'mentors'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              activeTab === tab
                ? 'bg-white text-[var(--foreground)] shadow-sm'
                : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
            }`}
          >
            {tab === 'feed' && '📰 '}
            {tab === 'live' && '🔴 '}
            {tab === 'mentors' && '⭐ '}
            {tab}
          </button>
        ))}
      </div>

      {/* Feed Tab */}
      {activeTab === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Feed */}
          <div className="lg:col-span-2 space-y-4">
            {/* Create Post */}
            <div className="card">
              <div className="flex gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-[var(--primary)] flex items-center justify-center text-white font-bold">
                  Y
                </div>
                <textarea
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder="Share something with the community..."
                  className="flex-1 bg-[var(--background-secondary)] rounded-xl p-3 resize-none h-24 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                />
              </div>
              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  <button className="p-2 text-[var(--foreground-muted)] hover:text-[var(--primary)] rounded-lg hover:bg-[var(--primary-light)] transition-colors">
                    🖼️
                  </button>
                  <button className="p-2 text-[var(--foreground-muted)] hover:text-[var(--primary)] rounded-lg hover:bg-[var(--primary-light)] transition-colors">
                    📎
                  </button>
                  <button className="p-2 text-[var(--foreground-muted)] hover:text-[var(--primary)] rounded-lg hover:bg-[var(--primary-light)] transition-colors">
                    🏷️
                  </button>
                </div>
                <button 
                  className="btn-primary"
                  disabled={!newPost.trim()}
                >
                  Post
                </button>
              </div>
            </div>

            {/* Posts */}
            {communityPosts.map((post) => (
              <div key={post.id} className="card">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{post.avatar}</div>
                    <div>
                      <h4 className="font-semibold text-[var(--foreground)]">{post.author}</h4>
                      <p className="text-sm text-[var(--foreground-muted)]">{post.role} • {post.time}</p>
                    </div>
                  </div>
                </div>

                <p className="text-[var(--foreground)] mb-4">{post.content}</p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.map((tag) => (
                    <span 
                      key={tag}
                      className="px-3 py-1 bg-[var(--primary-light)] text-[var(--primary)] text-sm rounded-full"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-6 pt-4 border-t border-[var(--border)]">
                  <button 
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-2 transition-colors ${
                      likedPosts.includes(post.id) ? 'text-[#E85D5D]' : 'text-[var(--foreground-muted)]'
                    }`}
                  >
                    <span>{likedPosts.includes(post.id) ? '❤️' : '🤍'}</span>
                    <span>{post.likes + (likedPosts.includes(post.id) ? 1 : 0)}</span>
                  </button>
                  <button className="flex items-center gap-2 text-[var(--foreground-muted)] hover:text-[var(--primary)]">
                    <span>💬</span>
                    <span>{post.comments}</span>
                  </button>
                  <button className="flex items-center gap-2 text-[var(--foreground-muted)] hover:text-[var(--primary)]">
                    <span>🔄</span>
                    <span>Share</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Active Now */}
            <div className="card">
              <h3 className="font-semibold text-[var(--foreground)] mb-4">Active Teachers</h3>
              <div className="space-y-3">
                {activeTeachers.slice(0, 4).map((teacher, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${teacher.status === 'live' ? 'bg-[#E85D5D]' : 'bg-[var(--foreground-muted)]'}`} />
                      <div>
                        <p className="font-medium text-[var(--foreground)] text-sm">{teacher.name}</p>
                        <p className="text-xs text-[var(--foreground-muted)]">{teacher.subject}</p>
                      </div>
                    </div>
                    {teacher.status === 'live' ? (
                      <span className="text-xs text-[#E85D5D] font-medium">🔴 {teacher.viewers}</span>
                    ) : (
                      <span className="text-xs text-[var(--foreground-muted)]">{teacher.lastSeen}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Trending Topics */}
            <div className="card">
              <h3 className="font-semibold text-[var(--foreground)] mb-4">Trending Topics</h3>
              <div className="space-y-2">
                {['#DistanceLearning', '#STEMActivities', '#ClassroomManagement', '#EdTech', '#LessonPlanning'].map((tag) => (
                  <div key={tag} className="flex items-center justify-between py-2">
                    <span className="text-[var(--primary)] text-sm">{tag}</span>
                    <span className="text-xs text-[var(--foreground-muted)]">{Math.floor(Math.random() * 500 + 100)} posts</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Tab */}
      {activeTab === 'live' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeTeachers
            .filter(t => t.status === 'live')
            .map((teacher, i) => (
              <div key={i} className="card group cursor-pointer">
                <div className="relative bg-gradient-to-br from-[var(--primary)] to-[#5B8A8A] rounded-lg h-40 mb-4 flex items-center justify-center">
                  <div className="absolute top-3 left-3 bg-[#E85D5D] text-white text-xs px-2 py-1 rounded-full">
                    🔴 LIVE
                  </div>
                  <div className="text-6xl">👨‍🏫</div>
                </div>
                <h3 className="font-semibold text-[var(--foreground)]">{teacher.name}</h3>
                <p className="text-sm text-[var(--foreground-muted)] mb-2">{teacher.subject} Class</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--foreground-muted)]">👥 {teacher.viewers} watching</span>
                  <button className="btn-primary text-sm">Join</button>
                </div>
              </div>
            ))}
          
          {/* Empty State for more live classes */}
          <div className="card flex flex-col items-center justify-center h-64 border-dashed border-2 border-[var(--border)]">
            <div className="text-4xl mb-2">🔴</div>
            <p className="text-[var(--foreground-muted)] text-center">
              No more live classes right now
            </p>
            <button 
              onClick={() => window.location.href = '/live'}
              className="btn-primary mt-4"
            >
              Go Live
            </button>
          </div>
        </div>
      )}

      {/* Mentors Tab */}
      {activeTab === 'mentors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: 'Dr. Emily Chen', role: 'Curriculum Expert', specialty: 'STEM Education', rating: 4.9, sessions: 234 },
            { name: 'Prof. Michael Brown', role: 'Education Researcher', specialty: 'Learning Psychology', rating: 4.8, sessions: 189 },
            { name: 'Linda Okonkwo', role: 'Veteran Teacher', specialty: 'Classroom Management', rating: 5.0, sessions: 312 },
            { name: 'James Wilson', role: 'Tech Integration', specialty: 'EdTech Tools', rating: 4.7, sessions: 156 },
          ].map((mentor, i) => (
            <div key={i} className="card">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--primary)] to-[#5B8A8A] flex items-center justify-center text-white text-2xl font-bold">
                  {mentor.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--foreground)]">{mentor.name}</h3>
                  <p className="text-sm text-[var(--foreground-muted)]">{mentor.role}</p>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <span>📚</span>
                  <span className="text-[var(--foreground)]">{mentor.specialty}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span>⭐</span>
                  <span className="text-[var(--foreground)]">{mentor.rating} ({mentor.sessions} sessions)</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="btn-primary flex-1">Book Session</button>
                <button className="btn-outline">Message</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
