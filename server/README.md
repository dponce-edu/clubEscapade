# Club Escapade server

Log-ins, comments and 1–5 star ratings for each game. The whole site needs a
log-in: anyone not logged in only sees `login.html`. One Python file
(`app.py`) using only the standard library, plus a SQLite database. Built
to run on a Raspberry Pi 2 Model B (32-bit), but it works on any Linux box.

- **Caddy** serves the site's files, handles HTTPS, and passes `/api/*` to the server.
  Before serving any file it asks the server whether the visitor is logged in
  (`forward_auth`), and sends them to the log-in page if not.
- **app.py** listens on `127.0.0.1:8080` and stores everything in one file,
  `/var/lib/club-escapade/club.db`.
- Without the server, for example on GitHub Pages, there's nothing to check
  log-ins, so **that copy of the site stays open to everyone**. Ratings and
  comments just don't appear there.

## Try it on your computer

```sh
python3 server/app.py serve --dev
```

Make yourself an account with `python3 server/app.py add-user YOURNAME`, then
open <http://localhost:8080>. `--dev` also serves the site's files (behind the
same log-in check) and lets log-in cookies work over plain `http`. The test database goes in `data/club.db`,
which git ignores.

## Set up the Pi

1. Flash **Raspberry Pi OS Lite (32-bit)** with Raspberry Pi Imager. Turn on
   SSH in its settings, plug the Pi into your router with Ethernet, and SSH in.

2. Install Python, Caddy and git:
   ```sh
   sudo apt update && sudo apt full-upgrade -y
   sudo apt install -y python3 python3-cryptography caddy git sqlite3
   ```

3. Get the site and create the user the server runs as:
   ```sh
   sudo git clone https://github.com/dponce-edu/clubEscapade.git /srv/club-escapade/site
   sudo useradd --system --no-create-home --shell /usr/sbin/nologin clubescapade
   ```
   The game files (`games/*.swf`) aren't in git. Copy them over from your
   computer (see **Copy the games** below).

4. Start the server, and have it start at boot:
   ```sh
   sudo cp /srv/club-escapade/site/server/club-escapade.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now club-escapade
   ```

5. Point your domain at your home and open the ports:
   - At your domain registrar, add an **A record** pointing to your home's
     public IP. If your IP changes, use a dynamic DNS service.
   - On your router, **forward ports 80 and 443** to the Pi. Give the Pi a
     fixed local IP first.

6. Set up Caddy:
   ```sh
   sudo cp /srv/club-escapade/site/server/Caddyfile /etc/caddy/Caddyfile
   sudo nano /etc/caddy/Caddyfile        # replace clubescapade.example.com
   sudo systemctl reload caddy
   ```
   Visit `https://your-domain`. Caddy gets the certificate on first visit.

7. Create your own admin account, so you can delete any comment. Then log in
   on the site with the PIN it prints:
   ```sh
   sudo -u clubescapade python3 /srv/club-escapade/site/server/app.py \
     --db /var/lib/club-escapade/club.db add-user YOURNAME --admin --proper-name "Your Name"
   ```
   There's no sign-up on the site. Students join with an invite code you make
   (see **Accounts and invites** below).

8. Encrypt proper names (recommended; see **Encrypted proper names** below):
   ```sh
   sudo -u clubescapade python3 /srv/club-escapade/site/server/app.py \
     --db /var/lib/club-escapade/club.db set-name-passphrase
   sudo systemctl restart club-escapade
   sudo -u clubescapade python3 /srv/club-escapade/site/server/app.py \
     --db /var/lib/club-escapade/club.db unlock
   ```

### Keep the database on a USB drive (recommended)

SD cards wear out under constant writes. Format a USB stick or SSD, mount it
at `/var/lib/club-escapade` via `/etc/fstab` **before step 4**, then run
`sudo chown clubescapade: /var/lib/club-escapade`.

## Secure the server (Vultr)

Most break-ins come through SSH or an open port, so close both down. Do this
once, from your own computer and the server's console. Keep your current SSH
session open until you've checked that a **new** one still gets in, and
remember Vultr's web console (the server's page → **View Console**) works
even if SSH doesn't.

**1. Log in with a key, not a password.** On your computer (once):
```sh
ssh-keygen -t ed25519            # press Enter for the default file; set a passphrase
ssh-copy-id you@SERVER_IP        # copies your public key to the server
```
If you log in as `root` today, first make your own account on the server
and give it `sudo`, then copy your key to it:
```sh
adduser you && usermod -aG sudo you
```
Check `ssh you@SERVER_IP` works without asking for the server password
before going on.

**2. Turn off password and root log-ins.** On the server, create
`/etc/ssh/sshd_config.d/00-hardening.conf` with `sudo nano`. The `00-`
matters: SSH uses the first value it reads for each setting, and Vultr's
Ubuntu images include `50-cloud-init.conf`, which turns passwords back on:
```
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
PubkeyAuthentication yes
MaxAuthTries 3
AllowUsers you
```
Then check it and apply it. The last command should print
`passwordauthentication no` and `permitrootlogin no`:
```sh
sudo sshd -t && sudo systemctl reload ssh
sudo sshd -T | grep -E '^(passwordauthentication|permitrootlogin) '
```
Open a new terminal and make sure `ssh you@SERVER_IP` still works.

**3. Firewall: only the web is open to everyone.** In the Vultr dashboard,
**Network → Firewall → Add Firewall Group**, add these rules for both IPv4
and IPv6, then link the group to the server (**Linked Instances**):

| Protocol | Port | Source |
|---|---|---|
| TCP | 80 | Anywhere (Caddy needs it for certificates and redirects) |
| TCP | 443 | Anywhere |
| TCP | 22 | **My IP** only (your home or school address) |

Then add the same rules on the server itself, as a second layer that still
holds if the Vultr group is ever unlinked (replace `YOUR_IP`):
```sh
sudo apt install -y ufw
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow from YOUR_IP to any port 22 proto tcp
sudo ufw enable
```
If your IP changes (home internet often does), SSH stops answering. Fix it
from the Vultr console: `sudo ufw allow from NEW_IP to any port 22 proto tcp`,
then update the Vultr group. Working from several places? Leave port 22 open
to everyone instead; step 2 already makes password guessing useless.

**4. Install security updates automatically:**
```sh
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades    # answer Yes
```
It doesn't reboot by itself (and a reboot would lock proper names anyway).
When `ssh` tells you a restart is required, reboot at a quiet time, then
`unlock` when you next need names.

**5. Look at who's been logging in** now and then:
```sh
last -n 20                                   # recent log-ins
sudo journalctl -u ssh --since "1 week ago" | grep -i accepted
```
A log-in you don't recognise: change your passphrase with
`set-name-passphrase`, rebuild the server, and tell families.

## Day to day

Run these with `sudo -u clubescapade python3 /srv/club-escapade/site/server/app.py --db /var/lib/club-escapade/club.db` in front:

| Command | Does |
|---|---|
| `invite USERNAME "Proper Name"` | Makes a student account and prints its invite code (see below). Add `--admin` for an admin |
| `list-invites` | Shows invite codes nobody has used yet |
| `unlock` | Gives the running server the proper-name passphrase, so admins see proper names. Locks again by itself after 2 hours; `--hours N` for up to 12. Needed after every restart once names are encrypted (see below) |
| `lock` | Makes the running server forget the passphrase right away. Run it when you're done with admin work |
| `set-name-passphrase` | Encrypts proper names and the Admin log with a passphrase, or changes the passphrase. Restart and `unlock` afterwards |
| `set-proper-name USERNAME "Proper Name"` | Records or fixes someone's proper name |
| `add-user NAME` | Makes a ready-to-use account with a random 6-digit PIN, skipping the invite. Add `--proper-name "..."`, `--choose` to type the PIN, `--admin` for an admin |
| `list-users` | Shows every account with its proper name and screen name |
| `make-admin NAME` / `remove-admin NAME` | Admins can delete anyone's comment |
| *(admin page)* **Game settings** | Change any game's maturity level, or disable a game for every standard student. Saved in the database, so no file edits; it overrides `mature:` in `games.js` |
| `rename-game OLD_ID NEW_ID` | After renaming a game's `id` (and its `.swf` to match) in `games.js`, moves its comments, ratings, unlocks, play time, settings and saved progress to the new id. Run it after the new files are on the server. Add `--old-file`/`--new-file` if the `.swf` names don't follow `games/ID.swf` |
| `set-grade NAME N` | Sets a student's grade level, 1–5 (new accounts start at 1; `invite` and `add-user` also take `--grade N`). Mature games need at least their grade; see `mature` at the top of `games.js`. Also on the admin page |
| `set-professor NAME "Professor"` | Sets a student's homeroom professor, e.g. `Torres` (`""` removes it; `invite` and `add-user` also take `--professor NAME`). The admin page can narrow its student lists by professor. Spell it the same way each time, since `torres` and `Torres` count as two professors (`list-users` shows them) |
| `allow-hidden NAME` / `disallow-hidden NAME` | Lets them see the hidden games (also a checkbox on the admin page). Admins always can |
| `timeout NAME MINUTES` / `end-timeout NAME` | Logs them out and keeps them off the site for that long (up to 10080, a week) |
| `ban NAME` / `unban NAME` | Banning logs them out and hides their comments and ratings |
| `list-comments` | Shows the 20 newest comments with their IDs and report counts. Add `--reported`, `--game ID`, `--user NAME` or `-n 50` to narrow or widen it |
| `delete-comment ID` | Deletes one comment |
| `delete-user NAME` | Deletes the account for good, with its comments, ratings, saves, unlocks and play time, and logs them out. Asks you to type the username to confirm (`--yes` skips that). To keep someone off the site without losing anything, use `ban` instead |
| `reset-pin NAME` | Gives them a new random PIN and logs them out everywhere. Add `--choose` to type one yourself |
| *(admin page)* **Reset a student's PIN** / **Change my PIN** | The same reset for students (random, or one you type), shown once on screen and never logged. Admins change their own PIN there too, after typing their current one; that logs them out on other computers |
| `clear-reports ID` | Keeps a reported comment and drops its reports |
| `reset-unlocks NAME` | Hides all their games behind the "?" again. Add `--game ID` for just one |
| `clear-saves NAME` | Deletes all of someone's game saves. Add `--game ID` for just one game |

**Accounts and invites:** every account has three names.

- **Proper name:** their name as written in legal and formal contexts. You
  enter it, and only admins ever see it. The admin tools page refers to
  everyone by it.
- **Username:** you pick it, and they log in with it.
- **Screen name:** they pick it when joining, and it's what everyone else
  sees, e.g. on comments. It must be unique, passes the word filter, and
  can't be changed later.

To add a student, use "Invite a student" on the admin tools page, or
`invite USERNAME "Proper Name"` on the Pi. Either gives you a code like
`K7MP`. The student opens the Join page (linked from the log-in page,
or `join.html?code=K7MP`), enters the code, picks a screen name, and
picks a 6-digit PIN twice. Then they're logged in, and the code stops working.
Students can't reset their own PIN. Use `reset-pin USERNAME` and give them the
new one. Codes are 4 letters and numbers (older 8-character codes like
`K7MP-3XQA` still work). Wrong guesses are limited to 50 per 15 minutes per
IP address, and 100 an hour from everyone together. Short codes are easy to
guess, so make invites when students are about to join, and "Delete" any
nobody used.

**Admin tools page:** admins land on it after logging in, and there's an
"Admin tools" link on the homepage (`admin.html`). It lists reported
comments, most-reported first, with buttons to delete one, dismiss its
reports, or time out its author. You can invite students and see the invites
nobody has used yet ("New code" replaces a lost one, and "Delete" removes the
account). There's a form to time out any student for 15 minutes, 1 hour,
1 day or 1 week, and a list of current timeouts with "End now". A timed-out student is logged out at
once. If they try to log in, they see when the timeout ends, in the Pi's time
zone (set it with `sudo raspi-config` → Localisation if the times look off).
Their comments stay up. Admins can't be timed out.

**Reports:** logged-in users can report anyone else's comment, once each. Reported
comments stay up until you act. Admins see a red "⚑ N reports" on them on the
site, and `list-comments --reported` lists them on the Pi. Then delete the
comment, ban its author, or `clear-reports` if it's fine.

**Update the site** after pushing changes to GitHub:
```sh
cd /srv/club-escapade/site && sudo git pull && sudo systemctl restart club-escapade
```
Then run `unlock` (see **Encrypted proper names**).

**Encrypted proper names.** After `set-name-passphrase`, every proper name
and every Admin log line is stored encrypted (AES-GCM, needs
`python3-cryptography`). The key is made from your passphrase and only ever
lives in the server's memory, so the database file, its backups and the
server's disk snapshots don't reveal anyone's name. Usernames, screen names,
grades, professors, comments and saves are **not** encrypted.

- **Names are locked most of the time.** The server starts locked, and
  locks itself again 2 hours after each `unlock` (or right away with
  `lock`). While locked, the site works as usual for students, but the admin
  page shows usernames in place of proper names, with a gold notice, and you
  can't make invites there. When you need names, run `unlock` (with the
  `sudo -u clubescapade ...` prefix above), type the passphrase, and reload
  the admin page; run `lock` when you're done. `unlock --hours 4` keeps them
  unlocked longer, up to 12 hours.
- **Why it locks itself:** while unlocked, the key is in the server's
  memory, and someone who broke into the server could read it. Locked, a
  break-in finds no key. Keep unlocked time short. (An admin page left open
  keeps showing the names it already loaded until you reload it.)
- **Command-line tools** that show or set proper names (`invite`,
  `list-users`, `list-invites`, `set-proper-name`, `add-user --proper-name`,
  `delete-user`) ask for the passphrase.
- **Lose the passphrase and the names are gone.** Nothing can recover them.
  Keep it somewhere safe that isn't the server.
- Change it any time with `set-name-passphrase` (asks for the current one),
  then `lock` and `unlock` with the new one. A server still holding the old
  key refuses to save names until then.
- It protects copies of the data, and a server broken into while locked. It
  can't protect a server broken into while unlocked, so also lock down how
  people get in (see **Secure the server** below).

**Copy the games.** The `games/` folder isn't in git, so send it from your
computer whenever you add or change games. Run this in the repo folder on your
computer (replace `pi@your-pi` with your Pi's SSH login):
```sh
rsync -av --delete --chmod=D755,F644 --rsync-path="sudo rsync" games/ pi@your-pi:/srv/club-escapade/site/games/
```
`--delete` removes games from the Pi that you've deleted locally.
`--chmod=D755,F644` makes every copied file readable by the web server, even
if it was saved on your computer as readable only by you (some downloads are);
without it, those games fail to load on the site. Don't
rename a game file once students have played it, because their saves are tied
to the file name. This copies the hidden games too.

**Hidden games** live in `games/hidden/`: their `.swf` files and their own
list, `games/hidden/games.js` (same format as `games.js`; there's a template
at the top of `games.js`). The server answers "not found" for anything in
that folder unless the account is an admin or has been allowed hidden games
(the **Hidden games** checkboxes on the admin page, or `allow-hidden NAME`).
For those accounts, hidden games show up and work like any other game. On
GitHub Pages there's no server, and `games/` isn't in git, so they never appear.

**Back up the database** (safe while running). Add a nightly cron job with `sudo crontab -e`:
```
0 4 * * * sqlite3 /var/lib/club-escapade/club.db ".backup /mnt/backup/club-$(date +\%F).db"
```
Keep the backups on a different drive than the database. With encrypted
proper names, backups need the same passphrase to read them.

**Logs:** `journalctl -u club-escapade -f`

**Unlocking games:** each student starts with every game hidden behind a "?"
on the homepage, with no title or picture. Opening one shows "???" and
Ruffle's big Play button. Pressing it unlocks that game for them: the title
appears, and back on the homepage the card flips over to show the game. The
homepage counts "N of 43 games unlocked". Admins see every game. Without the
server (GitHub Pages), nothing is locked.

**Game saves** follow each student's account (`saves.js`). Opening a game
downloads their saves first. Playing uploads changes every 15 seconds and on
leaving the page. Logging out uploads what's left and wipes their saves from
that browser. If a different student logs in on a computer where someone forgot
to log out, the old saves are wiped first, so nobody plays on someone else's
progress. Saves made in a browser before this existed are adopted by the first
student to log in there. If two computers play the same game at once, the last
upload wins.

**Ads and trackers in games:** many old .swf files contain code that calls ad
networks (MochiAds, CPMStar, Flipline ads, Spil Games) and trackers
(Playtomic, MochiBot, Google Analytics). The site's Content-Security-Policy
(in the Caddyfile, and in `app.py` for `--dev`) only lets pages and games load
from this site and the Ruffle CDN, so those requests are blocked and nothing
leaves the network. If you ever host Ruffle yourself, remove
`https://unpkg.com` from both copies.

**Blocked words:** comments containing a word from
`server/blocked-words.txt` are turned away with a "please keep it clean"
message. Edit the list in the repo, push, and `git pull` on the Pi. The
server picks up the change without a restart. The notes at the top of the
file explain the `word`, `word*`, `*word*` and `=word` forms. The filter only
checks new comments and the screen names students pick. `add-user` also warns
you if a username has a blocked word.
Clean up older comments with
`delete-comment` or `ban`.

## Limits built in

| What | Limit |
|---|---|
| Usernames | 3–20 letters, numbers, `-` or `_`, case-insensitive |
| PINs | Exactly 6 digits, stored as scrypt hashes. To change the length, edit `PIN_LENGTH` in both `server/app.py` and `login.html` |
| Sessions | 30 days, in an HttpOnly cookie |
| Wrong PINs | 5 per 15 minutes per username, then that name is locked for the rest of the 15 minutes. 100 per 15 minutes per IP address, set high because a school usually shares one |
| Comments | 1,000 characters; 5 a minute and 50 a day per user |
| Rating changes | 30 a minute per user |
| Game saves | 512 KB per save, 10 MB per user in all |

Rate limits are kept in memory and reset when the server restarts. Restarting
also unlocks a student who's locked out by wrong PINs.

A 6-digit PIN is only safe because guesses are slow: at 5 tries per 15
minutes, guessing one would take years. Anyone can lock a
classmate's name for 15 minutes by guessing wrong 5 times. If that becomes a
problem, restart the server, and ban whoever is doing it.
