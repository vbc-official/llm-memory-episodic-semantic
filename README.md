# Long-Term Episodic and Semantic Memory Architecture for Agents (Kiến trúc bộ nhớ dài hạn Episodic và Semantic cho AI Agent)

> **Category / Danh mục:** AI, LLM & Agent Engineering | **Repository:** `vbc-official/llm-memory-episodic-semantic` | **License:** MIT

- **EN:** Designs persistent long-term memory for AI agents separating working memory, semantic user/domain facts, and episodic interaction history with conflict resolution, decay, and privacy controls.
- **VI:** **Kiến trúc bộ nhớ dài hạn Episodic và Semantic cho AI Agent** - Thiết kế bộ nhớ dài hạn bền vững cho AI agent tách biệt bộ nhớ làm việc, tri thức ngữ nghĩa về người dùng/miền và lịch sử tương tác episodic có xử lý xung đột và quyền riêng tư.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Long-Term Episodic and Semantic Memory Architecture for Agents** (**Kiến trúc bộ nhớ dài hạn Episodic và Semantic cho AI Agent**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Building personal assistants, copilots, or support agents that must remember user preferences and past outcomes across sessions.
- Preventing agents from repeating failed troubleshooting steps or forgetting long-term project context.
- Adding safe memory write/update/delete governance to comply with user privacy expectations.

**Sample Prompts (EN / VI):**
- *"Use `llm-memory-episodic-semantic` to execute Long-Term Episodic and Semantic Memory Architecture for Agents for my current project."*
- *"Áp dụng skill `llm-memory-episodic-semantic` (Kiến trúc bộ nhớ dài hạn Episodic và Semantic cho AI Agent) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Long-Term Episodic and Semantic Memory Architecture for Agents."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Separate memory types cleanly: Working Memory (current session), Semantic Memory (stable facts/preferences), and Episodic Memory (timestamped past events/outcomes).
- Perform asynchronous memory extraction and consolidation after turns rather than blocking user-facing latency.
- Support explicit memory updates, conflict resolution (newer fact supersedes older fact), and user-initiated deletion.
- Never treat unverified user guesses or transient emotional states as permanent semantic facts.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Memory Scope** | User-level, organization-level, or agent-role-level isolation boundaries. |
| **Allowed Memory Categories** | Whitelisted fact types (preferences, environment, past resolutions) and forbidden types (secrets, payment data). |
| **Retention & TTL Policy** | Expiration windows for episodic events vs. durable semantic facts. |
| **Storage Backend** | Relational/document store for structured facts plus vector/hybrid index for episodic recall. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Memory Scope": "<User-level, organization-level, or agent-role-le>",
  "Allowed Memory Categories": "<Whitelisted fact types (preferences, environment>",
  "Retention & TTL Policy": "<Expiration windows for episodic events vs. durab>",
  "Storage Backend": "<Relational/document store for structured facts p>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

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

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Recency-Relevance Scoring: `rank_score = alpha * semantic_similarity + (1 - alpha) * exp(-lambda * age_days)` to prevent stale episodes from overriding current preferences.
- Write-Gate Rule: Only persist memories that pass a durability check ('Will this still be true and useful next month?').
- Zero-Secret Rule: Run regex/secret scanning before memory persistence so API keys or passwords are never stored in long-term memory.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Dumping every past chat message into a vector DB and calling it 'memory', which retrieves noisy, outdated contradictions.
- [!] Never updating or superseding old facts, causing the agent to remember both 'prefers Python' and 'switched to Go'.
- [!] Blocking the user's real-time response while running heavy memory extraction and deduplication.

### Verification Checklist
- [ ] Semantic and episodic memory schemas with strict tenant/user isolation keys.
- [ ] Async memory extractor with PII/secret redaction filter.
- [ ] ADD/UPDATE/NOOP/DELETE consolidation pipeline.
- [ ] User memory inspection and cascade-deletion endpoints.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/llm-memory-episodic-semantic.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\llm-memory-episodic-semantic` (Windows) or `~/.gemini/config/plugins/llm-memory-episodic-semantic` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/llm-memory-episodic-semantic/` into `.agents/skills/llm-memory-episodic-semantic` or `.claude/skills/llm-memory-episodic-semantic`.

### Repository Layout / Cấu trúc tệp
```text
llm-memory-episodic-semantic/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/llm-memory-episodic-semantic/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
