'use client';

import Link from 'next/link';
import { Icons } from '../Icons';

const agents = [
  {
    id: 'hermes',
    name: 'Hermes',
    tagline: 'Your Teaching Assistant',
    description:
      'Helps you plan lessons, find resources, create quizzes, and make videos for your learners.',
    color: '#8b5cf6',
    icon: Icons.Book,
    href: '/agents/hermes',
  },
  {
    id: 'spacebot',
    name: 'SpaceBot',
    tagline: 'Your Builder',
    description:
      'Builds trackers, connects tools, creates automations, and scans documents to save you time.',
    color: '#06b6d4',
    icon: Icons.Wrench,
    href: '/agents/spacebot',
  },
];

export function AgentSelector() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
      {agents.map((agent) => {
        const Icon = agent.icon;
        return (
          <Link
            key={agent.id}
            href={agent.href}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
              padding: 32,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 24,
              textDecoration: 'none',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 18,
                background: `${agent.color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: agent.color,
              }}
            >
              <Icon />
            </div>
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: 'white', marginBottom: 4 }}>
                {agent.name}
              </h2>
              <p style={{ fontSize: 14, color: agent.color, fontWeight: 600, marginBottom: 8 }}>
                {agent.tagline}
              </p>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', lineHeight: 1.5 }}>
                {agent.description}
              </p>
            </div>
            <div
              style={{
                marginTop: 'auto',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 14,
                fontWeight: 600,
                color: 'white',
              }}
            >
              Start chatting <Icons.ArrowRight />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
