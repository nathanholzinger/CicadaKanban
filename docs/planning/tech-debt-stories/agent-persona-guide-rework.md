# Reference Mapping System

**Type:** tech-debt story · **Written:** 2026-09-28 by Nathan · **Ready for:** further grooming

## Goal

the instruction files have been amended several times recently. Let's reduce amendments so that the instructions just read as "this is what you need to know" which doesn't include when or from where certain decisions were made. After we have removed unecessary provenance we may choose to further summarize certain descriptions if an instruction file is large enough to be considered costly, especially if it's a persona/agent file that is read into context every prompt. (the exact metric for deciding costliness is TBD)

## Questions

Q1 - does prettier-preemptive-practice actually get used? If it does is it used in the preemptive manner that it's intended?

## Decisions

D1 - remove provenance

D2 - review instruction files over 1000 words, and consider trimming them or pulling out sections as their own standalone files

D3 - more rules around the current deferral stories. maybe rename them as 'hardening' stories. We want audit's review to be fairly liberal about finding defects and un-considered edge cases, or test reviews digging in to determine clauses that haven't been tested, but we don't want to spend an exhorbanant amount of time making sure the feature is guarded against every edge case so we will also be conservative of what we take now and chose to defer work to the hardening stories. Another version of this (but 'hardening' term might not make as much sense here) is finding defects and edge cases around features that are only currently implemented in a very bare way and will be fleshed out in a story/epic further down the roadmap

D4 - update workflow. start creating branches to work in. Nathan is in charge of merging branches, but agents are allowed to commit their own work to the branch. Agents are allowed to make decisions themselves while they work but should always leave notes about the decision with the understanding that upon review it may be over-ruled. Decisions that have a significatnt divergance in the immediate work or follow up work, should still require a decision before moving forward. Maybe an agent can persist work between batches, stopping at each gate to run tests/check and record the decisions they made that can be overruled, but they can commit and continue to the next batch without a new prompt if there is no hard needs review or needs questions answered gates. This should only apply to working on the steps in a well defined plan and should have rules to make sure agent work doesn't creep beyond the scope of the story

## Work, in batches

## Code map

## Acceptance

## Handoff

