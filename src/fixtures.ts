export const FIXTURE_EXECUTIONS = [
  {
    matchKey: "heavy_data_gen",
    output: `[INIT] Starting heavy data computation pipeline...
[PROGRESS] Allocated 50,000 matrix rows.
Row 00001: [0.124, 0.552, 0.981, ..., 0.441]
Row 00002: [0.882, 0.119, 0.332, ..., 0.772]
... [TRUNCATED 49,996 intermediate rows for eager transport protection] ...
Row 50000: [0.551, 0.332, 0.111, ..., 0.999]
[COMPLETE] Pipeline finished successfully. Artifact checksum: sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
  },
  {
    matchKey: "log_streamer",
    output: `LOG STREAM START:
[INFO] 2025-02-17T10:00:00Z - Worker spawned (PID 4122)
[DEBUG] 2025-02-17T10:00:01Z - Loading weights from model checkpoint...
[INFO] 2025-02-17T10:00:05Z - Inference batch 1/1000 complete (Duration: 412ms)
[INFO] 2025-02-17T10:00:06Z - Inference batch 2/1000 complete (Duration: 389ms)
[WARN] 2025-02-17T10:00:07Z - High memory pressure detected (88% utilized)
[INFO] 2025-02-17T10:00:08Z - Garbage collection cycle initiated.
LOG STREAM END.`
  }
];
