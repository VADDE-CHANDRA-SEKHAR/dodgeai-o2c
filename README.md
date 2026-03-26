# DodgeAI – O2C Graph Query System

A context graph system with an LLM-powered natural language query interface for SAP Order-to-Cash data.

## Architecture

- **Frontend**: React + Vite + D3.js force graph
- **Backend**: Vercel Serverless Function (API proxy)
- **LLM**: Claude (Anthropic) via secure server-side API call
- **Storage**: In-memory dataset (no external DB required for demo)

## Graph Model

Nodes: Customer, Sales Order, SO Item, Material, Delivery, Plant, Billing Doc, Journal Entry, Payment
Edges: placed, contains, fulfilled_by, ships_from, billed_as, ref_del, posts_to, cleared_by

## LLM Prompting Strategy

- Full dataset embedded in system prompt as JSON
- Guardrails enforced via explicit off-topic rejection instruction
- Structured JSON output: `{ answer, highlighted_nodes }`
- Highlighted nodes sync back to the D3 graph for visual correlation

## Guardrails

Off-topic queries (general knowledge, coding, creative writing) are rejected with a standard message.
All answers are grounded strictly in the provided dataset.

## Known Anomalies in Dataset

| ID | Anomaly |
|---|---|
| SO-1004 | No delivery — order stuck |
| BILL-3005 | Billed without delivery (del_id = null) |
| DEL-2006 | In Transit, no billing yet |
| BILL-3002 | Open — no payment received |
| PAY-5004 | Partial payment ($60K of $72K) |
