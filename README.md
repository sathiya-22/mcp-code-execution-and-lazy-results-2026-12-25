# MCP Lazy Execution Bridge (mcp-lazy-exec)

## The Real Problem and Who It Affects
When autonomous agents use the Model Context Protocol (MCP) to execute code (such as via Python, JavaScript, or bash interpreters), tool outputs are traditionally returned eagerly as massive block strings. If an agent executes a script that generates gigabytes of logs, plots an image, streams progress, or produces a large dataset, eager transport causes:
1. **Context Window Saturation:** The LLM's context window fills up with raw intermediate data, causing severe token degradation and higher costs.
2. **Blocking Latency:** The agent loop halts entirely while the full output is serialized and transmitted across the MCP transport layer.
3. **Loss of Granular Inspection:** Agents cannot lazily inspect slices of results, stream live progress, or request URI-backed handles to large artifacts.

This affects developers building multi-step agentic execution environments, data-science agents, and secure code sandbox runtimes using MCP.

## Why This Project Shape / Stack Was Chosen
We built a **TypeScript/Node.js MCP Server & Client SDK prototype** because:
- **Streaming & Async Primitives:** Node.js streams and asynchronous iterators map directly to lazy result loading and deferred output handles (`mcp://results/{id}`).
- **Protocol Native:** TypeScript provides robust type definitions for the Model Context Protocol (JSON-RPC 2.0 messages, resource templates, and tool schemas).
- **Zero-API-Key Fixtures:** The package ships with a self-contained execution sandbox, a mock execution engine, and test fixtures that simulate heavy code execution payloads out-of-the-box.

## Setup and Usage Instructions (Zero API Keys Required)

1. **Prerequisites:** Node.js (v18+) and npm.
2. **Install Dependencies:**
   ```bash
   npm install
   ```
3. **Build the Project:**
   ```bash
   npm run build
   ```
4. **Run the Demonstration & Test Suite:**
   ```bash
   npm test
   ```
   This executes a complete verification run:
   - Registers a code execution tool supporting lazy futures.
   - Triggers a heavy background computation that returns a deferred URI (`mcp://results/...`) instantly.
   - Simulates an agent requesting chunks of the result lazily using range headers / offset pagination.

## Optional Real-LLM / Real-Execution Adapter
While the core bridge is completely provider-agnostic and runs entirely on deterministic fixtures, you can point the execution driver to a live sandbox or real LLM runtime by setting environment variables:
- `MCP_LIVE_EXEC=true` (Enables real subprocess execution instead of mock fixtures).
- `GEMINI_API_KEY=your_key` (Optional: hooks up the `@google/genai` adapter if you want live semantic evaluation of code output).
The system defaults safely to local mock fixtures if these keys are absent.
