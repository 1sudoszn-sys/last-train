# Last Train

Race cartoon underground rappers through a slimy subway, a train yard at night and a jungle. Swing, slide and blast your friends.

**[Play on itch.io](https://sudoszn.itch.io/last-train)**, **[on the web](https://richoffyarts.github.io/last-train/)** or **[on Spawn](https://www.spawn.co/@richoffyarts/last-train)**. Free, no download. The itch.io version is a demo: one map and 8 racers, no online play.

![Last Train](media/cover.png)

**[Watch the videos](https://richoffyarts.github.io/last-train/videos/)**

<a href="https://richoffyarts.github.io/last-train/videos/#mic-drop"><img src="videos/mic-drop.jpg" width="32%" alt="Watch Mic Drop"></a> <a href="https://richoffyarts.github.io/last-train/videos/#hold-the-door"><img src="videos/hold-the-door.jpg" width="32%" alt="Watch Hold the Door"></a> <a href="https://richoffyarts.github.io/last-train/videos/#stop-time"><img src="videos/stop-time.jpg" width="32%" alt="Watch Stop Time"></a>

- Stay in the frame. It follows whoever is ahead, up or down, and closes in as the round goes on. Fall behind it and you're out, last one left takes the round, and three rounds win the match. The next round starts where the last one ended
- Three kinds of match: Race, Crown chase (hold the crown longest, but it is heavy and everyone behind you gets faster) and 2 against 2. Whoever makes the room picks the rounds to win, the rules, which tracks and power-ups are in, how fast the frame closes and computers for empty seats, and friends can watch
- A playground while you wait: everybody in the room runs around on a rooftop with trampolines, ropes, a slide, a wall to smash and dummies to try every special on
- For streamers: hide room codes and names, swap the songs for the game's own beats, and let Twitch chat vote for the next track
- Out of the race? Once a round, a ticket brings you back on the ghost train
- Settings for keys, buttons, sound, picture, colors and streaming, saved with your account
- Three maps: Last Stop, a subway with trains to dodge. Jungle Line, the biggest, where you swing from vine to vine, ride crocs and fall down a waterfall. Night Yard, with doors that shut behind you, turnstiles that only open at max speed, bounce speakers and grates that drop
- Quick match puts you in the line for a race, Crown chase or 2 against 2. Everyone votes for the track, a wheel settles a tie, and computers take the empty seats
- Play 2 to 4 online with a room code, 2 to 4 on one screen with controllers or a shared keyboard, race three computer rivals, or practice alone
- Make a free account to play online. Your best lap on each map, online wins and style points go on a worldwide board and a friends board
- Friends: add somebody by player name or after you raced them, see who is online, write to each other, invite them or walk into their room. Strangers can only send ready-made lines, and you can mute, block and report
- Watch your whole last race again: pause, go back, slow it down, or follow any racer
- House rules: 808s only, always max speed, or no power-ups
- Earn style points for tricks and hits, and coins for races, quests and levels. Spend them on paint trails, emotes, win dances, knockout effects and tickets. Six new things in the shop every day. Coins are never for sale
- Get hit and you go flying like a ragdoll, then get up with extra boost
- Throws and beams lock on to the closest racer. Every power-up is equally likely
- Every attack has a way out, and a sign over your racer shows it: slide, jump, flash step or change road
- A flash step at the last moment is a perfect dodge: free, faster, and in slow motion. Two beams that meet cancel out
- Knocked out? A card shows the hit again in slow motion, with a tip for next time
- First Ride teaches every move at a closed station, painted on the walls. Finish it for the spray paint trail
- 23 racers, each with their own special move
- Grapple hooks, wall runs, slides, trains to dodge, and speed that builds until you hit max
- A song for every map, and over 200 sounds for every step, swing, hit and special move, all made in code
- Keyboard, controller or phone

| | |
|---|---|
| ![Racing on Last Stop](media/screenshot-1-race.jpg) | ![The arcade](media/screenshot-3-arcade.jpg) |
| ![Picking a racer](media/screenshot-2-pick.jpg) | ![The podium, with awards and the best moment](media/screenshot-5-podium.jpg) |
| ![Crown chase in the Night Yard](media/screenshot-6-yard.jpg) | ![Swinging from a vine on the Jungle Line](media/screenshot-8-jungle.jpg) |
| ![A beam attack](media/screenshot-4-beam.jpg) | ![A warning that shows how to dodge a beam](media/screenshot-9-warning.jpg) |
| ![The replay card after a hit, with a tip](media/screenshot-10-replay.jpg) | ![First Ride, the tutorial, with the moves sprayed on the walls](media/screenshot-11-first-ride.jpg) |
| ![The shop](media/screenshot-7-shop.jpg) | ![The playground, where everybody waits for the race](media/screenshot-12-playground.jpg) |

## Controls

| Move | Keyboard | Controller |
|---|---|---|
| Run | Left, Right or A, D | Left stick or D-pad |
| Jump, double jump, wall jump | Space, Up or W | A or Cross |
| Slide, or fast fall in the air | Down or S | Stick down |
| Shoot the hook, hold to swing on striped beams | X or J | X, Square or right bumper |
| Special move | Z or I | Y or Triangle |
| Use power-up | C or K | B or Circle |
| Boost (hold) | V or L | Either trigger |
| Flash step, any of 8 ways | F while holding a way (up is W or Up) | Left bumper while holding a way |
| Dodge on the spot | F | Left bumper |
| Emote: tap for your favorite, hold and press a way for three more | T | Press the right stick |
| Mute | M, or the speaker button | None |
| Menu (races against the computer and practice) | P or Esc | Start |
| Start over (same) | R | Back or View |

With friends on one screen, the first half of the keyboard runs with A and D, jumps with W, slides with S, and has the hook on F, boost on G, power-up on E, special on Q and emotes on C. The second half uses the arrow keys, with K, L, I and O, and emotes on J. Every controller is one more player.

You can change every key and controller button in Settings, under Keybinds.

On a phone, buttons appear on screen, and you can move them and change their size in Settings. Volumes are in Settings too, where you can also play your own songs. The game's own Tricks page lists every advanced move.

## Changing the game

`index.html` is the game, built from `src/`. Edit `src/`, not `index.html`. The songs sit next to it in `music/`. To change one, replace the file and set its end and drop times in `TRACKS` in `src/sound.js`.

```
python3 src/build.py    # rebuild index.html
npm install             # once, for the checks
npx playwright install chromium
npm test                # plays the game in a real browser
```

| Folder | What's in it |
|---|---|
| `src/head.html` | Page, menus and styles |
| `src/rig.js`, `src/cast.js` | How racers are drawn and animated, the ragdoll, and the 23 racers |
| `src/core.js` | The subway track, movement, race rules and online play |
| `src/yard.js` | The train yard: layout, doors, turnstiles, speakers, grates, its look and sounds |
| `src/jungle.js` | The jungle: layout, vines, crocs, water and its look |
| `src/modes.js`, `src/crown.js` | Crown chase, 2 against 2, the ghost train, match setup and watching |
| `src/prefs.js` | The settings page |
| `src/coins.js` | Coins, levels, quests, the shop, and saving them with your account |
| `src/flair.js` | Emotes, win dances and knockout effects |
| `src/friends.js` | Friends, messages, invites, room chat, blocking and reports |
| `src/quick.js` | Quick match: the waiting line, the vote and the wheel |
| `src/park.js` | The playground while you wait: its map, the dummies, and what goes over the network |
| `src/stream.js` | Twitch chat votes for the next track |
| `src/extras.js` | House rules, style points, paint trails and friends on one screen |
| `src/moves.js` | Special moves and anime attacks |
| `src/counter.js` | Warnings, dodging, clashes and the ring attacks |
| `src/replay.js` | The replay card |
| `src/tape.js` | Watching the last race again |
| `src/account.js` | Accounts, friends and leaderboards |
| `src/ride.js` | First Ride, the tutorial |
| `src/prac.js` | Practice menu, races against the computer and the rivals |
| `src/sound.js` | Every sound, the music player and the backup beats |
| `src/art.js` | Level, effects and screens |
| `music/` | The five songs |
| `peerjs.min.js` | The online play library, so rooms do not depend on another site |
| `server/` | The rules that guard the two databases |
| `media/` | Cover and screenshots for the store page |
| `tests/` | The checks |

**Updating the game:** pushing to `main` updates the web version by itself. For itch.io, open Edit game, upload a zip of `index.html` and the `music` folder (`zip -r last-train-itch.zip index.html music`) in place of the old file and tick "This file will be played in the browser". The same file turns itself into the demo anywhere but the website. To see the demo on your own computer, add `?demo` to the address.

**Accounts:** they live in a free [Firebase](https://console.firebase.google.com) project (Authentication with email and password, and Firestore). Its public key and project id go in `FB` at the top of `src/account.js`; with those empty the game runs without accounts. After changing `server/firestore.rules`, check it and then paste it into Firestore > Rules and press Publish:

```
npm install -g firebase-tools
cd server
firebase emulators:exec --project demo-lasttrain --only auth,firestore,database 'node ../tests/rules.js && node ../tests/accounts.js && node ../tests/boxrules.js && node ../tests/friends.js'
```

**Friends, chat and Quick match** need the project's Realtime Database, too. Make one in locked mode, put its address in `FB.rt`, paste `server/database.rules.json` into its Rules tab and press Publish. Without the address those parts stay away and everything else works. Reports land under `report/{player id}` there, and only the owner of the project can read them.

To remove a player with a bad name, delete them under Firestore > players, their name under names, and their login under Authentication.

## Credits

Music: "left right" instrumental, prod. perc40 (thr33), "perubaby" instrumental, prod. percanthem (dylan and boolymon), "CTS-V" instrumental (OsamaSon), "Pissy Coffee" instrumental (Che), and "stay the night" instrumental (perc40, feat. ohsxnta and 1oneam). They belong to their makers. "CTS-V" plays on Last Stop, "left right" on Jungle Line, "Pissy Coffee" on Night Yard, "stay the night" in First Ride and "perubaby" in the menus.

Fonts: Sedgwick Ave Display and Barlow Condensed (SIL Open Font License, in `src/fonts/`). Online play uses [PeerJS](https://peerjs.com) 1.5.5 (MIT), included as `peerjs.min.js`.

Fan-made and free. Not affiliated with any artist or show.
