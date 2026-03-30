'use client';

import { useState } from 'react';

const socialPlatforms = [
  { id: 'twitter', name: 'X / Twitter', icon: '𝕏' },
  { id: 'facebook', name: 'Facebook', icon: 'f' },
  { id: 'instagram', name: 'Instagram', icon: '📷' },
  { id: 'tiktok', name: 'TikTok', icon: '🎵' },
  { id: 'linkedin', name: 'LinkedIn', icon: 'in' },
  { id: 'whatsapp', name: 'WhatsApp', icon: '💬' },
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
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const mockLink = `https://classin.com/join/${Date.now()}`;
    setShareLink(mockLink);
    setIsLive(true);
    
    // Auto copy to clipboard
    navigator.clipboard.writeText(mockLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const togglePlatform = (id: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(id) 
        ? prev.filter(p => p !== id)
        : [...prev, id]
    );
  };

  const shareToPlatform = (platformId: string) => {
    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareLink)}&text=${encodeURIComponent(`🔴 I'm teaching live now: ${title}`)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareLink)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareLink)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`🔴 Live class: ${title}\n${shareLink}`)}`,
    };
    
    window.open(urls[platformId], '_blank', 'width=600,height=400');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `🔴 Live: ${title}`,
          text: `Join my live class: ${title}`,
          url: shareLink,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[#D9A441] to-[#E85D5D] mb-4 animate-pulse">
          <span className="text-4xl">🔴</span>
        </div>
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
          Go Live
        </h1>
        <p className="text-[var(--foreground-muted)]">
          Start your live class in seconds and share with your students
        </p>
      </div>

      {!isLive ? (
        <div className="card max-w-2xl mx-auto">
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-6">
            Class Details
          </h2>
          
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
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
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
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
                <option value="music">Music</option>
                <option value="pe">Physical Education</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Live Provider
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setProvider('classin')}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    provider === 'classin'
                      ? 'border-[var(--primary)] bg-[var(--primary-light)]'
                      : 'border-[var(--border)] hover:border-[var(--primary)]'
                  }`}
                >
                  <div className="font-semibold text-[var(--foreground)]">ClassIn</div>
                  <div className="text-sm text-[var(--foreground-muted)]">Recommended</div>
                </button>
                <button
                  onClick={() => setProvider('paricall')}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    provider === 'paricall'
                      ? 'border-[var(--primary)] bg-[var(--primary-light)]'
                      : 'border-[var(--border)] hover:border-[var(--primary)]'
                  }`}
                >
                  <div className="font-semibold text-[var(--foreground)]">Paricall</div>
                  <div className="text-sm text-[var(--foreground-muted)]">Privacy-focused</div>
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleGoLive}
            disabled={!title || !subject}
            className="btn-golive w-full py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            🔴 Start Live Class
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Live Status */}
          <div className="card bg-gradient-to-r from-[#7A9E7A]/10 to-[#5B8A8A]/10 border-[#7A9E7A]">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#7A9E7A] flex items-center justify-center text-white text-2xl">
                ✓
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--foreground)]">
                  You're Live! 🎉
                </h2>
                <p className="text-[var(--foreground-muted)]">
                  Your class is now running on {provider === 'classin' ? 'ClassIn' : 'Paricall'}
                </p>
              </div>
            </div>
          </div>

          {/* Share Link */}
          <div className="card">
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">
              Share This Link
            </h3>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={shareLink}
                readOnly
                className="input flex-1 bg-[var(--background-secondary)]"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareLink);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="btn-primary whitespace-nowrap"
              >
                {copied ? '✓ Copied!' : '📋 Copy'}
              </button>
            </div>
            
            {/* Native Share */}
            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button
                onClick={handleNativeShare}
                className="btn-outline w-full"
              >
                📱 Share via Device
              </button>
            )}
          </div>

          {/* Social Platforms */}
          <div className="card">
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">
              Share to Social Media
            </h3>
            
            {/* Platform Selection */}
            <div className="flex flex-wrap gap-2 mb-6">
              {socialPlatforms.map((platform) => (
                <button
                  key={platform.id}
                  onClick={() => togglePlatform(platform.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all ${
                    selectedPlatforms.includes(platform.id)
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--background-secondary)] text-[var(--foreground-muted)]'
                  }`}
                >
                  <span>{platform.icon}</span>
                  <span>{platform.name}</span>
                </button>
              ))}
            </div>

            {/* Share Buttons */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {selectedPlatforms.map((platformId) => {
                const platform = socialPlatforms.find(p => p.id === platformId);
                if (!platform) return null;
                return (
                  <button
                    key={platformId}
                    onClick={() => shareToPlatform(platformId)}
                    className="btn-secondary flex items-center justify-center gap-2"
                  >
                    <span>{platform.icon}</span>
                    <span>Share to {platform.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Join Class */}
          <div className="card text-center">
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">
              Join Your Class
            </h3>
            <a
              href={shareLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex items-center gap-2"
            >
              🎥 Open {provider === 'classin' ? 'ClassIn' : 'Paricall'}
            </a>
          </div>

          {/* End Class */}
          <button
            onClick={() => {
              setIsLive(false);
              setShareLink('');
              setTitle('');
            }}
            className="w-full py-3 text-[var(--error)] hover:bg-[var(--error)]/10 rounded-xl transition-colors"
          >
            🔴 End Live Class
          </button>
        </div>
      )}
    </div>
  );
}
