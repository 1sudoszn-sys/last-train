# Last Train

Race cartoon underground rappers through a slimy subway, a train yard at night and a jungle. Swing, slide and blast your friends.

**[Play on itch.io](https://sudoszn.itch.io/last-train)**, **[on the web](https://richoffyarts.github.io/last-train/)** or **[on Spawn](https://www.spawn.co/@richoffyarts/last-train)**. Free, no download. The itch.io version is a demo: one map and 8 racers, no online play.

![Last Train](media/cover.png)

**[Watch the videos](https://richoffyarts.github.io/last-train/videos/)**

<a href="https://richoffyarts.github.io/last-train/videos/#mic-drop"><img src="videos/mic-drop.jpg" width="32%" alt="Watch Mic Drop"></a> <a href="https://richoffyarts.github.io/last-train/videos/#hold-the-door"><img src="videos/hold-the-door.jpg" width="32%" alt="Watch Hold the Door"></a> <a href="https://richoffyarts.github.io/last-train/videos/#stop-time"><img src="videos/stop-time.jpg" width="32%" alt="Watch Stop Time"></a>

- Stay in the frame. It follows whoever is ahead, up or down, and closes in as the round goes on. Fall behind it and you're out, last one left takes the round, and three rounds win the match
- Three maps: Last Stop, a subway with trains to dodge. Jungle Line, the biggest, where you swing from vine to vine, ride crocs and fall down a waterfall. Night Yard, with doors that shut behind you, turnstiles that only open at max speed, bounce speakers and grates that drop
- Play strangers with Find a match, 2 to 4 online with a room code, 2 to 4 on one screen with controllers or a shared keyboard, race three computer rivals, or practice alone
- Make a free account to play online. Your best lap on each map, online wins and style points go on a worldwide board and a friends board. Add a friend by typing their player name
- Watch your whole last race again: pause, go back, slow it down, or follow any racer
- House rules: 808s only, always max speed, or no power-ups
- Earn style points for tricks and hits, and unlock paint trails that show at max speed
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
| ![Racing](media/screenshot-1-race.jpg) | ![Picking a racer](media/screenshot-2-pick.jpg) |
| ![A special move](media/screenshot-3-special.jpg) | ![A beam attack](media/screenshot-4-beam.jpg) |
| ![Swinging over the river on the Jungle Line](media/screenshot-8-jungle.jpg) | ![A warning that shows how to dodge a beam](media/screenshot-9-warning.jpg) |
| ![The replay card after a hit, with a tip](media/screenshot-10-replay.jpg) | ![First Ride, the tutorial, with the moves sprayed on the walls](media/screenshot-11-first-ride.jpg) |
| ![The Night Yard, with grates dropping behind the leader](media/screenshot-6-yard.jpg) | ![Four friends on one screen](media/screenshot-7-friends.jpg) |

## Controls

| Move | Keyboard | Controller |
|---|---|---|
| Run | Left, Right or A, D | Left stick or D-pad |
| Jump, double jump, wall jump | Space, Up or W | A or Cross |
| Slide, or fast fall in the air | Down or S | Stick down |
| Shoot the hook, hold to swing on striped beams | X or J | X, Square or right bumper |
| Special move | Z or I | Y, Triangle or left bumper |
| Use power-up | C or K | B or Circle |
| Boost (hold) | V or L | Either trigger |
| Flash step | Left or Right twice, fast (A A or D D) | Flick the stick or D-pad twice |
| Mute | M, or the speaker button | None |
| Menu (races against the computer and practice) | P or Esc | Start |
| Start over (same) | R | Back or View |

With friends on one screen, the first half of the keyboard runs with A and D, jumps with W, slides with S, and has the hook on F, boost on G, power-up on E and special on Q. The second half uses the arrow keys, with K, L, I and O. Every controller is one more player.

On a phone, buttons appear on screen. Volume for sounds and music is under Sound on the title screen, where you can also play your own songs. The game's own Tricks page lists every advanced move.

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
| `server/` | The rules that guard the accounts database |
| `media/` | Cover and screenshots for the store page |
| `tests/` | The checks |

**Updating the game:** pushing to `main` updates the web version by itself. For itch.io, open Edit game, upload a zip of `index.html` and the `music` folder (`zip -r last-train-itch.zip index.html music`) in place of the old file and tick "This file will be played in the browser". The same file turns itself into the demo anywhere but the website. To see the demo on your own computer, add `?demo` to the address.

**Accounts:** they live in a free [Firebase](https://console.firebase.google.com) project (Authentication with email and password, and Firestore). Its public key and project id go in `FB` at the top of `src/account.js`; with those empty the game runs without accounts. After changing `server/firestore.rules`, check it and then paste it into Firestore > Rules and press Publish:

```
npm install -g firebase-tools
cd server
firebase emulators:exec --project demo-lasttrain --only auth,firestore 'node ../tests/rules.js && node ../tests/accounts.js'
```

To remove a player with a bad name, delete them under Firestore > players, their name under names, and their login under Authentication.

## Credits

Music: "left right" instrumental, prod. perc40 (thr33), "perubaby" instrumental, prod. percanthem (dylan and boolymon), "CTS-V" instrumental (OsamaSon), "Pissy Coffee" instrumental (Che), and "stay the night" instrumental (perc40, feat. ohsxnta and 1oneam). They belong to their makers. "CTS-V" plays on Last Stop, "left right" on Jungle Line, "Pissy Coffee" on Night Yard, "stay the night" in First Ride and "perubaby" in the menus.

Fonts: Sedgwick Ave Display, Barlow Condensed and Press Start 2P (SIL Open Font License, in `src/fonts/`). Online play uses [PeerJS](https://peerjs.com) 1.5.5 (MIT), included as `peerjs.min.js`.

Fan-made and free. Not affiliated with any artist or show.
