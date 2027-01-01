// The game list. The homepage and the player both read this file.
//
// To add a game:
//   1. Put the .swf in the games/ folder, named <id>.swf (e.g. games/red-ball.swf).
//      games/ isn't in git; copy it to the server with rsync (server/README.md).
//   2. Add an entry below.
//
//   id     short name used in the link (play.html?game=<id>); letters, numbers, dashes
//   title  name shown on the card and the player page
//   file   path to the .swf
//   blurb  optional one-line description on the card
//   thumb  optional picture for the game's card on the homepage, e.g.
//          thumb: "thumbs/red-ball.png". Put the image in thumbs/ (kept in
//          git, so `git pull` brings it to the server). Cards are square, so
//          a square image (about 300 x 300 px) shows whole; other shapes are
//          cropped at the edges to fill the card. PNG, JPG, WebP and GIF all
//          work. Without one, the card shows the game's name.
//          Locked games show "?" until unlocked either way.
//   ratio  optional player shape as "width / height". Usually not needed: the
//          player sizes itself to the game once it loads.
//   quality optional drawing quality: "low", "medium" or "high" (the default).
//          Lower turns off edge smoothing, which helps busy games that lag.
//   anotherGame / commentsPosted / gamesRated  hidden games only
//          (games/hidden/games.js): a number, e.g. commentsPosted: 10.
//          Students who reach it in total ("Another Game?" presses, comments
//          posted, or games rated) can see and play this one hidden game. The
//          action that reaches it shows a "Wait... a hidden game?" pop-up and
//          goes to the game.
//   allUnlocked  hidden games only: true. Students who've unlocked every
//          regular game they may play (mature games their grade allows don't
//          need it; games they can't play don't count) can see and play this
//          one. It shows up on the homepage; no pop-up, so it never pulls
//          them out of the game they just unlocked. Stays once earned.
//   scaleToFit optional true: always scale the game to fit its window. For a
//          game that switches Flash's scaling off and draws at a fixed size in
//          the top-left corner (Gravity Guy), leaving empty space or cutting off.
//   ruffle optional Ruffle version from npm, e.g. "0.2.0-nightly.2025.11.13",
//          for a game a newer Ruffle broke. Every other game gets the newest.
//          Drop it once the Ruffle bug is fixed.
//   restartOnLoad optional true: restart the game once, automatically, right
//          after it first starts. For a game that's broken the first time it
//          starts on a page but always works after the Restart button.
//   urlRewrite optional list of [pattern, "/path/on/this/site"]. Requests
//          the game makes whose address matches a pattern (a regular
//          expression for the whole address) go to that file on this site
//          instead, e.g. a stand-in in game-stubs/ for a dead outside service
//          the game waits on when it starts.
//   mature optional grade level 1-5, written as a number (mature: 3). A mature
//          game never sits behind the "?" lock: students at that grade or
//          above (and admins) see it open; everyone else can't see or load it.
//          Set a student's grade on the admin page or with
//          `python3 server/app.py set-grade NAME N`. The admin page's Game
//          settings can also change a game's maturity (that wins over this
//          line) or disable a game for every student.
//   player optional "html5" for an HTML5 game: `file` is then the game's own
//          page (games/<id>/index.html, with its files next to it), which
//          plays in a frame filling the game window. Add
//          <script src="/game-frame.js"></script> to that page before the
//          game's own scripts: it connects the volume slider and mute, and
//          blocks links out of the game. Give these a ratio. Ruffle-only fields
//          (scaleToFit, ruffle, restartOnLoad, urlRewrite, quality) do nothing
//          here. frameSize "800 x 600": for a game that breaks when its page
//          is resized (full screen, or a resized browser window); its page
//          then stays that size and is scaled to fit instead.
//
// Don't rename or move a .swf once people have played it: saves are tied to its path.
//
// Games made of several files (Nitrome's Twang, Yin Yang, Hot Air 2 load
// levels from folders next to the .swf): give each its own folder,
// games/<id>/<id>.swf, with its subfolders copied as they are. The player
// looks for a game's extra files next to its .swf.
//
// Hidden games go in games/hidden/ instead: the .swf files and their own list,
// games/hidden/games.js. Only admins and accounts allowed to see hidden games
// (admin page, or `python3 server/app.py allow-hidden NAME`) can load anything
// in that folder; for them, hidden games work just like these. That list adds
// to this one; start it from this template:
//
//   window.GAMES = (window.GAMES || []).concat([
//     {
//       id: "<id>",
//       title: "<Title>",
//       file: "games/hidden/<id>.swf"
//     }
//   ]).sort(function (a, b) { return a.title.localeCompare(b.title); });

window.GAMES = [
  {
    id: "20-small-mazes",
    title: "20 Small Mazes",
    // HTML5 (Godot), copied with its files (about 53 MB); its index.html is
    // our own. Saves progress in the browser, not with the account.
    file: "games/20-small-mazes/index.html",
    blurb: "Twenty tiny mazes, each with its own twist.",
    player: "html5",
    ratio: "16 / 9"
  },
  {
    id: "amberial",
    title: "Amberial",
    file: "games/amberial.swf",
    blurb: "Momentum-based platformer."
  },
  {
    id: "amberial-nebulosa",
    title: "Amberial: Nebulosa Realms",
    file: "games/amberial-nebulosa.swf",
    blurb: "The AmberBall is back: 22 new levels and a tower of glory."
  },
  {
    id: "angry-birds",
    title: "Angry Birds",
    file: "games/angry-birds.swf",
    blurb: "Fling birds, topple pigs."
  },
  {
    id: "anime-face-maker",
    title: "Anime Face Maker",
    file: "games/anime-face-maker.swf",
    blurb: "Design your own anime character."
  },
  {
    id: "aqua-grabber",
    title: "Aqua Grabber",
    file: "games/aqua-grabber.swf",
    blurb: "Steer your sub and grab treasure from the sea floor."
  },
  {
    id: "avalanche",
    title: "Avalanche",
    file: "games/avalanche.swf",
    blurb: "Climb the falling blocks before you're crushed."
  },
  {
    id: "awesome-tanks",
    title: "Awesome Tanks",
    file: "games/awesome-tanks.swf",
    blurb: "Blast enemy tanks and upgrade your own."
  },
  {
    id: "bean-counters",
    title: "Bean Counters",
    file: "games/bean-counters.swf",
    blurb: "Catch the coffee bags and stack them on the platform."
  },
  {
    id: "bejeweled-2",
    title: "Bejeweled 2",
    file: "games/bejeweled-2.swf",
    blurb: "Swap gems to line up three or more."
  },
  {
    id: "bejeweled-twist",
    title: "Bejeweled Twist",
    file: "games/bejeweled-twist.swf",
    blurb: "Rotate gems in fours to make matches."
  },
  {
    id: "bloons-td",
    title: "Bloons Tower Defense",
    file: "games/bloons-td.swf",
    blurb: "Build towers. Pop bloons. Don't let any through."
  },
  {
    id: "bloons-td-2",
    title: "Bloons Tower Defense 2",
    file: "games/bloons-td-2.swf",
    blurb: "More towers, more tracks, more bloons."
  },
  {
    id: "bloxorz",
    title: "Bloxorz",
    file: "games/bloxorz.swf",
    blurb: "Roll the block into the square hole."
  },
  {
    id: "bubble-shooter",
    title: "Bubble Shooter",
    file: "games/bubble-shooter.swf",
    blurb: "Pop matching bubbles before they reach the bottom."
  },
  {
    id: "burrito-bison",
    title: "Burrito Bison",
    file: "games/burrito-bison.swf",
    blurb: "Launch a luchador wrestler and bounce off gummy bears as far as you can."
  },
  {
    id: "burrito-bison-revenge",
    title: "Burrito Bison Revenge",
    file: "games/burrito-bison-revenge.swf",
    blurb: "The sequel: smash through Candy Land, bouncing off gummies to go even farther."
  },
  {
    id: "cactus-mccoy-2",
    title: "Cactus McCoy 2: The Ruins of Calavera",
    file: "games/cactus-mccoy-2.swf",
    blurb: "Cactus is back, and the Enemigos want the Calavera treasure."
  },
  {
    id: "cactus-mccoy",
    title: "Cactus McCoy and the Curse of Thorns",
    file: "games/cactus-mccoy.swf",
    blurb: "Punch, shoot and lasso your way across the Wild West."
  },
  {
    id: "canabalt",
    title: "Canabalt",
    file: "games/canabalt.swf",
    blurb: "Run across rooftops as the city falls apart.",
    scaleToFit: true // switches Flash scaling off and draws in the top-left corner otherwise
  },
  {
    id: "cart-surfer",
    title: "Cart Surfer",
    file: "games/cart-surfer.swf",
    blurb: "Ride a mine cart through the tunnels and pull off tricks."
  },
  {
    id: "catchin-waves",
    title: "Catchin' Waves",
    file: "games/catchin-waves.swf",
    blurb: "Surf the big wave and land your best tricks."
  },
  {
    id: "cheese-dreams",
    title: "Cheese Dreams",
    file: "games/cheese-dreams.swf",
    blurb: "Bouncy cheesy and a little platformy."
  },
  {
    id: "cheese-dreams-new-moon",
    title: "Cheese Dreams: New Moon",
    file: "games/cheese-dreams-new-moon.swf",
    blurb: "More bouncy, cheesy platforming."
  },
  {
    id: "cheese-quest",
    title: "Cheese Quest",
    file: "games/cheese-quest.swf",
    blurb: "A quest for cheese.",
    scaleToFit: true // switches Flash scaling off: a small 600 x 400 picture in the middle otherwise
  },
  {
    id: "chronotron",
    title: "Chronotron",
    file: "games/chronotron.swf",
    blurb: "Team up with past versions of yourself."
  },
  {
    id: "cover-orange",
    title: "Cover Orange",
    file: "games/cover-orange.swf",
    blurb: "Shield the oranges from the toxic cloud."
  },
  {
    id: "cover-orange-2",
    title: "Cover Orange 2",
    file: "games/cover-orange-2.swf",
    blurb: "Shield the oranges from the toxic cloud, again!"
  },
  {
    id: "dangle",
    title: "Dangle",
    file: "games/dangle/dangle.swf",
    blurb: "Swing on a rope to grab every jewel."
  },
  {
    id: "devilish-cat",
    title: "Devilish Cat",
    file: "games/devilish-cat.swf",
    blurb: "Look after a cat, or play pranks on it.",
    // The .swf is patched like Devilish Cooking's: Spil's services wait
    // (SpilSetting.MAX_CONNECT_TIME) is 1 s instead of 15 s, which held the
    // menu back ~13 seconds. Original: data/original-game-files/devilish-cat.swf.
  },
  {
    id: "devilish-christmas",
    title: "Devilish Christmas",
    file: "games/devilish-christmas.swf",
    blurb: "Holiday mischief.",
    scaleToFit: true,
    // The .swf is patched like Devilish Cooking's: Spil's services wait
    // (SpilSetting.MAX_CONNECT_TIME, a constant here) is 1 s instead of 15 s,
    // which held the menu back ~9 seconds.
    // Original: data/original-game-files/devilish-christmas.swf.
  },
  {
    id: "devilish-cooking",
    title: "Devilish Cooking",
    file: "games/devilish-cooking.swf",
    blurb: "Cook up some mischief.",
    // The .swf is patched: it sat at 100% for ~13 seconds waiting on Spil's
    // long-gone services before the menu (SpilSetting.MAX_CONNECT_TIME 15 s).
    // That limit is now 1 s; the game carries on the same way after it.
    // Unpatched original: data/original-game-files/devilish-cooking.swf.
  },
  {
    id: "devilish-hairdresser",
    title: "Devilish Hairdresser",
    file: "games/devilish-hairdresser.swf",
    blurb: "Give your customers the haircut they deserve.",
    scaleToFit: true
  },
  {
    id: "dino-shift",
    title: "Dino Shift",
    file: "games/dino-shift.swf",
    blurb: "Help a little dinosaur escape by shifting the world on its side.",
    scaleToFit: true // draws at a fixed size in the corner otherwise
  },
  {
    id: "dragon-maker",
    title: "Dragon Maker",
    file: "games/dragon-maker.swf",
    blurb: "Design your own dragon."
  },
  {
    id: "dress-up-bee",
    title: "Dress Up Bee",
    file: "games/dress-up-bee.swf",
    blurb: "Pick outfits and accessories for Bee. By Raimyu."
  },
  {
    id: "flash-chess-3",
    title: "Flash Chess 3",
    file: "games/flash-chess-3.swf",
    blurb: "Chess against the computer."
  },
  {
    id: "jawbreaker",
    title: "Ed, Edd, and Eddy's Candy Machine",
    file: "games/jawbreaker.swf",
    blurb: "Give Jawbreaker a try!",
    // Its sponsor intro loads orbitPowered/orbitPowered.swf, which didn't come
    // with the game; answer with an empty one so it doesn't wait for it.
    urlRewrite: [
      ["orbitPowered\\.swf$", "/game-stubs/empty.swf"]
    ]
  },
  {
    id: "electricman-2",
    title: "Electricman 2",
    file: "games/electricman-2.swf",
    blurb: "Kick, flip and slow time to beat every fighter.",
    // Ruffle bug 23193: since 2025-11-14 every stage ends in a black screen
    // (https://github.com/ruffle-rs/ruffle/issues/23193). The last build
    // before the change that broke it:
    ruffle: "0.2.0-nightly.2025.11.13"
  },
  {
    id: "emma-its-valentines-day",
    title: "Emma: It's Valentine's Day",
    file: "games/emma-its-valentines-day.swf",
    blurb: "Spot the differences on Emma's Valentine's Day.",
    scaleToFit: true // switches Flash scaling off
  },
  {
    id: "fancy-pants-1",
    title: "Fancy Pants Adventures: World 1",
    file: "games/fancy-pants-1.swf",
    blurb: "He's fast, he's fearless... and he's got Fancy Pants!"
  },
  {
    id: "fancy-pants-2",
    title: "Fancy Pants Adventures: World 2",
    file: "games/fancy-pants-2.swf",
    blurb: "The Adventures of Fancy Pants Man 2: Electric Boogaloo!"
  },
  {
    id: "fault-line",
    title: "Fault Line",
    file: "games/fault-line.swf",
    blurb: "Fold the level to close the gaps and reach the exit."
  },
  {
    id: "ffx-runner",
    title: "FFX Runner",
    // HTML5 remake from funhtml5games.com, copied with its files. Changed: its
    // "Add to your site" and "Play more games" buttons do nothing and their
    // words are painted out of images/ui_pictures.webp, its analytics tag is
    // gone, and it loads /game-frame.js. Originals in
    // data/original-game-files/ffx-runner-html5/.
    file: "games/ffx-runner/index.html",
    blurb: "Speed through the city in 3D and keep out of trouble.",
    player: "html5",
    ratio: "640 / 480"
  },
  {
    id: "final-ninja-zero",
    title: "Final Ninja Zero",
    file: "games/final-ninja-zero/final-ninja-zero.swf",
    blurb: "Sneak, swing and grapple past guards as a ninja."
  },
  {
    id: "fireboy-watergirl-forest-temple",
    title: "Fireboy & Watergirl: The Forest Temple",
    file: "games/fireboy-watergirl-forest-temple.swf",
    blurb: "Two-player puzzle platformer. Fire and water don't mix."
  },
  {
    id: "fireboy-watergirl-ice-temple",
    title: "Fireboy & Watergirl: The Ice Temple",
    file: "games/fireboy-watergirl-ice-temple.swf",
    blurb: "Two-player puzzle platformer on slippery ice."
  },
  {
    id: "fireboy-watergirl-light-temple",
    title: "Fireboy & Watergirl: The Light Temple",
    file: "games/fireboy-watergirl-light-temple.swf",
    blurb: "Two-player puzzles with mirrors and beams of light."
  },
  {
    id: "flappy-bird",
    title: "Flappy Bird",
    file: "games/flappy-bird.swf",
    blurb: "Tap to flap through the pipes. Don't hit them."
  },
  {
    id: "flight",
    title: "Flight",
    file: "games/flight.swf",
    blurb: "Throw a paper plane as far as it will go."
  },
  {
    id: "geometry-dash-lite",
    title: "Geometry Dash Lite",
    // HTML5 (Unity), copied with its files; its index.html is our own.
    // Saves progress in the browser, not with the account.
    file: "games/geometry-dash-lite/index.html",
    blurb: "Jump and fly through rhythm-based obstacle courses. Space or click to jump.",
    player: "html5",
    ratio: "16 / 9"
  },
  {
    id: "gold-miner",
    title: "Gold Miner",
    file: "games/gold-miner.swf",
    blurb: "Swing your claw to grab gold before time runs out."
  },
  {
    id: "gravity-guy",
    title: "Gravity Guy",
    file: "games/gravity-guy.swf",
    blurb: "Flip that man!",
    scaleToFit: true // draws at a fixed 640 x 501 in the corner otherwise
  },
  {
    id: "hampsters",
    title: "Hampsters",
    file: "games/hampsters.swf",
    blurb: "A hamster game. Give it a try!"
  },
  {
    id: "harry-the-hamster",
    title: "Harry the Hamster",
    file: "games/harry-the-hamster.swf",
    blurb: "Guide Harry through each level, collecting food along the way."
  },
  {
    id: "harry-the-hamster-2",
    title: "Harry the Hamster 2",
    file: "games/harry-the-hamster-2.swf",
    blurb: "Harry's back: more levels, more food to collect."
  },
  {
    id: "home-run-derby",
    title: "Home Run Derby",
    file: "games/home-run-derby.swf",
    blurb: "Swing for the fences."
  },
  {
    id: "hot-air-2",
    title: "Hot Air 2",
    file: "games/hot-air-2/hot-air-2.swf",
    blurb: "Float your balloon past spikes and danger."
  },
  {
    id: "hot-dog-bush",
    title: "Hot Dog Bush",
    file: "games/hot-dog-bush.swf",
    blurb: "Run a hot dog stand and keep the hungry customers happy.",
    scaleToFit: true // draws small in the middle otherwise
  },
  {
    id: "hydro-hopper",
    title: "Hydro Hopper",
    file: "games/hydro-hopper.swf",
    blurb: "Get towed behind a boat and jump the waves."
  },
  {
    id: "ice-fishing",
    title: "Ice Fishing",
    file: "games/ice-fishing.swf",
    blurb: "Catch fish through the ice, and dodge what isn't a fish."
  },
  {
    id: "jacksmith",
    title: "Jacksmith",
    file: "games/jacksmith.swf",
    blurb: "Forge weapons for your army, then watch them fight."
  },
  {
    id: "junes-museum-ballet",
    title: "June's Museum Ballet",
    file: "games/junes-museum-ballet/junes-museum-ballet.swf",
    blurb: "Dance through the museum with June."
  },
  {
    id: "knuckleheads",
    title: "Knuckleheads",
    file: "games/knuckleheads/knuckleheads.swf",
    blurb: "Two heads, one rope. Swing your way through."
  },
  {
    id: "learn-to-fly",
    title: "Learn to Fly",
    file: "games/learn-to-fly.swf",
    blurb: "Launch a penguin, buy upgrades, learn! To! Fly!"
  },
  {
    id: "learn-to-fly-2",
    title: "Learn to Fly 2",
    file: "games/learn-to-fly-2.swf",
    blurb: "The penguin is back, and still determined to fly."
  },
  {
    id: "lightbot",
    title: "Lightbot",
    file: "games/lightbot.swf",
    blurb: "Program a robot to light up every blue tile."
  },
  {
    id: "lilith-its-valentines-day",
    title: "Lilith: It's Valentine's Day",
    file: "games/lilith-its-valentines-day.swf",
    blurb: "Spot the differences on Lilith's Valentine's Day.",
    scaleToFit: true // switches Flash scaling off
  },
  {
    id: "line-rider-2",
    title: "Line Rider 2",
    file: "games/line-rider-2.swf",
    blurb: "Draw a track and watch the rider go."
  },
  {
    id: "little-wheel",
    title: "Little Wheel",
    file: "games/little-wheel.swf",
    blurb: "Wake up a sleeping robot town."
  },
  {
    id: "lolas-fashion-flurry",
    title: "Lola's Fashion Flurry",
    file: "games/lolas-fashion-flurry/lolas-fashion-flurry.swf",
    blurb: "Help Lola pick what to wear from her closet."
  },
  {
    id: "magneboy",
    title: "Magneboy",
    file: "games/magneboy/magneboy.swf",
    blurb: "Flip your magnet to pull and push through each level."
  },
  {
    id: "make-a-pusheen",
    title: "Make a Pusheen",
    file: "games/make-a-pusheen.swf",
    blurb: "Dress up your very own Pusheen cat."
  },
  {
    id: "mini-putt-3",
    title: "Mini Putt 3",
    file: "games/mini-putt-3.swf",
    blurb: "Eighteen holes of mini golf with ramps, bumpers and tricky greens."
  },
  {
    id: "musical-maze",
    title: "Musical Maze",
    file: "games/musical-maze/musical-maze.swf",
    blurb: "Find your way through the maze and collect the instruments."
  },
  {
    id: "my-new-room",
    title: "My New Room",
    file: "games/my-new-room.swf",
    blurb: "Decorate a room your way.",
    scaleToFit: true
  },
  {
    id: "n",
    title: "N",
    file: "games/n.swf",
    blurb: "Ninja platformer. Dodge the drones, grab the gold."
  },
  {
    id: "night-fury-maker",
    title: "Night Fury Maker",
    file: "games/night-fury-maker.swf",
    blurb: "Design your own Night Fury dragon."
  },
  {
    id: "nimball-rewind",
    title: "Nimball Rewind",
    file: "games/nimball-rewind.swf",
    blurb: "Roll the ball to the goal, then rewind time to undo your mistakes.",
    scaleToFit: true // draws at a fixed size in the corner otherwise
  },
  {
    id: "off-the-rails",
    title: "Off the Rails",
    file: "games/off-the-rails.swf",
    blurb: "Lay down track and keep the train moving.",
    scaleToFit: true // switches Flash scaling off, like Gravity Guy
  },
  {
    id: "orb",
    title: "Orb",
    file: "games/orb.swf",
    blurb: "Guide the orb through every level."
  },
  {
    id: "orb-2",
    title: "Orb 2",
    file: "games/orb-2.swf",
    blurb: "More orb, more levels."
  },
  {
    id: "pac-man",
    title: "Pac-Man",
    file: "games/pac-man.swf",
    blurb: "Eat the dots, dodge the ghosts."
  },
  {
    id: "papa-louie-2",
    title: "Papa Louie 2: When Burgers Attack!",
    file: "games/papa-louie-2.swf",
    blurb: "Burgers have gone wild. Save the day!"
  },
  {
    id: "papa-louie-3",
    title: "Papa Louie 3: When Sundaes Attack!",
    file: "games/papa-louie-3.swf",
    blurb: "Sweet treats, sour villains."
  },
  {
    id: "papa-louie",
    title: "Papa Louie: When Pizzas Attack!",
    file: "games/papa-louie.swf",
    blurb: "Rescue the customers from the pizza monsters."
  },
  {
    id: "papas-bakeria",
    title: "Papa's Bakeria",
    file: "games/papas-bakeria.swf",
    blurb: "Bake pies to order and keep customers happy."
  },
  {
    id: "papas-burgeria",
    title: "Papa's Burgeria",
    file: "games/papas-burgeria.swf",
    blurb: "Grill, build and serve the perfect burger."
  },
  {
    id: "papas-cheeseria",
    title: "Papa's Cheeseria",
    file: "games/papas-cheeseria.swf",
    blurb: "Grilled cheese and fries, made to order."
  },
  {
    id: "papas-cupcakeria",
    title: "Papa's Cupcakeria",
    file: "games/papas-cupcakeria.swf",
    blurb: "Bake, frost and top cupcakes for every season."
  },
  {
    id: "papas-donuteria",
    title: "Papa's Donuteria",
    file: "games/papas-donuteria.swf",
    blurb: "Shape, fry and decorate donuts."
  },
  {
    id: "papas-freezeria",
    title: "Papa's Freezeria",
    file: "games/papas-freezeria.swf",
    blurb: "Blend sundaes on a sunny island."
  },
  {
    id: "papas-hot-doggeria",
    title: "Papa's Hot Doggeria",
    file: "games/papas-hot-doggeria.swf",
    blurb: "Hot dogs, drinks and popcorn at the ballpark."
  },
  {
    id: "papas-pancakeria",
    title: "Papa's Pancakeria",
    file: "games/papas-pancakeria.swf",
    blurb: "Flip pancakes and pour drinks for the breakfast rush."
  },
  {
    id: "papas-pastaria",
    title: "Papa's Pastaria",
    file: "games/papas-pastaria.swf",
    blurb: "Cook pasta just right and serve it with bread."
  },
  {
    id: "papas-pizzeria",
    title: "Papa's Pizzeria",
    file: "games/papas-pizzeria.swf",
    blurb: "Take orders, top pizzas, keep customers happy."
  },
  {
    id: "papas-scooperia",
    title: "Papa's Scooperia",
    file: "games/papas-scooperia.swf",
    blurb: "Scoop ice cream onto fresh-baked cookies."
  },
  {
    id: "papas-sushiria",
    title: "Papa's Sushiria",
    file: "games/papas-sushiria.swf",
    blurb: "Roll sushi and brew bubble tea to order."
  },
  {
    id: "papas-taco-mia",
    title: "Papa's Taco Mia!",
    file: "games/papas-taco-mia.swf",
    blurb: "Build tacos with every topping your customers want."
  },
  {
    id: "papas-wingeria",
    title: "Papa's Wingeria",
    file: "games/papas-wingeria.swf",
    blurb: "Fry wings, toss them in sauce and plate them up."
  },
  {
    id: "pest-control",
    title: "Pest Control",
    file: "games/pest-control.swf",
    blurb: "Deal with the bugs before they take over."
  },
  {
    id: "pinball-adventure",
    title: "The Pinball Adventure",
    file: "games/pinball-adventure.swf",
    blurb: "Flip, bounce and rack up the points."
  },
  {
    id: "pizzatron-3000",
    title: "Pizzatron 3000",
    file: "games/pizzatron-3000.swf",
    blurb: "Top pizzas to order before they roll off the line."
  },
  {
    id: "pokemon-towering-legends",
    title: "Pokémon Towering Legends",
    file: "games/pokemon-towering-legends.swf",
    blurb: "Pokémon fan tower-building-time-tester!"
  },
  {
    id: "portal",
    title: "Portal: The Flash Version",
    file: "games/portal.swf",
    blurb: "Think with portals, in 2D."
  },
  {
    id: "raft-wars",
    title: "Raft Wars",
    file: "games/raft-wars.swf",
    blurb: "Defend your treasure from raft-riding raiders."
  },
  {
    id: "raft-wars-2",
    title: "Raft Wars 2",
    file: "games/raft-wars-2.swf",
    blurb: "More rafts, more water balloons, more war."
  },
  {
    id: "red-ball-2",
    title: "Red Ball 2",
    file: "games/red-ball-2.swf",
    blurb: "More rolling, more bouncing.",
    scaleToFit: true,
    // First start on a page: unclickable credits or a grey screen; a restart
    // always fixes it, so do one automatically.
    restartOnLoad: true,
    // Starts on a grey/black screen at random while King.com's counter and
    // MochiBot (both long gone, and blocked here) fail; answer them locally.
    urlRewrite: [
      ["^https?://(www\\.)?mygame\\.com/.*$", "/game-stubs/empty.txt"],
      ["^https?://([a-z0-9-]+\\.)?king\\.com/.*$", "/game-stubs/empty.txt"],
      ["^https?://core\\.mochibot\\.com/.*$", "/game-stubs/empty.swf"]
    ]
  },
  {
    id: "red-ball-3",
    title: "Red Ball 3",
    file: "games/red-ball-3.swf",
    blurb: "Roll on through a brand new set of levels.",
    scaleToFit: true
  },
  {
    id: "red-ball-4-vol-1",
    title: "Red Ball 4: Volume 1",
    file: "games/red-ball-4-vol-1.swf",
    blurb: "Stop the evil black squares from squaring the world.",
    scaleToFit: true
  },
  {
    id: "red-ball-4-vol-2",
    title: "Red Ball 4: Volume 2",
    file: "games/red-ball-4-vol-2.swf",
    blurb: "The squares are back. Roll them out.",
    scaleToFit: true
  },
  {
    id: "red-ball-4-vol-3",
    title: "Red Ball 4: Volume 3",
    file: "games/red-ball-4-vol-3.swf",
    blurb: "Into the factory for the final fight.",
    scaleToFit: true
  },
  {
    id: "red-ball",
    title: "Red Ball: Definitive Edition",
    file: "games/red-ball.swf",
    blurb: "Roll, bounce and push your way through each level.",
    // The .swf is patched: its first frame jumped straight to the menu
    // (gotoAndStop(3)) before Ruffle had read the rest of the file, freezing
    // the browser until Ruffle's 15-second script limit. It now calls play()
    // instead. Unpatched original: data/original-game-files/red-ball.swf.
    // Switches Flash scaling off and draws at 550 x 400 in the middle of the
    // window, leaving wide empty borders around it.
    scaleToFit: true,
    // Same dead services as Red Ball 2 (King.com counter, MochiBot): answer
    // them locally instead of leaving the requests to be blocked.
    urlRewrite: [
      ["^https?://(www\\.)?mygame\\.com/.*$", "/game-stubs/empty.txt"],
      ["^https?://([a-z0-9-]+\\.)?king\\.com/.*$", "/game-stubs/empty.txt"],
      ["^https?://core\\.mochibot\\.com/.*$", "/game-stubs/empty.swf"]
    ]
  },
  {
    id: "rhythm-railroad",
    title: "Rhythm Railroad",
    file: "games/rhythm-railroad/rhythm-railroad.swf",
    blurb: "Keep the beat and keep the train rolling."
  },
  {
    id: "rollercoaster-creator",
    title: "Rollercoaster Creator",
    file: "games/rollercoaster-creator.swf",
    blurb: "Build a coaster track, then ride it."
  },
  {
    id: "rubble-trouble-moscow",
    title: "Rubble Trouble: Moscow",
    file: "games/rubble-trouble-moscow.swf",
    blurb: "гул!!! гул!!! гул!!!",
    scaleToFit: true,
    quality: "low" // lags at full quality
  },
  {
    id: "rubble-trouble-new-york",
    title: "Rubble Trouble: New York",
    file: "games/rubble-trouble-new-york.swf",
    blurb: "BOOM!!! BOOSH!!! BADOOOOOOOM!!!"
  },
  {
    id: "rubble-trouble-tokyo",
    title: "Rubble Trouble: Tokyo",
    file: "games/rubble-trouble-tokyo.swf",
    blurb: "EXPLOSIONS!!! BUILDINGS!!! MASS DESTRUCTION!!!"
  },
  {
    id: "run",
    title: "Run",
    file: "games/run.swf",
    blurb: "Run and jump through a tunnel in space."
  },
  {
    id: "run-2",
    title: "Run 2",
    file: "games/run-2.swf",
    blurb: "Run, jump and flip through tunnels in space."
  },
  {
    id: "samurai-jack",
    title: "Samurai Jack",
    file: "games/samurai-jack.swf",
    blurb: "Fight your way through as Samurai Jack.",
    // Same missing sponsor intro as Ed, Edd, and Eddy's Candy Machine; answer with an empty one.
    urlRewrite: [
      ["orbitPowered\\.swf$", "/game-stubs/empty.swf"]
    ]
  },
  {
    id: "skywire",
    title: "Skywire",
    file: "games/skywire.swf",
    blurb: "Get the cable car safely to the end of the line."
  },
  {
    id: "space-cadet-pinball",
    title: "3D Pinball: Space Cadet",
    // HTML5 (WebAssembly), copied with its files; details at the top of its
    // index.html. Keeps no high scores between visits (the build never turns
    // its storage on), so there's nothing for cloud saves to keep.
    file: "games/space-cadet-pinball/index.html",
    blurb: "The classic Windows pinball table. Z and / flip, Space launches.",
    player: "html5",
    ratio: "4 / 3",
    frameSize: "800 x 600" // draws only black after any resize otherwise
  },
  {
    id: "stickman-hook",
    title: "Stickman Hook",
    // HTML5, copied with its files; changes listed at the top of its
    // index.html. Saves progress in the browser, not with the account.
    file: "games/stickman-hook/index.html",
    blurb: "Swing from hook to hook and fling yourself to the finish.",
    player: "html5",
    ratio: "16 / 9"
  },
  {
    id: "sues-tomato-factory",
    title: "Sue's Tomato Factory",
    file: "games/sues-tomato-factory.swf",
    blurb: "Help Sue keep the tomato factory running."
  },
  {
    id: "super-mario-63",
    title: "Super Mario 63",
    file: "games/super-mario-63.swf",
    blurb: "Fan-made Mario adventure collecting Shine Sprites and Star Coins."
  },
  {
    id: "super-mario-flash",
    title: "Super Mario Flash",
    file: "games/super-mario-flash.swf",
    blurb: "Fan-made Mario platformer, with a level editor."
  },
  {
    id: "super-mario-flash-2",
    title: "Super Mario Flash 2",
    file: "games/super-mario-flash-2.swf",
    blurb: "The sequel to Super Mario Flash, with power-up suits and a level editor."
  },
  {
    id: "super-smash-flash",
    title: "Super Smash Flash",
    file: "games/super-smash-flash.swf",
    blurb: "The original fan-made platform fighter."
  },
  {
    id: "powerpuff-girls-puppybots",
    title: "The Powerpuff Girls: Attack of the Puppybots",
    file: "games/powerpuff-girls-puppybots.swf",
    blurb: "Beat this bullet-mania as Bubbles, Blossom, and Buttercup."
  },
  {
    id: "worlds-hardest-game",
    title: "The World's Hardest Game",
    file: "games/worlds-hardest-game.swf",
    blurb: "Red square, blue dots, yellow coins. Good luck."
  },
  {
    id: "worlds-hardest-game-2",
    title: "The World's Hardest Game 2",
    file: "games/worlds-hardest-game-2.swf",
    blurb: "Somehow even harder."
  },
  {
    id: "worlds-hardest-game-3",
    title: "The World's Hardest Game 3",
    file: "games/worlds-hardest-game-3.swf",
    blurb: "The square is back. So are the dots."
  },
  {
    id: "this-is-the-only-level",
    title: "This Is the Only Level",
    file: "games/this-is-the-only-level.swf",
    blurb: "One level. Every time you beat it, the rules change."
  },
  {
    id: "this-is-the-only-level-too",
    title: "This Is the Only Level Too",
    file: "games/this-is-the-only-level-too.swf",
    blurb: "The sequel: the same one level, with a whole new set of twists.",
    urlRewrite: [
      ["^https?://[a-z]+\\.swfstats\\.com/.*$", "/game-stubs/empty.txt"],
      ["^https?://agi\\.armorgames\\.com/.*$", "/game-stubs/empty.swf"]
    ]
  },
  {
    id: "thin-ice",
    title: "Thin Ice",
    file: "games/thin-ice.swf",
    blurb: "Melt every ice tile without getting stuck."
  },
  {
    id: "tom-and-jerry-trap-o-matic",
    title: "Tom and Jerry: Trap-o-Matic",
    file: "games/tom-and-jerry-trap-o-matic.swf",
    blurb: "Build chain-reaction traps to catch Jerry."
  },
  {
    id: "toxic-2",
    title: "Toxic 2",
    file: "games/toxic-2.swf",
    blurb: "That's... a lot of goo."
  },
  {
    id: "trials",
    title: "Trials: Flash Version",
    file: "games/trials.swf",
    blurb: "Ride a trials bike over every obstacle without crashing."
  },
  {
    id: "trials-2",
    title: "Trials 2",
    file: "games/trials-2.swf",
    blurb: "Tougher tracks for your trials bike."
  },
  {
    id: "twang",
    title: "Twang",
    file: "games/twang/twang.swf",
    blurb: "Swing, stretch and fling across rubber bands."
  },
  {
    id: "ultimate-flash-sonic",
    title: "Ultimate Flash Sonic",
    file: "games/ultimate-flash-sonic.swf",
    blurb: "Gotta go fast!"
  },
  {
    id: "unfair-mario",
    title: "Unfair Mario",
    file: "games/unfair-mario.swf",
    blurb: "A Mario-style platformer with a few surprises along the way."
  },
  {
    id: "vvvvvv",
    title: "VVVVVV",
    file: "games/vvvvvv.swf",
    blurb: "Flip gravity instead of jumping.",
    ratio: "4 / 3"
  },
  {
    id: "warriors-hunting-game",
    title: "Warriors: Hunting Game",
    file: "games/warriors-hunting-game.swf",
    blurb: "Hunt prey through the forest as a Warrior cat."
  },
  {
    id: "wolf-maker",
    title: "Wolf Maker",
    file: "games/wolf-maker.swf",
    blurb: "Design your own wolf."
  },
  {
    id: "yin-yang",
    title: "Yin Yang",
    file: "games/yin-yang/yin-yang.swf",
    blurb: "Light and dark, two worlds at once."
  }
];
