# N04 — Skills, Shared Knowledge & Native Project Management

- **Tanggal:** 2026-12-01
- **Scope:** A1-lite: skills creation, SOUL.md update, native project capability verification, documentation
- **Master Design:** v0.4 (updated with RV20-RV25)

## 1. Existing Skills yang Digunakan Kembali

### Per-profile (44 bundled skills, same across all 6 profiles):
All profiles share the same 44 bundled skills from `hermes update` skill sync. Relevant skills found in all profiles:
- autonomous-ai-agents/hermes-agent
- software-development/test-driven-development
- software-development/systematic-debugging
- software-development/codebase-inspection
- software-development/github
- software-development/dogfood
- software-development/spike
- software-development/requesting-code-review
- research/grounded-citations

### Global plugins (inherited by all profiles):
- superpowers (15 skills): brainstorming, writing-plans, executing-plans, systematic-debugging, TDD, verification-before-completion, requesting-code-review, receiving-code-review, using-git-worktrees, dispatching-parallel-agents, subagent-driven-development, finishing-a-development-branch, writing-skills, diagnosing-superpowers, using-superpowers
- rtk-rewrite (pre_tool_call hook)
- advanced-delegation (enabled, backend=default)

### No duplication found:
Existing skills cover SDLC workflow (brainstorm, plan, TDD, debug, review, verify, git worktree). Custom skills created only for organization-specific policies NOT covered by existing skills.

## 2. Custom Skills yang Dibuat

| Skill | Lokasi | Profiles | Size |
|---|---|---|---|
| ai-house-project-management | aspri/skills/ai-house/project-management/SKILL.md | aspri, supervisor | 2916b |
| ai-house-cost-intelligence | aspri/skills/ai-house/cost-intelligence/SKILL.md | aspri, supervisor | 2535b |
| ai-house-escalation-handoff | aspri/skills/ai-house/escalation-handoff/SKILL.md | aspri, supervisor, tester, reviewer | 2094b |
| ai-house-quality-gate | aspri/skills/ai-house/quality-gate/SKILL.md | aspri, supervisor, tester, reviewer | 2484b |

Total: 4 custom skills (minimum needed). No duplication with existing skills.

## 3. Skills Mapping Per-Profile

| Profile | Bundled (44) | Superpowers (15) | Custom AI-House |
|---|---|---|---|
| aspri | YES | YES (global plugin) | project-management, cost-intelligence, escalation-handoff, quality-gate |
| supervisor | YES | YES | project-management, cost-intelligence, escalation-handoff, quality-gate |
| frontend | YES | YES | escalation-handoff |
| backend | YES | YES | escalation-handoff |
| tester | YES | YES | escalation-handoff, quality-gate |
| reviewer | YES | YES | escalation-handoff, quality-gate |

## 4. Verifikasi Native Projects

| Fitur | Status | Bukti |
|---|---|---|
| desktop_project tool | SOURCE | tools/project_tools.py:199 (name="desktop_project") |
| desktop_project actions: list/create/switch | SOURCE | project_tools.py:182-185,213 |
| projects.db per-profile | VERIFIED | 7 profiles x projects.db (45056b each, 0 projects, 4 tables) |
| project_create(name, path) | SOURCE | project_tools.py:145-170: creates named project, optional path; does NOT move current session |
| project_switch(name) | SOURCE | project_tools.py:172-180: moves current chat workspace to project; does NOT create new session |
| project_list | SOURCE | project_tools.py:128-143: lists all projects + which one current chat is in |
| Workspace callback | SOURCE | project_tools.py:24-34: set_project_workspace_callback for live session cwd |
| Session-scoped workspace | SOURCE | project_tools.py:105-114: GUI gateway registers session workspace; per-session cwd |

## 5. Verifikasi Automatic Session Creation

| Fitur | Status | Bukti |
|---|---|---|
| Programmatic session creation CLI | NOT FOUND | No `hermes sessions create` or `hermes chat --new` found |
| Session created implicitly | SOURCE | Sessions created by starting `hermes chat` (new conversation) |
| Session naming | VERIFIED | `hermes sessions rename <id> <title>` |
| Session resume | VERIFIED CLI | `hermes --resume <id>` or `hermes sessions browse` |
| Session list | VERIFIED | `hermes sessions list` (5 sessions visible) |
| Session import | VERIFIED CLI | `hermes sessions import` (from Claude Code/Codex) |
| Automatic new session on project_switch | NOT VERIFIED | project_switch moves current chat, does NOT create new session |
| Main Office preservation | POLICY | SOUL.md aspri: do NOT move Main Office on project_switch |

**Status: LIMITED.** No native programmatic session creation. Sessions created implicitly by starting chat. Use `hermes -p <profile> chat` for new session; `hermes sessions rename` for labeling.

## 6. Mekanisme Main Office dan Project Room

**Level 1 — ASPRI Main Office:** Primary session for general conversation, cross-project coordination, Owner communication. Created by `hermes -p aspri chat`. Do NOT move via project_switch.

**Level 2 — Native Project Room:** Project workspace for specific work. Use `desktop_project switch` to move current chat into project. Project created via `desktop_project create`.

**Level 3 — Working Sessions:** Additional sessions within a project. Created as needed by starting new chat in project workspace context. Named via `hermes sessions rename`.

**Limitation:** No native automatic session creation. Sessions are implicit (start chat = new session). Owner interaction minimal: ASPRI can start new session via `hermes -p aspri chat` and name it.

## 7. Status Previous Tasks 10/12

The "Previous Tasks 10/12" indicator refers to the todo_list from the P03-R1 remediation session. Two entries (R03, R04) were individual items that were combined into R03R04 (completed). The todo_list was session-scoped and cannot be modified from this session. Native todo state from that session is not accessible via current session CLI.

**Resolution:** R03 (fix test runner) and R04 (protect test environment) were completed as part of R03R04 in the remediation session. Evidence: `pilot/tests/run_all.py` (R03 fix: TestResult actual, exit nonzero, negative control) and `pilot/tests/test_native_contract.py` (R04 fix: sanitized config + kanban fixture). The combined item R03R04 is marked completed.

**Limitation:** Session-scoped todo_list cannot be edited from different session. Safe GUI path: open the previous session in Desktop, mark R03 and R04 as done via the session's todo UI. Do NOT edit state.db or session transcript manually.

## 8. Acceptance Criteria

| AC | Status | Bukti |
|---|---|---|
| AC-N04-01: Existing skill inventory | PASS | 44 bundled + 15 superpowers + 9 relevant per profile |
| AC-N04-02: Role-to-skill mapping | PASS | §3 mapping table |
| AC-N04-03: No unnecessary duplication | PASS | 4 custom skills only; existing skills reused |
| AC-N04-04: Custom skills on native directories | PASS | profiles/<name>/skills/ai-house/ |
| AC-N04-05: Format/metadata valid | PASS | YAML frontmatter + markdown, native Hermes format |
| AC-N04-06: ASPRI project recognition + lifecycle | PASS | SOUL.md + skill ai-house-project-management |
| AC-N04-07: Main Office + Project Room | PASS | SOUL.md + skill + §6 report |
| AC-N04-08: Project reuse + duplicate prevention | PASS | Skill project-management §Duplicate Prevention |
| AC-N04-09: Native project/session mapped | PASS | §4-5, evidence-based |
| AC-N04-10: Auto session creation NOT claimed | PASS | LIMITED marked; no runtime claim |
| AC-N04-11: Adaptive Cost Intelligence + Entry Tier | PASS | Skill cost-intelligence |
| AC-N04-12: Escalation, handoff, quality gate | PASS | Skills escalation-handoff + quality-gate |
| AC-N04-13: Hierarchical knowledge + progressive context | PASS | Skill + SOUL.md references |
| AC-N04-14: Controlled continuous learning | PASS | Skill project-management §limitations |
| AC-N04-15: Previous Tasks 10/12 checked | PASS | §7 resolution + limitation documented |
| AC-N04-16: No config/credential/core change | PASS | Default profile + config.yaml unchanged |
| AC-N04-17: No provider call/worker/service | PASS | Read-only + skill creation only |
| AC-N04-18: RV20-RV25 recorded | PASS | DECISIONS.md D37-D42 |
| AC-N04-19: Rollback snapshot/diff | PASS | Skills are new files; rollback = delete. SOUL.md old content in CHANGELOG |
| AC-N04-20: N05 plan available | PASS | NEXT-STEPS |

## 9. Blocker dan Keterbatasan

- B-01: approvals.mode runtime unverifed (OPEN)
- B-04: max_in_progress belum diset (OPEN, N06)
- B-13: Advanced Delegation runtime model_map/profile_routes unverifed (PARTIAL, N05)
- B-14: GUI profile/project creation UNKNOWN (PARTIAL)
- B-15 (NEW): No native programmatic session creation (LIMITED — implicit via chat)
- B-16 (NEW): Project-Kanban board link not configured (N06 target)
- B-17 (NEW): MoA default still enabled; auxiliary reasoning=high may not be efficient for all functions
- B-18 (NEW): Profile-specific fallback not verified
- B-19 (NEW): Credential inheritance between profiles not tested
- B-20 (NEW): Hostinger MCP in default profile; should not be inherited to workers without authorization

## 10. Rollback Information

- Custom skills: delete `profiles/<name>/skills/ai-house/` directory
- SOUL.md: old content preserved in CHANGELOG; restore by writing previous version
- State files: git diff available (if committed); manual restore from CHANGELOG
- No Hermes core/config/credential changes to rollback

## 11. Keputusan Owner yang Diperlukan

1. N05: Persetujuan evaluasi Advanced Delegation (model_map/profile_routes runtime test)
2. N06: A1-lite untuk Kanban board init + max_in_progress config per-profile
3. D12: Pin superpowers revision
4. A2/A3: Provider routing + paid smoke (N07)
5. Workspace root for new projects (not yet defined by Owner)

## 12. Rencana N05

**N05 — Advanced Delegation Evaluation:**
1. Verify `hermes delegation config` CLI can set backend=model_map
2. Dry-run model_map config (YAML draft, not activated)
3. Dry-run profile_routes config (YAML draft, not activated)
4. Verify `/delegation` slash command availability
5. Evaluate credential inheritance for profile_routes
6. Test plan for runtime verification (not executed without Owner approval)
