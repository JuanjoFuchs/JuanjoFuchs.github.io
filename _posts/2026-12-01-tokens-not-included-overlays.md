---
layout: post
title: "Tokens Not Included: Overlays"
description: "Token heat, spend as power, run time and git activity in my agent colony, with the data and calculations behind each overlay."
date: 2026-12-01 09:00:00 -0500
categories: ai
tags: [ai-agents, claude-code, data-visualization]
author: JuanjoFuchs
permalink: /blog/tni-overlays
image: /assets/2026-12-01-tni-overlays-hero.jpg
series: tokens-not-included
series_order: 2
series_title: "Overlays"
series_blurb: "token heat, spend, run time and git activity"
---

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="A busy agent colony switches from its normal view to token heat, power cables and git activity bars."
           poster="/assets/2026-12-01-tni-overlays-hero-poster.jpg">
      <source src="/assets/2026-12-01-tni-overlays-hero.mp4" type="video/mp4">
    </video>
  </div>
</div>
{% include series-nav.html %}

With several agents running, where is the spend going, and which agent is burning the most tokens? Tokens Not Included, my colony viewer for Claude Code agents, only showed what was happening right now. I had to be watching to catch the agents doing something, and it didn't show tokens or spend. I've added overlays to see that data at a glance.

These are ideas I'm exploring, borrowing from [Oxygen Not Included's overlays](https://oxygennotincluded.wiki.gg/wiki/Overlays), which let you inspect characteristics like temperature and power in the colony. TNI reads Claude Code's session logs to show token heat, spend as power, run time and git activity. The small colony below makes it easier to follow the changes as I switch layers.

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="A smaller colony switches between its normal view, token heat, power cables and git activity bars."
           poster="/assets/2026-12-01-tni-overlays-scene-2-poster.jpg">
      <source src="/assets/2026-12-01-tni-overlays-scene-2.mp4" type="video/mp4">
    </video>
  </div>
</div>

## Token heat

Which agents and machines are using the most tokens right now? Token heat shows how many new tokens each agent and each machine used per minute, averaged over the last 15 minutes. A machine represents a file or command the agents work at. As token use rises, the glow goes from dim red to bright red, then toward a white-hot core.

The count includes input tokens, output tokens and tokens written to the cache. Input is everything the agent sends the model: my message, the files it read, the output of its commands. Output is what the model writes back. Cache writes are context the model stores so the next call can reuse it. Reading that cache back isn't counted, since it reuses work the model already did.

Claude Code saves every reply from the model in a session log on my machine, and each reply comes with its token counts. Trimmed down, one looks like this:

```json
"usage": {
  "input_tokens": 2,
  "output_tokens": 556,
  "cache_creation_input_tokens": 52193,
  "cache_read_input_tokens": 20520
}
```

TNI adds up the first three and skips the cache reads. Each session log belongs to one agent, so that agent glows with those tokens. A single reply can also use more than one machine, like reading `server.py` and then running `pytest`, so TNI splits its tokens evenly between the `server.py` machine and the `pytest` machine. A reply with no tool call, like an answer to me, counts toward the agent's next call.

The color scale starts at 40 tokens a minute, with its top set at 61,500 tokens a minute from my hottest agent from last week. The color eases toward it. The scale is logarithmic, so the colors spread out the lower rates and compress the higher ones. That lets smaller differences stay visible alongside the hottest agents.

In the clip below, Sirius climbs from 11.6k to 14.9k tokens a minute, so it glows bright red but not white-hot. The machines it works at glow with it, since its tokens count toward them too.

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="An agent and nearby machines glow red while a card shows the agent's token use per minute climbing."
           poster="/assets/2026-12-01-tni-overlays-scene-3-poster.jpg">
      <source src="/assets/2026-12-01-tni-overlays-scene-3.mp4" type="video/mp4">
    </video>
  </div>
</div>

I toggle the overlays often, and this is the one I've been using most. With it on, I can spot an agent running hot even when it isn't one I'm working with, and check on it right away instead of finding out later.

## Spend as power

Where is the money going? The power overlay shows how much each machine draws in dollars per hour at API prices. Each floor is a repository, with a cable whose color follows how much spend passes through each part of it. A socket is where a machine plugs into its floor's cable.

TNI prices every token the model is billed for, including cache reads, then splits each reply's cost evenly across the machines its tool calls used, the same way heat splits tokens. A reply with no tool call, like an answer to me, gets charged to the agent's next call. That's usually where the agent acts on what it just said or thought, so the cost lands on the machine the work was for.

For each machine, TNI adds up the cost over the last 15 minutes and shows it as an hourly rate. A machine turns yellow from $0.91 an hour and red from $4.23. In the clip below, the socket under `server.py` is red, and its card climbs from $6.83 to $8.38 an hour, so that file is where the money is going right now.

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="A machine's red socket connects to a floor cable beside a card showing its hourly spend, calls and agent costs."
           poster="/assets/2026-12-01-tni-overlays-scene-4-poster.jpg">
      <source src="/assets/2026-12-01-tni-overlays-scene-4.mp4" type="video/mp4">
    </video>
  </div>
</div>

Hovering over a socket shows the hourly rate, the number of calls in that window and the average cost per call. It also shows each agent's share of the cost and a small chart of the last hour, so I can see which file is costing the most and which agent is behind it.

## Run time

Where are the agents spending their time? The run-time overlay puts a ring on each machine showing the aggregated run time over the last seven days. The number in the center is the total, and a larger ring means more time spent there. Each colored slice shows how much of that total time was spent on slow runs versus fast runs.

TNI adds up how long each finished call took. It groups the runs into five bands: under a second, one to ten seconds, ten seconds to a minute, one to ten minutes, and ten minutes or longer. The colors move from green for the shortest runs to red for the longest. Calls that just wait, like an agent waiting for my next message, or that launch another agent are left out.

In the clip below, `uv` has a big red ring: about 0.2 hours this week, mostly from long runs. Compare it to a source file the agents read and edit, whose small green ring adds up to under a minute of quick calls.

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="Run-time rings cover the machines, with small green and yellow rings above larger orange and red command rings."
           poster="/assets/2026-12-01-tni-overlays-scene-5-poster.jpg">
      <source src="/assets/2026-12-01-tni-overlays-scene-5.mp4" type="video/mp4">
    </video>
  </div>
</div>

I can look across the colony and see how much time went into a given script. It makes sense for agents to spend a lot of time running scripts through `python`, `npx` and similar commands. I'm looking for a command that doesn't make sense to run for so long.

## Git

How often do commits land, and how much changes? The git overlay shows the last eight hours of commit activity on each repository's floor. Green bars extend up for lines added, and red bars extend down for lines removed.

TNI reads the repository's git history across all branches and groups commits into five-minute slots. It counts commits and sums the lines added and removed per slot.

Bigger changes make taller bars, but the bars grow more slowly than the line count, so one huge commit doesn't drown out the small ones. Every floor uses the same scale, so I can compare repositories.

In the clip below, each repository's floor scrolls its own timeline of green and red bars, so I can see which repositories had commits in the last few hours and how big they were.

<div style="max-width: 100%; margin: 0 auto;">
  <div style="position: relative; padding-bottom: 56%; height: 0; overflow: hidden;">
    <video style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
           autoplay loop muted playsinline
           aria-label="Green additions and red deletions scroll across repository floors above a floor of git command machines."
           poster="/assets/2026-12-01-tni-overlays-scene-6-poster.jpg">
      <source src="/assets/2026-12-01-tni-overlays-scene-6.mp4" type="video/mp4">
    </video>
  </div>
</div>

I look at how often commits are landing and compare how many lines we're changing across repositories.

## What comes next

I'm still working on how to open source TNI. In the meantime, I'm sharing these overlays to get feedback and more ideas, so if there's something you'd want to see about your own agents, let me know.

I'm also exploring a way of understanding an agent's history by drawing each agent as a [spacetime worm](https://www.instagram.com/reels/DdaH9kpg4iA/). Now that we can see agents move physically through space and time, I believe there must be a way of tracing an agent's behavior using this technique, but I haven't yet been able to make it look as nice as that video. If I figure it out, I'll show it in a later post.

{% comment %}
KIT_SENT: 2026-12-01T17:02:28Z
## Social Campaign
CAMPAIGN: tokens-not-included-overlays_20261201
TIMEZONE: America/New_York

### Tuesday - Introduction
DATE: 2026-12-01
TIME: 12:00
MEDIA: /assets/2026-12-01-tni-overlays-social-tuesday.mp4
ALT: A busy colony of agents on four floors with no overlay on, beneath a title band.

#### LinkedIn Post
PUBLISHED: 2026-12-01T17:02:21.481Z

With several agents running, where is the spend going, and which agent is burning the most tokens? Tokens Not Included, my colony viewer for Claude Code agents, only showed what was happening right now. I had to be watching to catch the agents doing something, and it didn't show tokens or spend. I've added overlays to see that data at a glance.

These are ideas I'm exploring, borrowing from Oxygen Not Included's overlays, which let you inspect characteristics like temperature and power in the colony. TNI reads Claude Code's session logs to show token heat, spend as power, run time and git activity.

I'm still working on how to open source TNI. In the meantime, I'm sharing these overlays to get feedback and more ideas, so if there's something you'd want to see about your own agents, let me know.

Tokens Not Included: Overlays
https://juanjofuchs.com/blog/tni-overlays

#AIAgents #ClaudeCode #DataVisualization

#### X/Twitter Thread
PUBLISHED: 2026-12-01T17:02:28.104Z

Tweet 1:
With several agents running, where is the spend going, and which agent is burning the most tokens? My Claude Code colony viewer only showed what was happening right now, and no tokens or spend. So I've added overlays to see that data at a glance.

Tweet 2:
They borrow from Oxygen Not Included's overlays, which let you inspect things like temperature and power in the colony. Mine read Claude Code's session logs to show token heat, spend as power, run time and git activity.

Tweet 3:
I'm sharing these to get feedback and more ideas, so if there's something you'd want to see about your own agents, let me know. https://juanjofuchs.com/blog/tni-overlays

### Wednesday - Token heat
DATE: 2026-12-02
TIME: 12:00
MEDIA: /assets/2026-12-01-tni-overlays-social-wednesday.mp4
ALT: A colony starts to glow red where agents use tokens, beneath a title band.

#### LinkedIn Post
PUBLISHED: 2026-12-02T16:30:25.649Z


I needed to keep an eye on the token burn of my agents, so over the Thanksgiving break I added a heat map overlay to TNI. Tokens Not Included, my "office" viewer for agents inspired by Oxygen Not Included, allows me to see what all my agents are doing in real time, I can see what they're reading, writing or executing live, but it didn't allow me to see how many tokens each of those actions were consuming.

Are my agents writing a big file? Are they reading huge outputs from a tool call? Are they being wasteful? Claude Code writes logs for every action on my machine, and each action carries its token counts. I assign the token counts from each reply to the next tool use the agent performs, that way every token the agent spends thinking gets attributed to the tool it decided to call next. For example, if the agent spends 3 turns thinking before calling the "write" tool on a file, all those tokens get added up to the station that represents that file.

This is the first overlay I added to TNI and it's the one I've been using the most. With it, I can spot an agent running hot and check on it right away rather than finding out after it burned through my weekly budget.

Tokens Not Included Overlays: https://juanjofuchs.com/blog/tni-overlays

#AIAgents #ClaudeCode #DataVisualization

#### X/Twitter Thread
PUBLISHED: 2026-12-02T16:30:32.454Z

Tweet 1:
I needed to keep an eye on the token burn of my agents, so over the Thanksgiving break I added a heat map overlay to TNI, my "office" viewer for agents inspired by Oxygen Not Included.

Tweet 2:
Claude Code writes logs for every action on my machine, and each action carries its token counts. I assign the token counts from each reply to the next tool use the agent performs.

Tweet 3:
It's the overlay I've been using the most. I can spot an agent running hot and check on it right away rather than finding out after it burned through my weekly budget. https://juanjofuchs.com/blog/tni-overlays

### Thursday - Spend as power
DATE: 2026-12-03
TIME: 12:00
MEDIA: /assets/2026-12-01-tni-overlays-social-thursday.mp4
ALT: A colony with power cables along each floor and dollars-an-hour sockets under each machine, beneath a title band.

#### LinkedIn Post
PUBLISHED: 2026-12-03T17:02:12.195Z

Where is the money going? In Tokens Not Included, my colony viewer for Claude Code agents, the power overlay shows how much each machine draws in dollars per hour at API prices. Each floor is a repository, with a cable whose color follows how much spend passes through each part of it.

TNI prices every token the model is billed for, including cache reads, and assigns the cost of each reply to the next tool use the agent is performing, the same way heat does with tokens. For example, if an agent's reply reads server.py and then runs pytest, its cost is split evenly between those two machines. Or if the agent spent two turns thinking before doing the tool call, that cost gets added up to that machine.

Hovering over a socket shows each agent's share of the cost and a small chart of the last hour, so I can see which file is costing the most and which agent is behind it.

https://juanjofuchs.com/blog/tni-overlays

#AIAgents #ClaudeCode #DataVisualization

#### X/Twitter Thread
PUBLISHED: 2026-12-03T17:02:19.139Z

Tweet 1:
Where is the money going? The power overlay in my Claude Code colony viewer shows how much each machine draws in dollars per hour at API prices, with a cable along each repository floor.

Tweet 2:
A reply with no tool call, like an answer to me, gets charged to the agent's next call. That's usually where the agent acts on what it just said or thought.

Tweet 3:
Hovering over a socket shows each agent's share of the cost, so I can see which file is costing the most and which agent is behind it. https://juanjofuchs.com/blog/tni-overlays

### Friday - Run time
DATE: 2026-12-04
TIME: 12:00
MEDIA: /assets/2026-12-01-tni-overlays-social-friday.mp4
ALT: Run-time rings cover every machine, with small green ones and large orange and red ones on the commands floor.

#### LinkedIn Post
PUBLISHED: 2026-12-04T17:01:59.043Z

Where are the agents spending their time? In Tokens Not Included, my colony viewer for Claude Code agents, the run-time overlay puts a ring on each machine showing the aggregated run time over the last seven days. Each colored slice shows how much of that time was spent on slow runs versus fast runs.

In the clip, uv has a big red ring, about 0.2 hours this week, mostly from long runs. Compare it to a source file the agents read and edit, whose small green ring adds up to under a minute of quick calls. It makes sense for agents to spend a lot of time running scripts through python, npx and similar commands, so I'm looking for a command that doesn't make sense to run for so long.

I'm also exploring a way of understanding an agent's history by drawing each agent as a spacetime worm. I haven't yet been able to make it look nice, but if I figure it out, I'll show it in a later post.

https://juanjofuchs.com/blog/tni-overlays

#AIAgents #ClaudeCode #DataVisualization

#### X/Twitter Thread
PUBLISHED: 2026-12-04T17:02:04.143Z

Tweet 1:
Where are my Claude Code agents spending their time? Run-time rings show each machine's run time over seven days, sliced into slow runs versus fast runs.

Tweet 2:
It makes sense for agents to spend a lot of time running scripts through python and npx. I'm looking for a command that doesn't make sense to run for so long.

Tweet 3:
In the clip, uv has a big red ring, about 0.2 hours of mostly long runs, while a source file the agents edit adds up to under a minute of quick calls. https://juanjofuchs.com/blog/tni-overlays

---

## Newsletter
SUBJECT: Token heat and power cables in my agent colony
PREVIEW: How TNI's overlays show token use, spend, run time and commit activity, and how each is calculated.
MEDIA: /assets/2026-12-01-tni-overlays-hero.jpg
ALT: A busy colony with colored power cables along its floors and hourly spend labels beneath the machines.

With several agents running, where is the spend going, and which agent is burning the most tokens? Tokens Not Included, my colony viewer for Claude Code agents, only showed what was happening right now. I had to be watching to catch the agents doing something, and it didn't show tokens or spend. I've added overlays to see that data at a glance.

The idea comes from Oxygen Not Included, where you switch a layer to see one kind of data across the whole colony. All four overlays read Claude Code's session logs, where every reply from the model is saved with its token counts. A machine is a file or a command the agents work at.

Token heat shows how many new tokens each agent and machine used per minute over the last 15 minutes, from dim red to white-hot. It adds input, output and cache writes, and skips cache reads, since those reuse work the model already did. When a reply reads a file and runs a command, each machine gets half its tokens. It's the one I use most: I can spot an agent running hot even when it isn't one I'm working with.

The power overlay shows how much each machine draws in dollars an hour, at API prices. A machine turns yellow from $0.91 an hour and red from $4.23, and hovering over its socket shows which agent is behind the spend.

The run-time overlay puts a ring on each machine with its run time over the last seven days, split into slow and fast runs. I use it to catch a command that doesn't make sense to run for so long.

The git overlay shows eight hours of commits on each repository, lines added in green and removed in red, on one scale so I can compare repositories.

I'm still working on how to open source TNI, and I'm sharing these overlays to get feedback and more ideas. I'm also exploring drawing each agent as a spacetime worm, the shape its moments make when you stack them through time, to trace its behavior. If I can make it look good, it'll be a later post.

Read the full post: https://juanjofuchs.com/blog/tni-overlays

---

INSTRUCTIONS:
Post each campaign slot at 12:00 America/New_York on its listed date.
{% endcomment %}