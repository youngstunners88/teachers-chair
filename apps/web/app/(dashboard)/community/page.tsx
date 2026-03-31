'use client';

import { useState } from 'react';
import { Icons } from '../../../components/Icons';

const communityPosts = [
  {
    id: 1,
    author: 'Sarah M.',
    role: 'Primary Teacher',
    content: 'Just discovered an amazing way to teach fractions using pizza slices! My grade 3s absolutely loved it. Anyone want the lesson plan?',
    likes: 24,
    comments: 8,
    time: '2 hours ago',
    tags: ['Math', 'Grade 3', 'Lesson Ideas'],
  },
  {
    id: 2,
    author: 'David K.',
    role: 'Science Teacher',
    content: 'Going live tomorrow at 2pm for a virtual science experiment on chemical reactions. Suitable for grades 6-8. Link will be shared 30 mins before!',
    likes: 45,
    comments: 12,
    time: '5 hours ago',
    tags: ['Science', 'Live Class', 'Grade 6-8'],
  },
];

const activeTeachers = [
  { name: 'Sarah M.', status: 'live', subject: 'Math', viewers: 23 },
  { name: 'David K.', status: 'offline', subject: 'Science', lastSeen: '2h ago' },
  { name: 'Thandi N.', status: 'live', subject: 'Math', viewers: 45 },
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
    <div className="p-6 lg:p-8" style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '2rem', marginBottom: 8 }}>Community</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Connect, share, and learn with teachers worldwide
        </p>
      </div>

      {/* Tabs */}
      <div style={{ 
        display: 'flex', 
        gap: 4, 
        padding: 4,
        background: 'var(--cream-dark)',
        borderRadius: 12,
        width: 'fit-content',
        marginBottom: 32
      }}>
        {(['feed', 'live', 'mentors'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              border: 'none',
              background: activeTab === tab ? 'white' : 'transparent',
              color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: activeTab === tab ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* WhatsApp Link */}
      <div style={{ marginBottom: 24 }}>
        <a 
          href="/community/whatsapp" 
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 20px',
            background: '#25D366',
            color: 'white',
            borderRadius: 8,
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '0.875rem'
          }}
        >
          <Icons.Phone />
          WhatsApp Messaging
        </a>
      </div>

      {/* Feed Tab */}
      {activeTab === 'feed' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
          {/* Main Feed */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Create Post */}
            <div className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'var(--gold)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 600
                }}>
                  SJ
                </div>
                <textarea
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder="Share something with the community..."
                  style={{
                    flex: 1,
                    background: 'var(--cream-dark)',
                    border: 'none',
                    borderRadius: 12,
                    padding: 16,
                    resize: 'none',
                    height: 100,
                    fontFamily: 'inherit',
                    fontSize: '0.9375rem'
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn-icon"><Icons.Image /></button>
                  <button className="btn-icon"><Icons.Bookmark /></button>
                </div>
                <button className="btn-primary" disabled={!newPost.trim()}>
                  Post
                </button>
              </div>
            </div>

            {/* Posts */}
            {communityPosts.map((post) => (
              <div key={post.id} className="glass-card" style={{ padding: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <div style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: 'var(--sage)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 600
                  }}>
                    {post.author.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{post.author}</h4>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{post.role} • {post.time}</p>
                  </div>
                </div>

                <p style={{ color: 'var(--text-primary)', marginBottom: 16, lineHeight: 1.6 }}>
                  {post.content}
                </p>

                <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                  {post.tags.map((tag) => (
                    <span 
                      key={tag}
                      style={{
                        padding: '4px 12px',
                        background: 'var(--gold-glow)',
                        color: 'var(--gold-dark)',
                        borderRadius: 20,
                        fontSize: '0.75rem',
                        fontWeight: 600
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div style={{ 
                  display: 'flex', 
                  gap: 24, 
                  paddingTop: 16,
                  borderTop: '1px solid rgba(31, 26, 20, 0.06)'
                }}>
                  <button 
                    onClick={() => handleLike(post.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      background: 'transparent',
                      border: 'none',
                      color: likedPosts.includes(post.id) ? 'var(--live)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      fontWeight: 500
                    }}
                  >
                    <Icons.Heart />
                    {post.likes + (likedPosts.includes(post.id) ? 1 : 0)}
                  </button>
                  <button className="btn-ghost" style={{ padding: 0 }}>
                    <Icons.Message />
                    {post.comments}
                  </button>
                  <button className="btn-ghost" style={{ padding: 0 }}>
                    <Icons.Share />
                    Share
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Active Now */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1.125rem', marginBottom: 16, color: 'var(--text-primary)' }}>
                Active Teachers
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {activeTeachers.map((teacher, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: teacher.status === 'live' ? 'var(--live)' : 'var(--text-muted)'
                      }} />
                      <div>
                        <p style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{teacher.name}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{teacher.subject}</p>
                      </div>
                    </div>
                    {teacher.status === 'live' ? (
                      <span style={{ fontSize: '0.75rem', color: 'var(--live)', fontWeight: 600 }}>
                        {teacher.viewers} watching
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{teacher.lastSeen}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Trending Topics */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1.125rem', marginBottom: 16, color: 'var(--text-primary)' }}>
                Trending Topics
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {['#DistanceLearning', '#STEMActivities', '#ClassroomManagement', '#EdTech', '#LessonPlanning'].map((tag) => (
                  <div key={tag} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--gold)', fontSize: '0.875rem' }}>{tag}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{Math.floor(Math.random() * 500 + 100)} posts</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Tab */}
      {activeTab === 'live' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
          {activeTeachers
            .filter(t => t.status === 'live')
            .map((teacher, i) => (
              <div key={i} className="glass-card" style={{ cursor: 'pointer' }}>
                <div style={{
                  height: 160,
                  background: 'linear-gradient(135deg, var(--gold) 0%, var(--sage) 100%)',
                  borderRadius: 'var(--radius) var(--radius) 0 0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}>
                  <span style={{
                    position: 'absolute',
                    top: 12,
                    left: 12,
                    padding: '4px 10px',
                    background: 'var(--live)',
                    color: 'white',
                    borderRadius: 20,
                    fontSize: '0.75rem',
                    fontWeight: 600
                  }}>
                    LIVE
                  </span>
                  <Icons.Video style={{ width: 48, height: 48, color: 'white' }} />
                </div>
                <div style={{ padding: 20 }}>
                  <h3 style={{ fontWeight: 600, marginBottom: 4 }}>{teacher.name}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                    {teacher.subject} Class
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      {teacher.viewers} watching
                    </span>
                    <button className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.875rem' }}>
                      Join
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Mentors Tab */}
      {activeTab === 'mentors' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
          {[
            { name: 'Dr. Emily Chen', role: 'Curriculum Expert', specialty: 'STEM Education', rating: 4.9, sessions: 234 },
            { name: 'Prof. Michael Brown', role: 'Education Researcher', specialty: 'Learning Psychology', rating: 4.8, sessions: 189 },
            { name: 'Linda Okonkwo', role: 'Veteran Teacher', specialty: 'Classroom Management', rating: 5.0, sessions: 312 },
          ].map((mentor, i) => (
            <div key={i} className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <div style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--gold) 0%, var(--sage) 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '1.25rem',
                  fontWeight: 600
                }}>
                  {mentor.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 style={{ fontWeight: 600, marginBottom: 2 }}>{mentor.name}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{mentor.role}</p>
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Icons.Book />
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{mentor.specialty}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icons.Award />
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                    {mentor.rating} ({mentor.sessions} sessions)
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-primary" style={{ flex: 1 }}>Book Session</button>
                <button className="btn-secondary">Message</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
