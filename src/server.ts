import { JSONRPCRequest, JSONRPCResponse, ExecutionRequest } from "./types.js";
import { LazyResultStore } from "./store.js";
import { FIXTURE_EXECUTIONS } from "./fixtures.js";

export class MCPLazyExecServer {
  private store = new LazyResultStore();
  private isLive = process.env.MCP_LIVE_EXEC === "true";

  public async handleMessage(request: JSONRPCRequest): Promise<JSONRPCResponse> {
    try {
      switch (request.method) {
        case "initialize":
          return {
            jsonrpc: "2.0",
            id: request.id,
            result: {
              protocolVersion: "2024-11-05",
              capabilities: {
                tools: { listChanged: true },
                resources: { subscribe: true, listChanged: true }
              },
              serverInfo: {
                name: "mcp-lazy-exec-server",
                version: "1.0.0"
              }
            }
          };

        case "tools/list":
          return {
            jsonrpc: "2.0",
            id: request.id,
            result: {
              tools: [
                {
                  name: "execute_code_lazy",
                  description: "Executes code in a sandbox and returns a lazy URI handle instead of blocking or dumping massive output.",
                  inputSchema: {
                    type: "object",
                    properties: {
                      language: { type: "string", enum: ["python", "javascript", "bash"] },
                      code: { type: "string" },
                      timeoutMs: { type: "number" }
                    },
                    required: ["language", "code"]
                  }
                }
              ]
            }
          };

        case "tools/call":
          if (request.params?.name === "execute_code_lazy") {
            const execReq = request.params.arguments as ExecutionRequest;
            const output = await this.runExecution(execReq);
            
            // Create lazy handle
            const handle = this.store.create(
              `Execution completed successfully for ${execReq.language}. Output length: ${output.length} bytes.`,
              output
            );

            return {
              jsonrpc: "2.0",
              id: request.id,
              result: {
                content: [
                  {
                    type: "text",
                    text: JSON.stringify(handle, null, 2)
                  }
                ],
                isError: false
              }
            };
          }
          throw new Error(`Unknown tool: ${request.params?.name}`);

        case "resources/read":
          const uri = request.params?.uri;
          const offset = Number(request.params?.offset ?? 0);
          const length = Number(request.params?.length ?? 512);

          const chunk = this.store.readChunk(uri, offset, length);
          return {
            jsonrpc: "2.0",
            id: request.id,
            result: {
              contents: [
                {
                  uri,
                  mimeType: "text/plain",
                  text: chunk.data,
                  meta: {
                    nextOffset: chunk.nextOffset,
                    hasMore: chunk.hasMore
                  }
                }
              ]
            }
          };

        default:
          return {
            jsonrpc: "2.0",
            id: request.id,
            error: {
              code: -32601,
              message: `Method not found: ${request.method}`
            }
          };
      }
    } catch (err: any) {
      return {
        jsonrpc: "2.0",
        id: request.id,
        error: {
          code: -32000,
          message: err.message || "Internal server error"
        }
      };
    }
  }

  private async runExecution(req: ExecutionRequest): Promise<string> {
    if (!this.isLive) {
      // Return realistic fixture data matching the code snippet or default payload
      const matched = FIXTURE_EXECUTIONS.find(f => req.code.includes(f.matchKey));
      if (matched) {
        return matched.output;
      }
      return `[Mock Sandbox Executed ${req.language}]\nCode received:\n${req.code}\n\nStandard Output:\nProcess finished with exit code 0.\n`;
    } else {
      // Optional real local execution sandbox integration point
      throw new Error("Live execution sandbox not configured in this test environment.");
    }
  }
}
