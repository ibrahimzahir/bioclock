# Execution Playbook — Build, Price, Defend

## Phase model: Service → Product → Platform

**Phase 1 — Productized service (weeks 1–8).** You run the agents; clients receive finished deliverables. No dashboard, no signup flow — a WhatsApp number, an email, and a Stripe/BML invoice. This is deliberately unscalable: it forces you to learn the workflow, gets revenue immediately, and every manual correction you make becomes training material (prompts, rubrics, memory) for Phase 2.

**Phase 2 — Vertical agent product (months 3–9).** Codify the service: scheduled agents per client, a thin web/WhatsApp surface for delivery and feedback, self-serve onboarding. Target: your own labor drops out of the loop except for QA sampling.

**Phase 3 — Platform (year 2+).** Multi-market rollout, partner/reseller channel (local operators in each island market), and the data/memory layer as the durable asset.

## Architecture (the short version)

```
Orchestrator: Fable 5 (high effort)         ← hard reasoning, planning, final QA
  ├── Sub-agents: Fable 5 (low/medium)      ← research, drafting, data pulls
  ├── Interactive paths: Opus 4.8           ← chat/concierge (fast mode where latency matters)
  ├── Bulk classification: Haiku 4.5        ← review routing, language detection
  └── Fallbacks: claude-opus-4-8            ← ALWAYS ship server-side fallbacks with Fable
Scheduling: Managed Agents scheduled deployments (nightly per-client runs)
Memory: per-client memory store (agent writes lessons; this is the moat)
Delivery: WhatsApp Business API + email + generated files (xlsx/docx/pdf)
```

Practical notes learned from the API surface:
- Fable 5 thinking is always on; control spend with `output_config.effort`. Sweep `low`→`high` per workload — Fable at `low` often beats older models at max, which is how you protect margin.
- Fable turns can run many minutes. Design everything async (scheduled runs + notifications), never a spinner.
- Give the full task spec up front in one well-specified turn; de-prescribe old-style step-by-step prompts — they *reduce* Fable output quality.
- Fable requires 30-day data retention — reflect that in client contracts and privacy terms.

## Unit economics (worked example: Revenue Agent)

A nightly per-property run — pulling rates, reading reviews, producing the briefing — plausibly consumes on the order of 1–3M tokens/month blended across the fleet (mostly cheap sub-agent input; Fable output is the expensive part at $50/MTok). Call it **$30–120/property/month in model cost** at Fable prices, less with effort tuning and caching.

- Guesthouse tier at $250/mo → ~60–85% gross margin.
- Resort tier at $2,000/mo → ~95% gross margin.
- The same deliverable from a human revenue manager costs $2,000–4,000/mo in salary. Price against the human, not the tokens.

**Pricing rules:** charge per outcome or per property/employee/shipment — never per token or per seat. Add a success-share component where you can measure it (upsell commission, RevPAR uplift bonus). Annual prepay discounts fund your runway.

## Distribution (Maldives-specific first moves)

1. Guesthouse associations and atoll councils — one presentation reaches dozens of owners.
2. The dive-shop and excursion operators are the upsell supply side — sign them as inventory partners for the concierge agent, they become your salesforce to guesthouses.
3. One flagship resort logo (even discounted) unlocks the rest of the market; Maldives hospitality is a small, referral-driven community.
4. For GCC entry later: your resort clients' owners and GMs *are* the Gulf network.

## Moats, in the order they actually accrue

1. **Workflow depth** — the agent is wired into OTA logins, permit portals, WhatsApp threads. Rip-out cost grows monthly.
2. **Per-client memory** — 12 months of accumulated corrections and context that a competitor's fresh agent doesn't have.
3. **Proprietary local data** — Dhivehi corpus, atoll-level pricing history, reef imagery time series.
4. **Distribution lock** — commission relationships with the excursion supply side.
5. **Language infrastructure** — the Dhivehi layer is a national-scale asset with no rational global competitor.

## Risks and honest mitigations

| Risk | Mitigation |
|---|---|
| Model prices/capabilities shift under you | Price on outcomes (insulates margin); keep the fleet multi-tier so workloads can move between Fable/Opus/Haiku |
| Anthropic or a big player ships a vertical competitor | They won't do Dhivehi, atoll logistics, or your clients' memory. Stay narrow and local-data-heavy |
| Seasonality of tourism cash flows | Compliance (#3) and export-docs (#6) revenue is counter-seasonal and contract-based |
| Small-market ceiling | The Maldives is the *lab*, not the market — the template (02-regions) is the market |
| Client data sensitivity | 30-day retention disclosure, per-client isolation, no cross-client data mixing in memory stores |

## The 30-day sprint to first revenue

1. **Week 1:** Pick 3 guesthouses you can reach personally. Hand-run the nightly briefing for free using Fable 5 — perfect the deliverable.
2. **Week 2:** Convert all 3 to paid ($150–250/mo, month-to-month). Automate the pipeline with scheduled runs.
3. **Week 3:** Add the review-response and one upsell flow. Ask each client for two referrals.
4. **Week 4:** 10 paying properties = ~$2K MRR at ~70% margin. Now write the Phase-2 spec — and let Fable build it.
