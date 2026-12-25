---
layout: post
title: "Growing an Ontology in My Second Brain"
description: "How I named the links between my Obsidian notes, the 20 relationships I use, what my CLI returns for them, and how to start an ontology in yours."
date: 2026-12-22 09:00:00 -0500
categories: ai
tags: [ai-agents, second-brain, knowledge-graphs, obsidian]
author: JuanjoFuchs
permalink: /blog/typed-links
image: /assets/2026-12-22-typed-links-hero-v2.png
---

![Three guides in my Obsidian vault and the named links around them, each kind in its own color, over faint plain links.](/assets/2026-12-22-typed-links-hero-v2.png)

I have been using my [second brain](https://juanjofuchs.com/blog/second-brain-1) heavily with [my fleet of agents](https://juanjofuchs.com/blog/chief-of-staff) for over a year now, and even though I loved the concept of [Obsidian's wikilinks between notes](https://juanjofuchs.com/blog/recall), so that my agents could read related notes if necessary, it felt like the agents lacked guidance of when to follow said links and how both notes were related to each other without having the agent load the whole note into its context window.

I noticed my agents had a predilection for running `grep` on my second brain and even though I also had traditional RAG through `QMD`, my agents would not reach for it reliably or it [would not always find the appropriate notes](https://juanjofuchs.com/blog/system-one-models). So, I created a CLI that allowed my AI agents to traverse the note graph and understand what notes were connected and read the notes' metadata before loading the full doc into their context window. 

But something was still missing, something that would name the relationships without an agent having to read the full text for that node, something that would allow an agent to understand how my notes are related together, and furthermore something that would allow an agent to understand backlinks, so what other nodes referenced this node and why. An ontology gives me that.

## What's an Ontology

An ontology is an agreed list of what kinds of things exist in some world, and the named ways they relate to each other. In a kitchen you have recipes, ingredients and tools, a recipe uses an ingredient, it needs a tool, and one ingredient can replace another. In computer science it's the same idea, [Tom Gruber's definition](https://tomgruber.org/writing/definition-of-ontology/) talks about the classes of things in a domain, their attributes and the relationships between them.

Each name means one thing and everybody uses it the same way, so you can ask what replaces butter and follow the links that say "replaces" to get the answer. If the links had no names, you'd know that butter and olive oil are connected, but you'd have to go read about both of them to find out why.

It's close to the [ubiquitous language](https://martinfowler.com/bliki/UbiquitousLanguage.html) in domain-driven design, the common vocabulary that developers and the people who know the business build together, and that the software uses too. In my second brain that vocabulary is shared between me, my agents and my CLI, it's the types of notes I keep and the names of the links between them. When a link says `supersedes`, we all read it the same way.

## What types of notes exist in my second brain

I like [GTD (Getting Things Done)](https://gettingthingsdone.com/what-is-gtd/) and I've used it for years for my projects and tasks, so the first types were there long before I thought about an ontology:

- **Daily notes** are my inbox, [every idea lands there first](https://juanjofuchs.com/blog/second-brain-5).
- **Projects** are anything that takes two or more steps, with an outcome and next actions.
- **Areas of responsibility** are what I keep healthy and never finish, like my health or my family.
- **Reference notes** hold information with no action attached.

I use GTD for what I have to do. For knowledge I follow Tiago Forte's [Second Brain](https://www.buildingasecondbrain.com/) method, and these are the types I added:

- **Concept notes** hold one idea each.
- **Article and book notes** hold what the author said.
- **Reflections** hold my own thinking, in my own words.
- **Guides** tell my agents how to do a job, they're [my version of skills](https://juanjofuchs.com/blog/atref).

A daily note is just a file with a date as its name, and most other types have a tag at the top that says what they are. My second-brain CLI returns a note's tags and description, so my agents can tell a project from a guide or an article.

## The relationships that grew from what was there

The names of the relationships came out of sentences my notes already had. The note for my second brain CLI already said which idea it came from, so my agents reworded the sentence and put the name on the link. It's still a normal Obsidian link, but now my CLI can read the relationship too:

```
Before: Spun out of the "startup script" idea in [[obsidian second brain]]
After:  It is [spun-off-from:: [[obsidian second brain]]]
```

![The Second Brain CLI note links to Obsidian Second Brain, and the link's name is spun-off-from.](/assets/2026-12-22-typed-links-spun-off.png)

My agents started with my guides and then went through my project notes. The guides gave us names for how one guide leans on another, like `layers-on`, `governed-by` and `hands-off-to`, and the projects gave us names for where they came from and what they need, like `spun-off-from`, `sparked-by` and `depends-on`. The most common one is `part-of`, and nobody had to write those links, because most of my project notes already had an `area` field at the top and my CLI reads it as `part-of`.

A name should help an agent decide whether to load the linked note, scan it or skip it. That's why I don't want generic names, and if the sentence doesn't state the relationship, the link stays plain. The names live in one JSON file, 20 of them today, each with a meaning and its reverse, like `supersedes` and `superseded-by`. An agent can also ask what points at a note and why, so from my [Writing Style Guide](https://juanjofuchs.com/blog/writing-voice) it finds the four notes that build on it. So now an agent can see how two notes are related, and gets a hint about how much of the second one to read, before loading it into its context window.

## The relationships I use and what they mean

These are the 20 names, grouped by the kind of connection they describe. I write each relationship once, in one direction, and my CLI answers the reverse. The first five groups are the ones drawn in the picture at the top, each in its own color.

**Where it comes from (blue)**

| Name | Reverse | When I use it |
|---|---|---|
| `supersedes` | `superseded-by` | It replaces the other note outright, [Command Bridge](https://juanjofuchs.com/blog/fast-voice) Guide supersedes [Voice Tunnel](https://juanjofuchs.com/blog/voice-tunnel) |
| `layers-on` | `extended-by` | It adds to a parent without repeating it, [Blog Writing Guide](https://juanjofuchs.com/blog/second-brain-4) layers on Writing Style Guide |
| `inherits-methodology-from` | `provides-methodology-to` | It takes its steps or method from the other note, like [Inbox Processing Guide](https://juanjofuchs.com/blog/second-brain-5) from GTD Vault Guide |

**Who does the next step (pink)**

| Name | Reverse | When I use it |
|---|---|---|
| `hands-off-to` | `handed-off-from` | It passes the task to the next guide in a workflow, Blog Writing Guide hands off to [Interviewing for Ideas Guide](https://juanjofuchs.com/blog/how-i-write-specs) |
| `wrapped-by` | `wraps` | It's run by the other note, Inbox Processing Guide is wrapped by Automated Inbox Processing Guide |

**Where the rule lives (yellow)**

| Name | Reverse | When I use it |
|---|---|---|
| `governed-by` | `governs` | It takes its rules or behavior from the other note, like Command Bridge Guide from Voice Conversation Rules |
| `verified-by` | `verifies` | It's checked by the other note, like [Git Commit Reference](https://juanjofuchs.com/blog/second-brain-6) by Vault Pre-Commit Verification |
| `follows-standard` | `standard-for` | It conforms to a standard that owns its form, [Automated Dreaming Guide](https://juanjofuchs.com/blog/teaching-your-second-brain-to-dream) follows Guide Writing Guide |
| `project-note` | `guide-for` | It points from a guide to the project it's about, like Command Bridge Guide to Command Bridge |
| `contract-in` | `contract-for` | The other note has the exact flags and parameters, this guide holds the judgment |

**What started it (green)**

| Name | Reverse | When I use it |
|---|---|---|
| `spun-off-from` | `spun-off` | A project split out of an earlier idea or project, Second Brain CLI spun off from obsidian second brain |
| `sparked-by` | `sparked` | An event or experience triggered it |

**Side by side (white)**

| Name | Reverse | When I use it |
|---|---|---|
| `sibling-of` | `sibling-of` | Two notes cover the same idea in different modes, like [Command Bridge Canvas Authoring Guide](https://juanjofuchs.com/blog/deixis) and Diagramming Guide, and it reads the same both ways |

**Not in the picture**

| Name | Reverse | When I use it |
|---|---|---|
| `part-of` | `contains` | It nests inside something larger, like a project inside its area of responsibility |
| `depends-on` | `dependency-of` | It needs the other note to work |
| `corroborates` | `corroborated-by` | It makes the same argument as another note |
| `counters` | `countered-by` | It argues the opposite of another note |
| `requested-by` | `requested` | It points to the person who asked for the work |
| `sponsored-by` | `sponsors` | It points to the executive sponsor |
| `reports-to` | `receives-reports` | It points to the person the work reports to |

Each name is one entry in the JSON file, and this is the one for `supersedes`:

```json
"supersedes": {
  "family": "lineage",
  "inverse": "superseded-by",
  "read": "skip",
  "reverse_read": "read-full",
  "meaning": "replaces it outright (a fork grown past its origin)"
}
```

`read` is the hint for following the link forward and `reverse_read` is the hint for following it back. Here an agent can skip the note that was replaced, and if it starts from the old note it should read the replacement in full. The hints go from least to most reading: `skip`, `frontmatter`, `scan`, `read-at-step` and `read-full`.

## What my agents ask the CLI and what it returns

This CLI, `sb`, is my own, so what I'm sharing is the contract, and you can hand it to your own agent to build. The first command answers where a note leads, and it returns every link out of that note, named or plain:

```
sb graph rels --from "Command Bridge Guide"
```

![Command Bridge Guide with its three named links: supersedes, governed-by and project-note.](/assets/2026-12-22-typed-links-links-out.png)

```json
{
  "from": "Command Bridge Guide",
  "count": 9,
  "named": 3,
  "links": [
    {
      "rel": "supersedes",
      "target": "📦 Voice Tunnel",
      "read_hint": "skip",
      "target_frontmatter": {
        "tags": ["project", "area/open-source"],
        "status": "done"
      },
      "context": "**Command Bridge is the voice tool now.** It [supersedes:: [[📦 Voice Tunnel|voice-tunnel]]]: one local page…"
    }
  ]
}
```

- `rel` is the name of the relationship, `null` on a plain link.
- `target` is the note the link leads to.
- `read_hint` is a starting guess for how much of that note to read, `null` on a plain link, and the agent decides.
- `target_frontmatter` has the note's tags, its status and its description when it has one.
- `context` is the text around the link.

The second command goes the other way, it answers what points at a note and why. Each backlink comes with its source, line, heading and the sentence around it, so a named link shows its name:

```
sb links "Writing Style Guide"
```

![Four writing notes link to Writing Style Guide, each with a link named layers-on.](/assets/2026-12-22-typed-links-links-in.png)

```json
{
  "note": "Writing Style Guide",
  "incoming": [
    {
      "source": "Blog Writing Guide",
      "line": 35,
      "heading": "Voice and Style",
      "snippet": "This guide [layers-on:: [[Writing Style Guide]]], which holds the writing rules."
    },
    {
      "source": "Blog Writing Reference",
      "line": 74,
      "heading": "Voice and Style",
      "snippet": "This guide [layers-on:: [[Writing Style Guide]]]; see it for detailed writing guidelines, examples, and the pre-publish checklist."
    }
  ]
}
```

The third one, `sb graph rels --rel extended-by`, asks for one relationship across all my notes, and it also works for a reverse nobody wrote. My notes say `layers-on`, so the CLI works out `extended-by` from those links and marks each row with `inferred: true` and `via: "layers-on"`.

## The guidance that goes with the CLI

An agent needs to know the command exists and when to run it. This paragraph tells it both, and it belongs in [the file your agents read first](https://juanjofuchs.com/blog/second-brain-2), `AGENTS.md` or `CLAUDE.md`:

> Before you open a note that another note links to, ask what is behind the link: `python scripts/vault-graph.py -H rels --from "<the note you are in>"`. It lists every link out of that note: the sentence the link sits in, a description of the note it leads to, and, when the link has a name, that name and a reading hint. Decide from that whether you need to open the linked note at all. Open it only when the answer to your task is not already in the note you are in or in what the command printed.

`sb graph` wraps that script, so it's the same call as the first one above, and `-H` prints the result for reading instead of JSON. If your [agents also write links](https://juanjofuchs.com/blog/teaching-your-second-brain-to-dream), give them my rule about names too: no generic ones, and a link stays plain when the sentence doesn't state the relationship.

## How to start your own

![Every note in my vault as a dot, with the named links drawn in color over the faint plain ones.](/assets/2026-12-22-typed-links-whole-vault.png)

You can start with the notes you already have:

1. Pick a few notes that link to each other and read the sentences around their links.
2. When a sentence already says the relationship, put that name on the link, the way "spun out of" became `spun-off-from` in mine.
3. Look at what your frontmatter, the fields at the top of a note, already holds. My project notes had an `area` field, and it became `part-of`.
4. Keep the names in one file, each with a meaning and a reverse.
5. Give an agent the contract from this post and have it build the call that lists the links out of a note.
6. Add the paragraph of guidance to your `AGENTS.md` or `CLAUDE.md`, with your own command in place of mine.

{% comment %}
KIT_SENT: 2026-12-22T19:14:36Z
## Social Campaign
CAMPAIGN: typed-links_20261222
TIMEZONE: America/New_York

### Tuesday - Something was still missing
DATE: 2026-12-22
TIME: 12:00
MEDIA: /assets/2026-12-22-typed-links-social-v2.jpg
ALT: Three guides in my Obsidian vault and the named links around them, each kind in its own color, over faint plain links.

#### LinkedIn Post (by hand)
PUBLISHED: 2026-12-22T14:12:40-05:00 https://www.linkedin.com/feed/update/urn:li:share:7541219169472667648/
I have been using my second brain heavily with my fleet of agents for over a year now, and even though I loved the concept of Obsidian's wikilinks between notes, so that my agents could read related notes if necessary, it felt like the agents lacked guidance of when to follow said links and how both notes were related to each other without having the agent load the whole note into its context window.

I noticed my agents had a predilection for running grep on my second brain and even though I also had traditional RAG through QMD, my agents would not reach for it reliably or it would not always find the appropriate notes. So, I created a CLI that allowed my AI agents to traverse the note graph and understand what notes were connected and read the notes' metadata before loading the full doc into their context window.

But something was still missing, something that would name the relationships without an agent having to read the full text for that node, something that would allow an agent to understand how my notes are related together, and furthermore something that would allow an agent to understand backlinks, so what other nodes referenced this node and why. An ontology gives me that.

Link in the comments.

#### X/Twitter Thread
PUBLISHED: 2026-12-22T19:14:35.383Z
Tweet 1:
I noticed my agents had a predilection for running grep on my second brain and even though I also had traditional RAG through QMD, my agents would not reach for it reliably or it would not always find the appropriate notes.

Tweet 2:
So, I created a CLI that allowed my AI agents to traverse the note graph and understand what notes were connected and read the notes' metadata before loading the full doc into their context window.

Tweet 3:
An ontology is an agreed list of what kinds of things exist in some world, and the named ways they relate to each other. https://juanjofuchs.com/blog/typed-links

### Wednesday - The names came from my own sentences
DATE: 2026-12-23
TIME: 12:00
MEDIA: /assets/2026-12-22-typed-links-spun-off-card.jpg
ALT: The Second Brain CLI note links to Obsidian Second Brain, and the link's name is spun-off-from.

#### LinkedIn Post (by hand)
An ontology is an agreed list of what kinds of things exist in some world, and the named ways they relate to each other. The names of the relationships came out of sentences my notes already had. The note for my second brain CLI already said which idea it came from, so my agents reworded the sentence and put the name on the link. It's still a normal Obsidian link, but now my CLI can read the relationship too:

Before: Spun out of the "startup script" idea in [[obsidian second brain]]
After: It is [spun-off-from:: [[obsidian second brain]]]

My agents started with my guides and then went through my project notes. The guides gave us names for how one guide leans on another, like layers-on, governed-by and hands-off-to, and the projects gave us names for where they came from and what they need, like spun-off-from, sparked-by and depends-on.

A name should help an agent decide whether to load the linked note, scan it or skip it. That's why I don't want generic names, and if the sentence doesn't state the relationship, the link stays plain. The names live in one JSON file, 20 of them today, each with a meaning and its reverse, like supersedes and superseded-by.

Link in the comments.

#### X/Twitter Thread
PUBLISHED: 2026-12-23T17:01:52.357Z

Tweet 1:
The names of the relationships came out of sentences my notes already had. The note for my second brain CLI already said which idea it came from, so my agents reworded the sentence and put the name on the link.

Tweet 2:
The guides gave us names for how one guide leans on another, like layers-on, governed-by and hands-off-to, and the projects gave us names for where they came from and what they need, like spun-off-from, sparked-by and depends-on.

Tweet 3:
A name should help an agent decide whether to load the linked note, scan it or skip it. That's why I don't want generic names, and if the sentence doesn't state the relationship, the link stays plain. https://juanjofuchs.com/blog/typed-links

### Thursday - What the CLI returns
DATE: 2026-12-24
TIME: 12:00
MEDIA: /assets/2026-12-22-typed-links-links-out-card.jpg
ALT: Command Bridge Guide with its three named links: supersedes, governed-by and project-note.

#### LinkedIn Post (by hand)
So, I created a CLI that allowed my AI agents to traverse the note graph and understand what notes were connected and read the notes' metadata before loading the full doc into their context window. This CLI, sb, is my own, so what I'm sharing is the contract, and you can hand it to your own agent to build.

The first command answers where a note leads, and it returns every link out of that note, named or plain:
sb graph rels --from "Command Bridge Guide"

The second command goes the other way, it answers what points at a note and why. Each backlink comes with its source, line, heading and the sentence around it, so a named link shows its name:
sb links "Writing Style Guide"

The third one, sb graph rels --rel extended-by, asks for one relationship across all my notes, and it also works for a reverse nobody wrote. My notes say layers-on, so the CLI works out extended-by from those links and marks each row with inferred: true and via: "layers-on".

So now an agent can see how two notes are related, and gets a hint about how much of the second one to read, before loading it into its context window.

Link in the comments.

#### X/Twitter Thread
PUBLISHED: 2026-12-24T17:05:03.685Z

Tweet 1:
This CLI, sb, is my own, so what I'm sharing is the contract, and you can hand it to your own agent to build. The first command answers where a note leads, and it returns every link out of that note, named or plain:
sb graph rels --from "Command Bridge Guide"

Tweet 2:
The second command goes the other way, it answers what points at a note and why. Each backlink comes with its source, line, heading and the sentence around it, so a named link shows its name:
sb links "Writing Style Guide"

Tweet 3:
The third one, sb graph rels --rel extended-by, asks for one relationship across all my notes, and it also works for a reverse nobody wrote. https://juanjofuchs.com/blog/typed-links

### Friday - Start with the notes you already have
DATE: 2026-12-25
TIME: 12:00
MEDIA: /assets/2026-12-22-typed-links-whole-vault-card.jpg
ALT: Every note in my vault as a dot, with the named links drawn in color over the faint plain ones.

#### LinkedIn Post (by hand)
If you want to add an ontology to your second brain, you can start with the notes you already have.

1. Pick a few notes that link to each other and read the sentences around their links.
2. When a sentence already says the relationship, put that name on the link, the way "spun out of" became spun-off-from in mine.
3. Look at what your frontmatter, the fields at the top of a note, already holds. My project notes had an area field, and it became part-of.
4. Keep the names in one file, each with a meaning and a reverse.

Each name means one thing and everybody uses it the same way, so you can ask what replaces butter and follow the links that say "replaces" to get the answer. If the links had no names, you'd know that butter and olive oil are connected, but you'd have to go read about both of them to find out why.

Link in the comments.

#### X/Twitter Thread
PUBLISHED: 2026-12-25T17:05:10.870Z

Tweet 1:
If you want to add an ontology to your second brain, you can start with the notes you already have. Pick a few notes that link to each other and read the sentences around their links.

Tweet 2:
When a sentence already says the relationship, put that name on the link, the way "spun out of" became spun-off-from in mine.

Tweet 3:
Keep the names in one file, each with a meaning and a reverse. Each name means one thing and everybody uses it the same way, so you can ask what replaces butter and follow the links that say "replaces" to get the answer. https://juanjofuchs.com/blog/typed-links

---

## Newsletter
SUBJECT: The links between my notes have names now
PREVIEW: How I grew an ontology from the notes I already had, and how you can start one in your second brain.
MEDIA: /assets/2026-12-22-typed-links-hero-v2.png
ALT: Three guides in my Obsidian vault and the named links around them, each kind in its own color, over faint plain links.

I have been using my second brain heavily with my fleet of agents for over a year now, and even though I loved the concept of Obsidian's wikilinks between notes, so that my agents could read related notes if necessary, it felt like the agents lacked guidance of when to follow said links and how both notes were related to each other without having the agent load the whole note into its context window.

I noticed my agents had a predilection for running grep on my second brain and even though I also had traditional RAG through QMD, my agents would not reach for it reliably or it would not always find the appropriate notes. So, I created a CLI that allowed my AI agents to traverse the note graph and understand what notes were connected and read the notes' metadata before loading the full doc into their context window.

But something was still missing, something that would name the relationships without an agent having to read the full text for that node, something that would allow an agent to understand how my notes are related together, and furthermore something that would allow an agent to understand backlinks, so what other nodes referenced this node and why. An ontology gives me that.

An ontology is an agreed list of what kinds of things exist in some world, and the named ways they relate to each other. It's close to the ubiquitous language in domain-driven design, the common vocabulary that developers and the people who know the business build together, and that the software uses too. In my second brain that vocabulary is shared between me, my agents and my CLI, it's the types of notes I keep and the names of the links between them.

The names of the relationships came out of sentences my notes already had. The note for my second brain CLI already said which idea it came from, so my agents reworded the sentence and put the name on the link. The guides gave us names for how one guide leans on another, like layers-on, governed-by and hands-off-to, and the projects gave us names for where they came from and what they need, like spun-off-from, sparked-by and depends-on. The names live in one JSON file, 20 of them today, each with a meaning and its reverse, like supersedes and superseded-by.

A name should help an agent decide whether to load the linked note, scan it or skip it. So now an agent can see how two notes are related, and gets a hint about how much of the second one to read, before loading it into its context window.

This CLI, sb, is my own, so what I'm sharing is the contract, and you can hand it to your own agent to build.

Read the full post: https://juanjofuchs.com/blog/typed-links

---

INSTRUCTIONS:
Post each campaign slot at 12:00 America/New_York on its listed date.
{% endcomment %}