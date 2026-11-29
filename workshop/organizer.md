---
title: For the organizer
parent: One-day workshop
nav_order: 4
---

# For the organizer

Notes for running this workshop: what to prepare, and what goes wrong most often.

## Two weeks before

- [ ] Book a room with **power sockets for every seat** (bring extension boards) and a projector.
- [ ] Send the [setup page](before.html) to all participants, with a deadline **3 days before** the workshop.
      Ask them to reply with a screenshot of the [setup check](before.html#s3-check-it-works) (`sky130A` + Xschem open).
- [ ] Find **1 helper per 10–15 participants**, and have them do the whole workshop once.
- [ ] If you plan to use **lab PCs**: ask the lab admin to install Docker Desktop and the tools image in advance.
      Installing needs admin rights, and WSL2 + virtualization must be on.

## One week before

- [ ] **Rehearse** the whole day on your own laptop, with the projector resolution (1920 × 1080 or lower).
- [ ] Pull the same image participants will get (`start_vnc` uses `hpretl/iic-osic-tools:latest`), so you
      rehearse with the same tool versions.
- [ ] Make **USB drives with the tools image** for people whose download failed (see below).
- [ ] Prepare a few intro slides: how a chip is made, what a PDK is, the flow (schematic → layout → DRC → LVS),
      digital vs analog.

## On the day

- [ ] **Help desk at 08:30** for anyone whose setup check failed.
- [ ] Big fonts on the projector: browser zoom (Ctrl +) on the tools desktop, larger terminal font.
- [ ] Do each step on the projector, then wait until most people reach the **checkpoint** before moving on.
      Point anyone behind to [Catch up](analog.html#catch-up-load-the-finished-files).
- [ ] Have the finished files ready on your machine, in case the site or the internet is down.

## Common problems

| Problem | Fix |
|---|---|
| Docker Desktop: "WSL needs updating" / "Virtualization not enabled" | `wsl --update` in an admin PowerShell; turn on virtualization in the BIOS |
| `start_vnc.bat` says port 80 is in use | `SET WEBSERVER_PORT=8080`, then `start_vnc.bat`, open `localhost:8080` |
| Xschem shows IHP parts, not sky130 | `.designinit` missing: [S2](before.html#s2-choose-the-sky130-pdk), then a **new** terminal |
| Paste doesn't work in the tools terminal | Ctrl + Shift + V; or open the site in Firefox inside the tools desktop |
| Right-drag zoom in KLayout doesn't work | browser mouse gestures (Vivaldi, Opera): turn them off, or use Chrome / Edge / Firefox |
| `librelane` gets "Killed" | not enough RAM for Docker: close other apps; 8 GB laptop is the minimum |
| Laptop with 4 GB RAM or no admin rights | pair with a neighbour |

## Offline copy of the tools image (USB)

{: .untested }
Not tried yet. Rehearse it on one Windows laptop before relying on it.

On a computer that already has the image, save it to a file. Most participants have Windows laptops with Intel/AMD
(`amd64`) processors. On an **Apple-silicon Mac**, pull and save the `amd64` version explicitly:

    docker pull --platform linux/amd64 hpretl/iic-osic-tools:latest
    docker save --platform linux/amd64 -o iic-osic-tools-amd64.tar hpretl/iic-osic-tools:latest

(On an Intel/AMD Windows or Linux PC, `docker save -o iic-osic-tools-amd64.tar hpretl/iic-osic-tools:latest` is enough.)

Copy the `.tar` to USB drives (exFAT format, so files over 4 GB fit). On a participant's laptop, with Docker Desktop
running, in PowerShell or Terminal:

    docker load -i iic-osic-tools-amd64.tar

Then `start_vnc.bat` / `./start_vnc.sh` starts it without downloading.

## Timing notes

The [schedule](./#schedule) has about 30 minutes of slack, spread over the analog sessions. If you run late:
make A6 (post-layout) a 10-minute demo only, and shorten B7. Do not cut Part B: seeing a full digital layout come
out in a minute is the highlight for most people.
