---
title: "3. Dig deeper: tools on your laptop"
parent: One-hour workshop
grand_parent: Open Source Chip Design flow
nav_order: 3
---

# Dig deeper: all the chip tools on your own laptop

After the workshop, install the full set of tools on your own laptop (Windows, macOS or Linux).
Then you can run the digital flow yourself ([4](digital.html)), look at your layout in KLayout, and design analog circuits ([5](analog.html)).

Do this **at home, with good internet**. It takes 1–2 hours, mostly waiting for the download
(about 4 GB, about 17 GB on disk once installed).

At the end you have a Linux desktop with all chip tools, open in your web browser.

{: .why }
**Why Docker?** The tools are made for Linux. Docker runs a small Linux computer inside your computer, with every
tool and the sky130 PDK already installed and tested together. Everyone gets exactly the same tools, on Windows,
Mac or Linux.

Jump to your computer: [Windows](#windows) · [macOS](#macos) · [Linux](#linux) · then [all computers](#all-computers-set-sky130-and-check).

---

## Windows

### W1: Check your laptop

1. Press **Ctrl + Shift + Esc** (Task Manager) → **Performance** → **CPU**. Find **Virtualization: Enabled**.
2. Press **Win + R**, type `winver`, Enter. You need Windows 10 version **21H2** (build 19044) or newer, or Windows 11.
3. In File Explorer → **This PC**, check that C: has **25 GB free**.

{: .fail }
**Virtualization: Disabled?** Restart, enter the BIOS (usually F2, F10, Del or Esc at start-up), find
"Intel VT-x", "Intel Virtualization Technology" or "AMD SVM", set it to **Enabled**, save and restart.
Search "*your laptop model* enable virtualization" if you can't find it.

### W2: Run the installer

Click Start, type **PowerShell**, right-click **Windows PowerShell** → **Run as administrator**. Then paste:

    powershell -c "irm https://osic.tools/install.ps1 | iex"

What it does: the official IIC-OSIC-TOOLS installer. It installs Git, WSL2 (Linux inside Windows) and a container
engine, then downloads the start scripts. It asks before each step: answer `y`.
**Choose Docker Desktop** when it asks which engine.

You should see: it finishes and asks to restart. **Restart.**

{: .why }
Remember the folder where it put `iic-osic-tools` (it asks you). You need it in W4.

{: .fail }
If the installer does not work for you, do the same by hand: [Setup on Windows](../setup/windows.html), Steps 1–3.

### W3: Start Docker Desktop

Start menu → **Docker Desktop**. Accept the terms, **skip** the sign-in.
Wait until the bottom-left says **Engine running** (green).

### W4: Start the tools

Open the `iic-osic-tools` folder in File Explorer and **double-click `start_vnc.bat`**.

What it does: the first time, downloads the tools image (about 4 GB, this is the long wait), then starts it.
Don't close the black window while it downloads.

Your design files are in `C:\Users\<your name>\eda\designs` on Windows = `/foss/designs` inside the tools.

{: .fail }
**"port is already allocated" or the page doesn't open:** another program uses port 80. In a Command Prompt
in the `iic-osic-tools` folder:
`SET WEBSERVER_PORT=8080` then `start_vnc.bat`, and use `http://localhost:8080/?password=abc123` below.

### W5: Open the tools desktop

Open in Chrome, Edge or Firefox: <http://localhost/?password=abc123>

You should see: a Linux desktop inside the browser tab. Go to [all computers](#all-computers-set-sky130-and-check).

---

## macOS

Follow [Setup on a Mac](../setup/mac.html), **Steps 1–5** (Homebrew, Docker Desktop, start scripts, start, open in browser).
Works on Apple silicon (M1–M4) and Intel Macs. Then go to [all computers](#all-computers-set-sky130-and-check).

---

## Linux

Follow [Setup on Linux](../setup/linux.html), **Steps 1–3**, then open <http://localhost/?password=abc123>.
Or use the official one-line installer: `curl -fsSL https://osic.tools/install.sh | bash`.
Then go to [all computers](#all-computers-set-sky130-and-check).

---

## All computers: set sky130 and check

Everything from here happens **inside the browser desktop**, so it is the same on Windows, Mac and Linux.

### S1: Open a terminal in the tools desktop

Click the **Terminal** icon in the bottom bar of the browser desktop (or Applications → Terminal Emulator).

{: .why }
**Copy and paste tip.** Copying from your own browser into the tools desktop does not always work (it depends on
the browser). The easy way: open **Firefox inside the tools desktop** (type `firefox &` in its terminal) and open this site there: `codholic.github.io/open-chip-flow`.
Then copy and paste stays inside the tools desktop.
Otherwise, use the small arrow on the left edge of the browser tab → **Clipboard** box: paste there first, then into the terminal.

### S2: Choose the sky130 PDK

The tools start with a different PDK (IHP) by default. Copy this whole block into the terminal and press Enter:

    cat > /foss/designs/.designinit << 'EOF'
    export PDK=sky130A
    export PDKPATH=$PDK_ROOT/$PDK
    export STD_CELL_LIBRARY=sky130_fd_sc_hd
    export SPICE_USERINIT_DIR=$PDKPATH/libs.tech/ngspice
    export KLAYOUT_PATH=$PDKPATH/libs.tech/klayout
    EOF

What it does: writes the file `.designinit` in your designs folder. Every new terminal reads it, so all tools use sky130.

{: .why }
Paste into the browser terminal with **Ctrl + Shift + V** (or right-click → Paste). Plain Ctrl + V does not work in a Linux terminal.

### S3: Check it works

**Close the terminal and open a new one** (so it reads `.designinit`), then:

    echo $PDK

You should see: `sky130A`

    xschem &

You should see: the Xschem window opens. Close it.

    klayout &

You should see: the KLayout window opens. Close it.

    librelane --version

You should see: `LibreLane v3...`

**All four worked? Your tools are ready.** Next: [4. The counter on your laptop](digital.html). 🎉

{: .fail }
Something failed? Note the exact error message (take a screenshot) and see the [Problems](../problems.html) page or the full setup pages: [Windows](../setup/windows.html), [Mac](../setup/mac.html), [Linux](../setup/linux.html).

## Stop and start again

- **Stop:** close the browser tab. Then quit Docker Desktop (Windows: right-click the whale in the taskbar → Quit;
  Mac: whale in the menu bar → Quit). Your files in `eda/designs` stay.
- **Start again** (e.g. the next day): start Docker Desktop, wait for "Engine running", run
  `start_vnc.bat` (Windows) or `./start_vnc.sh` (Mac/Linux) again, open the link. The second time it starts in seconds.
