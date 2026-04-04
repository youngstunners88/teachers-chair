'use client';

import { useState } from 'react';
import { Icons } from '../../../components/Icons';

const socialPlatforms = [
  { id: 'twitter', name: 'X (Twitter)', icon: Icons.Twitter },
  { id: 'facebook', name: 'Facebook', icon: Icons.Facebook },
  { id: 'instagram', name: 'Instagram', icon: Icons.Instagram },
  { id: 'linkedin', name: 'LinkedIn', icon: Icons.Linkedin },
];

export default function GoLivePage() {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [provider, setProvider] = useState('classin');
  const [isLive, setIsLive] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['twitter', 'facebook']);

  const handleGoLive = async () => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const mockLink = `https://classin.com/join/${Date.now()}`;
    setShareLink(mockLink);
    setIsLive(true);
    navigator.clipboard.writeText(mockLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const togglePlatform = (id: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const shareToPlatform = (platformId: string) => {
    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareLink)}&text=${encodeURIComponent(`I'm teaching live now: ${title}`)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareLink)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareLink)}`,
    };
    window.open(urls[platformId], '_blank', 'width=600,height=400');
  };

  return (
    <div className="p-6 lg:p-8" style={{ maxWidth: 800, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--live) 0%, #C0392B 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px'
        }}>
          <Icons.Video />
        </div>
        <h1 style={{ fontSize: '2rem', marginBottom: 8 }}>Go Live</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Start your live class in seconds and share with your students
        </p>
      </div>

      {!isLive ? (
        <div className="glass-card" style={{ padding: 32 }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 24, color: 'var(--text-primary)' }}>
            Class Details
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 24 }}>
            <div>
              <label style={{ 
                display: 'block', 
                fontSize: '0.875rem', 
                fontWeight: 600,
                marginBottom: 8,
                color: 'var(--text-primary)'
              }}>
                Class Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Algebra Fundamentals - Live Q&A"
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
                Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="input"
              >
                <option value="">Select subject...</option>
                <option value="math">Mathematics</option>
                <option value="english">English</option>
                <option value="science">Science</option>
                <option value="history">History</option>
                <option value="art">Art</option>
              </select>
            </div>

            <div>
              <label style={{ 
                display: 'block', 
                fontSize: '0.875rem', 
                fontWeight: 600,
                marginBottom: 12,
                color: 'var(--text-primary)'
              }}>
                Live Provider
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <button
                  onClick={() => setProvider('classin')}
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    border: `2px solid ${provider === 'classin' ? 'var(--gold)' : 'rgba(31, 26, 20, 0.08)'}`,
                    background: provider === 'classin' ? 'var(--gold-glow)' : 'var(--warm-white)',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>ClassIn</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Recommended</div>
                </button>
                <button
                  onClick={() => setProvider('paricall')}
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    border: `2px solid ${provider === 'paricall' ? 'var(--gold)' : 'rgba(31, 26, 20, 0.08)'}`,
                    background: provider === 'paricall' ? 'var(--gold-glow)' : 'var(--warm-white)',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Paricall</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Privacy-focused</div>
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleGoLive}
            disabled={!title || !subject}
            className="btn-golive"
            style={{ width: '100%', padding: '16px 24px' }}
          >
            Start Live Class
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Live Status */}
          <div className="glass-card" style={{ 
            padding: 24, 
            background: 'linear-gradient(135deg, rgba(107, 155, 107, 0.1) 0%, rgba(139, 168, 136, 0.05) 100%)',
            borderColor: 'rgba(107, 155, 107, 0.2)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <Icons.Check />
              </div>
              <div>
                <h2 style={{ fontSize: '1.25rem', marginBottom: 4 }}>You are Live!</h2>
                <p style={{ color: 'var(--text-muted)' }}>
                  Your class is running on {provider === 'classin' ? 'ClassIn' : 'Paricall'}
                </p>
              </div>
            </div>
          </div>

          {/* Share Link */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '1.125rem', marginBottom: 16, color: 'var(--text-primary)' }}>
              Share This Link
            </h3>
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <input
                type="text"
                value={shareLink}
                readOnly
                className="input"
                style={{ background: 'var(--cream-dark)' }}
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareLink);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="btn-secondary"
                style={{ whiteSpace: 'nowrap' }}
              >
                {copied ? <><Icons.Check /> Copied</> : <><Icons.Copy /> Copy</>}
              </button>
            </div>
          </div>

          {/* Social Platforms */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '1.125rem', marginBottom: 16, color: 'var(--text-primary)' }}>
              Share to Social Media
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
              {socialPlatforms.map((platform) => {
                const Icon = platform.icon;
                const isSelected = selectedPlatforms.includes(platform.id);
                return (
                  <button
                    key={platform.id}
                    onClick={() => togglePlatform(platform.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 16px',
                      borderRadius: 20,
                      border: 'none',
                      background: isSelected ? 'var(--gold)' : 'var(--cream-dark)',
                      color: isSelected ? 'white' : 'var(--text-secondary)',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Icon />
                    {platform.name}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
              {selectedPlatforms.map((platformId) => {
                const platform = socialPlatforms.find(p => p.id === platformId);
                if (!platform) return null;
                const Icon = platform.icon;
                return (
                  <button
                    key={platformId}
                    onClick={() => shareToPlatform(platformId)}
                    className="btn-secondary"
                    style={{ justifyContent: 'center' }}
                  >
                    <Icon />
                    Share
                  </button>
                );
              })}
            </div>
          </div>

          {/* Join Class */}
          <div className="glass-card" style={{ padding: 24, textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.125rem', marginBottom: 16, color: 'var(--text-primary)' }}>
              Join Your Class
            </h3>
            <a
              href={shareLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <Icons.ExternalLink />
              Open {provider === 'classin' ? 'ClassIn' : 'Paricall'}
            </a>
          </div>

          {/* End Class */}
          <button
            onClick={() => {
              setIsLive(false);
              setShareLink('');
              setTitle('');
            }}
            style={{
              width: '100%',
              padding: 16,
              background: 'transparent',
              border: 'none',
              color: 'var(--error)',
              fontWeight: 600,
              cursor: 'pointer',
              borderRadius: 12
            }}
          >
            End Live Class
          </button>
        </div>
      )}
    </div>
  );
}
