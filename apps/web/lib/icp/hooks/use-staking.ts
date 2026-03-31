// lib/icp/hooks/use-staking.ts
// React hook for ICP staking operations

'use client';

import { useState, useEffect, useCallback } from 'react';

export interface StakingPool {
  id: string;
  name: string;
  apy: number;
  lockPeriodSeconds: number;
  earlyUnstakeFeeBps: number;
  minStake: number;
  maxStake: number;
  totalStaked: number;
  isActive: boolean;
}

export interface StakePosition {
  id: string;
  owner: string;
  poolId: string;
  amount: number;
  stakedAt: number;
  lockEndTime: number;
  claimedRewards: number;
  lastClaimAt: number;
}

export interface StakingTier {
  id: string;
  name: string;
  level: number;
  minStake: number;
  votingPowerMultiplier: number;
}

export function useStaking() {
  const [pools, setPools] = useState<StakingPool[]>([]);
  const [positions, setPositions] = useState<StakePosition[]>([]);
  const [currentTier, setCurrentTier] = useState<StakingTier | null>(null);
  const [votingPower, setVotingPower] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPools = useCallback(async () => {
    const mockPools: StakingPool[] = [
      {
        id: 'flexible',
        name: 'Flexible Staking',
        apy: 5,
        lockPeriodSeconds: 0,
        earlyUnstakeFeeBps: 0,
        minStake: 1,
        maxStake: 1000,
        totalStaked: 5000,
        isActive: true,
      },
      {
        id: '30day',
        name: '30-Day Lock',
        apy: 12,
        lockPeriodSeconds: 2592000,
        earlyUnstakeFeeBps: 200,
        minStake: 5,
        maxStake: 5000,
        totalStaked: 7500,
        isActive: true,
      },
      {
        id: '90day',
        name: '90-Day Lock',
        apy: 20,
        lockPeriodSeconds: 7776000,
        earlyUnstakeFeeBps: 500,
        minStake: 10,
        maxStake: 10000,
        totalStaked: 12000,
        isActive: true,
      },
      {
        id: '365day',
        name: '1-Year Lock',
        apy: 35,
        lockPeriodSeconds: 31536000,
        earlyUnstakeFeeBps: 1000,
        minStake: 50,
        maxStake: 50000,
        totalStaked: 25000,
        isActive: true,
      },
    ];
    setPools(mockPools);
  }, []);

  const loadUserData = useCallback(async () => {
    setIsLoading(true);
    try {
      const mockPositions: StakePosition[] = [
        {
          id: 'pos-1',
          owner: 'user-1',
          poolId: '30day',
          amount: 15,
          stakedAt: Date.now() - 15 * 24 * 60 * 60 * 1000,
          lockEndTime: Date.now() + 15 * 24 * 60 * 60 * 1000,
          claimedRewards: 0.15,
          lastClaimAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
        },
        {
          id: 'pos-2',
          owner: 'user-1',
          poolId: '90day',
          amount: 10,
          stakedAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
          lockEndTime: Date.now() + 60 * 24 * 60 * 60 * 1000,
          claimedRewards: 0.33,
          lastClaimAt: Date.now() - 14 * 24 * 60 * 60 * 1000,
        },
      ];
      
      const mockTier: StakingTier = {
        id: 'gold',
        name: 'Gold',
        level: 2,
        minStake: 5000,
        votingPowerMultiplier: 200,
      };
      
      setPositions(mockPositions);
      setCurrentTier(mockTier);
      setVotingPower(50);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPools();
    loadUserData();
  }, [loadPools, loadUserData]);

  const stake = useCallback(async (poolId: string, amount: number) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    await loadUserData();
    setIsLoading(false);
  }, [loadUserData]);

  const unstake = useCallback(async (positionId: string) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    await loadUserData();
    setIsLoading(false);
  }, [loadUserData]);

  const claimRewards = useCallback(async (positionId: string) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    await loadUserData();
    setIsLoading(false);
  }, [loadUserData]);

  const calculateRewards = useCallback((position: StakePosition) => {
    const pool = pools.find(p => p.id === position.poolId);
    if (!pool) return 0;
    
    const now = Date.now();
    const secondsSinceLastClaim = (now - position.lastClaimAt) / 1000;
    const secondsPerYear = 31536000;
    
    return (position.amount * (pool.apy / 100) * secondsSinceLastClaim) / secondsPerYear;
  }, [pools]);

  const getTimeRemaining = useCallback((position: StakePosition) => {
    const now = Date.now();
    const remaining = position.lockEndTime - now;
    
    if (remaining <= 0) return { days: 0, hours: 0, minutes: 0, isUnlocked: true };
    
    const days = Math.floor(remaining / (24 * 60 * 60 * 1000));
    const hours = Math.floor((remaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
    
    return { days, hours, minutes, isUnlocked: false };
  }, []);

  const totalStaked = positions.reduce((sum, pos) => sum + pos.amount, 0);
  const totalPendingRewards = positions.reduce((sum, pos) => sum + calculateRewards(pos), 0);

  return {
    pools,
    positions,
    currentTier,
    votingPower,
    totalStaked,
    totalPendingRewards,
    isLoading,
    error,
    stake,
    unstake,
    claimRewards,
    calculateRewards,
    getTimeRemaining,
    refresh: loadUserData,
  };
}
