// canisters/memory_store/main.mo
// Persistent memory storage for agent sessions and messages

import Array "mo:base/Array";
import Blob "mo:base/Blob";
import Buffer "mo:base/Buffer";
import HashMap "mo:base/HashMap";
import Iter "mo:base/Iter";
import Nat "mo:base/Nat";
import Nat64 "mo:base/Nat64";
import Option "mo:base/Option";
import Principal "mo:base/Principal";
import Result "mo:base/Result";
import Text "mo:base/Text";
import Time "mo:base/Time";
import Int "mo:base/Int";

actor MemoryStore {
  
  // ==================== TYPES ====================
  
  public type SessionId = Text;
  public type MessageId = Text;
  public type AgentId = Text;
  public type UserId = Principal;
  
  public type SessionStatus = {
    #active;
    #archived;
    #recovered;
  };
  
  public type MessageRole = {
    #user;
    #agent;
    #system;
  };
  
  public type VectorClock = {
    hermes : Nat;
    spacebot : Nat;
  };
  
  public type Session = {
    id : SessionId;
    agentId : AgentId;
    userId : UserId;
    status : SessionStatus;
    createdAt : Nat64;
    lastActiveAt : Nat64;
    recoveredAt : ?Nat64;
    contextSnapshot : Blob;
    vectorClock : VectorClock;
  };
  
  public type Message = {
    id : MessageId;
    sessionId : SessionId;
    agentId : AgentId;
    role : MessageRole;
    content : Text;
    metadata : Blob;
    timestamp : Nat64;
    vectorClock : VectorClock;
  };
  
  public type ToolOutput = {
    id : Text;
    sessionId : SessionId;
    agentId : AgentId;
    toolName : Text;
    input : Blob;
    output : ?Blob;
    error : ?Text;
    timestamp : Nat64;
  };
  
  public type UserPreference = {
    userId : UserId;
    agentId : AgentId;
    key : Text;
    value : Blob;
    updatedAt : Nat64;
    vectorClock : VectorClock;
  };
  
  public type MemoryError = {
    #SessionNotFound;
    #InvalidSession;
    #SessionExpired;
    #Unauthorized;
    #StorageFull;
    #InvalidParameter;
  };
  
  // ==================== STATE ====================
  
  private stable var sessionEntries : [(SessionId, Session)] = [];
  private var sessions = HashMap.HashMap<SessionId, Session>(100, Text.equal, Text.hash);
  
  private stable var messageEntries : [(MessageId, Message)] = [];
  private var messages = HashMap.HashMap<MessageId, Message>(1000, Text.equal, Text.hash);
  
  private stable var sessionMessagesEntries : [(SessionId, [MessageId])] = [];
  private var sessionMessages = HashMap.HashMap<SessionId, [MessageId]>(100, Text.equal, Text.hash);
  
  private stable var toolOutputEntries : [(Text, ToolOutput)] = [];
  private var toolOutputs = HashMap.HashMap<Text, ToolOutput>(500, Text.equal, Text.hash);
  
  private stable var preferenceEntries : [(Text, UserPreference)] = [];
  private var preferences = HashMap.HashMap<Text, UserPreference>(100, Text.equal, Text.hash);
  
  // Storage limits
  private stable var maxMessagesPerSession : Nat = 1000;
  private stable var maxSessionsPerUser : Nat = 50;
  private stable var maxStoragePerUser : Nat = 10_000_000; // ~10MB
  
  // ==================== LIFECYCLE ====================
  
  system func preupgrade() {
    sessionEntries := Iter.toArray(sessions.entries());
    messageEntries := Iter.toArray(messages.entries());
    sessionMessagesEntries := Iter.toArray(sessionMessages.entries());
    toolOutputEntries := Iter.toArray(toolOutputs.entries());
    preferenceEntries := Iter.toArray(preferences.entries());
  };
  
  system func postupgrade() {
    sessions := HashMap.fromIter<SessionId, Session>(sessionEntries.vals(), 100, Text.equal, Text.hash);
    messages := HashMap.fromIter<MessageId, Message>(messageEntries.vals(), 1000, Text.equal, Text.hash);
    sessionMessages := HashMap.fromIter<SessionId, [MessageId]>(sessionMessagesEntries.vals(), 100, Text.equal, Text.hash);
    toolOutputs := HashMap.fromIter<Text, ToolOutput>(toolOutputEntries.vals(), 500, Text.equal, Text.hash);
    preferences := HashMap.fromIter<Text, UserPreference>(preferenceEntries.vals(), 100, Text.equal, Text.hash);
  };
  
  // ==================== SESSION MANAGEMENT ====================
  
  public shared(msg) func createSession(
    agentId : AgentId,
    contextSnapshot : ?Blob
  ) : async Result.Result<Session, MemoryError> {
    let userId = msg.caller;
    
    // Check session limit per user
    let userSessionCount = getUserSessionCount(userId);
    if (userSessionCount >= maxSessionsPerUser) {
      // Archive oldest session
      archiveOldestSession(userId);
    };
    
    let sessionId = generateSessionId(userId, agentId);
    let now = Nat64.fromNat(Int.abs(Time.now()));
    
    let session : Session = {
      id = sessionId;
      agentId = agentId;
      userId = userId;
      status = #active;
      createdAt = now;
      lastActiveAt = now;
      recoveredAt = null;
      contextSnapshot = Option.get(contextSnapshot, Blob.fromArray([]));
      vectorClock = { hermes = 0; spacebot = 0 };
    };
    
    sessions.put(sessionId, session);
    sessionMessages.put(sessionId, []);
    
    #ok(session);
  };
  
  public shared(msg) func getSession(sessionId : SessionId) : async Result.Result<Session, MemoryError> {
    switch (sessions.get(sessionId)) {
      case (null) { #err(#SessionNotFound) };
      case (?session) {
        // Verify ownership
        if (session.userId != msg.caller) {
          return #err(#Unauthorized);
        };
        #ok(session);
      };
    };
  };
  
  public shared(msg) func getActiveSession(agentId : AgentId) : async ?Session {
    let userId = msg.caller;
    
    // Find active session for this user + agent
    for ((_, session) in sessions.entries()) {
      if (session.userId == userId and session.agentId == agentId and session.status == #active) {
        return ?session;
      };
    };
    
    null;
  };
  
  public shared(msg) func recoverLatestSession(agentId : AgentId) : async Result.Result<Session, MemoryError> {
    let userId = msg.caller;
    
    // Find latest non-archived session
    var latestSession : ?Session = null;
    var latestTime : Nat64 = 0;
    
    for ((_, session) in sessions.entries()) {
      if (session.userId == userId and session.agentId == agentId and session.status != #archived) {
        if (session.lastActiveAt > latestTime) {
          latestTime := session.lastActiveAt;
          latestSession := ?session;
        };
      };
    };
    
    switch (latestSession) {
      case (null) { #err(#SessionNotFound) };
      case (?session) {
        let now = Nat64.fromNat(Int.abs(Time.now()));
        let updatedSession : Session = {
          session with
          status = #active;
          recoveredAt = ?now;
          lastActiveAt = now;
        };
        sessions.put(session.id, updatedSession);
        #ok(updatedSession);
      };
    };
  };
  
  public shared(msg) func updateSessionActivity(sessionId : SessionId) : async Result.Result<(), MemoryError> {
    switch (sessions.get(sessionId)) {
      case (null) { #err(#SessionNotFound) };
      case (?session) {
        if (session.userId != msg.caller) {
          return #err(#Unauthorized);
        };
        
        let now = Nat64.fromNat(Int.abs(Time.now()));
        let updatedSession = { session with lastActiveAt = now };
        sessions.put(sessionId, updatedSession);
        #ok(());
      };
    };
  };
  
  public shared(msg) func archiveSession(sessionId : SessionId) : async Result.Result<(), MemoryError> {
    switch (sessions.get(sessionId)) {
      case (null) { #err(#SessionNotFound) };
      case (?session) {
        if (session.userId != msg.caller) {
          return #err(#Unauthorized);
        };
        
        let updatedSession = { session with status = #archived };
        sessions.put(sessionId, updatedSession);
        #ok(());
      };
    };
  };
  
  // ==================== MESSAGE MANAGEMENT ====================
  
  public shared(msg) func addMessage(
    sessionId : SessionId,
    role : MessageRole,
    content : Text,
    metadata : ?Blob,
    vectorClock : VectorClock
  ) : async Result.Result<Message, MemoryError> {
    
    switch (sessions.get(sessionId)) {
      case (null) { return #err(#SessionNotFound) };
      case (?session) {
        if (session.userId != msg.caller) {
          return #err(#Unauthorized);
        };
        
        // Check message limit
        let existingMessages = Option.get(sessionMessages.get(sessionId), []);
        if (existingMessages.size() >= maxMessagesPerSession) {
          // Remove oldest message
          let updatedMessages = Array.subArray(existingMessages, 1, existingMessages.size() - 1);
          sessionMessages.put(sessionId, updatedMessages);
        };
        
        let messageId = generateMessageId(sessionId);
        let now = Nat64.fromNat(Int.abs(Time.now()));
        
        let message : Message = {
          id = messageId;
          sessionId = sessionId;
          agentId = session.agentId;
          role = role;
          content = content;
          metadata = Option.get(metadata, Blob.fromArray([]));
          timestamp = now;
          vectorClock = vectorClock;
        };
        
        messages.put(messageId, message);
        
        // Add to session messages
        let msgs = Option.get(sessionMessages.get(sessionId), []);
        sessionMessages.put(sessionId, Array.append(msgs, [messageId]));
        
        // Update session activity
        let updatedSession = { session with lastActiveAt = now };
        sessions.put(sessionId, updatedSession);
        
        #ok(message);
      };
    };
  };
  
  public query func getMessages(sessionId : SessionId, limit : ?Nat, offset : ?Nat) : async [Message] {
    let messageIds = Option.get(sessionMessages.get(sessionId), []);
    
    let start = Option.get(offset, 0);
    let count = Option.get(limit, messageIds.size());
    let end = Nat.min(start + count, messageIds.size());
    
    if (start >= messageIds.size()) {
      return [];
    };
    
    let selectedIds = Array.subArray(messageIds, start, end - start);
    
    Array.mapFilter<Text, Message>(
      selectedIds,
      func(id) { messages.get(id) }
    );
  };
  
  public query func getMessageCount(sessionId : SessionId) : async Nat {
    let messageIds = Option.get(sessionMessages.get(sessionId), []);
    messageIds.size();
  };
  
  // ==================== TOOL OUTPUTS ====================
  
  public shared(msg) func addToolOutput(
    sessionId : SessionId,
    toolName : Text,
    input : Blob,
    output : ?Blob,
    error : ?Text
  ) : async Result.Result<ToolOutput, MemoryError> {
    
    switch (sessions.get(sessionId)) {
      case (null) { return #err(#SessionNotFound) };
      case (?session) {
        if (session.userId != msg.caller) {
          return #err(#Unauthorized);
        };
        
        let outputId = generateToolOutputId(sessionId, toolName);
        let now = Nat64.fromNat(Int.abs(Time.now()));
        
        let toolOutput : ToolOutput = {
          id = outputId;
          sessionId = sessionId;
          agentId = session.agentId;
          toolName = toolName;
          input = input;
          output = output;
          error = error;
          timestamp = now;
        };
        
        toolOutputs.put(outputId, toolOutput);
        #ok(toolOutput);
      };
    };
  };
  
  public query func getToolOutputs(sessionId : SessionId) : async [ToolOutput] {
    Iter.toArray(
      Iter.filter<ToolOutput>(
        toolOutputs.vals(),
        func(o) { o.sessionId == sessionId }
      )
    );
  };
  
  // ==================== PREFERENCES ====================
  
  public shared(msg) func setPreference(
    agentId : AgentId,
    key : Text,
    value : Blob,
    vectorClock : VectorClock
  ) : async Result.Result<UserPreference, MemoryError> {
    
    let userId = msg.caller;
    let prefKey = generatePreferenceKey(userId, agentId, key);
    let now = Nat64.fromNat(Int.abs(Time.now()));
    
    let preference : UserPreference = {
      userId = userId;
      agentId = agentId;
      key = key;
      value = value;
      updatedAt = now;
      vectorClock = vectorClock;
    };
    
    preferences.put(prefKey, preference);
    #ok(preference);
  };
  
  public query(msg) func getPreference(agentId : AgentId, key : Text) : async ?UserPreference {
    let userId = msg.caller;
    let prefKey = generatePreferenceKey(userId, agentId, key);
    preferences.get(prefKey);
  };
  
  public query(msg) func getAllPreferences(agentId : AgentId) : async [UserPreference] {
    let userId = msg.caller;
    
    Iter.toArray(
      Iter.filter<UserPreference>(
        preferences.vals(),
        func(p) { p.userId == userId and p.agentId == agentId }
      )
    );
  };
  
  // ==================== SYNC & CRDT ====================
  
  public query func getSessionsForSync(userId : UserId, since : Nat64) : async [Session] {
    Iter.toArray(
      Iter.filter<Session>(
        sessions.vals(),
        func(s) { s.userId == userId and s.lastActiveAt >= since }
      )
    );
  };
  
  public query func getMessagesForSync(sessionId : SessionId, since : Nat64) : async [Message] {
    Iter.toArray(
      Iter.filter<Message>(
        messages.vals(),
        func(m) { m.sessionId == sessionId and m.timestamp >= since }
      )
    );
  };
  
  public shared(msg) func resolveConflict(
    sessionId : SessionId,
    localClock : VectorClock,
    remoteClock : VectorClock
  ) : async Result.Result<VectorClock, MemoryError> {
    
    // Simple last-write-wins with vector clock
    let resolved : VectorClock = {
      hermes = Nat.max(localClock.hermes, remoteClock.hermes);
      spacebot = Nat.max(localClock.spacebot, remoteClock.spacebot);
    };
    
    #ok(resolved);
  };
  
  // ==================== STATS & ADMIN ====================
  
  public query func getStorageStats() : async {
    totalSessions : Nat;
    totalMessages : Nat;
    totalToolOutputs : Nat;
    totalPreferences : Nat;
  } {
    {
      totalSessions = sessions.size();
      totalMessages = messages.size();
      totalToolOutputs = toolOutputs.size();
      totalPreferences = preferences.size();
    };
  };
  
  public query(msg) func getUserStats(userId : UserId) : async {
    sessionCount : Nat;
    messageCount : Nat;
    storageUsed : Nat;
  } {
    let userSessions = getUserSessionCount(userId);
    let userMessages = getUserMessageCount(userId);
    
    {
      sessionCount = userSessions;
      messageCount = userMessages;
      storageUsed = userMessages * 1000; // Approximate
    };
  };
  
  public shared(msg) func updateLimits(
    newMaxMessages : ?Nat,
    newMaxSessions : ?Nat,
    newMaxStorage : ?Nat
  ) : async () {
    // In production, check if caller is admin
    switch (newMaxMessages) {
      case (?v) { maxMessagesPerSession := v };
      case (null) {};
    };
    switch (newMaxSessions) {
      case (?v) { maxSessionsPerUser := v };
      case (null) {};
    };
    switch (newMaxStorage) {
      case (?v) { maxStoragePerUser := v };
      case (null) {};
    };
  };
  
  // ==================== HELPER FUNCTIONS ====================
  
  private func getUserSessionCount(userId : UserId) : Nat {
    var count = 0;
    for ((_, session) in sessions.entries()) {
      if (session.userId == userId and session.status != #archived) {
        count += 1;
      };
    };
    count;
  };
  
  private func getUserMessageCount(userId : UserId) : Nat {
    var count = 0;
    for ((_, message) in messages.entries()) {
      switch (sessions.get(message.sessionId)) {
        case (?session) {
          if (session.userId == userId) {
            count += 1;
          };
        };
        case (null) {};
      };
    };
    count;
  };
  
  private func archiveOldestSession(userId : UserId) : () {
    var oldestSession : ?Session = null;
    var oldestTime : Nat64 = Nat64.maxValue;
    
    for ((_, session) in sessions.entries()) {
      if (session.userId == userId and session.status != #archived) {
        if (session.lastActiveAt < oldestTime) {
          oldestTime := session.lastActiveAt;
          oldestSession := ?session;
        };
      };
    };
    
    switch (oldestSession) {
      case (?session) {
        let updated = { session with status = #archived };
        sessions.put(session.id, updated);
      };
      case (null) {};
    };
  };
  
  private func generateSessionId(userId : UserId, agentId : Text) : Text {
    let timestamp = Int.abs(Time.now());
    let principal = Principal.toText(userId);
    principal # "-" # agentId # "-" # Nat.toText(timestamp);
  };
  
  private func generateMessageId(sessionId : Text) : Text {
    let timestamp = Int.abs(Time.now());
    sessionId # "-msg-" # Nat.toText(timestamp);
  };
  
  private func generateToolOutputId(sessionId : Text, toolName : Text) : Text {
    let timestamp = Int.abs(Time.now());
    sessionId # "-tool-" # toolName # "-" # Nat.toText(timestamp);
  };
  
  private func generatePreferenceKey(userId : UserId, agentId : Text, key : Text) : Text {
    Principal.toText(userId) # "-" # agentId # "-" # key;
  };
};
