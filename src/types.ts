export interface JSONRPCRequest {
  jsonrpc: "2.0";
  id: string | number;
  method: string;
  params?: Record<string, any>;
}

export interface JSONRPCResponse {
  jsonrpc: "2.0";
  id: string | number;
  result?: any;
  error?: {
    code: number;
    message: string;
    data?: any;
  };
}

export interface ExecutionRequest {
  language: "python" | "javascript" | "bash";
  code: string;
  timeoutMs?: number;
}

export interface LazyResultHandle {
  resultUri: string;
  status: "pending" | "streaming" | "completed" | "failed";
  summary: string;
  totalBytes: number;
  chunkCount: number;
}

export interface ChunkRequest {
  resultUri: string;
  offset: number;
  length: number;
}

export interface ChunkResponse {
  data: string;
  nextOffset: number;
  hasMore: boolean;
}
