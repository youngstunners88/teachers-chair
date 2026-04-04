// canisters/agent_orchestrator/main.mo
// Main agent orchestrator with caffeine.ai integration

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
import Debug "mo:base/Debug";

actor AgentOrchestrator {
  
  // ==================== TYPES ====================
  
  public type AgentId = Text;
  public type SessionId = Text;
  public type UserId = Principal;
  
  public type AgentRequest = {
    sessionId : ?SessionId;
    message : Text;
    context : ?Blob;
    tools : [Text];
  };
  
  public type AgentResponse = {
    sessionId : SessionId;
    reply : Text;
    toolCalls : [ToolCall];
    metadata : ResponseMetadata;
  };
  
  public type ToolCall = {
    toolName : Text;
    input : Blob;
    output : ?Blob;
    error : ?Text;
  };
  
  public type ResponseMetadata = {
    model : Text;
    tokensUsed : Nat;
    processingTime : Nat64;
    confidence : Float;
  };
  
  public type VoiceCommand = {
    command : Text;
    intent : Text;
    entities : [(Text, Text)];
    response : Text;
    action : ?VoiceAction;
  };
  
  public type VoiceAction = {
    #navigate : { path : Text };
    #createNote : { title : Text; content : Text; category : Text };
    #showSchedule : { day : ?Text; time : ?Text };
    #askAgent : { agentId : AgentId; message : Text };
  };
  
  public type AgentError = {
    #InvalidRequest;
    #SessionNotFound;
    #Unauthorized;
    #AIProcessingFailed : Text;
    #ToolExecutionFailed : Text;
    #RateLimited;
    #InsufficientCycles;
    #InvalidAgentId;
  };
  
  public type AgentConfig = {
    agentId : AgentId;
    name : Text;
    description : Text;
    systemPrompt : Text;
    availableTools : [Text];
    maxTokens : Nat;
    temperature : Float;
  };
  
  // ==================== STATE ====================
  
  // Agent configurations
  private stable var agentConfigEntries : [(AgentId, AgentConfig)] = [];
  private var agentConfigs = HashMap.HashMap<AgentId, AgentConfig>(10, Text.equal, Text.hash);
  
  // Processing stats
  private stable var totalRequests : Nat = 0;
  private stable var totalTokensUsed : Nat = 0;
  private stable var totalCyclesUsed : Nat = 0;
  
  // Rate limiting
  private stable var requestTimestampsEntries : [(UserId, [Nat64])] = [];
  private var requestTimestamps = HashMap.HashMap<UserId, [Nat64]>(100, Principal.equal, Principal.hash);
  private stable var maxRequestsPerMinute : Nat = 30;
  
  // Canister references
  private stable var memoryStoreCanisterId : ?Principal = null;
  private stable var caffeineAICanisterId : ?Principal = null;
  
  // ==================== LIFECYCLE ====================
  
  system func preupgrade() {
    agentConfigEntries := Iter.toArray(agentConfigs.entries());
    requestTimestampsEntries := Iter.toArray(requestTimestamps.entries());
  };
  
  system func postupgrade() {
    agentConfigs := HashMap.fromIter<AgentId, AgentConfig>(agentConfigEntries.vals(), 10, Text.equal, Text.hash);
    requestTimestamps := HashMap.fromIter<UserId, [Nat64]>(requestTimestampsEntries.vals(), 100, Principal.equal, Principal.hash);
    
    // Initialize default agent configs if empty
    if (agentConfigs.size() == 0) {
      initializeDefaultAgents();
    };
  };
  
  private func initializeDefaultAgents() {
    let hermes : AgentConfig = {
      agentId = "hermes";
      name = "Hermes";
      description = "Curriculum planning and lesson design assistant";
      systemPrompt = "You are Hermes, an expert curriculum planning assistant for teachers. You help with lesson planning, curriculum design, educational content creation, and pedagogical strategies. You understand South African educational standards (CAPS) and can suggest culturally relevant content. Always be encouraging, practical, and specific in your recommendations.";
      availableTools = ["markitdown", "paddleocr", "openmontage", "multilingual_tts"];
      maxTokens = 2000;
      temperature = 0.7;
    };
    
    let spacebot : AgentConfig = {
      agentId = "spacebot";
      name = "SpaceBot";
      description = "Code builder and technical tool creator";
      systemPrompt = "You are SpaceBot, a technical assistant that helps teachers build educational tools. You can generate code, create interactive quizzes, build simple apps, and automate repetitive tasks. Explain technical concepts in simple terms and provide complete, working solutions.";
      availableTools = ["code_generator", "form_builder", "quiz_creator", "data_processor"];
      maxTokens = 3000;
      temperature = 0.5;
    };
    
    agentConfigs.put("hermes", hermes);
    agentConfigs.put("spacebot", spacebot);
  };
  
  // ==================== MAIN AGENT INTERFACE ====================
  
  public shared(msg) func chat(agentId : AgentId, request : AgentRequest) : async Result.Result<AgentResponse, AgentError> {
    let userId = msg.caller;
    let startTime = Time.now();
    
    // Validate agent
    switch (agentConfigs.get(agentId)) {
      case (null) { return #err(#InvalidAgentId) };
      case (?config) {
        
        // Rate limiting
        if (isRateLimited(userId)) {
          return #err(#RateLimited);
        };
        
        // Get or create session
        let sessionId : SessionId = switch (request.sessionId) {
          case (?sid) { sid };
          case (null) {
            // Create new session via memory store
            let newSession = await createSessionViaMemoryStore(userId, agentId);
            newSession;
          };
        };
        
        // Build conversation context
        let context = await buildContext(sessionId, request.message);
        
        // Call caffeine.ai
        let aiResponse = await callCaffeineAI(config, context, request.message);
        
        switch (aiResponse) {
          case (#err(e)) { return #err(#AIProcessingFailed(e)) };
          case (#ok(aiResult)) {
            
            // Execute any tool calls
            let toolResults = await executeTools(aiResult.toolCalls);
            
            // Build final response
            let endTime = Time.now();
            let processingTime = Nat64.fromNat(Int.abs(endTime - startTime));
            
            let response : AgentResponse = {
              sessionId = sessionId;
              reply = aiResult.text;
              toolCalls = toolResults;
              metadata = {
                model = aiResult.model;
                tokensUsed = aiResult.tokensUsed;
                processingTime = processingTime;
                confidence = aiResult.confidence;
              };
            };
            
            // Store interaction in memory
            await storeInteraction(sessionId, agentId, userId, request.message, response);
            
            // Update stats
            totalRequests += 1;
            totalTokensUsed += aiResult.tokensUsed;
            
            #ok(response);
          };
        };
      };
    };
  };
  
  public shared(msg) func processVoiceCommand(command : Text) : async Result.Result<VoiceCommand, AgentError> {
    let userId = msg.caller;
    
    // Parse intent using caffeine.ai
    let intentPrompt = "Parse this voice command and return JSON with: intent (navigate, createNote, showSchedule, askAgent), entities, and confidence. Command: '" # command # "'";
    
    // For now, use simple pattern matching (production would use caffeine.ai NLP)
    let (intent, entities, action) = parseVoiceCommand(command);
    
    let voiceResponse = generateVoiceResponse(intent, entities);
    
    let result : VoiceCommand = {
      command = command;
      intent = intent;
      entities = entities;
      response = voiceResponse;
      action = action;
    };
    
    #ok(result);
  };
  
  public shared(msg) func getOrCreateSession(agentId : AgentId) : async Result.Result<SessionId, AgentError> {
    let userId = msg.caller;
    
    // Try to recover existing session
    switch (memoryStoreCanisterId) {
      case (null) { return #err(#InvalidRequest) };
      case (?canisterId) {
        let memoryStore = actor(Principal.toText(canisterId)) : actor {
          getActiveSession : (AgentId) -> async ?{
            id : SessionId;
            agentId : AgentId;
            userId : UserId;
          };
          createSession : (AgentId, ?Blob) -> async Result.Result<{
            id : SessionId;
            agentId : AgentId;
            userId : UserId;
          }, { #SessionNotFound }>;
        };
        
        let existing = await memoryStore.getActiveSession(agentId);
        switch (existing) {
          case (?session) { #ok(session.id) };
          case (null) {
            let newSession = await memoryStore.createSession(agentId, null);
            switch (newSession) {
              case (#ok(s)) { #ok(s.id) };
              case (#err(_)) { #err(#InvalidRequest) };
            };
          };
        };
      };
    };
  };
  
  public query(msg) func getAgentConfig(agentId : AgentId) : async ?AgentConfig {
    agentConfigs.get(agentId);
  };
  
  public query func getAllAgents() : async [AgentConfig] {
    Iter.toArray(agentConfigs.vals());
  };
  
  // ==================== TOOL EXECUTION ====================
  
  private func executeTools(toolCalls : [ToolCall]) : async [ToolCall] {
    var results : [ToolCall] = [];
    
    for (tool in toolCalls.vals()) {
      let result = await executeSingleTool(tool);
      results := Array.append(results, [result]);
    };
    
    results;
  };
  
  private func executeSingleTool(tool : ToolCall) : async ToolCall {
    switch (tool.toolName) {
      case ("markitdown") {
        // In production, this would call a tool canister
        // For now, return mock success
        {
          tool with
          output = ?Blob.fromArray([0x00]);
          error = null;
        };
      };
      case ("paddleocr") {
        {
          tool with
          output = ?Blob.fromArray([0x00]);
          error = null;
        };
      };
      case ("openmontage") {
        {
          tool with
          output = ?Blob.fromArray([0x00]);
          error = null;
        };
      };
      case ("multilingual_tts") {
        {
          tool with
          output = ?Blob.fromArray([0x00]);
          error = null;
        };
      };
      case (_) {
        {
          tool with
          output = null;
          error = ?("Unknown tool: " # tool.toolName);
        };
      };
    };
  };
  
  // ==================== CAFFEINE.AI INTEGRATION ====================
  
  private func callCaffeineAI(
    config : AgentConfig,
    context : Text,
    message : Text
  ) : async Result.Result<{
    text : Text;
    toolCalls : [ToolCall];
    model : Text;
    tokensUsed : Nat;
    confidence : Float;
  }, Text> {
    
    switch (caffeineAICanisterId) {
      case (null) {
        // Mock response for local testing
        #ok({
          text = "I'm Hermes, your curriculum planning assistant. I'd be happy to help you with: " # message;
          toolCalls = [];
          model = "mock-llm";
          tokensUsed = 50;
          confidence = 0.95;
        });
      };
      case (?canisterId) {
        let caffeineAI = actor(Principal.toText(canisterId)) : actor {
          generate : ({
            prompt : Text;
            systemPrompt : ?Text;
            maxTokens : Nat;
            temperature : Float;
          }) -> async Result.Result<{
            text : Text;
            tokensUsed : Nat;
            confidence : Float;
          }, Text>;
        };
        
        let fullPrompt = context # "\n\nUser: " # message # "\nAssistant:";
        
        let result = await caffeineAI.generate({
          prompt = fullPrompt;
          systemPrompt = ?config.systemPrompt;
          maxTokens = config.maxTokens;
          temperature = config.temperature;
        });
        
        switch (result) {
          case (#ok(r)) {
            #ok({
              text = r.text;
              toolCalls = []; // Parse from response in production
              model = "caffeine-llm";
              tokensUsed = r.tokensUsed;
              confidence = r.confidence;
            });
          };
          case (#err(e)) { #err(e) };
        };
      };
    };
  };
  
  // ==================== MEMORY STORE INTERACTION ====================
  
  private func createSessionViaMemoryStore(userId : UserId, agentId : AgentId) : async SessionId {
    switch (memoryStoreCanisterId) {
      case (null) {
        // Generate local session ID
        let timestamp = Int.abs(Time.now());
        Principal.toText(userId) # "-" # agentId # "-" # Nat.toText(timestamp);
      };
      case (?canisterId) {
        let memoryStore = actor(Principal.toText(canisterId)) : actor {
          createSession : (AgentId, ?Blob) -> async Result.Result<{ id : SessionId }, { #SessionNotFound }>;
        };
        
        let result = await memoryStore.createSession(agentId, null);
        switch (result) {
          case (#ok(s)) { s.id };
          case (#err(_)) {
            let timestamp = Int.abs(Time.now());
            Principal.toText(userId) # "-" # agentId # "-" # Nat.toText(timestamp);
          };
        };
      };
    };
  };
  
  private func buildContext(sessionId : SessionId, currentMessage : Text) : async Text {
    // Get recent messages from memory store
    "You are assisting a teacher. Be helpful, encouraging, and practical.";
  };
  
  private func storeInteraction(
    sessionId : SessionId,
    agentId : AgentId,
    userId : UserId,
    message : Text,
    response : AgentResponse
  ) : async () {
    switch (memoryStoreCanisterId) {
      case (null) { /* No memory store configured */ };
      case (?canisterId) {
        let memoryStore = actor(Principal.toText(canisterId)) : actor {
          addMessage : (SessionId, { #user; #agent; #system }, Text, ?Blob, { hermes : Nat; spacebot : Nat }) -> async Result.Result<{}, { #SessionNotFound }>;
          addToolOutput : (SessionId, Text, Blob, ?Blob, ?Text) -> async Result.Result<{}, { #SessionNotFound }>;
        };
        
        // Store user message
        ignore await memoryStore.addMessage(
          sessionId,
          #user,
          message,
          null,
          { hermes = 0; spacebot = 0 }
        );
        
        // Store agent response
        ignore await memoryStore.addMessage(
          sessionId,
          #agent,
          response.reply,
          null,
          { hermes = 0; spacebot = 0 }
        );
        
        // Store tool outputs
        for (tool in response.toolCalls.vals()) {
          ignore await memoryStore.addToolOutput(
            sessionId,
            tool.toolName,
            tool.input,
            tool.output,
            tool.error
          );
        };
      };
    };
  };
  
  // ==================== VOICE COMMAND PARSING ====================
  
  private func parseVoiceCommand(command : Text) : (
    Text,
    [(Text, Text)],
    ?VoiceAction
  ) {
    let lowerCmd = Text.toLowercase(command);
    
    // Navigate intent
    if (Text.contains(lowerCmd, #text("go to")) or 
        Text.contains(lowerCmd, #text("show me")) or
        Text.contains(lowerCmd, #text("open"))) {
      
      var path = "/dashboard";
      if (Text.contains(lowerCmd, #text("notes"))) { path := "/notes"; };
      if (Text.contains(lowerCmd, #text("schedule"))) { path := "/schedule"; };
      if (Text.contains(lowerCmd, #text("agents"))) { path := "/agents"; };
      if (Text.contains(lowerCmd, #text("calendar"))) { path := "/schedule"; };
      
      return (
        "navigate",
        [("path", path)],
        ?#navigate({ path = path });
      );
    };
    
    // Schedule intent
    if (Text.contains(lowerCmd, #text("what's on")) or
        Text.contains(lowerCmd, #text("what is on")) or
        Text.contains(lowerCmd, #text("schedule")) or
        Text.contains(lowerCmd, #text("lesson"))) {
      
      var day : ?Text = null;
      var time : ?Text = null;
      
      // Extract day
      let days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
      for (d in days.vals()) {
        if (Text.contains(lowerCmd, #text(d))) {
          day := ?d;
        };
      };
      
      // Extract time (simple pattern)
      if (Text.contains(lowerCmd, #text("1pm"))) { time := ?"13:00"; };
      if (Text.contains(lowerCmd, #text("2pm"))) { time := ?"14:00"; };
      
      return (
        "showSchedule",
        [("day", Option.get(day, "today"))],
        ?#showSchedule({ day = day; time = time });
      );
    };
    
    // Note creation intent
    if (Text.contains(lowerCmd, #text("take a note")) or
        Text.contains(lowerCmd, #text("create note")) or
        Text.contains(lowerCmd, #text("remember"))) {
      
      let noteContent = command;
      return (
        "createNote",
        [("content", noteContent)],
        ?#createNote({
          title = "Quick Note";
          content = noteContent;
          category = "quick_capture";
        });
      );
    };
    
    // Ask agent intent
    if (Text.contains(lowerCmd, #text("ask hermes")) or
        Text.contains(lowerCmd, #text("ask spacebot"))) {
      
      var agentId = "hermes";
      if (Text.contains(lowerCmd, #text("spacebot"))) { agentId := "spacebot"; };
      
      // Extract the actual message
      let parts = Text.split(command, #text("ask " # agentId));
      let actualMessage = Option.get(parts.next(), "");
      
      return (
        "askAgent",
        [("agentId", agentId)],
        ?#askAgent({ agentId = agentId; message = actualMessage });
      );
    };
    
    // Default: unknown intent
    (
      "unknown",
      [],
      null;
    );
  };
  
  private func generateVoiceResponse(intent : Text, entities : [(Text, Text)]) : Text {
    switch (intent) {
      case ("navigate") {
        let path = getEntityValue(entities, "path");
        "Navigating to " # path;
      };
      case ("showSchedule") {
        let day = getEntityValue(entities, "day");
        "Showing your schedule for " # day;
      };
      case ("createNote") {
        "Note saved successfully";
      };
      case ("askAgent") {
        let agentId = getEntityValue(entities, "agentId");
        "Asking " # agentId # " now";
      };
      case (_) {
        "I'm not sure what you'd like to do. Try saying 'go to my notes' or 'what's on Friday at 1pm?'";
      };
    };
  };
  
  private func getEntityValue(entities : [(Text, Text)], key : Text) : Text {
    for ((k, v) in entities.vals()) {
      if (k == key) { return v; };
    };
    "";
  };
  
  // ==================== RATE LIMITING ====================
  
  private func isRateLimited(userId : UserId) : Bool {
    let now = Nat64.fromNat(Int.abs(Time.now()));
    let oneMinuteAgo = now - 60_000_000_000; // 60 seconds in nanoseconds
    
    let timestamps = Option.get(requestTimestamps.get(userId), []);
    
    // Filter to last minute
    let recentTimestamps = Array.filter<Nat64>(
      timestamps,
      func(t) { t > oneMinuteAgo }
    );
    
    // Update stored timestamps
    requestTimestamps.put(userId, recentTimestamps);
    
    recentTimestamps.size() >= maxRequestsPerMinute;
  };
  
  // ==================== ADMIN & CONFIG ====================
  
  public shared(msg) func registerAgent(config : AgentConfig) : async () {
    // In production, verify caller is admin
    agentConfigs.put(config.agentId, config);
  };
  
  public shared(msg) func setCanisterIds(
    memoryStore : ?Principal,
    caffeineAI : ?Principal
  ) : async () {
    // In production, verify caller is admin
    memoryStoreCanisterId := memoryStore;
    caffeineAICanisterId := caffeineAI;
  };
  
  public query func getCanisterIds() : async {
    memoryStore : ?Principal;
    caffeineAI : ?Principal;
  } {
    {
      memoryStore = memoryStoreCanisterId;
      caffeineAI = caffeineAICanisterId;
    };
  };
  
  public query func getStats() : async {
    totalRequests : Nat;
    totalTokensUsed : Nat;
    totalCyclesUsed : Nat;
    activeAgents : Nat;
  } {
    {
      totalRequests = totalRequests;
      totalTokensUsed = totalTokensUsed;
      totalCyclesUsed = totalCyclesUsed;
      activeAgents = agentConfigs.size();
    };
  };
  
  public shared(msg) func updateRateLimit(maxPerMinute : Nat) : async () {
    // In production, verify caller is admin
    maxRequestsPerMinute := maxPerMinute;
  };
};
