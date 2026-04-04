// canisters/caffeine_ai/interface.mo
// Interface to caffeine.ai on-chain AI service

import Result "mo:base/Result";
import Text "mo:base/Text";
import Nat "mo:base/Nat";
import Float "mo:base/Float";
import Principal "mo:base/Principal";

actor CaffeineAI {
  
  // ==================== TYPES ====================
  
  public type GenerateRequest = {
    prompt : Text;
    systemPrompt : ?Text;
    maxTokens : Nat;
    temperature : Float;
  };
  
  public type GenerateResponse = {
    text : Text;
    tokensUsed : Nat;
    confidence : Float;
  };
  
  public type EmbedRequest = {
    text : Text;
  };
  
  public type EmbedResponse = {
    embedding : [Float];
    dimensions : Nat;
  };
  
  public type ModelInfo = {
    id : Text;
    name : Text;
    contextWindow : Nat;
    supportsFunctions : Bool;
    supportsEmbeddings : Bool;
  };
  
  public type AIError = {
    #InvalidRequest;
    #ModelNotFound;
    #ContextTooLong;
    #RateLimited;
    #InsufficientCycles;
    #ServiceUnavailable;
    #InternalError : Text;
  };
  
  // ==================== STATE ====================
  
  private stable var caffeineAICanisterId : Principal = Principal.fromText("5qhn5-eyaaa-aaaap-qpk4q-cai");
  private stable var cyclesPerToken : Nat = 100_000; // Adjust based on caffeine.ai pricing
  
  // Available models
  private stable var availableModels : [ModelInfo] = [
    {
      id = "caffeine-llm-v1";
      name = "Caffeine LLM v1";
      contextWindow = 8192;
      supportsFunctions = true;
      supportsEmbeddings = true;
    },
    {
      id = "caffeine-fast";
      name = "Caffeine Fast";
      contextWindow = 4096;
      supportsFunctions = false;
      supportsEmbeddings = false;
    }
  ];
  
  // ==================== CAFFEINE.AI INTEGRATION ====================
  
  /// Generate text using caffeine.ai
  public shared(msg) func generate(request : GenerateRequest) : async Result.Result<GenerateResponse, Text> {
    // Calculate required cycles
    let estimatedTokens = estimateTokens(request.prompt);
    let requiredCycles = estimatedTokens * cyclesPerToken;
    
    // Check if enough cycles available
    let available = Cycles.balance();
    if (available < requiredCycles) {
      return #err("Insufficient cycles. Required: " # Nat.toText(requiredCycles) # ", Available: " # Nat.toText(available));
    };
    
    // Call caffeine.ai canister
    // Note: This is the actual caffeine.ai canister interface
    let caffeineAI = actor(Principal.toText(caffeineAICanisterId)) : actor {
      generate : ({
        prompt : Text;
        systemPrompt : ?Text;
        maxTokens : Nat;
        temperature : Float;
        canisterId : Principal;
      }) -> async Result.Result<{
        text : Text;
        tokensUsed : Nat;
      }, Text>;
    };
    
    // Accept cycles for the call
    Cycles.add(requiredCycles);
    
    let result = await caffeineAI.generate({
      prompt = request.prompt;
      systemPrompt = request.systemPrompt;
      maxTokens = request.maxTokens;
      temperature = request.temperature;
      canisterId = msg.caller;
    });
    
    switch (result) {
      case (#ok(r)) {
        #ok({
          text = r.text;
          tokensUsed = r.tokensUsed;
          confidence = 0.95; // Default confidence
        });
      };
      case (#err(e)) {
        #err(e);
      };
    };
  };
  
  /// Generate embeddings using caffeine.ai
  public shared(msg) func embed(request : EmbedRequest) : async Result.Result<EmbedResponse, Text> {
    // Calculate required cycles
    let estimatedTokens = estimateTokens(request.text);
    let requiredCycles = estimatedTokens * cyclesPerToken * 2; // Embeddings cost more
    
    // Check if enough cycles available
    let available = Cycles.balance();
    if (available < requiredCycles) {
      return #err("Insufficient cycles. Required: " # Nat.toText(requiredCycles));
    };
    
    // Call caffeine.ai canister for embeddings
    let caffeineAI = actor(Principal.toText(caffeineAICanisterId)) : actor {
      embed : ({
        text : Text;
        canisterId : Principal;
      }) -> async Result.Result<{
        embedding : [Float];
        dimensions : Nat;
      }, Text>;
    };
    
    // Accept cycles for the call
    Cycles.add(requiredCycles);
    
    let result = await caffeineAI.embed({
      text = request.text;
      canisterId = msg.caller;
    });
    
    switch (result) {
      case (#ok(r)) {
        #ok({
          embedding = r.embedding;
          dimensions = r.dimensions;
        });
      };
      case (#err(e)) {
        #err(e);
      };
    };
  };
  
  /// Generate with streaming (returns chunks)
  public shared(msg) func generateStream(
    request : GenerateRequest,
    callback : shared (Text) -> async ()
  ) : async Result.Result<(), Text> {
    // For streaming, we'd need to make multiple calls or use a different caffeine.ai endpoint
    // For now, return the full response
    let result = await generate(request);
    
    switch (result) {
      case (#ok(r)) {
        // Simulate streaming by sending chunks
        let chunkSize = 50;
        let text = r.text;
        var pos = 0;
        
        while (pos < text.size()) {
          let end = Nat.min(pos + chunkSize, text.size());
          let chunk = Text.substring(text, pos, end - pos);
          await callback(chunk);
          pos := end;
        };
        
        #ok(());
      };
      case (#err(e)) {
        #err(e);
      };
    };
  };
  
  // ==================== QUERY FUNCTIONS ====================
  
  public query func getAvailableModels() : async [ModelInfo] {
    availableModels;
  };
  
  public query func getModelInfo(modelId : Text) : async ?ModelInfo {
    for (model in availableModels.vals()) {
      if (model.id == modelId) {
        return ?model;
      };
    };
    null;
  };
  
  public query func estimateCost(text : Text, maxTokens : Nat) : async {
    estimatedTokens : Nat;
    cyclesRequired : Nat;
    estimatedCostUSD : Float;
  } {
    let tokens = estimateTokens(text) + maxTokens;
    let cycles = tokens * cyclesPerToken;
    let usd = Float.fromNat(cycles) / 1_000_000_000_000.0 * 1.5; // Approximate conversion
    
    {
      estimatedTokens = tokens;
      cyclesRequired = cycles;
      estimatedCostUSD = usd;
    };
  };
  
  public query func getPricing() : async {
    cyclesPerToken : Nat;
    minimumCycles : Nat;
    freeTierTokens : Nat;
  } {
    {
      cyclesPerToken = cyclesPerToken;
      minimumCycles = 1_000_000_000; // 1B cycles minimum
      freeTierTokens = 1000; // Free tier for testing
    };
  };
  
  // ==================== ADMIN FUNCTIONS ====================
  
  public shared(msg) func updateCaffeineAICanister(newId : Principal) : async () {
    // In production, verify caller is admin
    caffeineAICanisterId := newId;
  };
  
  public shared(msg) func updatePricing(newCyclesPerToken : Nat) : async () {
    // In production, verify caller is admin
    cyclesPerToken := newCyclesPerToken;
  };
  
  public shared(msg) func addModel(model : ModelInfo) : async () {
    // In production, verify caller is admin
    var newModels = Buffer.Buffer<ModelInfo>(availableModels.size() + 1);
    for (m in availableModels.vals()) {
      newModels.add(m);
    };
    newModels.add(model);
    availableModels := newModels.toArray();
  };
  
  // ==================== HELPER FUNCTIONS ====================
  
  private func estimateTokens(text : Text) : Nat {
    // Rough estimate: ~4 characters per token
    let charCount = text.size();
    charCount / 4 + 1;
  };
};
