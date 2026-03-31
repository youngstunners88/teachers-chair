// canisters/governance/main.mo
// DAO Governance Canister for Teacher Platform

import Array "mo:base/Array";
import HashMap "mo:base/HashMap";
import Iter "mo:base/Iter";
import Nat "mo:base/Nat";
import Nat64 "mo:base/Nat64";
import Option "mo:base/Option";
import Principal "mo:base/Principal";
import Time "mo:base/Time";
import Result "mo:base/Result";
import Text "mo:base/Text";
import Int "mo:base/Int";

actor Governance {
  
  // ==================== TYPES ====================
  
  public type ProposalId = Text;
  public type Principal = Principal.Principal;
  
  public type ProposalStatus = {
    #Pending;
    #Active;
    #Passed;
    #Rejected;
    #Executed;
    #Cancelled;
  };
  
  public type VoteType = {
    #For;
    #Against;
    #Abstain;
  };
  
  public type Proposal = {
    id : ProposalId;
    title : Text;
    description : Text;
    category : Text;
    proposer : Principal;
    status : ProposalStatus;
    votesFor : Nat;
    votesAgainst : Nat;
    votesAbstain : Nat;
    quorumRequired : Nat;
    votingPowerSnapshot : Nat; // Total voting power at proposal creation
    createdAt : Nat64;
    startTime : Nat64;
    endTime : Nat64;
    executedAt : ?Nat64;
    executionData : ?Blob; // Optional data for execution
  };
  
  public type Vote = {
    proposalId : ProposalId;
    voter : Principal;
    vote : VoteType;
    votingPower : Nat;
    timestamp : Nat64;
    reason : ?Text;
  };
  
  public type GovernanceError = {
    #ProposalNotFound;
    #InvalidProposal;
    #VotingNotStarted;
    #VotingEnded;
    #AlreadyVoted;
    #InsufficientVotingPower;
    #ProposalNotPassed;
    #ExecutionFailed : Text;
    #Unauthorized;
    #QuorumNotReached;
    #InvalidParameter;
  };
  
  public type CreateProposalRequest = {
    title : Text;
    description : Text;
    category : Text;
    votingPeriodHours : Nat;
  };
  
  // ==================== STATE ====================
  
  private stable var proposalEntries : [(ProposalId, Proposal)] = [];
  private var proposals = HashMap.HashMap<ProposalId, Proposal>(10, Text.equal, Text.hash);
  
  private stable var voteEntries : [(Text, Vote)] = []; // composite key: proposalId-principal
  private var votes = HashMap.HashMap<Text, Vote>(100, Text.equal, Text.hash);
  
  private stable var proposalVotesEntries : [(ProposalId, [Text])] = [];
  private var proposalVotes = HashMap.HashMap<ProposalId, [Text]>(10, Text.equal, Text.hash);
  
  // Governance parameters
  private stable var minVotingPowerToCreate : Nat = 1_000_000_000; // 10 tokens
  private stable var defaultVotingPeriodHours : Nat = 72;
  private stable var quorumPercentage : Nat = 20; // 20% of total voting power must vote
  private stable var proposalThresholdPercentage : Nat = 51; // 51% to pass
  
  // Staking canister reference for voting power lookup
  private stable var stakingCanisterId : ?Principal = null;
  
  // ==================== LIFECYCLE ====================
  
  system func preupgrade() {
    proposalEntries := Iter.toArray(proposals.entries());
    voteEntries := Iter.toArray(votes.entries());
    proposalVotesEntries := Iter.toArray(proposalVotes.entries());
  };
  
  system func postupgrade() {
    proposals := HashMap.fromIter<ProposalId, Proposal>(proposalEntries.vals(), 10, Text.equal, Text.hash);
    votes := HashMap.fromIter<Text, Vote>(voteEntries.vals(), 100, Text.equal, Text.hash);
    proposalVotes := HashMap.fromIter<ProposalId, [Text]>(proposalVotesEntries.vals(), 10, Text.equal, Text.hash);
  };
  
  // ==================== PROPOSAL MANAGEMENT ====================
  
  public shared(msg) func createProposal(req : CreateProposalRequest) : async Result.Result<Proposal, GovernanceError> {
    let caller = msg.caller;
    
    // Check minimum voting power to create proposal
    let votingPower = await getVotingPower(caller);
    if (votingPower < minVotingPowerToCreate) {
      return #err(#InsufficientVotingPower);
    };
    
    // Validate request
    if (Text.size(req.title) == 0 or Text.size(req.description) == 0) {
      return #err(#InvalidProposal);
    };
    
    let proposalId = generateProposalId();
    let now = Nat64.fromNat(Int.abs(Time.now()));
    let votingPeriodSeconds = Nat64.fromNat(req.votingPeriodHours * 3600);
    
    // Get total voting power for quorum calculation
    let totalVotingPower = await getTotalVotingPower();
    let quorum = (totalVotingPower * quorumPercentage) / 100;
    
    let proposal : Proposal = {
      id = proposalId;
      title = req.title;
      description = req.description;
      category = req.category;
      proposer = caller;
      status = #Active;
      votesFor = 0;
      votesAgainst = 0;
      votesAbstain = 0;
      quorumRequired = quorum;
      votingPowerSnapshot = totalVotingPower;
      createdAt = now;
      startTime = now;
      endTime = now + votingPeriodSeconds;
      executedAt = null;
      executionData = null;
    };
    
    proposals.put(proposalId, proposal);
    proposalVotes.put(proposalId, []);
    
    #ok(proposal);
  };
  
  public shared(msg) func vote(proposalId : ProposalId, voteType : VoteType, reason : ?Text) : async Result.Result<Vote, GovernanceError> {
    let caller = msg.caller;
    
    // Check proposal exists
    switch (proposals.get(proposalId)) {
      case (null) { return #err(#ProposalNotFound) };
      case (?proposal) {
        // Check voting period
        let now = Nat64.fromNat(Int.abs(Time.now()));
        if (now < proposal.startTime) {
          return #err(#VotingNotStarted);
        };
        if (now > proposal.endTime) {
          return #err(#VotingEnded);
        };
        
        // Check not already voted
        let voteKey = generateVoteKey(proposalId, caller);
        switch (votes.get(voteKey)) {
          case (?_) { return #err(#AlreadyVoted) };
          case (null) { /* continue */ };
        };
        
        // Get voting power
        let votingPower = await getVotingPower(caller);
        if (votingPower == 0) {
          return #err(#InsufficientVotingPower);
        };
        
        // Record vote
        let vote : Vote = {
          proposalId = proposalId;
          voter = caller;
          vote = voteType;
          votingPower = votingPower;
          timestamp = now;
          reason = reason;
        };
        
        votes.put(voteKey, vote);
        
        // Update proposal votes list
        let existingVotes = Option.get(proposalVotes.get(proposalId), []);
        proposalVotes.put(proposalId, Array.append(existingVotes, [voteKey]));
        
        // Update proposal counts
        let updatedProposal = switch (voteType) {
          case (#For) { { proposal with votesFor = proposal.votesFor + votingPower } };
          case (#Against) { { proposal with votesAgainst = proposal.votesAgainst + votingPower } };
          case (#Abstain) { { proposal with votesAbstain = proposal.votesAbstain + votingPower } };
        };
        
        proposals.put(proposalId, updatedProposal);
        
        #ok(vote);
      };
    };
  };
  
  public shared(msg) func executeProposal(proposalId : ProposalId) : async Result.Result<(), GovernanceError> {
    // Check proposal exists
    switch (proposals.get(proposalId)) {
      case (null) { return #err(#ProposalNotFound) };
      case (?proposal) {
        // Check voting period ended
        let now = Nat64.fromNat(Int.abs(Time.now()));
        if (now <= proposal.endTime) {
          return #err(#VotingNotStarted); // Still voting
        };
        
        // Check not already executed
        switch (proposal.status) {
          case (#Executed) { return #err(#ProposalNotPassed) };
          case (#Cancelled) { return #err(#ProposalNotPassed) };
          case (_) { /* continue */ };
        };
        
        // Check quorum
        let totalVotes = proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain;
        if (totalVotes < proposal.quorumRequired) {
          // Mark as rejected due to quorum
          let updatedProposal = { proposal with status = #Rejected };
          proposals.put(proposalId, updatedProposal);
          return #err(#QuorumNotReached);
        };
        
        // Check threshold
        let threshold = (totalVotes * proposalThresholdPercentage) / 100;
        if (proposal.votesFor < threshold) {
          let updatedProposal = { proposal with status = #Rejected };
          proposals.put(proposalId, updatedProposal);
          return #err(#ProposalNotPassed);
        };
        
        // Execute proposal (in production, this would trigger actual changes)
        let updatedProposal : Proposal = {
          proposal with
          status = #Executed;
          executedAt = ?now;
        };
        
        proposals.put(proposalId, updatedProposal);
        
        #ok(());
      };
    };
  };
  
  public shared(msg) func cancelProposal(proposalId : ProposalId) : async Result.Result<(), GovernanceError> {
    switch (proposals.get(proposalId)) {
      case (null) { return #err(#ProposalNotFound) };
      case (?proposal) {
        // Only proposer can cancel
        if (proposal.proposer != msg.caller) {
          return #err(#Unauthorized);
        };
        
        // Can't cancel executed or already cancelled
        switch (proposal.status) {
          case (#Executed) { return #err(#ProposalNotPassed) };
          case (#Cancelled) { return #err(#ProposalNotPassed) };
          case (_) { /* continue */ };
        };
        
        let updatedProposal = { proposal with status = #Cancelled };
        proposals.put(proposalId, updatedProposal);
        
        #ok(());
      };
    };
  };
  
  // ==================== QUERY FUNCTIONS ====================
  
  public query func getProposal(proposalId : ProposalId) : async ?Proposal {
    proposals.get(proposalId);
  };
  
  public query func getAllProposals() : async [Proposal] {
    Iter.toArray(proposals.vals());
  };
  
  public query func getActiveProposals() : async [Proposal] {
    let now = Nat64.fromNat(Int.abs(Time.now()));
    Iter.toArray(
      Iter.filter<Proposal>(
        proposals.vals(),
        func(p) {
          p.status == #Active and p.endTime > now;
        }
      )
    );
  };
  
  public query func getProposalsByCategory(category : Text) : async [Proposal] {
    Iter.toArray(
      Iter.filter<Proposal>(
        proposals.vals(),
        func(p) { p.category == category }
      )
    );
  };
  
  public query func getVote(proposalId : ProposalId, voter : Principal) : async ?Vote {
    let voteKey = generateVoteKey(proposalId, voter);
    votes.get(voteKey);
  };
  
  public query func getProposalVotes(proposalId : ProposalId) : async [Vote] {
    let voteKeys = Option.get(proposalVotes.get(proposalId), []);
    Array.mapFilter<Text, Vote>(
      voteKeys,
      func(key) { votes.get(key) }
    );
  };
  
  public query func hasVoted(proposalId : ProposalId, voter : Principal) : async Bool {
    let voteKey = generateVoteKey(proposalId, voter);
    Option.isSome(votes.get(voteKey));
  };
  
  public query func getUserVotingHistory(voter : Principal) : async [Vote] {
    Iter.toArray(
      Iter.filter<Vote>(
        votes.vals(),
        func(v) { v.voter == voter }
      )
    );
  };
  
  public query func getGovernanceStats() : async {
    totalProposals : Nat;
    activeProposals : Nat;
    passedProposals : Nat;
    rejectedProposals : Nat;
    totalVotesCast : Nat;
    averageParticipation : Nat;
  } {
    var active = 0;
    var passed = 0;
    var rejected = 0;
    var totalParticipation = 0;
    
    for ((_, proposal) in proposals.entries()) {
      switch (proposal.status) {
        case (#Active) { active += 1 };
        case (#Executed) { passed += 1 };
        case (#Passed) { passed += 1 };
        case (#Rejected) { rejected += 1 };
        case (_) {};
      };
      
      if (proposal.status == #Executed or proposal.status == #Rejected) {
        let totalVotes = proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain;
        if (proposal.votingPowerSnapshot > 0) {
          totalParticipation += (totalVotes * 100) / proposal.votingPowerSnapshot;
        };
      };
    };
    
    let completedProposals = passed + rejected;
    let avgParticipation = if (completedProposals > 0) {
      totalParticipation / completedProposals;
    } else { 0 };
    
    {
      totalProposals = proposals.size();
      activeProposals = active;
      passedProposals = passed;
      rejectedProposals = rejected;
      totalVotesCast = votes.size();
      averageParticipation = avgParticipation;
    };
  };
  
  public query func getGovernanceParameters() : async {
    minVotingPowerToCreate : Nat;
    defaultVotingPeriodHours : Nat;
    quorumPercentage : Nat;
    proposalThresholdPercentage : Nat;
  } {
    {
      minVotingPowerToCreate = minVotingPowerToCreate;
      defaultVotingPeriodHours = defaultVotingPeriodHours;
      quorumPercentage = quorumPercentage;
      proposalThresholdPercentage = proposalThresholdPercentage;
    };
  };
  
  // ==================== ADMIN FUNCTIONS ====================
  
  public shared(msg) func updateGovernanceParameters(
    newMinVotingPower : ?Nat,
    newVotingPeriod : ?Nat,
    newQuorumPercentage : ?Nat,
    newThresholdPercentage : ?Nat
  ) : async Result.Result<(), GovernanceError> {
    // In production, verify caller is admin
    
    switch (newMinVotingPower) {
      case (?value) { minVotingPowerToCreate := value };
      case (null) {};
    };
    
    switch (newVotingPeriod) {
      case (?value) { defaultVotingPeriodHours := value };
      case (null) {};
    };
    
    switch (newQuorumPercentage) {
      case (?value) {
        if (value > 100) {
          return #err(#InvalidParameter);
        };
        quorumPercentage := value;
      };
      case (null) {};
    };
    
    switch (newThresholdPercentage) {
      case (?value) {
        if (value > 100) {
          return #err(#InvalidParameter);
        };
        proposalThresholdPercentage := value;
      };
      case (null) {};
    };
    
    #ok(());
  };
  
  public shared(msg) func setStakingCanister(canisterId : Principal) : async () {
    stakingCanisterId := ?canisterId;
  };
  
  // ==================== HELPER FUNCTIONS ====================
  
  private func getVotingPower(user : Principal) : async Nat {
    // In production, call staking canister
    // For now, return mock value
    // let staking = actor(Principal.toText(Option.get(stakingCanisterId, Principal.fromText("aaaaa-aa")))) : actor {
    //   getVotingPower : (Principal) -> async Nat;
    // };
    // await staking.getVotingPower(user);
    
    // Mock implementation
    1_000_000_000; // 10 tokens worth of voting power
  };
  
  private func getTotalVotingPower() : async Nat {
    // In production, query from staking canister
    100_000_000_000; // 1000 tokens total
  };
  
  private func generateProposalId() : ProposalId {
    let now = Int.abs(Time.now());
    "PROP-" # Nat.toText(now) # "-" # Nat.toText(proposals.size());
  };
  
  private func generateVoteKey(proposalId : ProposalId, voter : Principal) : Text {
    proposalId # "-" # Principal.toText(voter);
  };
};
