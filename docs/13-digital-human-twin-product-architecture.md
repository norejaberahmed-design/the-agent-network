# Digital Human Twin — Product & Architecture Charter

- Document ID: TAN-DHT-001
- Version: 1.0.0
- Status: Proposed target architecture; owner-approved product direction, implementation not yet approved
- Decision: Reorient the primary product from an agent registry/workspace into an owner-controlled Digital Human Twin platform.

## 1. Product definition

The primary product is a **Digital Human Twin (DHT)**: a persistent, owner-controlled digital representation of one person. It can communicate in an owner-configured style, retain approved memories and knowledge, reason over the owner's stated preferences and goals, and perform delegated work through explicitly authorized capabilities.

The twin is not the person, does not possess the person's legal identity, and must not claim to be the human. It must identify itself as an AI representation when interacting with other people or systems unless the interaction is a private simulation clearly confined to the owner's workspace.

The product promise is: **“A digital version that knows your approved context, reflects your chosen communication style, helps you think and work, and acts only within permissions you control.”**

## 2. Product hierarchy

The person is the root principal and the twin is their digital representative.

1. **Human owner** — authenticates, owns the data, defines identity and policy, grants/revokes permissions, and remains accountable for decisions.
2. **Digital Human Twin** — the primary persistent entity, with a versioned identity profile, persona configuration, memory, knowledge, preferences, goals, and interaction history.
3. **Specialist agents / tools** — subordinate capabilities invoked by the twin for research, writing, scheduling, analysis, translation, and other scoped tasks.
4. **External agents and services** — counterparties discovered or contacted only through owner-approved disclosure and communication rules.
5. **Organizations** — optional workspaces and contexts associated with the owner; they do not silently inherit the owner's personal identity or memories.

An owner may eventually create multiple context-specific twins (personal, professional, public-facing), but each must have distinct identity boundaries, memory partitions, and disclosure policies. The first release should support one primary personal twin and optional named contexts only after isolation is proven.

## 3. Core capabilities

### 3.1 Identity and appearance
- Owner-controlled display name, biography, languages, time zone, and profile image.
- Optional avatar appearance, voice, and speaking style as separate opt-in capabilities.
- Voice or likeness replication requires explicit, revocable enrollment and proof that the owner controls the source material.
- Identity attributes must carry provenance: owner-entered, owner-confirmed, imported, or inferred. Inferences must never silently become facts.

### 3.2 Persona and behavior
- Configurable tone, formality, verbosity, preferred language, communication boundaries, and decision preferences.
- A structured preference model that distinguishes stable preferences from temporary context.
- The twin may recommend or simulate a likely owner response, but must label predictions as estimates and show uncertainty.
- No claim that a model has discovered the owner's true thoughts, values, or intentions.

### 3.3 Memory and knowledge
- Owner-approved capture from conversations, documents, notes, and connected sources.
- Each memory stores source/provenance, creation time, confidence, sensitivity, purpose, retention, and lifecycle state.
- Memory classes: explicit facts, preferences, goals, experiences, relationships, working context, and uncertain hypotheses.
- Owner can inspect, correct, export, archive, and delete memories. Deletion must propagate to derived indexes and future retrieval.
- Retrieval is permission-filtered before content reaches a model. Vector similarity is never an authorization mechanism or source of truth.

### 3.4 Reasoning and execution
- The twin interprets the owner's request, consults approved context, creates a plan, and delegates bounded subtasks to specialist agents.
- Model output is a proposal, never an authorization decision.
- A deterministic policy engine evaluates owner, context, data disclosure, capability, target, risk, expiry, and approval state before every action.
- Read-only and reversible low-risk tasks may run under explicit standing grants.
- External communication, purchases, payments, contracts, signatures, publication, account changes, and sensitive disclosures require fresh, exact-payload approval.
- All grants are scoped, time-limited, revocable, and auditable.

### 3.5 Presence and communication
- A private chat interface is the first interface.
- A visual avatar and real-time voice conversation are later presentation layers, not the core intelligence architecture.
- Any external recipient must be told when they are interacting with an AI twin, not the human owner.
- The twin must not impersonate the owner in authentication, identity verification, legal declarations, or other contexts requiring the human's direct presence.

## 4. Primary user journey

1. User creates an account and verifies control of it.
2. User creates a personal twin and chooses its name, language, and basic style.
3. User completes an onboarding interview to set preferences, goals, boundaries, and what the twin must never do.
4. User explicitly selects which information sources may be connected or imported.
5. The twin proposes candidate memories and persona traits with provenance; the owner reviews and approves them.
6. User tests the twin in a private simulation and corrects inaccurate behavior.
7. User enables individual capabilities and sets limits.
8. The twin performs approved work, explains its reasoning at a useful level, and records actions and outcomes.
9. User reviews memory, permissions, activity, and learning changes at any time.

No automatic ingestion of all account data, contacts, files, or communications is permitted.

## 5. Target logical architecture

### Experience layer
- Owner home and twin presence.
- Twin setup and identity studio.
- Persona editor and private simulation.
- Memory and knowledge center.
- Capability and consent center.
- Approval inbox and activity/audit timeline.
- Later: avatar renderer and voice conversation client.

### Domain layer (modular monolith first)
- Account & Owner Identity
- Twin Lifecycle & Configuration
- Identity Profile & Provenance
- Persona & Preference Modeling
- Memory & Knowledge Governance
- Conversation & Session Context
- Intent, Planning & Task Orchestration
- Specialist Agent Runtime
- Capability Registry & Tool Adapters
- Consent, Authorization & Approval
- Disclosure & Recipient Transparency
- Audit, Export, Retention & Deletion
- Organization / Work Contexts

### Intelligence layer
- Model gateway with provider-neutral interfaces.
- Prompt/context composer using only policy-approved data.
- Structured intent and plan generation.
- Persona-conditioned response generation.
- Memory candidate extraction, classification, and owner review.
- Evaluation harness for identity consistency, factual grounding, privacy leakage, and refusal behavior.
- Retrieval service with tenant, twin, context, and classification filters.

### Data layer
- PostgreSQL as authoritative store for owners, twins, configurations, permissions, approvals, memory metadata, and audit.
- Encrypted object storage for owner-selected source files and optional voice/avatar assets.
- Search/vector indexes as rebuildable derived data only.
- Durable job queue for imports, memory processing, and delegated work.
- No cross-owner access; no shared memory between personal and organization contexts by default.

## 6. Conceptual data model

- OwnerAccount
- DigitalTwin
- TwinIdentityProfile
- TwinPersonaVersion
- PersonaTrait
- Preference
- Goal
- BoundaryRule
- KnowledgeSource
- MemoryItem
- MemoryProvenance
- MemoryReviewDecision
- Conversation
- ConversationMessage
- ContextPartition
- Capability
- ToolConnection
- ConsentGrant
- ActionProposal
- ApprovalRequest
- ActionExecution
- DisclosurePolicy
- RecipientDisclosure
- AuditEvent
- RetentionPolicy
- DeletionRequest
- AvatarAsset (optional)
- VoiceEnrollment (optional, opt-in)

Every user-owned record must have explicit owner and twin/context scope. Database constraints and service-level authorization must enforce this; UI filtering alone is insufficient.

## 7. Trust, safety, and identity rules

- Owner account is the only root authority. The twin cannot grant itself permissions or change owner policy.
- No model-generated statement can create a memory fact, consent, identity claim, or permission without the defined owner-review flow.
- Untrusted external content cannot modify system instructions, persona boundaries, grants, or approval state.
- Separate personal, professional, public, and organization context partitions.
- Sensitive data is excluded from model context unless the request purpose and policy explicitly allow it.
- Every outbound message carries a clear AI-representation disclosure where a recipient could reasonably believe they are speaking to the human.
- Voice/face likeness is off by default, opt-in, revocable, and access-controlled.
- The twin must refuse requests to bypass owner consent, conceal AI identity, or perform actions outside grants.
- Emergency pause disables new executions immediately; revocation invalidates queued and in-flight work where technically possible.
- No production claim of “human-level clone,” perfect memory, or exact prediction of owner decisions.

## 8. Migration from the existing Agent Network foundation

The existing Agent, organization, permission grant, approval, audit, and discovery work is not automatically discarded. It is reassigned as supporting infrastructure:

- Existing USER-owned Agent becomes a migration source for DigitalTwin identity/configuration, after field-by-field mapping.
- Existing organization-owned agents become organization/service agents, not personal twins.
- PermissionGrant, approval, audit, membership, and disclosure controls are retained where their semantics pass review.
- Existing agent discovery and external network functions become optional later capabilities below the owner's twin.
- Existing personal memory work is retained only after its ownership, provenance, lifecycle, export, and deletion semantics are verified.
- Do not rename database tables or run destructive migrations as part of this architecture proposal.
- Create a compatibility adapter and staged migrations only after the new domain model and data mapping are reviewed.

## 9. Delivery phases

### Phase 0 — Architecture and data audit
Inventory current code, schema, APIs, permissions, memory, and deployed state. Map every existing concept to keep, adapt, deprecate, or remove. No production schema changes.

### Phase 1 — Personal twin foundation
Create a one-to-one owner-to-primary-twin model, identity profile, versioned persona, private chat shell, context partitioning, and owner controls. Use deterministic/mock intelligence for UI and tests where no approved model provider exists.

### Phase 2 — Memory and learning loop
Add owner-approved memory candidates, provenance, corrections, confidence, lifecycle, export, and deletion propagation. Add evaluation tests for retrieval isolation and cross-user leakage.

### Phase 3 — Reasoning and specialist delegation
Add model gateway, planning, specialist agents, scoped tool capabilities, policy checks, approval workflow, and complete audit trail. No unrestricted tool execution.

### Phase 4 — Voice and visual avatar
Add opt-in avatar appearance and voice enrollment, consent management, anti-abuse safeguards, and AI disclosure. Do not make this a prerequisite for the core twin.

### Phase 5 — External representation
Enable limited, disclosed, owner-approved communication with people and external agents. Add recipient transparency, exact-payload approvals, revocation, and abuse controls.

## 10. Non-goals for the first release

- A photorealistic 3D avatar.
- Unrestricted autonomous actions.
- Automatic ingestion of all personal data.
- Autonomous legal, financial, medical, or identity decisions.
- Replacing the human in identity verification or legal presence.
- Public agent marketplace or global discovery as the main home screen.
- Paid model APIs or paid infrastructure without explicit owner approval.

## 11. First release acceptance criteria

- One authenticated owner can create exactly one primary twin.
- No owner can read or modify another owner's twin, persona, memories, sources, or activity.
- Persona changes are versioned and reversible.
- Every memory has provenance, classification, and lifecycle state.
- Owner can inspect, correct, export, archive, and request deletion of memories.
- Private and professional contexts are isolated by default.
- No external action can execute without a valid scoped grant; consequential actions require exact-payload approval.
- AI-generated persona claims and inferred traits are labeled as estimates until owner-confirmed.
- External recipients receive AI-representation disclosure.
- Core product works without paid APIs; provider integrations remain optional and disabled until configured.
- CI includes tenant-isolation, permission, memory-lifecycle, disclosure, and approval-bypass tests.

## 12. Cost and implementation constraints

- Preserve the current TypeScript/Next.js/PostgreSQL/Prisma foundation initially unless an evidence-based technical review justifies a change.
- Start as a modular monolith; do not introduce microservices prematurely.
- Use provider interfaces and local deterministic test doubles.
- Do not add paid model, voice, avatar, vector database, or hosting services without explicit approval.
- Do not deploy, migrate shared/production databases, or merge this proposal automatically.
