# Finance Tracker Architecture and Design

## Product architecture

Finance Tracker is a React/Express/tRPC/Drizzle web application. The browser uses tRPC for authenticated finance entry queries and mutations. Drizzle persists integer-cent amounts, ISO dates, notes, entry type, and user ownership in MySQL. The dashboard calculates the live balance from persisted entries and keeps the interaction model intentionally small: summary, add entry, and history.

## Design movement

Midnight Current: a calm personal control panel with dark slate surfaces, electric blue highlights, and precise data presentation.

## Core principles

1. Make the current balance immediately legible.
2. Separate adding money from using money with unmistakable color and language.
3. Keep every action close to the data it changes.
4. Use generous spacing and restrained motion so financial information feels dependable.

## Color philosophy

Deep slate creates a grounded, low-noise canvas. Electric blue is reserved for primary actions and positive focus states; mint signals money added, while coral signals money used. Warm white text and softened slate borders keep the interface readable without feeling harsh.

## Layout paradigm

A left rail establishes orientation on wide screens while the main workspace follows a vertical ledger flow: balance first, then the entry composer, then the chronological history. On mobile, the rail becomes a compact top bar and the ledger fills the viewport.

## Signature elements

The brand mark is a simple rising line inside a rounded square, suggesting progress without implying investment advice. Summary cards use a faint radial glow and oversized tabular numerals. Transaction rows use a slim colored edge and date labels that read like a modern paper ledger.

## Interaction philosophy

Every write has a visible confirmation state and keeps the user on the dashboard. Editing happens in the same composer as adding. Delete actions remain quiet until invoked, then require a clear confirmation step.

## Animation

Use short, low-distance transitions for cards and form states. Balance updates may gently count or fade to the new value, but never distract from the number. Avoid looping or decorative motion.

## Typography system

Use Plus Jakarta Sans for interface text, with semibold headings and tabular numerals for financial values. Headline scale is compact and confident; metadata is smaller with increased letter spacing.

## Brand essence

A private daily ledger for knowing where your money stands. Personality: grounded, precise, encouraging.

## Brand voice

Headlines and CTAs are direct and calm. Example lines: “Know your balance.” and “Record a money movement.”

## Wordmark and logo

Use a compact rounded-square mark containing a two-segment ascending line, paired with the Finance Tracker wordmark in Plus Jakarta Sans.

## Signature brand color

Electric blue `#4CC9F0` is the ownable accent used for the primary action, active navigation, and balance focus.
