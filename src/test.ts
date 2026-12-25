import { test } from "node:test";
import assert from "node:assert";
import { MCPLazyExecServer } from "./server.js";

test("MCP Lazy Execution Bridge - Full Protocol Flow", async () => {
  const server = new MCPLazyExecServer();

  // 1. Initialize Handshake
  const initRes = await server.handleMessage({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize"
  });
  assert.strictEqual(initRes.result.serverInfo.name, "mcp-lazy-exec-server");

  // 2. List Tools
  const toolsRes = await server.handleMessage({
    jsonrpc: "2.0",
    id: 2,
    method: "tools/list"
  });
  const tools = toolsRes.result.tools;
  assert.strictEqual(tools.length, 1);
  assert.strictEqual(tools[0].name, "execute_code_lazy");

  // 3. Call Execution Tool with Heavy Fixture Key
  const callRes = await server.handleMessage({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: {
      name: "execute_code_lazy",
      arguments: {
        language: "python",
        code: "print('heavy_data_gen')"
      }
    }
  });

  assert.strictEqual(callRes.error, undefined);
  const content = JSON.parse(callRes.result.content[0].text);
  
  // Verify lazy handle returned instead of raw text flood
  assert.ok(content.resultUri.startsWith("mcp://results/"));
  assert.strictEqual(content.status, "completed");
  assert.ok(content.totalBytes > 0);
  assert.ok(content.chunkCount > 0);

  console.log(`[TEST] Received lazy URI handle: ${content.resultUri}`);
  console.log(`[TEST] Summary: ${content.summary}`);

  // 4. Lazily read chunks via resource read protocol (Page 1)
  const readRes1 = await server.handleMessage({
    jsonrpc: "2.0",
    id: 4,
    method: "resources/read",
    params: {
      uri: content.resultUri,
      offset: 0,
      length: 100
    }
  });

  assert.strictEqual(readRes1.error, undefined);
  const resourceChunk1 = readRes1.result.contents[0];
  assert.ok(resourceChunk1.text.length > 0);
  console.log(`[TEST] Chunk 1 (0-100):`, JSON.stringify(resourceChunk1.text));

  // 5. Lazily read next chunk (Page 2)
  const nextOffset = resourceChunk1.meta.nextOffset;
  const readRes2 = await server.handleMessage({
    jsonrpc: "2.0",
    id: 5,
    method: "resources/read",
    params: {
      uri: content.resultUri,
      offset: nextOffset,
      length: 100
    }
  });

  assert.strictEqual(readRes2.error, undefined);
  const resourceChunk2 = readRes2.result.contents[0];
  console.log(`[TEST] Chunk 2 (${nextOffset}...):`, JSON.stringify(resourceChunk2.text));
  
  console.log("[TEST] All assertions passed successfully!");
});
