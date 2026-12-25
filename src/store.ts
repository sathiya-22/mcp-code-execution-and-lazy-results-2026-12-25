import { LazyResultHandle } from "./types.js";

export class LazyResultStore {
  private store = new Map<string, { handle: LazyResultHandle; content: string }>();

  public create(summary: string, fullContent: string): LazyResultHandle {
    const id = Math.random().toString(36.substring(2), 9);
    const resultUri = `mcp://results/${id}`;
    const encoder = new TextEncoder();
    const totalBytes = encoder.encode(fullContent).length;
    
    // Estimate chunks (e.g. 512 bytes per chunk)
    const chunkSize = 512;
    const chunkCount = Math.ceil(totalBytes / chunkSize);

    const handle: LazyResultHandle = {
      resultUri,
      status: "completed",
      summary,
      totalBytes,
      chunkCount
    };

    this.store.set(resultUri, { handle, content: fullContent });
    return handle;
  }

  public getHandle(resultUri: string): LazyResultHandle | undefined {
    return this.store.get(resultUri)?.handle;
  }

  public readChunk(uri: string, offset: number, length: number): { data: string; nextOffset: number; hasMore: boolean } {
    const entry = this.store.get(uri);
    if (!entry) {
      throw new Error(`Lazy result not found for URI: ${uri}`);
    }

    const dataSlice = entry.content.slice(offset, offset + length);
    const nextOffset = offset + dataSlice.length;
    const hasMore = nextOffset < entry.content.length;

    return {
      data: dataSlice,
      nextOffset,
      hasMore
    };
  }
}
