---
layout: post
title: "TLA+ and Lean for My Second Brain"
description: "My agents write every ruling into my second brain, and nothing checked whether they clash. What Lean, TLA+ and rereading found."
date: 2026-12-15 09:00:00 -0500
categories: ai
tags: [ai-agents, second-brain, formal-methods, lean]
author: JuanjoFuchs
permalink: /blog/tla-lean-second-brain
image: /assets/2026-12-15-tla-lean-hero.jpg
---

![A person with a backpack stands in the middle of a pink and blue labyrinth, reading a small map of boxes joined by arrows.](/assets/2026-12-15-tla-lean-hero.jpg)

My [second brain](https://juanjofuchs.com/blog/second-brain-1) (my folder-based memory system) holds my rules, guides, decisions, and previous experiences, but there's nothing that checks whether those memories contradict each other or if any is outdated or just plain wrong.

I was recently watching a couple of Steve Yegge's talks and [his remarks on how agents write everything down](https://www.youtube.com/watch?v=SRhXgeNluIk) made me chuckle because they are so true:

> Everything that you say becomes the word of law and they write it down somewhere... you made a ruling and we're going to write that down.

Mine do the exact same. What I say gets written down as rules, I keep operating procedures for my agents and I keep guides for how to interact with my projects and my environment. And my agents like to quote me on every decision or remark I make.

## Heresies

Yegge also used "heresies" in agent systems while talking to [Gergely Orosz on The Pragmatic Engineer](https://www.youtube.com/watch?v=aFsAOu2bgFk&t=3770s), where an idea can take root among the agents that's incorrect or no longer true and your agent writes it down somewhere and reads it back and replicates it to multiple places:

> you try to get them all out, but there'll be one reference to it in some docs somewhere that an agent picks up on and goes, 'Oh, that makes sense.' ... And the agent does the wrong thing and goes off and rebuilds the heresy and it starts to spread again.

And the agents keep repeating it and following it, and nothing checks it.

## A second brain's memory should be verifiable

I keep all of my experiences in my second brain and I distill them into guides (my poor man's version of skills, without the packaging), so they carry logic.

Last week I wrote about [verification methods](https://juanjofuchs.com/blog/verification-methods) that check software against the rules I write. And I started thinking that these methods should also be applicable here. Anything that applies logic and keeps rules and a set of actions to follow should be verifiable.

On Dec 5 2026, Lexifina, a legal-tech company, [wrote US federal law and regulations in Lean](https://lexifina.com/blog/logical-errors-in-us-law), and flagged 2000+ possible logic errors on it. Since then, a lot more projects [are writing other countries' laws and tax codes in Lean](https://lszoszk.github.io/lean-law-map/) and making them verifiable.

These methods could help prove that my guides don't contradict each other and that they make sense logically.

So, if this works for specs and features, it should also work for rules and guidance on a second brain.

## Proving in Lean that two of my rules contradict

My inbox processing process is split across two different guides, and one told my agents to:

```
And it never commits or pushes — the uncommitted working tree is JJ's review layer.
```

And the other told them to:

```
Untracked inbox captures get committed to git before processing, so every capture has history. This commit is standing, never an ask.
```

They were describing different scenarios but sometimes an agent reading it can get confused or ask me every time which one is it, which defeats the autonomy. But nothing an agent does can follow both instructions.

So one of my agents wrote both rules in Lean. `A` says the agent never commits or pushes. `B` says it commits the raw note. The theorem proves no agent can follow both:

```lean
-- A: never commit, never push.
def RuleA (did : Day) : Prop := ∀ act, ¬ did act

-- B: commit the raw note.
def RuleB (did : Day) : Prop := did (.commit true)

/-- The clash: nothing an agent does can follow both. -/
theorem clash : ¬ ∃ did, RuleA did ∧ RuleB did :=
  fun ⟨_, never, must⟩ => never _ must
```

Then we tried a fix that was too broad: "never commit, except to commit", when only the raw note was meant. The clash goes away, but now every commit is allowed, and Lean refuses to prove the others are still forbidden:

```
TooWide.lean:12:8: error: unsolved goals
```

One caveat: Lean only checks our Lean version of the rules, not the words in my guides. If we translate a rule wrong, Lean won't notice. Lexifina hit the same limit with the law.

## Checking how work moves, with TLA+

Lean checks that two rules can't both hold. TLA+ checks something else: how things move over time. In [my last post](https://juanjofuchs.com/blog/verification-methods) I described it as a short, precise description of how a system should work, which a checker then runs through every possible order of steps.

My agents track every task I give them on a board, and my guides say how a task moves: to do, doing, waiting on me, blocked on someone else, done. One of my agents wrote those guides down as a TLA+ model of a single task. Each line on the board has a state, and the model also tracks what the task really needs: more work, my answer, my OK to start an agent, or someone outside.

I had a problem on that board: some tasks were marked "blocked" when all they needed was my OK. "Blocked" means waiting on someone else, so no agent ever brought them to me. Seven tasks sat like that.

The model adds the rules I expect to always hold, like "anything that needs me ends up in front of me". Here's the board as the model sees it:

![Task states todo, doing, waiting, blocked and done; a red dashed arrow sends a task needing my OK to blocked.](/assets/2026-12-15-tla-states-dark.png)

*Red: a task that needs **my OK** lands in "blocked", which means waiting on someone else, so no agent brings it to me.*

The checker then tried every possible sequence of steps and showed exactly how my guides let a task break that rule. We changed the guides (anything that needs me now goes through "show" first, plus six smaller fixes), ran the checker again, and it found no way left for a task to get stuck.

## Where this leaves me, and what you can take from it

So Lean found two rules that can't both be true. TLA+ found rules that each look fine, but together let work get stuck.

What I need is a verification system to make sure that there are no heresies in my second brain, no outdated things, and nothing that doesn't make sense logically with the rest of my belief system.

If you keep notes your agents follow, you can try this today. Pick two rules you suspect disagree and ask your agent to write both in [Lean](https://lean-lang.org) and prove they can't both hold. If your worry is work getting stuck rather than rules clashing, [Learn TLA+](https://learntla.com) is the shortest way in: ask your agent to model how one task moves and let the checker try every order.

## References

1. Steve Yegge, [*Software Factories: Escape from Trash Mountain*](https://www.youtube.com/watch?v=SRhXgeNluIk), AI Engineer, November 24, 2026.
2. *The Pragmatic Engineer*, [*From IDEs to AI Agents with Steve Yegge*](https://www.youtube.com/watch?v=aFsAOu2bgFk&t=3770s), on heresies at 1:02:50 and why they return at [1:03:51](https://www.youtube.com/watch?v=aFsAOu2bgFk&t=3831s).
3. Lexifina, [*Formally detecting logical errors in US law*](https://lexifina.com/blog/logical-errors-in-us-law), December 5, 2026.
4. Lexifina, [*Formalizing the US tax code*](https://lexifina.com/blog/formalizing-the-us-tax-code).
5. Lexifina, [*lean-us-law*](https://github.com/lexifina/lean-us-law), source code on GitHub.
6. Łukasz Szoszkiewicz, [*Lean Law Map: World Atlas of Law in Lean 4*](https://lszoszk.github.io/lean-law-map/).
7. [*Lean*](https://lean-lang.org), the programming language and proof assistant.
8. Leslie Lamport, [*The TLA+ Home Page*](https://lamport.azurewebsites.net/tla/tla.html).
9. Hillel Wayne, [*Learn TLA+*](https://learntla.com).
10. Juan José Fuchs, [*Verification Methods Are Now Cheap*](https://juanjofuchs.com/blog/verification-methods), December 8, 2026.

{% comment %}
KIT_SENT: 2026-12-15T17:02:04Z
## Social Campaign
CAMPAIGN: tla-lean-second-brain_20261215
TIMEZONE: America/New_York

### Tuesday - Nothing checks my second brain's rules
DATE: 2026-12-15
TIME: 12:00
MEDIA: /assets/2026-12-15-tla-lean-social.jpg
ALT: A person stands in a pink and blue labyrinth reading a small map, under the title TLA+ and Lean for My Second Brain.
POSTED BY HAND: LinkedIn is posted at noon through the logged-in browser (scripts/blog_hand_post.py), so @[Name] becomes a real tag; its heading is renamed so the automated run skips it. X stays automated: an @handle in a tweet is a real tag.

#### LinkedIn Post (by hand)
My second brain (my folder-based memory system) holds my rules, guides, decisions, and previous experiences, but there's nothing that checks whether those memories contradict each other or if any is outdated or just plain wrong.

I was recently watching a couple of @[Steve Yegge]'s talks and his remarks on how agents write everything down made me chuckle because they are so true: "Everything that you say becomes the word of law and they write it down somewhere."

Mine do the exact same. What I say gets written down as rules, I keep operating procedures for my agents and I keep guides for how to interact with my projects and my environment. And my agents like to quote me on every decision or remark I make. So I tried Lean and TLA+ on my own second brain.

TLA+ and Lean for My Second Brain
https://juanjofuchs.com/blog/tla-lean-second-brain

#AIAgents #SecondBrain #FormalVerification

#### X/Twitter Thread
PUBLISHED: 2026-12-15T17:02:03.344Z

Tweet 1:
My second brain holds my rules, guides, decisions, and previous experiences, but there's nothing that checks whether those memories contradict each other or if any is outdated or just plain wrong.

Tweet 2:
My agents write down everything I say as rules, operating procedures and guides. And they like to quote me on every decision or remark I make. (h/t @Steve_Yegge)

Tweet 3:
So I tried two verification methods, Lean and TLA+, on the rules in my own second brain. https://juanjofuchs.com/blog/tla-lean-second-brain

### Wednesday - Heresies
DATE: 2026-12-16
TIME: 12:00
MEDIA: /assets/2026-12-15-tla-lean-social-wed-heresies.jpg
ALT: Steve Yegge on heresies: one reference in some docs that an agent picks up and goes, "Oh, that makes sense."
POSTED BY HAND: LinkedIn is posted at noon through the logged-in browser (scripts/blog_hand_post.py), so @[Name] becomes a real tag; its heading is renamed so the automated run skips it. X stays automated: an @handle in a tweet is a real tag.

#### LinkedIn Post (by hand)
My agents write every ruling I make into my second brain.

@[Steve Yegge] also used "heresies" in agent systems while talking to @[Gergely Orosz] on The Pragmatic Engineer: an idea can take root among the agents that's incorrect or no longer true, and your agent writes it down somewhere and reads it back and replicates it to multiple places.

In his words: "you try to get them all out, but there'll be one reference to it in some docs somewhere that an agent picks up on and goes, 'Oh, that makes sense.'"

And the agents keep repeating it and following it, and nothing checks it.

TLA+ and Lean for My Second Brain
https://juanjofuchs.com/blog/tla-lean-second-brain

#AIAgents #SecondBrain #AgenticCoding

#### X/Twitter Thread
PUBLISHED: 2026-12-16T17:02:12.293Z

Tweet 1:
@Steve_Yegge calls them heresies: an idea that takes root among your agents that's incorrect or no longer true. The agent writes it down, reads it back, and replicates it to multiple places.

Tweet 2:
"There'll be one reference to it in some docs somewhere that an agent picks up on and goes, 'Oh, that makes sense.'" @Steve_Yegge, on The Pragmatic Engineer with @GergelyOrosz.

Tweet 3:
And the agents keep repeating it and following it, and nothing checks it. https://juanjofuchs.com/blog/tla-lean-second-brain

### Thursday - Two rules that contradict, proved in Lean
DATE: 2026-12-17
TIME: 12:00
MEDIA: /assets/2026-12-15-tla-lean-social-thu.jpg
ALT: Lean code: two inbox rules, never commit and commit the raw note, and a theorem that no agent can follow both.

#### LinkedIn Post
PUBLISHED: 2026-12-17T17:01:53.247Z

My inbox processing process is split across two different guides. One told my agents "it never commits or pushes". The other told them "untracked inbox captures get committed to git before processing… This commit is standing, never an ask."

They were describing different scenarios, but sometimes an agent reading it can get confused or ask me every time which one is it, which defeats the autonomy. Nothing an agent does can follow both instructions.

So one of my agents wrote both rules in Lean, and the theorem proves no agent can follow both. Then we tried a fix that was too broad: "never commit, except to commit". The clash goes away, but now every commit is allowed, and Lean refuses to prove the others are still forbidden.

One caveat: Lean only checks our Lean version of the rules, not the words in my guides. If we translate a rule wrong, Lean won't notice.

TLA+ and Lean for My Second Brain
https://juanjofuchs.com/blog/tla-lean-second-brain

#Lean #FormalVerification #AIAgents

#### X/Twitter Thread
PUBLISHED: 2026-12-17T17:01:54.981Z

Tweet 1:
Two of my guides disagreed. One told my agents "it never commits or pushes". The other: commit every inbox capture before processing, "never an ask". Nothing an agent does can follow both.

Tweet 2:
One of my agents wrote both rules in Lean, and the theorem proves no agent can follow both. Then a fix that was too broad, "never commit, except to commit": Lean refused to prove the other commits stay forbidden.

Tweet 3:
One caveat: Lean only checks our Lean version of the rules, not the words in my guides. If we translate a rule wrong, Lean won't notice. https://juanjofuchs.com/blog/tla-lean-second-brain

### Friday - Checking how work moves, with TLA+
DATE: 2026-12-18
TIME: 12:00
MEDIA: /assets/2026-12-15-tla-lean-social-fri-states.jpg
ALT: Task states todo, doing, waiting, blocked and done; a red dashed arrow sends a task needing my OK to blocked.

#### LinkedIn Post
PUBLISHED: 2026-12-18T17:02:03.314Z

My agents track every task I give them on a board, and my guides say how a task moves: to do, doing, waiting on me, blocked on someone else, done.

I had a problem on that board: some tasks were marked "blocked" when all they needed was my OK. "Blocked" means waiting on someone else, so no agent ever brought them to me. Seven tasks sat like that.

One of my agents wrote those guides down as a TLA+ model. The checker tried every possible sequence of steps and showed exactly how my guides let a task break the rule "anything that needs me ends up in front of me". We changed the guides, ran the checker again, and it found no way left for a task to get stuck.

So Lean found two rules that can't both be true. TLA+ found rules that each look fine, but together let work get stuck. If you keep notes your agents follow, you can try this today.

TLA+ and Lean for My Second Brain
https://juanjofuchs.com/blog/tla-lean-second-brain

#TLAPlus #SecondBrain #AIAgents

#### X/Twitter Thread
PUBLISHED: 2026-12-18T17:02:06.738Z

Tweet 1:
Seven of my agents' tasks sat marked "blocked" when all they needed was my OK. "Blocked" means waiting on someone else, so no agent ever brought them to me.

Tweet 2:
A TLA+ model of my task board tried every possible sequence of steps and showed exactly how my guides let a task get stuck. After we changed the guides, it found no way left.

Tweet 3:
Lean found two rules that can't both be true. TLA+ found rules that each look fine, but together let work get stuck. https://juanjofuchs.com/blog/tla-lean-second-brain

---

## Newsletter
SUBJECT: Checking the rules in my second brain
PREVIEW: Agents write every ruling down and nothing checks them, so I tried Lean and TLA+ on my own guides.
MEDIA: /assets/2026-12-15-tla-lean-hero.jpg
ALT: A person with a backpack stands in a pink and blue labyrinth, reading a small map of boxes joined by arrows.

My second brain holds my rules, guides, decisions, and previous experiences, but there's nothing that checks whether those memories contradict each other or if any is outdated or just plain wrong. My agents write down everything I say, and Steve Yegge calls an idea that takes root among agents, incorrect or no longer true, a heresy. And nothing checks it.

Anything that applies logic and keeps rules and a set of actions to follow should be verifiable. Lexifina wrote US federal law in Lean, a proof assistant, so I tried it on two of my guides that disagreed about committing my inbox notes. Lean proved no agent could follow both, and it refused a fix that was too broad. One caveat: Lean only checks our Lean version of the rules, not the words in my guides.

Then TLA+. Some of my agents' tasks were marked "blocked" when all they needed was my OK, so no agent ever brought them to me. A TLA+ model of the task board tried every possible sequence of steps, showed how my guides let that happen, and after we changed the guides it found no way left for a task to get stuck.

So Lean found two rules that can't both be true, and TLA+ found rules that each look fine but together let work get stuck. What I need is a verification system to make sure that there are no heresies in my second brain, no outdated things, and nothing that doesn't make sense logically with the rest of my belief system.

Read the full post: https://juanjofuchs.com/blog/tla-lean-second-brain

---

INSTRUCTIONS:
Post each campaign slot at 12:00 America/New_York on its listed date.
{% endcomment %}