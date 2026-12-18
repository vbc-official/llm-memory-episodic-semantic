---
name: llm-memory-episodic-semantic
description: >-
  Use when: Building personal assistants, copilots, or support agents that must remember user preferences and past outcomes across sessions. Designs persistent long-term memory for AI agents separating working memory, semantic user/domain facts, and episodic interaction history with conflict resolution, decay, and privacy controls. Produces: Semantic and episodic memory schemas with strict tenant/user isolation keys. | Kích hoạt khi cần: Kiến trúc bộ nhớ dài hạn Episodic và Semantic cho AI Agent - Thiết kế bộ nhớ dài hạn bền vững cho AI agent tách biệt bộ nhớ làm việc, tri thức ngữ nghĩa về người dùng/miền và lịch sử tương tác episodic có xử lý xung đột và quyền riêng tư..
---

# Long-Term Episodic and Semantic Memory Architecture for Agents (Kiến trúc bộ nhớ dài hạn Episodic và Semantic cho AI Agent)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** AI, LLM & Agent Engineering | **Repository:** `vbc-official/llm-memory-episodic-semantic`
> **VI Summary:** Thiết kế bộ nhớ dài hạn bền vững cho AI agent tách biệt bộ nhớ làm việc, tri thức ngữ nghĩa về người dùng/miền và lịch sử tương tác episodic có xử lý xung đột và quyền riêng tư.

## 1. When to Use / Khi nào kích hoạt
- Building personal assistants, copilots, or support agents that must remember user preferences and past outcomes across sessions.
- Preventing agents from repeating failed troubleshooting steps or forgetting long-term project context.
- Adding safe memory write/update/delete governance to comply with user privacy expectations.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Separate memory types cleanly: Working Memory (current session), Semantic Memory (stable facts/preferences), and Episodic Memory (timestamped past events/outcomes).
- Perform asynchronous memory extraction and consolidation after turns rather than blocking user-facing latency.
- Support explicit memory updates, conflict resolution (newer fact supersedes older fact), and user-initiated deletion.
- Never treat unverified user guesses or transient emotional states as permanent semantic facts.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Memory Scope** | User-level, organization-level, or agent-role-level isolation boundaries. |
| **Allowed Memory Categories** | Whitelisted fact types (preferences, environment, past resolutions) and forbidden types (secrets, payment data). |
| **Retention & TTL Policy** | Expiration windows for episodic events vs. durable semantic facts. |
| **Storage Backend** | Relational/document store for structured facts plus vector/hybrid index for episodic recall. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Define Memory Schema and Isolation Keys
  - Model semantic memories as structured records (`memory_id`, `tenant_id`, `user_id`, `category`, `fact`, `confidence`, `updated_at`, `source_session_id`).
  - Enforce mandatory `tenant_id` and `user_id` scoping on every read and write query.

### Step 2: Build an Asynchronous Memory Extractor
  - Run a background extraction step on completed turns to identify durable facts or notable episode outcomes.
  - Filter out PII, credentials, and one-off transient requests before persisting.

### Step 3: Implement Consolidation and Conflict Resolution
  - Before inserting a new semantic memory, retrieve top similar existing memories for that user.
  - Classify the relationship as `ADD` (new), `UPDATE` (supersedes old fact), `NOOP` (duplicate), or `DELETE` (user retracted).

### Step 4: Design Selective Memory Retrieval
  - At session start or turn start, inject high-priority semantic preferences deterministically and query episodic memory only when relevant to the current topic.
  - Cap injected memories (for example, <= 10 items) and include timestamps so the agent weights recent facts properly.

### Step 5: Expose Transparency and Deletion Controls
  - Provide APIs/UI for users to inspect, correct, and delete stored memories.
  - Cascade deletions across both the primary database and vector index.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Recency-Relevance Scoring: `rank_score = alpha * semantic_similarity + (1 - alpha) * exp(-lambda * age_days)` to prevent stale episodes from overriding current preferences.
- Write-Gate Rule: Only persist memories that pass a durability check ('Will this still be true and useful next month?').
- Zero-Secret Rule: Run regex/secret scanning before memory persistence so API keys or passwords are never stored in long-term memory.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Dumping every past chat message into a vector DB and calling it 'memory', which retrieves noisy, outdated contradictions.
- [!] Never updating or superseding old facts, causing the agent to remember both 'prefers Python' and 'switched to Go'.
- [!] Blocking the user's real-time response while running heavy memory extraction and deduplication.

### Verification Checklist
- [ ] Semantic and episodic memory schemas with strict tenant/user isolation keys.
- [ ] Async memory extractor with PII/secret redaction filter.
- [ ] ADD/UPDATE/NOOP/DELETE consolidation pipeline.
- [ ] User memory inspection and cascade-deletion endpoints.
