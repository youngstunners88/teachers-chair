// canisters/teacher_token/main.mo
// Teacher Token Staking Canister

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

actor TeacherToken {
  
  // ==================== TYPES ====================
  
  public type StakePosition = {
    id : Text;
    owner : Principal;
    poolId : Text;
    amount : Nat;
    stakedAt : Nat64;
    lockEndTime : Nat64;
    claimedRewards : Nat;
    lastClaimAt : Nat64;
  };
  
  public type StakingPool = {
    id : Text;
    name : Text;
    apy : Nat; // APY in basis points (e.g., 500 = 5%)
    lockPeriodSeconds : Nat64;
    earlyUnstakeFeeBps : Nat; // Fee in basis points (e.g., 200 = 2%)
    minStake : Nat;
    maxStake : Nat;
    totalStaked : Nat;
    isActive : Bool;
  };
  
  public type StakingTier = {
    id : Text;
    name : Text;
    level : Nat;
    minStake : Nat;
    votingPowerMultiplier : Nat; // In basis points (150 = 1.5x)
  };
  
  public type StakingError = {
    #InsufficientBalance;
    #InsufficientStake;
    #PoolNotFound;
    #PoolInactive;
    #StakeNotFound;
    #StakeLocked;
    #BelowMinimumStake;
    #AboveMaximumStake;
    #InvalidAmount;
    #Unauthorized;
    #TransferFailed : Text;
  };
  
  // ==================== STATE ====================
  
  // Pools
  private stable var poolEntries : [(Text, StakingPool)] = [];
  private var pools = HashMap.HashMap<Text, StakingPool>(5, Text.equal, Text.hash);
  
  // User positions
  private stable var positionEntries : [(Text, StakePosition)] = [];
  private var positions = HashMap.HashMap<Text, StakePosition>(100, Text.equal, Text.hash);
  
  // User -> positions mapping
  private stable var userPositionsEntries : [(Principal, [Text])] = [];
  private var userPositions = HashMap.HashMap<Principal, [Text]>(100, Principal.equal, Principal.hash);
  
  // Tiers
  private stable var tierEntries : [(Text, StakingTier)] = [];
  private var tiers = HashMap.HashMap<Text, StakingTier>(5, Text.equal, Text.hash);
  
  // Total supply tracking
  private stable var totalStaked : Nat = 0;
  private stable var totalRewardsDistributed : Nat = 0;
  
  // Token canister (ckUSDC or custom token)
  private stable var tokenCanisterId : ?Principal = null;
  
  // ==================== INITIALIZATION ====================
  
  system func preupgrade() {
    poolEntries := Iter.toArray(pools.entries());
    positionEntries := Iter.toArray(positions.entries());
    userPositionsEntries := Iter.toArray(userPositions.entries());
    tierEntries := Iter.toArray(tiers.entries());
  };
  
  system func postupgrade() {
    pools := HashMap.fromIter<Text, StakingPool>(poolEntries.vals(), 5, Text.equal, Text.hash);
    positions := HashMap.fromIter<Text, StakePosition>(positionEntries.vals(), 100, Text.equal, Text.hash);
    userPositions := HashMap.fromIter<Principal, [Text]>(userPositionsEntries.vals(), 100, Principal.equal, Principal.hash);
    tiers := HashMap.fromIter<Text, StakingTier>(tierEntries.vals(), 5, Text.equal, Text.hash);
    
    // Initialize default pools if empty
    if (pools.size() == 0) {
      initializeDefaultPools();
    };
    if (tiers.size() == 0) {
      initializeDefaultTiers();
    };
  };
  
  private func initializeDefaultPools() {
    let defaultPools : [StakingPool] = [
      {
        id = "flexible";
        name = "Flexible Staking";
        apy = 500; // 5%
        lockPeriodSeconds = 0;
        earlyUnstakeFeeBps = 0;
        minStake = 100_000_000; // 1 token (8 decimals)
        maxStake = 100_000_000_000; // 1000 tokens
        totalStaked = 0;
        isActive = true;
      },
      {
        id = "30day";
        name = "30-Day Lock";
        apy = 1200; // 12%
        lockPeriodSeconds = 2_592_000; // 30 days
        earlyUnstakeFeeBps = 200; // 2%
        minStake = 500_000_000; // 5 tokens
        maxStake = 500_000_000_000; // 5000 tokens
        totalStaked = 0;
        isActive = true;
      },
      {
        id = "90day";
        name = "90-Day Lock";
        apy = 2000; // 20%
        lockPeriodSeconds = 7_776_000; // 90 days
        earlyUnstakeFeeBps = 500; // 5%
        minStake = 1_000_000_000; // 10 tokens
        maxStake = 1_000_000_000_000; // 10000 tokens
        totalStaked = 0;
        isActive = true;
      },
      {
        id = "365day";
        name = "1-Year Lock";
        apy = 3500; // 35%
        lockPeriodSeconds = 31_536_000; // 365 days
        earlyUnstakeFeeBps = 1000; // 10%
        minStake = 5_000_000_000; // 50 tokens
        maxStake = 5_000_000_000_000; // 50000 tokens
        totalStaked = 0;
        isActive = true;
      }
    ];
    
    for (pool in defaultPools.vals()) {
      pools.put(pool.id, pool);
    };
  };
  
  private func initializeDefaultTiers() {
    let defaultTiers : [StakingTier] = [
      {
        id = "bronze";
        name = "Bronze";
        level = 0;
        minStake = 0;
        votingPowerMultiplier = 100; // 1x
      },
      {
        id = "silver";
        name = "Silver";
        level = 1;
        minStake = 100_000_000_000; // 1000 tokens
        votingPowerMultiplier = 150; // 1.5x
      },
      {
        id = "gold";
        name = "Gold";
        level = 2;
        minStake = 500_000_000_000; // 5000 tokens
        votingPowerMultiplier = 200; // 2x
      },
      {
        id = "platinum";
        name = "Platinum";
        level = 3;
        minStake = 2_000_000_000_000; // 20000 tokens
        votingPowerMultiplier = 300; // 3x
      }
    ];
    
    for (tier in defaultTiers.vals()) {
      tiers.put(tier.id, tier);
    };
  };
  
  // ==================== STAKING FUNCTIONS ====================
  
  public shared(msg) func stake(poolId : Text, amount : Nat) : async Result.Result<StakePosition, StakingError> {
    let caller = msg.caller;
    
    // Validate pool
    switch (pools.get(poolId)) {
      case (null) { return #err(#PoolNotFound) };
      case (?pool) {
        if (not pool.isActive) {
          return #err(#PoolInactive);
        };
        if (amount < pool.minStake) {
          return #err(#BelowMinimumStake);
        };
        if (amount > pool.maxStake) {
          return #err(#AboveMaximumStake);
        };
        
        // Create position
        let positionId = generatePositionId(caller, poolId);
        let now = Nat64.fromNat(Int.abs(Time.now()));
        
        let position : StakePosition = {
          id = positionId;
          owner = caller;
          poolId = poolId;
          amount = amount;
          stakedAt = now;
          lockEndTime = now + pool.lockPeriodSeconds;
          claimedRewards = 0;
          lastClaimAt = now;
        };
        
        // Update pool total
        let updatedPool = {
          pool with
          totalStaked = pool.totalStaked + amount;
        };
        pools.put(poolId, updatedPool);
        
        // Save position
        positions.put(positionId, position);
        
        // Update user positions
        let userPos = Option.get(userPositions.get(caller), []);
        userPositions.put(caller, Array.append(userPos, [positionId]));
        
        // Update global stats
        totalStaked += amount;
        
        return #ok(position);
      };
    };
  };
  
  public shared(msg) func unstake(positionId : Text) : async Result.Result<{ amount : Nat; fee : Nat; rewards : Nat }, StakingError> {
    let caller = msg.caller;
    
    switch (positions.get(positionId)) {
      case (null) { return #err(#StakeNotFound) };
      case (?position) {
        if (position.owner != caller) {
          return #err(#Unauthorized);
        };
        
        // Check lock period
        let now = Nat64.fromNat(Int.abs(Time.now()));
        
        // Calculate fee if early unstake
        var fee : Nat = 0;
        if (now < position.lockEndTime) {
          switch (pools.get(position.poolId)) {
            case (null) { return #err(#PoolNotFound) };
            case (?pool) {
              fee := (position.amount * pool.earlyUnstakeFeeBps) / 10_000;
            };
          };
        };
        
        // Calculate pending rewards
        let rewards = calculateRewards(position);
        
        // Update pool total
        switch (pools.get(position.poolId)) {
          case (null) { /* should not happen */ };
          case (?pool) {
            let updatedPool = {
              pool with
              totalStaked = Nat.sub(pool.totalStaked, position.amount);
            };
            pools.put(position.poolId, updatedPool);
          };
        };
        
        // Remove position
        positions.delete(positionId);
        
        // Update user positions
        let userPos = Option.get(userPositions.get(caller), []);
        let updatedUserPos = Array.filter<Text>(userPos, func(id) { id != positionId });
        userPositions.put(caller, updatedUserPos);
        
        // Update global stats
        totalStaked := Nat.sub(totalStaked, position.amount);
        totalRewardsDistributed += rewards;
        
        let returnAmount = Nat.sub(position.amount, fee);
        
        return #ok({
          amount = returnAmount;
          fee = fee;
          rewards = rewards;
        });
      };
    };
  };
  
  public shared(msg) func claimRewards(positionId : Text) : async Result.Result<Nat, StakingError> {
    let caller = msg.caller;
    
    switch (positions.get(positionId)) {
      case (null) { return #err(#StakeNotFound) };
      case (?position) {
        if (position.owner != caller) {
          return #err(#Unauthorized);
        };
        
        let rewards = calculateRewards(position);
        if (rewards == 0) {
          return #ok(0);
        };
        
        let now = Nat64.fromNat(Int.abs(Time.now()));
        
        let updatedPosition : StakePosition = {
          position with
          claimedRewards = position.claimedRewards + rewards;
          lastClaimAt = now;
        };
        
        positions.put(positionId, updatedPosition);
        totalRewardsDistributed += rewards;
        
        return #ok(rewards);
      };
    };
  };
  
  // ==================== QUERY FUNCTIONS ====================
  
  public query func getPool(poolId : Text) : async ?StakingPool {
    pools.get(poolId);
  };
  
  public query func getAllPools() : async [StakingPool] {
    Iter.toArray(pools.vals());
  };
  
  public query func getPosition(positionId : Text) : async ?StakePosition {
    positions.get(positionId);
  };
  
  public query func getUserPositions(user : Principal) : async [StakePosition] {
    let positionIds = Option.get(userPositions.get(user), []);
    Array.mapFilter<Text, StakePosition>(
      positionIds,
      func(id) { positions.get(id) }
    );
  };
  
  public query func getPendingRewards(positionId : Text) : async Nat {
    switch (positions.get(positionId)) {
      case (null) { 0 };
      case (?position) { calculateRewards(position) };
    };
  };
  
  public query func getUserTier(user : Principal) : async StakingTier {
    let userStakeAmount = getUserTotalStake(user);
    
    var currentTier : StakingTier = {
      id = "bronze";
      name = "Bronze";
      level = 0;
      minStake = 0;
      votingPowerMultiplier = 100;
    };
    
    for ((_, tier) in tiers.entries()) {
      if (userStakeAmount >= tier.minStake and tier.level > currentTier.level) {
        currentTier := tier;
      };
    };
    
    currentTier;
  };
  
  public query func getAllTiers() : async [StakingTier] {
    Iter.toArray(tiers.vals());
  };
  
  public query func getVotingPower(user : Principal) : async Nat {
    let stakeAmount = getUserTotalStake(user);
    let tier = getUserTier(user);
    (stakeAmount * tier.votingPowerMultiplier) / 100;
  };
  
  public query func getStats() : async {
    totalStaked : Nat;
    totalRewardsDistributed : Nat;
    activePools : Nat;
    totalPositions : Nat;
  } {
    {
      totalStaked = totalStaked;
      totalRewardsDistributed = totalRewardsDistributed;
      activePools = Iter.size(Iter.filter<StakingPool>(pools.vals(), func(p) { p.isActive }));
      totalPositions = positions.size();
    };
  };
  
  // ==================== ADMIN FUNCTIONS ====================
  
  public shared(msg) func createPool(pool : StakingPool) : async Result.Result<(), StakingError> {
    // In production, check if caller is admin
    pools.put(pool.id, pool);
    #ok(());
  };
  
  public shared(msg) func updatePoolStatus(poolId : Text, isActive : Bool) : async Result.Result<(), StakingError> {
    switch (pools.get(poolId)) {
      case (null) { #err(#PoolNotFound) };
      case (?pool) {
        let updatedPool = { pool with isActive = isActive };
        pools.put(poolId, updatedPool);
        #ok(());
      };
    };
  };
  
  // ==================== HELPER FUNCTIONS ====================
  
  private func calculateRewards(position : StakePosition) : Nat {
    let now = Nat64.fromNat(Int.abs(Time.now()));
    let secondsSinceLastClaim = Nat64.toNat(now - position.lastClaimAt);
    
    switch (pools.get(position.poolId)) {
      case (null) { 0 };
      case (?pool) {
        // Calculate APY rewards
        // Rewards = amount * (apy / 10000) * (seconds / seconds_per_year)
        let secondsPerYear = 31_536_000;
        let yearFraction = secondsSinceLastClaim;
        
        (position.amount * pool.apy * yearFraction) / (10_000 * secondsPerYear);
      };
    };
  };
  
  private func getUserTotalStake(user : Principal) : Nat {
    let positionIds = Option.get(userPositions.get(user), []);
    var total : Nat = 0;
    
    for (id in positionIds.vals()) {
      switch (positions.get(id)) {
        case (null) { /* skip */ };
        case (?position) { total += position.amount };
      };
    };
    
    total;
  };
  
  private func generatePositionId(owner : Principal, poolId : Text) : Text {
    let now = Int.abs(Time.now());
    let principalText = Principal.toText(owner);
    principalText # "-" # poolId # "-" # Nat.toText(now);
  };
};
