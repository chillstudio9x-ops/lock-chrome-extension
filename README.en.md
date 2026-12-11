<div align="center">

<img src="docs/images/en/marquee.png" alt="Lock Chrome — password-lock your browser" width="100%">

# 🔒 Lock Chrome

**Password-lock Chrome every time it starts. Blocks incognito too. Emails you when someone types the wrong password.**

![Free](https://img.shields.io/badge/price-free%20forever-2ea44f?style=for-the-badge)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Languages](https://img.shields.io/badge/languages-English%20%2F%20Vietnamese-8a63d2?style=for-the-badge)
![No ads](https://img.shields.io/badge/ads-0-lightgrey?style=for-the-badge)

[Tiếng Việt](README.md) · **English**

[⬇️ Install](#install) · [✨ Features](#features) · [📧 Email alerts](#email-alerts) · [☕ Support the author](#support)

</div>

---

## 😬 Has this ever happened to you?

You get up to grab a glass of water. The laptop stays open. So does Chrome.

Inside Chrome: **Gmail, Facebook, WhatsApp Web, your online banking, your company's Google Drive**, and dozens of saved passwords. Anyone who sits down can read all of it. No password required.

A curious coworker. A kid borrowing the laptop for a game. A shared office PC, a dorm room, a café.

**Lock Chrome puts a lock right on the browser's front door.** Chrome restarts: locked. You walk away: locked. Someone tries to get in with the wrong password: you get an email, and the person at the keyboard never sees a thing.

---

## 📸 See it in action

<table>
<tr>
<td width="50%"><img src="docs/images/en/shot-1.png" alt="Lock screen"><br><b>Lock screen</b>: unlock and every tab goes right back where it was.</td>
<td width="50%"><img src="docs/images/en/shot-2.png" alt="Blocks incognito"><br><b>Blocks incognito too</b>: the back door most browser lockers forget.</td>
</tr>
<tr>
<td width="50%"><img src="docs/images/en/shot-3.png" alt="Email alerts"><br><b>Email alerts</b>: someone tries to get in, you know right away, with time, IP and device.</td>
<td width="50%"><img src="docs/images/en/shot-4.png" alt="10-second setup"><br><b>Done in 10 seconds</b>: pick a password, keep the recovery code, finished.</td>
</tr>
<tr>
<td colspan="2"><img src="docs/images/en/shot-5.png" alt="Your data stays on your machine"><br><b>100% on your machine</b>: no account, no sign-in, no server of ours anywhere.</td>
</tr>
</table>

---

<a id="features"></a>

## ✨ Features

### 🔐 A lock that actually holds
- **Locks automatically every time Chrome restarts.** Lock instantly from the popup or with `Ctrl + Shift + L`.
- **Locks when you walk away** (after 15 idle minutes by default, adjustable).
- **Blocks at the network layer** with `declarativeNetRequest`: while locked, no page loads at all.
- **Closes every incognito tab and window** while locked. `Ctrl + Shift + N` won't save anyone.
- After unlocking, **every tab returns to its exact URL**. Nothing you were reading gets lost.

### 🕵️ Know who tried to get in
- **Silent email alerts** after the number of wrong attempts you choose: time, attempt count, public IP, device.
- **Duress password**: forced to unlock? Type this one. Chrome unlocks as usual, but the alarm email is already on its way.
- **Alert when the extension is uninstalled.**
- Too many wrong guesses means waiting: 30 seconds → 1 → 5 → 15 → 30 minutes.
- A log of the last 20 events.

### 🛟 Never lock yourself out
- **One-time recovery code** in case you forget the password.
- Optional password hint, shown only when you ask for it.
- Strength meter when choosing a new password.

### 💚 Respects you
- **Your password is never stored.** Only a PBKDF2-HMAC-SHA256 verifier, 250,000 rounds, with a random salt unique to your machine.
- **No access to the sites you browse.** It never reads page content, history, bookmarks or cookies.
- No account, no sign-in, no tracking, no ads.
- **English / Vietnamese**, following your browser's language.

---

<a id="install"></a>

## ⬇️ Install in one minute

> 🛍️ **Coming soon to the Chrome Web Store.** Until then, install it from the release in four steps:

1. Download [**the latest release zip**](https://github.com/chillstudio9x-ops/lock-chrome-extension/releases/latest) from the *Assets* section and unzip it to a folder.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right) → click **Load unpacked** → pick the unzipped folder (the one containing `manifest.json`).
4. The setup page opens by itself. Choose a password and **keep the recovery code somewhere safe**.

**Required:** turn on **Allow in Incognito** (`chrome://extensions` → **Details** on Lock Chrome). Without it, anyone can slip past the lock with a single shortcut, so the setup page reminds you and links straight to the switch.

---

<a id="email-alerts"></a>

## 📧 Turn on email alerts

Alerts are sent from **your own Gmail**, through a Google Apps Script that you create and own. No middleman server, nobody else can read them.

Go to **Settings → Security alerts** and follow the built-in six-step guide. It's written for people who don't do IT, and no step involves editing code:

1. Click **Copy code**. The extension generates a secret token and puts it in the code for you.
2. Click **Open Google Apps Script**.
3. Delete what's there, paste the code, press `Ctrl + S`.
4. Click **▶ Run** and grant Google's permissions (the settings page shows a picture of every click). If a "Test email" lands in your inbox, it worked.
5. **Deploy → New deployment → Web app**, set *Who has access* to **Anyone**.
6. Copy the **Web app URL** into the **Alert address** box. The extension checks it immediately and tells you whether it's right.

Alerts **never include** the password that was typed or the pages you have open.

<details>
<summary><b>Send test works, but real alerts never arrive?</b></summary>

<br>

Two usual causes:

1. **"Send alert emails" isn't ticked.** The **Send test** button ignores that box; real alerts don't.
2. **The cooldown between alerts is still running** (30 minutes by default, under *Advanced*). Saving the email settings again clears it.

Open **Activity** in settings: the line `Email alert · SKIPPED — …` tells you exactly why. The **Test a real alert** button follows the same path as a real alert and stops right where it breaks.

</details>

---

<a id="support"></a>

## ☕ Buy the author a coffee

<div align="center">

**Lock Chrome is free, and it will always be free.**
No ads. No paid tier. No data collected to sell. No feature hidden behind a "Pro" button.

</div>

Behind this small extension are a lot of late nights: hunting down every escape route other lockers miss (incognito, shortcuts, tabs that don't even have a URL yet), writing **more than 150 automated tests** for the lock engine, and rewriting the email guide again and again until people who don't do IT could get it working.

If Lock Chrome ever let you step away from your desk without worrying, kept a message private, or caught a curious coworker red-handed, **a coffee is the best thank-you there is**. Every bit of support buys time to fix bugs, ship new features and keep the extension free for everyone.

<table align="center">
<tr>
<td align="center" width="50%">
<b>🌍 Buy Me a Coffee</b><br>
<sub>Visa, Mastercard, PayPal, works anywhere</sub><br><br>
<a href="https://www.buymeacoffee.com/chillspace9"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy Me a Coffee"></a>
<br><br>
<sub>☕ 1 coffee = one evening of bug fixing<br>🍕 1 pizza = one new feature<br>💚 Everything helps, even a ⭐ on this repo</sub>
</td>
<td align="center" width="50%">
<b>📱 MoMo / Vietnamese banks</b><br>
<sub>Scan with MoMo or any Vietnamese banking app (VietQR · Napas 247)</sub><br><br>
<img src="icons/momo-qr.png" alt="MoMo QR code — DUONG MINH PHUC" width="220">
</td>
</tr>
</table>

<div align="center">

**Can't chip in right now?** No problem at all. Hit ⭐ **Star** on this repo, or tell a friend who always leaves their laptop open. That helps a lot too.

<sub>Support or not, the extension works exactly the same.</sub>

</div>

---

## ⚠️ Honest about the limits

Lock Chrome is **a barrier against curious people**, not a safe. Someone technical with access to the machine can still get past it, for example by:

- Starting Chrome with `--disable-extensions`.
- Using another Chrome profile, guest mode, or another browser.
- Reading the Chrome profile folder straight off the disk.

For real protection: set a Windows account password, use the screen lock and turn on BitLocker. Lock Chrome adds to those layers, it doesn't replace them.

<details>
<summary><b>What permissions does it ask for, and why?</b></summary>

<br>

Since 1.1, Lock Chrome **does not ask for access to all websites**. The lock uses the `block` action of `declarativeNetRequest`, which needs no site access at all, and moves tabs to the lock screen with the `tabs` API.

| Permission | What for |
|---|---|
| `declarativeNetRequest` | Stop every page from loading while locked |
| `tabs` | Move tabs to the lock screen, restore their exact URLs after unlocking, close incognito tabs |
| `storage` | Keep settings and the password verifier on your machine |
| `idle` | Lock when you walk away |
| `alarms` | Retry queued alert emails when the network comes back |
| `script.google.com`, `script.googleusercontent.com` | Send alert emails through **your own** Apps Script |
| `api.ipify.org` | Look up your public IP for the alert email |

The extension does **not** read page content, runs **no** content scripts, and sends **no** URLs anywhere. The source is right here for you to check.

</details>

<details>
<summary><b>The <code>Ctrl + Shift + L</code> shortcut does nothing?</b></summary>

<br>

1. **Another extension took it.** Go to Settings → *Automatic locking* → *Quick lock shortcut*. If it says "not assigned", click **Change shortcut**.
2. **You're on a `chrome://` tab.** Chrome doesn't run extension shortcuts there. Click on a normal web page and try again.
3. **You just reloaded the unpacked extension.** Check `chrome://extensions/shortcuts`.

</details>

---

## 🛠️ For developers

<details>
<summary><b>Tests, packaging, source layout</b></summary>

<br>

**Run the tests** (Node 18+, nothing to install):

```bash
node test/lock-engine.test.mjs    # 154 lock-engine checks, mocked chrome.*
node test/i18n.test.mjs           # 16 checks on the language tables and _locales
```

**Package for the Chrome Web Store:**

```bash
node pack.mjs                     # -> lock-chrome-<version>.zip
```

Don't zip the folder by hand: Chrome's generated `_metadata/` folder would end up in the package and the store rejects it. `pack.mjs` uses an allow-list and catches the usual mistakes up front.

**Source layout:**

```text
manifest.json
pack.mjs                  builds the .zip for the Chrome Web Store
rules/lock.json           DNR rule that blocks navigation while locked
_locales/en, _locales/vi  name, summary, tooltip in the browser's language
src/background.js         service worker, the single source of truth for lock state
src/lib/crypto.js         PBKDF2, constant-time compare, recovery codes
src/lib/store.js          storage.local (persistent) + storage.session (per session)
src/lib/alert.js          silent email alerts, cooldown, retry queue
src/lib/i18n.js           EN/VI string tables for the UI
src/lock.*                lock screen
src/setup.*               first-run setup
src/options.*             settings, behind a password gate
src/popup.*               toolbar popup
server/apps-script.gs     email backend (Google Apps Script)
test/                     lock-engine and language tests
tools/                    icon and store-image builders
```

</details>

---

## 🤝 Feedback and bug reports

Found a bug, have an idea, or just want to say thanks? Open an [Issue](https://github.com/chillstudio9x-ops/lock-chrome-extension/issues). Every one gets read.

## 📜 License

Copyright © 2026 Duong Minh Phuc. All rights reserved.

You're welcome to **download and use it for free**, personally or at work. The source is public so you can read and verify it, which is the least a security product owes its users. The repo **comes with no open-source license**: to copy, modify, redistribute or publish anything based on this code, please open an issue and ask first.

Privacy policy: [PRIVACY.md](PRIVACY.md).

<div align="center">

<br>

**If you find it useful, leave a ⭐. Thanks for stopping by!** 💚

</div>
