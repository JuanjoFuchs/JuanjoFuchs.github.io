---
layout: post
title: "Verification Methods Are Now Cheap"
description: "Six verification methods explained with concert tickets, what each catches and misses, and what they found in Command Bridge."
date: 2026-12-08 09:00:00 -0500
categories: ai
tags: [ai-agents, software-verification, testing, formal-methods]
author: JuanjoFuchs
permalink: /blog/verification-methods
image: /assets/2026-12-08-verification-methods-hero-v2.jpg
---

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="Six steps rise from runtime verification to formal proof, with ticket booking rules above the ladder."
           poster="/assets/2026-12-08-verification-methods-hero-v2-poster.jpg">
      <source src="/assets/2026-12-08-verification-methods-hero-v2.mp4" type="video/mp4">
    </video>
  </div>
</div>

Verifying software was always hard, writing unit tests with good coverage and integration tests took a lot of effort and time, and maintaining them was a job of its own. So, we set budgets, 80% coverage on unit tests and only on business logic, integration tests didn't cover every scenario either.

I loved [the article from Anthropic about formal mathematical proofs for software](https://www.anthropic.com/research/formal-verification) and the recent rediscoveries of TLA+, deterministic simulation and mutation testing. These complex verification methods were reserved for critical software in industries like aerospace and health, they were too hard and costly to do for regular enterprise software. Anthropic gives the example of the seL4 microkernel: two person-years to build it and 20 person-years to formally verify it.

But now that code production cost has basically collapsed to zero, formal verification cost has also collapsed and AI can help us understand and implement these methods on our software thus improving it dramatically. The cost of trying these methods is minimal, I can have an agent build checks that would've been impractical for me to write myself. And now that reading the code line by line is no longer scalable these methods let me check the rules I care about across far more situations than I would test by hand. I didn't use these methods in my job, they weren't practical before AI, so I wanted to write this post as a way to understand them.

## Taste as rules

AI doesn't do a good job at making decisions, especially decisions I care about, mainly because it doesn't know [what's inside my head and what I want](https://juanjofuchs.com/blog/compaction-tools). You can call it taste. Folks have been solving for this by writing down previous experiences and encoding their taste and decision logic into [very detailed specs](https://juanjofuchs.com/blog/how-i-write-specs), skills, and even [second brains](https://juanjofuchs.com/blog/second-brain-1), but it's still not enough.

So, I can now express some of that taste as rules at a higher abstraction level, then have agents check whether the software follows them. I've written about [verifiable feedback](https://juanjofuchs.com/blog/hills-to-climb) and how [a loop can't beat its verifier](https://juanjofuchs.com/blog/loop-engineering). These methods give me specific ways to build that verifier.

## Example: Verifying a concert ticket system

I'll use a simple concert ticket booking system to explain all the methods. A customer asks the API for a seat, and the system checks that it's free and holds it while the customer pays. After payment, it marks the seat as sold and replies, "Seat 12 is yours."

I'll define two simple rules for this hypothetical concert booking system:

- **Rule A:** a seat is never sold to two people.
- **Rule B:** every confirmed ticket has a seat.

The system has to keep both rules as people book, pay and cancel. But *Ben* and *Cleo* can ask for seat 12 at the same time, and both requests can see it free before either has marked it sold. A cancellation can also arrive after someone else has booked the freed seat.

## Runtime verification

Basically, it's having an agent monitor the logs in production and flag it if any of the rules we defined above break.

In the example below, *Ana* asks for seat 7 and gets `"Seat 7 is yours."` Then *Ben* and *Cleo* ask for seat 12 together, and both get `"Seat 12 is yours."` The system writes each confirmation to its log, and the monitor flags seat 12 because it has two customers, which breaks Rule A.

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="Ana gets seat 7; Ben and Cleo both get seat 12, and the monitor flags their confirmations in the log."
           poster="/assets/2026-12-08-verification-methods-runtime-verification-v2-poster.jpg">
      <source src="/assets/2026-12-08-verification-methods-runtime-verification-v2.mp4" type="video/mp4">
    </video>
  </div>
</div>

It catches failures in real use that no test imagined, because it checks what actually happened.

A few caveats: the monitor can only check what the log records, and it can't say why a failure happened or make it happen again.

## Randomized tests

It's generating thousands of made-up booking scenarios at random and running them against the real code, checking both rules after every step. It's also called property-based testing.

In the example below, ***Ana* books seat 12 and cancels it.** *Eve* takes seat 2, *Ben* gets seat 12, *Cleo* seat 3. **Then *Ana* cancels seat 12 again.** The system frees *Ben*'s seat while his ticket still says `"confirmed, seat 12"`, so Rule B breaks. Then the test simplifies the scenario, removes *Eve*'s and *Cleo*'s bookings, replays the four steps left, and Rule B still breaks.

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="Ana's second cancellation frees Ben's seat 12; a shorter replay reproduces the broken rule."
           poster="/assets/2026-12-08-verification-methods-randomized-tests-poster.jpg">
      <source src="/assets/2026-12-08-verification-methods-randomized-tests.mp4" type="video/mp4">
    </video>
  </div>
</div>

It finds failures before release and hands me the smallest set of steps that causes them, a case I can replay while fixing the code.

A few caveats: randomized tests only find what they happen to try at random.

## Mutation testing

It's changing one line of the code at a time and running the existing tests against each change, to check whether those tests notice broken code.

In the example below, skipping the `free-seat` check makes the tests fail. But skipping the step that assigns a seat to the ticket still passes, even though Rule B just broke. So I add a test that checks every confirmed booking has a seat, and now that change gets caught.

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="Tests miss a skipped seat assignment; a new test catches it, while reversing the seat list passes correctly."
           poster="/assets/2026-12-08-verification-methods-mutation-testing-poster.jpg">
      <source src="/assets/2026-12-08-verification-methods-mutation-testing.mp4" type="video/mp4">
    </video>
  </div>
</div>

It shows me where my tests are weak, before a real bug slips through them.

A few caveats: catching every planted change shows the tests are strong, but it doesn't prove every booking is right.

## TLA+

TLA stands for [Temporal Logic of Actions](https://en.wikipedia.org/wiki/TLA%2B), a language for writing a short, precise description of how a system should work, and having a checker run it through every possible order of events. It can reveal the same seat race the runtime verification caught in production, even before any code exists.

In the example below, I write a model where *Ana* and *Ben* each want seat 12. Each request checks once whether the seat is free, then sells it or refuses, and the checker tries every possible order of those moves. If *Ana* finishes booking before *Ben* checks, *Ben* gets refused, which is right. But the checker also finds an order where both check first, both see the seat free, and the system sells it to both of them, which breaks Rule A.

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="The checker explores booking orders and finds Ana and Ben can both see seat 12 free before either sells it."
           poster="/assets/2026-12-08-verification-methods-tla-plus-v2-poster.jpg">
      <source src="/assets/2026-12-08-verification-methods-tla-plus-v2.mp4" type="video/mp4">
    </video>
  </div>
</div>

It finds flaws in a design before any code even exists.

A few caveats: the result only covers the model I defined. In [one study](https://sigops.org/2026/can-llms-model-real-world-systems-in-tla), AI models wrote TLA+ for eleven real systems with nearly perfect syntax, but what they wrote matched how those systems actually behave only about 46% of the time, so a model still has to be checked against the real code.

## Deterministic simulation

It's running the real code with fake users, services and time, to catch behavior the model left out. A fake clock advances without waiting while I throw in a slow payment service, a dropped phone connection, a doubled message or a database restart, and I check both rules on every made-up scenario.

In the example below, scenario 17 fails. In its replay, *Ana* starts paying and seat 12 is held for her, but the payment is slow. Her hold runs out and the system frees the seat. *Ben*'s ticket for seat 12 gets confirmed, then *Ana*'s late payment lands and the system sells it to her too, so Rule A breaks.

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="Scenario 17 replays Ana's late payment selling seat 12 to her after Ben's ticket was confirmed."
           poster="/assets/2026-12-08-verification-methods-simulation-v2-poster.jpg">
      <source src="/assets/2026-12-08-verification-methods-simulation-v2.mp4" type="video/mp4">
    </video>
  </div>
</div>

It finds bugs in the real code under rare timing and failures, and any failing scenario replays exactly, so I can hand it to the agent fixing it.

A few caveats: it only checks the scenarios it defines, so even when they all pass, a bug can still hide in a situation none of them tried.

## Formal proof

It's a step-by-step logical argument that a rule holds in every possible situation, the same way a math proof shows that two even numbers always add up to an even number without checking every pair.

![A three-step proof that the sum of two even numbers is even: a = 2m, b = 2n, so a + b = 2(m + n).](/assets/2026-12-08-verification-methods-even-proof-v2.png)

An AI writes the proof against a precise description of the system, the system written as math in the proof tool's language. For the ticket system, it looks like this:

![The ticket system as math: seats and customers, each seat's owner and sale count, booking only when a seat has no owner, and Rule A as every seat sold at most once.](/assets/2026-12-08-verification-methods-ticket-description-v3.png)

The description can be a model the AI writes, like the TLA+ one, or the compiled code itself, both coming from the rules I defined. A proof assistant, a tool like [Lean](https://lean-lang.org) or [Rocq](https://rocq-prover.org), checks every step and refuses any step that doesn't follow, so I only have to trust the checker, not the AI. The TLA+ check explores every order for a few customers and seats, while a formal proof can cover any number of them.

In the example below, my first description split booking into two steps: a customer checks that the seat is free, then buys it. The proof gets stuck there, because between *Ana*'s check and her purchase, *Ben* can check too, and both buy seat 12. It's the same race TLA+ found. So I change booking into one step, check and buy together, which is step 4 in the description above, and in a real system means a database transaction or a lock. With that change, the proof goes through.

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="The proof fails; checking and booking in one step fixes the race, and the checker verifies the revised proof."
           poster="/assets/2026-12-08-verification-methods-proof-poster.jpg">
      <source src="/assets/2026-12-08-verification-methods-proof.mp4" type="video/mp4">
    </video>
  </div>
</div>

Once a proof checks, the rule holds at any scale, in every situation the description allows, including the rare one no test reached. [Anthropic used AI to produce checked proofs](https://www.anthropic.com/research/formal-verification) that 239 entry points across 123 open-source libraries never crash on any input up to 64 MB, for programs running single-threaded.

A few caveats: a valid proof can miss real bugs if I chose the wrong rule or described the system incorrectly.

## What I found using these in my software

[Command Bridge](https://github.com/JuanjoFuchs/command-bridge) is a voice tool where my agents talk to me through a web page, and I talk back. I tried five of these methods on one Command Bridge feature, the queue that brings an agent's spoken clips to me. A clip waits, gets sent and plays. Then my page confirms the clip played end to end with a receipt, and the server drops it. These methods found eight problems my previous tests couldn't.

The monitor found 7 clips that never finished in 2,002 sends. One cause was an interrupted playback discarding a clip without a receipt, and the log showed it even before we knew why.

Randomized tests reproduced the monitor's lost clip and found three more problems, each shrunk to a minimal case: a played clip playing again after a late receipt, playback starting while I was talking, and a new reply overtaking an unheard clip.

For mutation testing, the agent broke the code by hand in four places to check the new tests. One break only got caught after the randomized tests ran more scenarios, from 60 to 400, so I learned the tests needed to run longer to be trusted.

TLA+ found a bug in a proposed fix from its design alone, before any test had run it. The fix kept new replies behind waiting clips. But when my page never confirmed that a clip played, the server sent that clip again, and it went to the back of the line, so I'd hear it out of order.

The simulation then found that the code didn't match the TLA+ model. When my page's connection dropped mid-clip, the code set that clip aside in a place the model didn't know about, so the next clip could play before it. While building the simulation, the agent also read the code and found two more problems: a planned restart could lose clips on their way to me, and a restart could put an interrupted clip behind newer ones.

After the fixes, 50 new simulation scenarios and the TLA+ model all passed. One agent built all of these checks in a single session, in under an hour and a half.

## Getting started: write the rules

Agents can use all these methods now, but writing the right rules is still my job. Anthropic says, ["'Formally verified' does not mean 'bug-free.'"](https://www.anthropic.com/research/formal-verification) Writing a rule is quick, the hard part is picking the right ones.

And I can write those rules the way I already write my specs, in plain language, and iterate on them there, while the AI turns them into TLA+ models, mathematical proofs, etc.

If I were starting today, I'd write my rules in plain language first, like Rule A and Rule B. Then I'd point an agent at the logs I already have and have it flag every broken rule, since that needs no new code in the system. After that, I'd have it add randomized tests for the same rules, and reach for TLA+ or a proof only where the timing gets hard.

I've written about [putting taste into evals](https://juanjofuchs.com/blog/taste-debt). I now have proven methods for checking that my taste and experience are imprinted into the software in the way I expressed them at a higher abstraction level.

{% comment %}
KIT_SENT: 2026-12-08T17:02:14Z
## Social Campaign
CAMPAIGN: verification-methods_20261208
TIMEZONE: America/New_York

### Tuesday - Verification methods ladder
DATE: 2026-12-08
TIME: 12:00
MEDIA: /assets/2026-12-08-verification-methods-hero-v2.mp4
ALT: A dot climbs the six-method ladder from runtime verification to proof, with both ticket booking rules above it.

#### LinkedIn Post
PUBLISHED: 2026-12-08T17:02:11.017Z

Verifying software was always hard. Writing unit tests with good coverage and integration tests took a lot of effort and time, and maintaining them was a job of its own. So we set budgets, like 80% coverage on unit tests and only on business logic.

Methods like TLA+, deterministic simulation, and formal proofs were reserved for critical software in industries like aerospace and health, they were too hard and costly for regular enterprise software. Now that code generation cost has basically collapsed to zero, their cost has collapsed too. I can have an agent build checks that would've been impractical for me to write myself, and check the rules I care about across far more situations than I would test by hand.

I hadn't used these methods in the past, so I wrote this post as a way to understand them. I'll explain six of them on a simple concert ticket system with two rules: a seat is never sold to two people, and every confirmed ticket has a seat.

Verification Methods Are Now Cheap
https://juanjofuchs.com/blog/verification-methods

#AIAgents #SoftwareTesting #FormalVerification

#### X/Twitter Thread
PUBLISHED: 2026-12-08T17:02:14.439Z

Tweet 1:
Verifying software was always hard, so we set budgets: 80% unit test coverage, only on business logic. Methods like TLA+ and formal proofs stayed in aerospace and health, too costly for regular software.

Tweet 2:
Now that code generation cost has collapsed, so has the cost of these methods. I can have an agent build checks that would've been impractical for me to write myself.

Tweet 3:
I explain six verification methods on a simple concert ticket system with two rules: no seat sold twice, and every confirmed ticket has a seat. https://juanjofuchs.com/blog/verification-methods

### Wednesday - Randomized tests
DATE: 2026-12-09
TIME: 12:00
MEDIA: /assets/2026-12-08-verification-methods-randomized-tests.mp4
ALT: Ana cancels seat 12 again and frees Ben's seat; removing Eve's and Cleo's bookings leaves a replay that still fails.

#### LinkedIn Post
PUBLISHED: 2026-12-09T17:02:12.935Z

Verification methods: Randomized tests. Also called property-based testing, they generate thousands of made-up scenarios at random and run them against the real code, checking the rules after every step.

In my concert ticket example, Ana books seat 12 and cancels it. Then a few extra operations, including another customer booking seat 12. Then Ana cancels seat 12 again. The system frees the other customer's seat while their ticket still says "confirmed, seat 12", so the rule that every confirmed ticket has a seat breaks. Then the test simplifies the scenario, removes the operations that don't matter, replays the steps left, and the rule still breaks.

It finds failures before release and hands me the smallest set of steps that causes them, a case I can replay while fixing the code. On Command Bridge, my voice tool, randomized tests reproduced a lost clip and found three more problems, like a new reply overtaking a clip I hadn't heard yet.

Verification Methods Are Now Cheap
https://juanjofuchs.com/blog/verification-methods

#PropertyBasedTesting #SoftwareTesting #AIAgents

#### X/Twitter Thread
PUBLISHED: 2026-12-09T17:02:16.791Z

Tweet 1:
Verification methods: randomized tests, also called property-based testing. They generate thousands of made-up scenarios at random, run them against the real code, and check the rules after every step.

Tweet 2:
In my ticket example, Ana books seat 12 and cancels it, another customer books it, then Ana cancels it again. Their ticket still says "confirmed, seat 12", but the seat is free.

Tweet 3:
The test then removes the operations that don't matter and hands me the smallest replay that still breaks the rule, a case I can replay while fixing the code. https://juanjofuchs.com/blog/verification-methods

### Thursday - TLA+
DATE: 2026-12-10
TIME: 12:00
MEDIA: /assets/2026-12-08-verification-methods-tla-plus-v2.mp4
ALT: Ana and Ben each check, then sell or refuse: six possible orders. Four break Rule A by selling seat 12 twice.

#### LinkedIn Post
PUBLISHED: 2026-12-10T17:04:17.705Z

TLA stands for Temporal Logic of Actions. TLA+ is a language for writing a short, precise description of how a system should work, and having a checker run it through every possible order of events. It finds flaws in a design before any code even exists.

In my concert ticket example, Ana and Ben each want seat 12. Each request checks once whether the seat is free, then sells it or refuses. If Ana finishes booking before Ben checks, Ben gets refused, which is right. But the checker also finds the race condition where both see the seat free, and the system sells it to both of them.

On Command Bridge, my voice tool, TLA+ found a bug in a proposed fix from its design alone, before any test had run it. It only covers the model you define, though. So, a model still has to be checked against the real code.

Have you used TLA+ or a formal model on a real system? What did it catch?

Verification Methods Are Now Cheap
https://juanjofuchs.com/blog/verification-methods

#TLAPlus #FormalVerification #AIAgents

#### X/Twitter Thread
PUBLISHED: 2026-12-10T17:04:21.646Z

Tweet 1:
TLA+ checks every order a system's steps can run in, before any code exists. In my ticket example, it finds the race condition where Ana and Ben both see seat 12 free and both buy it.

Tweet 2:
On Command Bridge, my voice tool, TLA+ found a bug in a proposed fix from its design alone, before any test had run it.

Tweet 3:
TLA+ only covers the model you define, though, so a model still has to be checked against the real code. https://juanjofuchs.com/blog/verification-methods

### Friday - Formal proof
DATE: 2026-12-11
TIME: 12:00
MEDIA: /assets/2026-12-08-verification-methods-proof.mp4
ALT: A proof step fails; checking and booking seat 12 in one step fixes the race, and the proof bar turns green.

#### LinkedIn Post
PUBLISHED: 2026-12-11T17:01:56.148Z

A formal proof is a step-by-step logical argument that a rule holds in every possible situation, the same way a math proof shows that two even numbers always add up to an even number without checking every pair. An AI writes the proof, and a proof assistant like Lean or Rocq checks every step and refuses any that doesn't follow, so I only have to trust the checker, not the AI.

In my concert ticket example, the proof gets stuck on booking: Ana and Ben can both check that seat 12 is free before either buys it. Once checking and buying happen as one step, the proof goes through.

Agents can use all these methods now, but writing the right rules is still my job. Writing a rule is quick, the hard part is picking the right ones. If I were starting today, I'd write my rules in plain language, point an agent at the logs I already have, then add randomized tests, and reach for TLA+ or a proof only where the timing gets hard.

Verification Methods Are Now Cheap
https://juanjofuchs.com/blog/verification-methods

#FormalVerification #AIAgents #SoftwareTesting

#### X/Twitter Thread
PUBLISHED: 2026-12-11T17:01:59.808Z

Tweet 1:
A formal proof shows a rule holds in every situation, like proving two even numbers always add up to an even number without checking every pair. An AI writes it, and a checker like Lean verifies every step.

Tweet 2:
In my ticket example, the proof got stuck: between Ana's check and her purchase, Ben could check too. Making check-and-buy one step fixed it.

Tweet 3:
Writing a rule is quick, the hard part is picking the right ones. Agents can run all these methods now, writing the rules is still my job. https://juanjofuchs.com/blog/verification-methods

---

## Newsletter
SUBJECT: Verification methods I can use on my own software
PREVIEW: Six methods explained with concert tickets, and what the checks found in Command Bridge's spoken clip queue.
MEDIA: /assets/2026-12-08-verification-methods-hero-v2.jpg
ALT: Six verification methods climb from runtime verification to formal proof beneath two concert ticket booking rules.

Verifying software was always hard, so we set budgets, 80% coverage on unit tests and only on business logic. Methods like TLA+, deterministic simulation, mutation testing and formal proofs were reserved for critical software in industries like aerospace and health. Now that code generation cost has basically collapsed to zero, their cost has collapsed too. I hadn't used these methods in the past, so I wrote this post as a way to understand them.

I explain six of them on a simple concert ticket system with two rules: a seat is never sold to two people, and every confirmed ticket has a seat. Each method gets an animation, what it's good for, and a few caveats.

Then I share what they found in Command Bridge, my voice tool: eight problems my previous tests couldn't find, including a bug TLA+ caught in a proposed fix from its design alone, before any test had run it.

Agents can use all these methods now, but writing the right rules is still my job. Writing a rule is quick, the hard part is picking the right ones.

Read the full post: https://juanjofuchs.com/blog/verification-methods

---

INSTRUCTIONS:
Post each campaign slot at 12:00 America/New_York on its listed date.
{% endcomment %}