# ADR-001: Make the Digital Human Twin the primary product

- Status: Proposed
- Date: 2026-12-03
- Decision owner: Product owner
- Related: `docs/13-digital-human-twin-product-architecture.md`

## Context

The current product foundation is centered on owner-managed agents and network coordination. The desired product is a persistent digital representation of an individual: a twin with an owner-approved identity, persona, memory, knowledge, preferences, goals, and delegated capabilities.

Simply adding avatar UI or voice synthesis to the current agent model would not satisfy this goal. The domain hierarchy, data ownership, memory lifecycle, user journey, and policy model must place the human owner and their primary twin at the center.

## Decision

Adopt the Digital Human Twin as the primary product concept and primary owner workspace.

- The human owner is the root principal.
- Each owner has one primary personal twin in the first release.
- The twin owns versioned persona, identity profile, memory/knowledge context, and personal activity.
- Specialist agents and tools are subordinate capabilities, not the main product identity.
- Organization agents remain a separate context and cannot silently inherit personal identity or memory.
- External communication must disclose AI representation and follow scoped owner grants.
- Likeness and voice replication are optional, separately consented capabilities.

## Consequences

### Positive
- Product value is clear and centered on a persistent personal relationship.
- Memory, persona, and permissions become first-class domains.
- Existing agent runtime and network functions can be retained as subordinate infrastructure after review.

### Trade-offs
- Existing agent-centric UI and parts of the domain model require redesign.
- Memory governance, provenance, context partitioning, and evaluation become critical foundations.
- A phased migration is required; a big-bang schema rewrite is prohibited.

## Constraints

- No destructive migration or production deployment as part of this ADR.
- No paid APIs or services without explicit owner approval.
- No claim of perfect human replication or legal identity equivalence.
- No impersonation or concealed AI interaction.
- Implementation begins only after current-code/schema audit and migration mapping are reviewed.

## Rejected alternatives

1. **Keep agent network as primary and add avatar UI:** rejected because it changes presentation but not the core product model.
2. **Build a standalone avatar/chatbot:** rejected because it omits persistent memory governance, owner policy, delegated capabilities, and network interoperability.
3. **Replace all existing code immediately:** rejected because it risks losing working authentication, tenant isolation, grants, approvals, and audit controls.
