// app/(dashboard)/dao/page.tsx
// DAO Dashboard with Staking and Governance tabs

'use client';

import React, { useState } from 'react';
import { useStaking } from '@/lib/icp/hooks/use-staking';
import { useGovernance } from '@/lib/icp/hooks/use-governance';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  TrendingUp, 
  Lock, 
  Unlock, 
  Award, 
  Clock, 
  Vote, 
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Shield
} from 'lucide-react';

export default function DAOPage() {
  const [activeTab, setActiveTab] = useState('staking');
  
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" />
          DAO Governance
        </h1>
        <p className="text-muted-foreground">
          Stake tokens to earn rewards and participate in platform governance
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="staking" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Staking
          </TabsTrigger>
          <TabsTrigger value="governance" className="flex items-center gap-2">
            <Vote className="h-4 w-4" />
            Governance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="staking">
          <StakingTab />
        </TabsContent>

        <TabsContent value="governance">
          <GovernanceTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ==================== STAKING TAB ====================

function StakingTab() {
  const {
    pools,
    positions,
    currentTier,
    votingPower,
    totalStaked,
    totalPendingRewards,
    isLoading,
    stake,
    unstake,
    claimRewards,
    calculateRewards,
    getTimeRemaining,
  } = useStaking();

  const [selectedPool, setSelectedPool] = useState<string>('');
  const [stakeAmount, setStakeAmount] = useState('');
  const [showStakeDialog, setShowStakeDialog] = useState(false);

  const handleStake = async () => {
    if (!selectedPool || !stakeAmount) return;
    await stake(selectedPool, parseFloat(stakeAmount));
    setShowStakeDialog(false);
    setStakeAmount('');
    setSelectedPool('');
  };

  const getPoolById = (id: string) => pools.find(p => p.id === id);

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Staked" value={`${totalStaked.toFixed(2)} TCC`} icon={<Lock className="h-5 w-5" />} />
        <StatCard title="Pending Rewards" value={`${totalPendingRewards.toFixed(2)} TCC`} icon={<Award className="h-5 w-5" />} highlight />
        <StatCard title="Voting Power" value={votingPower.toString()} icon={<Vote className="h-5 w-5" />} />
        <StatCard title="Current Tier" value={currentTier?.name || 'Bronze'} icon={<Shield className="h-5 w-5" />} />
      </div>

      {/* Staking Pools */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pools.map((pool) => (
          <Card key={pool.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{pool.name}</CardTitle>
                  <CardDescription>
                    {pool.lockPeriodSeconds === 0 
                      ? 'No lock period' 
                      : `${Math.floor(pool.lockPeriodSeconds / 86400)} days lock`
                    }
                  </CardDescription>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">{pool.apy}%</p>
                  <p className="text-xs text-muted-foreground">APY</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Min Stake</p>
                  <p className="font-medium">{pool.minStake} TCC</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Max Stake</p>
                  <p className="font-medium">{pool.maxStake} TCC</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Early Unstake</p>
                  <p className="font-medium">{(pool.earlyUnstakeFeeBps / 100).toFixed(0)}%</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Staked</p>
                  <p className="font-medium">{pool.totalStaked.toLocaleString()} TCC</p>
                </div>
              </div>
              <Button 
                className="w-full" 
                onClick={() => { setSelectedPool(pool.id); setShowStakeDialog(true); }}
                disabled={!pool.isActive}
              >
                Stake Now
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Your Positions */}
      {positions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Your Positions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {positions.map((position) => {
                const pool = getPoolById(position.poolId);
                const timeRemaining = getTimeRemaining(position);
                const pendingRewards = calculateRewards(position);
                
                return (
                  <div key={position.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{pool?.name}</h4>
                        <Badge variant={timeRemaining.isUnlocked ? 'default' : 'secondary'}>
                          {timeRemaining.isUnlocked ? 'Unlocked' : `${timeRemaining.days}d ${timeRemaining.hours}h left`}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {position.amount} TCC staked • {pool?.apy}% APY
                      </p>
                      <p className="text-sm text-primary">
                        +{pendingRewards.toFixed(4)} TCC pending
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => claimRewards(position.id)}
                        disabled={isLoading || pendingRewards <= 0}
                      >
                        Claim
                      </Button>
                      <Button 
                        variant={timeRemaining.isUnlocked ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => unstake(position.id)}
                        disabled={isLoading}
                      >
                        {timeRemaining.isUnlocked ? 'Unstake' : 'Early Unstake'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stake Dialog */}
      <Dialog open={showStakeDialog} onOpenChange={setShowStakeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Stake TCC</DialogTitle>
            <DialogDescription>
              Stake in {getPoolById(selectedPool)?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Amount</label>
              <Input
                type="number"
                placeholder="0.00"
                value={stakeAmount}
                onChange={(e) => setStakeAmount(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Min: {getPoolById(selectedPool)?.minStake} TCC
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStakeDialog(false)}>Cancel</Button>
            <Button 
              onClick={handleStake}
              disabled={isLoading || !stakeAmount || parseFloat(stakeAmount) <= 0}
            >
              {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Confirm Stake
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ==================== GOVERNANCE TAB ====================

function GovernanceTab() {
  const {
    proposals,
    votingPower,
    isLoading,
    createProposal,
    vote,
    hasVoted,
    getUserVote,
    getActiveProposals,
    getPastProposals,
  } = useGovernance();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showVoteDialog, setShowVoteDialog] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<any>(null);
  const [voteReason, setVoteReason] = useState('');
  const [proposalForm, setProposalForm] = useState({ title: '', description: '', category: '' });

  const activeProposals = getActiveProposals();
  const pastProposals = getPastProposals();

  const handleCreate = async () => {
    await createProposal(proposalForm.title, proposalForm.description, proposalForm.category);
    setShowCreateDialog(false);
    setProposalForm({ title: '', description: '', category: '' });
  };

  const handleVote = async (voteType: 'for' | 'against') => {
    if (!selectedProposal) return;
    await vote(selectedProposal.id, voteType, voteReason);
    setShowVoteDialog(false);
    setVoteReason('');
    setSelectedProposal(null);
  };

  const openVoteDialog = (proposal: any) => {
    setSelectedProposal(proposal);
    setVoteReason('');
    setShowVoteDialog(true);
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Your Voting Power" value={votingPower.toString()} icon={<Vote className="h-5 w-5" />} />
        <StatCard title="Active Proposals" value={activeProposals.length.toString()} icon={<AlertCircle className="h-5 w-5" />} />
        <StatCard title="Total Proposals" value={proposals.length.toString()} icon={<Users className="h-5 w-5" />} />
        <StatCard title="Participation" value="75%" icon={<CheckCircle className="h-5 w-5" />} />
      </div>

      {/* Create Proposal Button */}
      <div className="flex justify-end">
        <Button onClick={() => setShowCreateDialog(true)}>
          Create Proposal
        </Button>
      </div>

      {/* Active Proposals */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Active Proposals</h3>
        {activeProposals.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No active proposals
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {activeProposals.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                userVote={getUserVote(proposal.id)}
                onVote={() => openVoteDialog(proposal)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Past Proposals */}
      {pastProposals.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Past Proposals</h3>
          <div className="space-y-4">
            {pastProposals.slice(0, 5).map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                userVote={getUserVote(proposal.id)}
                isPast
              />
            ))}
          </div>
        </div>
      )}

      {/* Create Proposal Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Proposal</DialogTitle>
            <DialogDescription>Submit a new proposal for community voting</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Title</label>
              <Input
                placeholder="Proposal title"
                value={proposalForm.title}
                onChange={(e) => setProposalForm(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select 
                value={proposalForm.category} 
                onValueChange={(v) => setProposalForm(prev => ({ ...prev, category: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="feature">Feature Request</SelectItem>
                  <SelectItem value="treasury">Treasury</SelectItem>
                  <SelectItem value="governance">Governance</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                placeholder="Describe your proposal..."
                value={proposalForm.description}
                onChange={(e) => setProposalForm(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
            <Button 
              onClick={handleCreate}
              disabled={isLoading || !proposalForm.title || !proposalForm.description || !proposalForm.category}
            >
              {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Submit Proposal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Vote Dialog */}
      <Dialog open={showVoteDialog} onOpenChange={setShowVoteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cast Your Vote</DialogTitle>
            <DialogDescription>{selectedProposal?.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Your Voting Power</p>
              <p className="text-2xl font-bold">{votingPower}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Reason (Optional)</label>
              <Textarea
                placeholder="Why are you voting this way?"
                value={voteReason}
                onChange={(e) => setVoteReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowVoteDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => handleVote('against')}>
              <XCircle className="h-4 w-4 mr-2" />
              Vote Against
            </Button>
            <Button onClick={() => handleVote('for')}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Vote For
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ==================== HELPER COMPONENTS ====================

function StatCard({ title, value, icon, highlight = false }: { title: string; value: string; icon: React.ReactNode; highlight?: boolean }) {
  return (
    <Card className={highlight ? 'border-primary' : ''}>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className={`p-2 rounded-lg ${highlight ? 'bg-primary/10' : 'bg-muted'}`}>
            {icon}
          </div>
        </div>
        <div className="mt-4">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className={`text-2xl font-bold ${highlight ? 'text-primary' : ''}`}>{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ProposalCard({ proposal, userVote, onVote, isPast = false }: { 
  proposal: any; 
  userVote?: any; 
  onVote?: () => void;
  isPast?: boolean;
}) {
  const totalVotes = proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain;
  const forPercentage = totalVotes > 0 ? (proposal.votesFor / totalVotes) * 100 : 0;
  const hasVoted = !!userVote;
  const isActive = proposal.status === 'active' && proposal.endTime > Date.now();
  
  const getStatusBadge = () => {
    switch (proposal.status) {
      case 'active': return <Badge>Active</Badge>;
      case 'passed': return <Badge variant="default">Passed</Badge>;
      case 'rejected': return <Badge variant="destructive">Rejected</Badge>;
      case 'executed': return <Badge variant="outline">Executed</Badge>;
      default: return <Badge variant="secondary">{proposal.status}</Badge>;
    }
  };

  const daysRemaining = Math.ceil((proposal.endTime - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <Card className={hasVoted ? 'border-primary/30' : ''}>
      <CardContent className="pt-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {getStatusBadge()}
              <Badge variant="outline">{proposal.category}</Badge>
              {hasVoted && (
                <Badge variant="secondary">You voted {userVote.vote}</Badge>
              )}
            </div>
            <h3 className="text-lg font-semibold mb-2">{proposal.title}</h3>
            <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{proposal.description}</p>
            
            {/* Voting Progress */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-green-600">For: {proposal.votesFor.toLocaleString()} ({forPercentage.toFixed(1)}%)</span>
                <span className="text-red-600">Against: {proposal.votesAgainst.toLocaleString()} ({(100 - forPercentage).toFixed(1)}%)</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden flex">
                <div className="bg-green-500 transition-all" style={{ width: `${forPercentage}%` }} />
                <div className="bg-red-500 transition-all" style={{ width: `${100 - forPercentage}%` }} />
              </div>
              <p className="text-xs text-muted-foreground">
                Quorum: {totalVotes.toLocaleString()} / {proposal.quorumRequired.toLocaleString()} required
              </p>
            </div>

            {isActive && (
              <p className="text-sm text-muted-foreground mt-2">
                {daysRemaining > 0 ? `${daysRemaining} days remaining` : 'Ending soon'}
              </p>
            )}
          </div>
          
          {!isPast && isActive && !hasVoted && onVote && (
            <Button onClick={onVote}>Vote Now</Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
