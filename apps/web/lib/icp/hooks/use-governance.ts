// lib/icp/hooks/use-governance.ts
// React hook for DAO governance

'use client';

import { useState, useEffect, useCallback } from 'react';

export type ProposalStatus = 'pending' | 'active' | 'passed' | 'rejected' | 'executed' | 'cancelled';
export type VoteType = 'for' | 'against' | 'abstain';

export interface Proposal {
  id: string;
  title: string;
  description: string;
  category: string;
  proposer: string;
  status: ProposalStatus;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
  quorumRequired: number;
  votingPowerSnapshot: number;
  createdAt: number;
  startTime: number;
  endTime: number;
  executedAt?: number;
}

export interface Vote {
  proposalId: string;
  voter: string;
  vote: VoteType;
  votingPower: number;
  timestamp: number;
  reason?: string;
}

export function useGovernance() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [userVotes, setUserVotes] = useState<Map<string, Vote>>(new Map());
  const [votingPower, setVotingPower] = useState(1000);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProposals = useCallback(async () => {
    setIsLoading(true);
    try {
      const now = Date.now();
      const mockProposals: Proposal[] = [
        {
          id: 'prop-1',
          title: 'Add New Lesson Category: AI in Education',
          description: 'Proposal to add a new lesson category focused on AI tools and their application in modern education. This will help teachers leverage AI for personalized learning.',
          category: 'feature',
          proposer: 'principal-abc',
          status: 'active',
          votesFor: 45000,
          votesAgainst: 5000,
          votesAbstain: 2000,
          quorumRequired: 20000,
          votingPowerSnapshot: 100000,
          createdAt: now - 2 * 24 * 60 * 60 * 1000,
          startTime: now - 2 * 24 * 60 * 60 * 1000,
          endTime: now + 5 * 24 * 60 * 60 * 1000,
        },
        {
          id: 'prop-2',
          title: 'Increase Marketing Budget by 10%',
          description: 'Request to increase the quarterly marketing budget to onboard more teachers to the platform.',
          category: 'treasury',
          proposer: 'principal-def',
          status: 'active',
          votesFor: 30000,
          votesAgainst: 15000,
          votesAbstain: 5000,
          quorumRequired: 20000,
          votingPowerSnapshot: 100000,
          createdAt: now - 5 * 24 * 60 * 60 * 1000,
          startTime: now - 5 * 24 * 60 * 60 * 1000,
          endTime: now + 2 * 24 * 60 * 60 * 1000,
        },
        {
          id: 'prop-3',
          title: 'Reduce Minimum Stake to 500 TCC',
          description: 'Lower the minimum staking requirement from 1000 TCC to 500 TCC to make governance more accessible.',
          category: 'governance',
          proposer: 'principal-ghi',
          status: 'passed',
          votesFor: 70000,
          votesAgainst: 10000,
          votesAbstain: 5000,
          quorumRequired: 20000,
          votingPowerSnapshot: 100000,
          createdAt: now - 10 * 24 * 60 * 60 * 1000,
          startTime: now - 10 * 24 * 60 * 60 * 1000,
          endTime: now - 3 * 24 * 60 * 60 * 1000,
          executedAt: now - 2 * 24 * 60 * 60 * 1000,
        },
        {
          id: 'prop-4',
          title: 'Add Russian Language Support',
          description: 'Implement full Russian language support including VK and Odnoklassniki integrations.',
          category: 'feature',
          proposer: 'principal-jkl',
          status: 'rejected',
          votesFor: 15000,
          votesAgainst: 40000,
          votesAbstain: 5000,
          quorumRequired: 20000,
          votingPowerSnapshot: 100000,
          createdAt: now - 15 * 24 * 60 * 60 * 1000,
          startTime: now - 15 * 24 * 60 * 60 * 1000,
          endTime: now - 8 * 24 * 60 * 60 * 1000,
        },
      ];
      setProposals(mockProposals);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProposals();
  }, [loadProposals]);

  const createProposal = useCallback(async (title: string, description: string, category: string) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newProposal: Proposal = {
        id: `prop-${Date.now()}`,
        title,
        description,
        category,
        proposer: 'current-user',
        status: 'active',
        votesFor: 0,
        votesAgainst: 0,
        votesAbstain: 0,
        quorumRequired: 20000,
        votingPowerSnapshot: 100000,
        createdAt: Date.now(),
        startTime: Date.now(),
        endTime: Date.now() + 7 * 24 * 60 * 60 * 1000,
      };
      
      setProposals(prev => [newProposal, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const vote = useCallback(async (proposalId: string, voteType: VoteType, reason?: string) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newVote: Vote = {
        proposalId,
        voter: 'current-user',
        vote: voteType,
        votingPower,
        timestamp: Date.now(),
        reason,
      };
      
      setUserVotes(prev => new Map(prev).set(proposalId, newVote));
      
      // Update proposal vote counts
      setProposals(prev => prev.map(p => {
        if (p.id === proposalId) {
          if (voteType === 'for') return { ...p, votesFor: p.votesFor + votingPower };
          if (voteType === 'against') return { ...p, votesAgainst: p.votesAgainst + votingPower };
          return { ...p, votesAbstain: p.votesAbstain + votingPower };
        }
        return p;
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to vote');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [votingPower]);

  const hasVoted = useCallback((proposalId: string) => {
    return userVotes.has(proposalId);
  }, [userVotes]);

  const getUserVote = useCallback((proposalId: string): Vote | undefined => {
    return userVotes.get(proposalId);
  }, [userVotes]);

  const getActiveProposals = useCallback(() => {
    const now = Date.now();
    return proposals.filter(p => p.status === 'active' && p.endTime > now);
  }, [proposals]);

  const getPastProposals = useCallback(() => {
    const now = Date.now();
    return proposals.filter(p => p.status !== 'active' || p.endTime <= now);
  }, [proposals]);

  return {
    proposals,
    votingPower,
    isLoading,
    error,
    createProposal,
    vote,
    hasVoted,
    getUserVote,
    getActiveProposals,
    getPastProposals,
    refresh: loadProposals,
  };
}
