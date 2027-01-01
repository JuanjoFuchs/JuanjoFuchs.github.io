---
layout: post
title: "I Hacked My Old Kindle"
description: "How I turned a 2011 Kindle Touch into a remote for my thermostats and lights, with instructions for your own agent and the mistakes to skip."
date: 2026-12-29 09:00:00 -0500
categories: hardware
tags: [ai-agents, kindle, e-ink, smart-home, diy]
author: JuanjoFuchs
permalink: /blog/old-kindle
image: /assets/2026-12-29-kindle-remote-hero.jpg
---

![An old Kindle Touch showing on and off buttons for lights and temperature and fan buttons for thermostats.](/assets/2026-12-29-kindle-remote-hero.jpg)

My old Kindle was sitting in a drawer, not being used, not even charged for many years. Now it's a remote control for my home, I walk up to it and change the temperature or turn the lights on and off with a tap.

My AI agents wrote the code, and code now costs basically zero, so I'm not sharing it. I'm sharing the instructions, so you can hand them to your own agent, and the places where we struggled and my agents needed my feedback, so you can learn from our mistakes.

## What you can do with an old Kindle

Other folks have been repurposing their Kindles for a while. Marianne Feng turned a Kindle Touch, the same model as mine, into [a live display of bus times](https://www.mariannefeng.com/portfolio/kindle/). There's also [a weather display](https://hackaday.com/2025/02/27/shelved-kindle-gets-new-life-as-weather-display/) made from a shelved Kindle, and [a clock that tells the time with book quotes](https://blog.the-ebook-reader.com/2018/08/11/how-to-make-a-literary-clock-from-an-old-kindle-video/), a new one every minute.

In April Amazon announced that, starting May 20, 2026, [Kindles from 2012 or earlier can't buy, borrow or download books](https://techcrunch.com/2026/04/08/amazon-to-end-support-for-older-kindle-devices-2012/) from the Kindle Store. The books already on them still open. Mine is a Kindle Touch from 2011, and it's [on the list](https://9to5mac.com/2026/04/08/amazon-says-these-13-kindle-devices-wont-be-able-to-download-books-soon/).

The bus times, the weather and the clock show you information. My Kindle also has a touch screen, so I wanted to interact with it, and what better than to control the electronics in the house. If yours has a touch screen too, you can give it buttons for whatever you'd like to change at home. I have smart thermostats and smart lights, and if you do too, you can control them with this.

## Decide what you want one tap to do

I wanted this for the thermostats, more than for the lights. To change the temperature I needed to go get my cell phone, which I don't always keep on me and isn't always in the same place. I wanted a remote control that was somewhere central, always in the same place and easy to find, and ideally controlled by my kids as well.

My first mistake was that I just wanted to hack the Kindle, and I didn't give my agents the goal. I even asked about writing our own system software for the Kindle, so they researched that, and I didn't need it.

Then I told them what I wanted it for: a touch screen that's always visible, where one touch changes something at home. It turns a light on or off, or sets a thermostat to a temperature that's already defined, and that's it. I left out dimming, colors and one tap doing several things. Before your agent starts researching, tell it what each tap should do and what you don't need.

## How to build one with your own agent

You need an old Kindle that has a jailbreak and a touch screen, smart lights or a smart thermostat, a computer at home that's always on, and an AI coding agent. These are the instructions I'd give the agent today:

1. **Copy your books off the Kindle.** Don't factory reset it or deregister it at any point, because if it's from 2012 or earlier [you can't register it again](https://techcrunch.com/2026/04/08/amazon-to-end-support-for-older-kindle-devices-2012/).
2. **Jailbreak it.** That's what lets it run your own software, and the steps depend on the model and its firmware version. The [Kindle Modding Wiki](https://kindlemodding.org/) has a wizard that picks the jailbreak for yours, and [this MobileRead thread](https://www.mobileread.com/forums/showthread.php?t=186645) covers the Kindle Touch on firmware 5.0.x to 5.4.4.2.
3. **Give your agent a way in.** The same thread has USBNetwork, which opens a remote shell over USB or Wi-Fi, so your agent can run commands on the Kindle from your computer.
4. **Back up its full storage** before you change anything else on it.
5. **Connect your home to a server.** That's the computer you leave on, and I used the one I already had. [Home Assistant](https://www.home-assistant.io/) connects the lights. Google's Device Access program lets you control your own Nest thermostats for [a one-time fee of US$5](https://developers.google.com/nest/device-access/get-started).
6. **Have the server draw the screen as one picture,** with all the buttons in it. That picture is the panel.
7. **Have the Kindle show the panel and send back each tap.** Mine uses [FBInk](https://github.com/NiLuJe/FBInk) to put the picture on the e-ink screen. For each tap, the Kindle only sends where you touched, and the server works out which button that was and does the action. Then the Kindle gets a new picture.
8. **Convert the taps** from the numbers the touch screen reports to pixels on the panel.
9. **Turn off Amazon's home screen** and have the Kindle open the panel when it starts.
10. **Add an offline state** for anything the server can't reach.
11. **Put it to sleep when nobody is using it,** with the Wi-Fi off and taps ignored until you press the home button.

![A tap on the Kindle goes to the home server, which changes a light or thermostat and sends back a new picture.](/assets/2026-12-29-kindle-remote-tap.png)

This setup is close to what I did for [my fridge calendar](https://juanjofuchs.com/blog/fridge-screen), where a server at home also draws the picture. The Kindle doesn't hold the passwords for the lights or the thermostats, those stay on the server. And when you want a new button, your agent adds it on the server.

## Test it with your finger on the real Kindle

The first time I tried the panel I could see it on the screen, but my touches were going to the Kindle's home screen. Amazon's software was still running underneath. I asked my agents to remove everything Kindle specific, so it would be just our software. Now Amazon's home screen is off and the Kindle opens the panel when it starts.

My agents had tested the buttons by sending simulated taps to the server and those worked, then I used my finger on the Kindle and it missed every button. The touch screen reports positions from 0 to 4095, and the panel was reading them as pixels. Once your agent converts the taps to pixels, try every button with your own finger before you call it done.

## How the buttons changed with my feedback

The buttons took the most rounds. I sketched the thermostat ones myself, with plus and minus numbers on them. I drew them with the pen on the canvas of [Command Bridge](https://github.com/JuanjoFuchs/command-bridge), the tool I built to talk to my agents by voice, and they read the drawing and built the buttons from it. This is my sketch, redrawn by one of my agents:

![My sketch redrawn, a thermostat box with four buttons that say minus 4, minus 2, plus 2 and plus 4.](/assets/2026-12-29-kindle-remote-buttons-sketch.png)

With those I'd have to do the math on each tap, so I asked for the buttons to display the target temperature. Ask your agent to put the result of the tap on the button.

![A thermostat box with the current setting in the middle and four buttons that show the temperature each one sets.](/assets/2026-12-29-kindle-remote-buttons-temperature.png)

I also wanted buttons for the thermostat fans. They started as a separate strip of boxes and I didn't like it, I wanted the fans to be part of the thermostat boxes. Now each thermostat is one box, with the temperature on top and the fan right below it. The fan buttons follow the same grid as the temperature ones, and they add time or stop the fan.

![A thermostat box with the temperature buttons on top and a row of fan buttons below, to stop it or add time.](/assets/2026-12-29-kindle-remote-buttons-fan.png)

Each thermostat also has a switch between Heat and Cool. I asked for it to be drawn like a light switch, with the mode that's on filled in black. Both modes start at a safe temperature, so a tap on Heat or Cool doesn't start the heat or the air conditioning at whatever number was left from before.

![Two thermostat boxes with a switch like a light switch, one with Heat filled in black and one with Cool.](/assets/2026-12-29-kindle-remote-buttons-heat-cool.png)

## Show when it's asleep and when a light is offline

With the screen awake and Wi-Fi on, the battery lost about 3% an hour. So I chose to have the Kindle go to sleep after two minutes, that makes the battery live longer. Once it's asleep you have to press the home button to wake it up and redraw the screen, and then you can tap. The picture stays on the screen while it sleeps, so it would look ready when it isn't, and I asked for a message on top that says since when it's been asleep and tells you to press home.

![The top of the Kindle's screen while it sleeps, with a black band that says press home to wake.](/assets/2026-12-29-kindle-remote-state-asleep.png)

The panel also has to show when it can't reach a light, like when somebody turns a smart light off at the wall switch. It was showing a gray question mark for that, which didn't tell me what was wrong, so I asked for an offline state and now the light says OFFLINE in a dashed box.

![The same light button twice, gray with a question mark before, and a dashed box that says OFFLINE now.](/assets/2026-12-29-kindle-remote-state-offline.png)

## Getting new buttons the same afternoon

When the Kindle was finally running, I just wanted to use it for a while. It's been great, it's there and I can change the temperature without having to go find my phone. And my wife does it as well.

Then came a very warm Christmas Eve. The windows were open and I wasn't going to run the heat or the AC like that, so I ran the fans, which I usually do when it's hot but not too hot. The Kindle didn't have fan buttons yet. I asked for them at 2:27 PM, and by 3:50 PM they were on the screen.

That time includes four rounds of feedback. Pretty cool for a Kindle that was in a drawer.

## What's next

After using it for a while, I've realized that I want to be able to do several taps in a row. If I do three taps in two or three seconds, I'd like them to be grouped, sent together and all executed before the screen is redrawn.

I'd also like to make the screen more honest. Right now, when I press the home button, it takes like 15 seconds to redraw, while it goes back to the server and gathers all the statuses. I'd like it to show that it's loading while that happens.

{% comment %}
KIT_SENT: 2026-12-29T19:10:56Z
## Social Campaign
CAMPAIGN: kindle-remote_20261229
TIMEZONE: America/New_York

### Tuesday - Out of the drawer
DATE: 2026-12-29
TIME: 12:00
MEDIA: /assets/2026-12-29-kindle-remote-card-tue.jpg
ALT: An old Kindle Touch showing on and off buttons for lights and temperature and fan buttons for thermostats.

#### LinkedIn Post
PUBLISHED: 2026-12-29T19:05:32.239Z
My old Kindle was sitting in a drawer, not being used, not even charged for many years. Now it's a remote control for my home, I walk up to it and change the temperature or turn the lights on and off with a tap.

I have smart thermostats and smart lights, but to change the temperature I needed to go get my cell phone, which I don't always keep on me and isn't always in the same place. I wanted a remote control that was somewhere central, always in the same place and easy to find, and ideally controlled by my kids as well. My Kindle is from 2011 and it has a touch screen, so my AI agents turned it into that remote.

It's been great, it's there and I can change the temperature without having to go find my phone. And my wife does it as well.

If you have an old Kindle in a drawer, I wrote down the instructions so you can hand them to your own agent, and the places where we struggled, so you can learn from our mistakes.

I Hacked My Old Kindle
https://juanjofuchs.com/blog/old-kindle

#Kindle #SmartHome #EInk #DIY

#### X/Twitter Thread
PUBLISHED: 2026-12-29T19:05:34.092Z
Tweet 1:
My old Kindle was sitting in a drawer, not being used, not even charged for many years. Now it's a remote control for my home, I walk up to it and change the temperature or turn the lights on and off with a tap.

Tweet 2:
To change the temperature at home I needed to go get my cell phone, which isn't always in the same place. Now I change it on an old Kindle that's always in the same place, and my wife does it as well.

Tweet 3:
If you have an old Kindle with a touch screen and smart lights or a smart thermostat, you can turn it into a remote control. These are the instructions to hand to your own AI agent. https://juanjofuchs.com/blog/old-kindle

### Wednesday - I didn't give them the goal
DATE: 2026-12-30
TIME: 12:00
MEDIA: /assets/2026-12-29-kindle-remote-tap.png
ALT: A tap on the Kindle goes to the home server, which changes a light or thermostat and sends back a new picture.

#### LinkedIn Post
PUBLISHED: 2026-12-30T17:01:43.165Z

I asked my AI agents to help me hack an old Kindle I had in a drawer, and I didn't tell them what I wanted it for. I even asked about writing our own system software for it, so they researched that, and I didn't need it.

I wanted to change the temperature at home without having to go find my phone. So I gave them the goal: a touch screen that's always visible, where one touch changes something at home. It turns a light on or off, or sets a thermostat to a temperature that's already defined, and that's it. I left out dimming, colors and one tap doing several things.

Now that old Kindle is a remote control for my home, I walk up to it and change the temperature or turn the lights on and off with a tap.

Before your agent starts researching, tell it what you want it for and what you don't need.

I Hacked My Old Kindle
https://juanjofuchs.com/blog/old-kindle

#Kindle #SmartHome #HomeAssistant #AIAgents

#### X/Twitter Thread
PUBLISHED: 2026-12-30T17:01:45.238Z

Tweet 1:
I asked my AI agents to help me hack an old Kindle, and I didn't tell them I wanted a remote control for my home. I even asked about writing our own system software for it, so they researched that, and I didn't need it.

Tweet 2:
What I wanted from my old Kindle was a touch screen that's always visible, where one touch turns a light on or off or sets the thermostat. I left out dimming, colors and one tap doing several things.

Tweet 3:
My AI agents turned my old Kindle into a remote control for my home, once I gave them the goal. Before your agent starts researching, tell it what you want and what you don't need. https://juanjofuchs.com/blog/old-kindle

### Thursday - From my sketch to the fan buttons
DATE: 2026-12-31
TIME: 12:00
MEDIA: /assets/2026-12-29-kindle-remote-card-thu.jpg
ALT: Close-up of the Kindle's thermostat boxes, with temperature buttons, a Heat and Cool switch and fan buttons.

#### LinkedIn Post
PUBLISHED: 2026-12-31T17:02:00.690Z

I turned my old Kindle into a touch remote for the thermostats at home, and when I want to change its buttons, I draw them or just ask my AI agents.

I sketched the first thermostat buttons myself. I drew them with the pen on the canvas of Command Bridge, the tool I built to talk to my agents by voice, and they read the drawing and built the buttons from it.

My sketch had plus and minus numbers on the buttons, like plus 2 and minus 2. With those I'd have to do the math on each tap, so I asked for the buttons to display the target temperature. Now each button says the temperature it sets.

Then came a very warm Christmas Eve. The windows were open and I wasn't going to run the heat or the AC like that, so I ran the fans, and the Kindle didn't have fan buttons yet. I asked for them at 2:27 PM, and by 3:50 PM they were on the screen.

That time includes four rounds of my feedback on the fan buttons. Pretty cool for a Kindle that was in a drawer.

I Hacked My Old Kindle
https://juanjofuchs.com/blog/old-kindle

#Kindle #SmartHome #UX #AIAgents

#### X/Twitter Thread
PUBLISHED: 2026-12-31T17:02:02.349Z

Tweet 1:
I turned my old Kindle into a remote for the thermostats at home. I drew the buttons with a pen on the canvas I share with my AI agents, and they read the drawing and built the buttons from it.

Tweet 2:
I sketched the thermostat buttons for my Kindle remote with plus and minus numbers on them. With those I'd have to do the math on each tap, so I asked for the buttons to display the target temperature.

Tweet 3:
On a very warm Christmas Eve I ran the fans at home, and the Kindle I use as a remote didn't have fan buttons yet. I asked my AI agents for them at 2:27 PM, and by 3:50 PM they were on the screen. https://juanjofuchs.com/blog/old-kindle

### Friday - A screen that tells me the truth
DATE: 2027-01-01
TIME: 12:00
MEDIA: /assets/2026-12-29-kindle-remote-card-fri.jpg
ALT: The Kindle asleep, with a band that says press home to wake and a dashed box marking a light as offline.

#### LinkedIn Post
PUBLISHED: 2027-01-01T17:01:42.457Z

I turned my old Kindle into a remote control for the lights and thermostats at home, so I don't have to go find my phone. When it's asleep the buttons are still on the screen, so it would look ready when it isn't.

It runs on battery, and with the screen awake and Wi-Fi on it lost about 3% an hour. So I chose to have it go to sleep after two minutes, that makes the battery live longer. And I asked for a message on top that says since when it's been asleep and tells you to press the home button. That wakes it up, and then you can tap.

It also has to show when it can't reach a light, like when somebody turns a smart light off at the wall switch. It was showing a gray question mark for that, which didn't tell me what was wrong, so now the light says OFFLINE in a dashed box.

I'd like to make the screen more honest. Right now, when I press the home button, it takes like 15 seconds to redraw, while it goes back to my server at home and gathers all the statuses. Next I want it to show that it's loading while that happens.

I Hacked My Old Kindle
https://juanjofuchs.com/blog/old-kindle

#Kindle #SmartHome #EInk #AIAgents

#### X/Twitter Thread
PUBLISHED: 2027-01-01T17:01:44.402Z

Tweet 1:
I use an old Kindle as a remote control for my home, and it sleeps after two minutes to save battery. The picture stays on the screen, so I asked for a message on top that says it's asleep and to press home to wake it up.

Tweet 2:
When the old Kindle I use as a remote couldn't reach a light, it was showing a gray question mark, which didn't tell me what was wrong. So I asked for an offline state and now the light says OFFLINE in a dashed box.

Tweet 3:
When I press the home button on the old Kindle I use as a remote, it takes like 15 seconds to redraw, while it goes back to my server and gathers all the statuses. Next I want it to show that it's loading while that happens. https://juanjofuchs.com/blog/old-kindle

---

## Newsletter
SUBJECT: I found a job for the Kindle in my drawer
PREVIEW: It changes the temperature and turns the lights on and off, and I don't have to go find my phone.
MEDIA: /assets/2026-12-29-kindle-remote-hero.jpg
ALT: An old Kindle Touch showing on and off buttons for lights and temperature and fan buttons for thermostats.

My old Kindle was sitting in a drawer, not being used, not even charged for many years. Now it's a remote control for my home, I walk up to it and change the temperature or turn the lights on and off with a tap.

I wanted this for the thermostats, more than for the lights. To change the temperature I needed to go get my cell phone, which I don't always keep on me and isn't always in the same place. I wanted a remote control that was somewhere central, always in the same place and easy to find. I have smart thermostats and smart lights, and if you do too, you can control them with this.

My first mistake was that I just wanted to hack the Kindle, and I didn't give my AI agents the goal. I even asked about writing our own system software for the Kindle, so they researched that, and I didn't need it. Then I told them what I wanted it for: a touch screen that's always visible, where one touch changes something at home.

A server at home draws the screen as one picture, and the Kindle shows it and sends back each tap. My agents had tested the buttons by sending simulated taps to the server and those worked, then I used my finger on the Kindle and it missed every button. The touch screen reports positions from 0 to 4095, and the panel was reading them as pixels.

The buttons took the most rounds. I sketched the thermostat ones myself, with plus and minus numbers on them. With those I'd have to do the math on each tap, so I asked for the buttons to display the target temperature.

Then came a very warm Christmas Eve. The windows were open and I wasn't going to run the heat or the AC like that, so I ran the fans. The Kindle didn't have fan buttons yet. I asked for them at 2:27 PM, and by 3:50 PM they were on the screen, and that time includes four rounds of feedback.

My AI agents wrote the code, and code now costs basically zero, so I'm not sharing it. I'm sharing the instructions, so you can hand them to your own agent, and the places where we struggled and my agents needed my feedback, so you can learn from our mistakes.

Read the full post: https://juanjofuchs.com/blog/old-kindle

---

INSTRUCTIONS:
Post each campaign slot at 12:00 America/New_York on its listed date.
{% endcomment %}