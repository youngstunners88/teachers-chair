'use client';

import { useState } from 'react';

const plugins = [
  { id: 'twinkl', name: 'Twinkl', icon: '📚', color: '#E85D5D', description: 'Worksheets & activities' },
  { id: 'pinterest', name: 'Pinterest', icon: '📌', color: '#D9A441', description: 'Pin lessons & resources' },
  { id: 'canva', name: 'Canva', icon: '🎨', color: '#5B8A8A', description: 'Create visual content' },
  { id: 'skool', name: 'Skool', icon: '🎓', color: '#7A9E7A', description: 'Community management' },
];

const mockResources = [
  { id: 1, title: 'Multiplication Tables Poster', subject: 'Mathematics', age: '8-10', type: 'worksheet' },
  { id: 2, title: 'Weather Cycle Diagram', subject: 'Science', age: '9-12', type: 'poster' },
  { id: 3, title: 'Reading Comprehension Cards', subject: 'English', age: '7-9', type: 'activity' },
  { id: 4, title: 'Fraction Wall Printable', subject: 'Mathematics', age: '8-11', type: 'worksheet' },
  { id: 5, title: 'Solar System Model', subject: 'Science', age: '10-13', type: 'project' },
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
    // Simulate search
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
    // Simulate API call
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
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
          Content Studio
        </h1>
        <p className="text-[var(--foreground-muted)]">
          Import, create, and manage your teaching resources
        </p>
      </div>

      {/* Plugin Grid */}
      {!activePlugin && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {plugins.map((plugin) => (
            <button
              key={plugin.id}
              onClick={() => setActivePlugin(plugin.id)}
              className="card p-6 text-left hover:shadow-lg transition-all hover:-translate-y-1 group"
            >
              <div 
                className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl mb-4 transition-transform group-hover:scale-110"
                style={{ backgroundColor: `${plugin.color}20` }}
              >
                {plugin.icon}
              </div>
              <h3 className="text-lg font-semibold text-[var(--foreground)] mb-1">
                {plugin.name}
              </h3>
              <p className="text-sm text-[var(--foreground-muted)]">
                {plugin.description}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Twinkl Plugin */}
      {activePlugin === 'twinkl' && (
        <div className="max-w-4xl">
          <button
            onClick={() => setActivePlugin(null)}
            className="text-[var(--foreground-muted)] hover:text-[var(--foreground)] mb-4 flex items-center gap-2"
          >
            ← Back to plugins
          </button>
          
          <div className="card mb-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-[#E85D5D]/20 flex items-center justify-center text-2xl">
                📚
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--foreground)]">Twinkl</h2>
                <p className="text-sm text-[var(--foreground-muted)]">Search and import teaching resources</p>
              </div>
            </div>

            <div className="flex gap-2 mb-6">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search resources (e.g., 'math worksheets grade 5')..."
                className="input flex-1"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button onClick={handleSearch} className="btn-primary">
                🔍 Search
              </button>
            </div>

            <div className="space-y-3">
              {searchResults.map((resource) => (
                <div key={resource.id} className="flex items-center justify-between p-4 bg-[var(--background-secondary)] rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-[#E85D5D]/10 flex items-center justify-center text-xl">
                      {resource.type === 'worksheet' ? '📝' : resource.type === 'poster' ? '🖼️' : '🎯'}
                    </div>
                    <div>
                      <h4 className="font-medium text-[var(--foreground)]">{resource.title}</h4>
                      <p className="text-sm text-[var(--foreground-muted)]">
                        {resource.subject} • Ages {resource.age}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleImport(resource.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      imported.includes(resource.id)
                        ? 'bg-[#7A9E7A] text-white'
                        : 'btn-secondary'
                    }`}
                  >
                    {imported.includes(resource.id) ? '✓ Imported' : 'Import'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pinterest Plugin */}
      {activePlugin === 'pinterest' && (
        <div className="max-w-2xl">
          <button
            onClick={() => setActivePlugin(null)}
            className="text-[var(--foreground-muted)] hover:text-[var(--foreground)] mb-4 flex items-center gap-2"
          >
            ← Back to plugins
          </button>
          
          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-[#D9A441]/20 flex items-center justify-center text-2xl">
                📌
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--foreground)]">Pinterest</h2>
                <p className="text-sm text-[var(--foreground-muted)]">Pin lessons and resources to your boards</p>
              </div>
            </div>

            {pinSuccess ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 rounded-full bg-[#7A9E7A] flex items-center justify-center text-white text-3xl mx-auto mb-4">
                  ✓
                </div>
                <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">Pinned Successfully!</h3>
                <p className="text-[var(--foreground-muted)]">Your lesson has been pinned to Pinterest</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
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
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                    Description
                  </label>
                  <textarea
                    value={pinDescription}
                    onChange={(e) => setPinDescription(e.target.value)}
                    placeholder="Describe your lesson plan or resource..."
                    rows={4}
                    className="input resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                    Image
                  </label>
                  <div className="border-2 border-dashed border-[var(--border)] rounded-xl p-8 text-center hover:border-[var(--primary)] transition-colors cursor-pointer">
                    <div className="text-4xl mb-2">🖼️</div>
                    <p className="text-[var(--foreground-muted)]">Upload an image or paste a link</p>
                  </div>
                </div>

                <button
                  onClick={handlePinToPinterest}
                  disabled={!pinTitle || !pinDescription}
                  className="btn-primary w-full py-3"
                >
                  📌 Pin to Pinterest
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Canva Plugin */}
      {activePlugin === 'canva' && (
        <div className="max-w-2xl">
          <button
            onClick={() => setActivePlugin(null)}
            className="text-[var(--foreground-muted)] hover:text-[var(--foreground)] mb-4 flex items-center gap-2"
          >
            ← Back to plugins
          </button>
          
          <div className="card text-center py-12">
            <div className="w-20 h-20 rounded-full bg-[#5B8A8A]/20 flex items-center justify-center text-4xl mx-auto mb-4">
              🎨
            </div>
            <h2 className="text-2xl font-bold text-[var(--foreground)] mb-2">Canva Integration</h2>
            <p className="text-[var(--foreground-muted)] mb-6 max-w-md mx-auto">
              Create beautiful visual content for your lessons directly in Canva. 
              Import your designs automatically.
            </p>
            <button className="btn-primary">
              🚀 Launch Canva
            </button>
          </div>
        </div>
      )}

      {/* Skool Plugin */}
      {activePlugin === 'skool' && (
        <div className="max-w-2xl">
          <button
            onClick={() => setActivePlugin(null)}
            className="text-[var(--foreground-muted)] hover:text-[var(--foreground)] mb-4 flex items-center gap-2"
          >
            ← Back to plugins
          </button>
          
          <div className="card text-center py-12">
            <div className="w-20 h-20 rounded-full bg-[#7A9E7A]/20 flex items-center justify-center text-4xl mx-auto mb-4">
              🎓
            </div>
            <h2 className="text-2xl font-bold text-[var(--foreground)] mb-2">Skool Community</h2>
            <p className="text-[var(--foreground-muted)] mb-6 max-w-md mx-auto">
              Sync your lessons with your Skool community. 
              Manage students and content in one place.
            </p>
            <button className="btn-primary">
              🔗 Connect Skool
            </button>
          </div>
        </div>
      )}

      {/* Recent Content */}
      {!activePlugin && (
        <div className="card">
          <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">
            Recently Imported
          </h3>
          <div className="space-y-3">
            {[
              { title: 'Phonics Flashcards - Set A', source: 'Twinkl', date: '2 hours ago', icon: '📚' },
              { title: 'Classroom Rules Poster', source: 'Pinterest', date: 'Yesterday', icon: '📌' },
              { title: 'Weekly Planner Template', source: 'Canva', date: '3 days ago', icon: '🎨' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-[var(--background-secondary)] rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{item.icon}</span>
                  <div>
                    <p className="font-medium text-[var(--foreground)]">{item.title}</p>
                    <p className="text-sm text-[var(--foreground-muted)]">{item.source} • {item.date}</p>
                  </div>
                </div>
                <button className="text-[var(--primary)] hover:underline text-sm">
                  View
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
