# Product

## Register

product

## Users

Demo users, reviewers, and developers use this app to exercise a three-repo travel-planning workflow locally. They are validating service integration and the resulting trip-plan UI rather than booking real travel.

## Product Purpose

Travel Planner Web UI lets a user submit a deterministic trip-planning request to the Trip Planning API and review the composed itinerary, budget, and grouped recommendations returned from static demo services. Success means the UI clearly exposes request preferences, sends the documented API contract, and makes the returned plan easy to inspect.

## Brand Personality

Practical, exploratory, and calm. The interface should feel like a reliable demo cockpit for a travel idea: friendly enough for a product walkthrough, but not decorative at the expense of the service contract.

## Anti-references

Avoid production-booking affordances, AI-generated travel claims, credential prompts, database/auth flows, and decorative complexity that obscures the static demo nature of the app.

## Design Principles

- Keep the cross-service contract visible in the UI.
- Preserve deterministic demo behavior over speculative intelligence.
- Prefer familiar, accessible form controls for request preferences.
- Make empty, loading, error, and result states understandable without backend knowledge.
- Keep visual changes consistent with the existing app shell and component vocabulary.

## Accessibility & Inclusion

Use semantic form controls, visible focus states, sufficient contrast, and reduced-motion-safe interactions. The app should remain understandable with static text and no reliance on color alone.
