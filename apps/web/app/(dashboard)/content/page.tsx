'use client';

import { useState } from 'react';
import { Icons } from '../../../components/Icons';

const plugins = [
  { 
    id: 'twinkl', 
    name: 'Twinkl', 
    description: 'Worksheets & activities',
    color: 'var(--terracotta)',
    bg: 'rgba(199, 120, 94, 0.12)'
  },
  { 
    id: 'pinterest', 
    name: 'Pinterest', 
    description: 'Pin lessons & resources',
    color: 'var(--live)',
    bg: 'rgba(231, 76, 60, 0.12)'
  },
  { 
    id: 'canva', 
    name: 'Canva', 
    description: 'Create visual content',
    color: 'var(--sage)',
    bg: 'rgba(139, 168, 136, 0.15)'
  },
  { 
    id: 'skool', 
    name: 'Skool', 
    description: 'Community management',
    color: 'var(--gold)',
    bg: 'rgba(212, 168, 83, 0.15)'
  },
];

const mockResources = [
  { id: 1, title: 'Multiplication Tables Poster', subject: 'Mathematics', age: '8-10', type: 'worksheet' },
  { id: 2, title: 'Weather Cycle Diagram', subject: 'Science', age: '9-12', type: 'poster' },
  { id: 3, title: 'Reading Comprehension Cards', subject: 'English', age: '7-9', type: 'activity' },
  { id: 4, title: 'Fraction Wall Printable', subject: 'Mathematics', age: '8-11', type: 'worksheet' },
];

export default function ContentStudioPage() {
  const [activePlugin, setActivePlugin] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(mockResources);
  const [imported, setImported] = useState<number[]>([]);
  const [pinTitle, setPinTitle] = useState('');
  const [pinDescription, setPinDescription] = useState('');
  const [pinSuccess, setPinSuccess] = useState(false);

  const handleSearch = () => {
    const filtered = mockResources.filter(r => 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.subject.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setSearchResults(filtered);
  };

  const handleImport = (id: number) => {
    setImported([...imported, id]);
    setTimeout(() => setImported(imported.filter(i => i !== id)), 2000);
  };

  const handlePinToPinterest = () => {
    setTimeout(() => {
      setPinSuccess(true);
      setTimeout(() => {
        setPinSuccess(false);
        setPinTitle('');
        setPinDescription('');
      }, 3000);
    }, 1000);
  };

  return (
    <div className="p-6 lg:p-8" style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '2rem', marginBottom: 8 }}>Content Studio</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Import, create, and manage your teaching resources
        </p>
      </div>

      {/* Plugin Grid */}
      {!activePlugin && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', 
          gap: 20,
          marginBottom: 40
        }}>
          {plugins.map((plugin) => (
            <button
              key={plugin.id}
              onClick={() => setActivePlugin(plugin.id)}
              className="glass-card"
              style={{ 
                padding: 28, 
                textAlign: 'left',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <div style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                background: plugin.bg,
                color: plugin.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16
              }}>
                <Icons.Book />
              </div>
              <h3 style={{ 
                fontSize: '1.25rem', 
                marginBottom: 4,
                color: 'var(--text-primary)'
              }}>
                {plugin.name}
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                {plugin.description}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Twinkl Plugin */}
      {activePlugin === 'twinkl' && (
        <div style={{ maxWidth: 800 }}>
          <button
            onClick={() => setActivePlugin(null)}
            className="btn-ghost"
            style={{ marginBottom: 20 }}
          >
            <Icons.ArrowLeft />
            Back to plugins
          </button>
          
          <div className="glass-card" style={{ padding: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <div style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                background: 'rgba(199, 120, 94, 0.12)',
                color: 'var(--terracotta)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Icons.Book />
              </div>
              <div>
                <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>Twinkl</h2>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Search and import teaching resources</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search resources (e.g., math worksheets grade 5)..."
                className="input"
              />
              <button onClick={handleSearch} className="btn-primary">
                <Icons.Search />
                Search
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {searchResults.map((resource) => (
                <div 
                  key={resource.id} 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 16,
                    background: 'var(--cream-dark)',
                    borderRadius: 12
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{
                      width: 48,
                      height: 48,
                      borderRadius: 10,
                      background: 'var(--warm-white)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--terracotta)'
                    }}>
                      <Icons.FileText />
                    </div>
                    <div>
                      <h4 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{resource.title}</h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        {resource.subject} • Ages {resource.age}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleImport(resource.id)}
                    className={imported.includes(resource.id) ? 'btn-primary' : 'btn-secondary'}
                    style={{ 
                      background: imported.includes(resource.id) ? 'var(--success)' : undefined 
                    }}
                  >
                    {imported.includes(resource.id) ? <><Icons.Check /> Imported</> : 'Import'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pinterest Plugin */}
      {activePlugin === 'pinterest' && (
        <div style={{ maxWidth: 600 }}>
          <button
            onClick={() => setActivePlugin(null)}
            className="btn-ghost"
            style={{ marginBottom: 20 }}
          >
            <Icons.ArrowLeft />
            Back to plugins
          </button>
          
          <div className="glass-card" style={{ padding: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <div style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                background: 'rgba(231, 76, 60, 0.12)',
                color: 'var(--live)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Icons.Bookmark />
              </div>
              <div>
                <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>Pinterest</h2>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Pin lessons and resources</p>
              </div>
            </div>

            {pinSuccess ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'var(--success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  margin: '0 auto 20px'
                }}>
                  <Icons.Check />
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 8 }}>Pinned Successfully!</h3>
                <p style={{ color: 'var(--text-muted)' }}>Your lesson has been pinned to Pinterest</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: 600,
                    marginBottom: 8,
                    color: 'var(--text-primary)'
                  }}>
                    Pin Title
                  </label>
                  <input
                    type="text"
                    value={pinTitle}
                    onChange={(e) => setPinTitle(e.target.value)}
                    placeholder="e.g., Grade 5 Math Worksheets - Free Printable"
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
                    Description
                  </label>
                  <textarea
                    value={pinDescription}
                    onChange={(e) => setPinDescription(e.target.value)}
                    placeholder="Describe your lesson plan or resource..."
                    rows={4}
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
                    Image
                  </label>
                  <div style={{
                    border: '2px dashed rgba(31, 26, 20, 0.15)',
                    borderRadius: 12,
                    padding: 40,
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}>
                    <div style={{ color: 'var(--text-muted)', marginBottom: 8 }}>
                      <Icons.Upload />
                    </div>
                    <p style={{ color: 'var(--text-muted)' }}>Upload an image or paste a link</p>
                  </div>
                </div>

                <button
                  onClick={handlePinToPinterest}
                  disabled={!pinTitle || !pinDescription}
                  className="btn-primary"
                  style={{ width: '100%', padding: 16 }}
                >
                  <Icons.Bookmark />
                  Pin to Pinterest
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Canva Plugin */}
      {activePlugin === 'canva' && (
        <div style={{ maxWidth: 600 }}>
          <button
            onClick={() => setActivePlugin(null)}
            className="btn-ghost"
            style={{ marginBottom: 20 }}
          >
            <Icons.ArrowLeft />
            Back to plugins
          </button>
          
          <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
            <div style={{
              width: 80,
              height: 80,
              borderRadius: 20,
              background: 'rgba(139, 168, 136, 0.15)',
              color: 'var(--sage)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px'
            }}>
              <Icons.Image />
            </div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: 12 }}>Canva Integration</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
              Create beautiful visual content for your lessons directly in Canva. Import your designs automatically.
            </p>
            <button className="btn-primary">
              <Icons.ExternalLink />
              Launch Canva
            </button>
          </div>
        </div>
      )}

      {/* Skool Plugin */}
      {activePlugin === 'skool' && (
        <div style={{ maxWidth: 600 }}>
          <button
            onClick={() => setActivePlugin(null)}
            className="btn-ghost"
            style={{ marginBottom: 20 }}
          >
            <Icons.ArrowLeft />
            Back to plugins
          </button>
          
          <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
            <div style={{
              width: 80,
              height: 80,
              borderRadius: 20,
              background: 'rgba(212, 168, 83, 0.15)',
              color: 'var(--gold)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px'
            }}>
              <Icons.Users />
            </div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: 12 }}>Skool Community</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
              Sync your lessons with your Skool community. Manage students and content in one place.
            </p>
            <button className="btn-primary">
              <Icons.Link />
              Connect Skool
            </button>
          </div>
        </div>
      )}

      {/* Recent Content */}
      {!activePlugin && (
        <div className="glass-card" style={{ padding: 28 }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: 20, color: 'var(--text-primary)' }}>
            Recently Imported
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { title: 'Phonics Flashcards - Set A', source: 'Twinkl', date: '2 hours ago', icon: Icons.Book },
              { title: 'Classroom Rules Poster', source: 'Pinterest', date: 'Yesterday', icon: Icons.Bookmark },
              { title: 'Weekly Planner Template', source: 'Canva', date: '3 days ago', icon: Icons.Image },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      <Icon />
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.title}</p>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{item.source} • {item.date}</p>
                    </div>
                  </div>
                  <button className="btn-ghost" style={{ color: 'var(--gold)' }}>
                    View
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
