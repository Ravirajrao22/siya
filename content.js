// ============================================================================
//  content.js — Edit all birthday text, photos, wishes, compliments & awards
// ============================================================================
//  HOW TO ADD PHOTOS:
//  1. Put your photos inside the /photos folder (e.g., photo1.jpg, photo2.png).
//  2. Update the `photos` list below with the exact filenames and short captions.
//  3. No backend needed — works out of the box on Netlify or Vercel!
//
//  HOW TO ADD MUSIC:
//  Put an MP3 file named `music.mp3` in the main folder (next to index.html).
//  If no music.mp3 is present, the site works silently with zero errors.
// ============================================================================

window.PARTY_CONTENT = {
  recipientName: "Siya",
  groupName: "AasaMedChem",

  // Stage 1: Intro
  intro: {
    teaser: "Psst... Siya! We made you something. 🎁",
    tapHint: "Tap the gift box to open! 🎁",
    mascotGreeting: "Hey Siya! Ready for a little AasaMedChem surprise? 🧁"
  },

  // Stage 2: Banner & Poppable Balloons (compliments revealed on pop)
  banner: {
    headline: "Happy Birthday, Siya!",
    subtitle: "Pop all the balloons for tiny truths from your favorite team! 🎈",
    mascotLine: "Go on, pop 'em! Every balloon hides a little truth. ✨"
  },

  compliments: [
    { color: "peach", text: "Always brings good vibes to ops!" },
    { color: "sky", text: "10/10 energy, even on Mondays!" },
    { color: "mint", text: "Makes every workday brighter!" },
    { color: "lemon", text: "Certified smile starter!" },
    { color: "lavender", text: "The best teammate around!" },
    { color: "peach", text: "Pure sunshine in human form!" }
  ],

  // Stage 3: Cake & Candles
  cake: {
    heading: "Time for cake! 🎂",
    instruction: "Tap every candle to blow it out! ✨",
    candleCount: 5,
    wishPrompt: "Make a wish! ✨",
    wishSubtext: "All candles out! Wishing you the happiest year ahead, Siya! 🎂",
    relightLabel: "Light candles again 🎂",
    mascotBefore: "Tap each little flame to blow out your candles! 🎂",
    mascotAfter: "Yay! Close your eyes and make a big wish! ✨"
  },

  // Stage 4: Photo Wall
  // Put your image files in the /photos folder and list them below.
  photoWall: {
    heading: "Our Photo Wall ✨",
    subtitle: "Tap any polaroid to take a closer look!",
    mascotLine: "Look at these! Tap any photo to zoom in. ✨"
  },

  photos: [
    {
      src: "photos/photo1.jpg",
      caption: "Tiny Siya!",
      tilt: -3,
      tapeColor: "mint"
    },
    {
      src: "photos/photo2.jpeg",
      caption: "Wink mode: ON",
      tilt: 2.5,
      tapeColor: "peach"
    },
    {
      src: "photos/photo3.jpeg",
      caption: "All smiles!",
      tilt: -2,
      tapeColor: "lemon"
    },
    {
      src: "photos/photo4.jpeg",
      caption: "Looking fabulous",
      tilt: 3,
      tapeColor: "lavender"
    },
    {
      src: "photos/photo5.jpeg",
      caption: "Sunflower energy",
      tilt: -2.5,
      tapeColor: "sky"
    },
    {
      src: "photos/photo6.jpeg",
      caption: "Pure sunshine",
      tilt: 2,
      tapeColor: "peach"
    }
  ],

  // Stage 5: Wish Jar (exact wording from the team)
  wishJar: {
    heading: "The Wish Jar 🧁",
    subtitle: "Tap each folded note to read a wish from us! ✨",
    mascotLine: "Six folded notes inside — tap each one to peek! 🎁"
  },

  wishes: [
    {
      name: "Madhav",
      role: "Founder",
      doodle: "star",
      color: "lemon",
      emoji: "🎂",
      message:
        "Happy Birthday, Siya! 🎂 Cake is approved by management. No work today, no deadlines. Wishing you a year of great growth! 🚀"
    },
    {
      name: "Manya",
      role: "Operations Manager",
      doodle: "crown",
      color: "peach",
      emoji: "🥳",
      message:
        "Happy Birthday, Siya! 🥳 No work today, no deadlines. Your only task is to enjoy! 👑"
    },
    {
      name: "Anushka",
      role: "Operations",
      doodle: "cupcake",
      color: "lavender",
      emoji: "🧁",
      message:
        "Happy Birthday, partner! Work is more fun with you, and yes, I want the biggest slice."
    },
    {
      name: "Amit",
      role: "Operations",
      doodle: "rocket",
      color: "sky",
      emoji: "✨",
      message:
        "Happiness dispatched, Siya! Delivery expected all year long."
    },
    {
      name: "Raviraj",
      role: "Tech Lead",
      doodle: "laptop",
      color: "mint",
      emoji: "🎂",
      message:
        "I checked your birthday for bugs and found only awesomeness. Have a great one!"
    },
    {
      name: "Vardaan",
      role: "Junior Developer",
      doodle: "balloon",
      color: "peach",
      emoji: "🎈",
      message:
        "console.log('Siya is awesome'); Tested many times, same output!"
    }
  ],

  // Stage 6: Funny Office Awards
  awardsSection: {
    heading: "AasaMedChem Annual Awards ✨",
    subtitle: "Unanimously voted by your favorite coworkers (tap a trophy to cheer!)",
    mascotLine: "Drumroll please... you swept every single category! 🎂"
  },

  awards: [
    {
      title: "Chief Smile Officer ✨",
      badge: "trophy",
      color: "lemon",
      note: "For turning busy days into giggles."
    },
    {
      title: "Snack Department Head 🧁",
      badge: "cookie",
      color: "peach",
      note: "For keeping break-time morale sky high."
    },
    {
      title: "Best Person to Sit Next To 🎈",
      badge: "sparkles",
      color: "mint",
      note: "Zero boring hours guaranteed."
    }
  ],

  // Stage 7: Finale
  finale: {
    paragraphs: [
      "Dear Siya 💛",
      "Thank you for all your hard work. The follow-ups, the patience, the little things you handle so well: we see them, and we truly appreciate you. 🙌",
      "You make AasaMedChem a happier place to work.",
      "May your future be bright, your dreams big and your success even bigger. 🌟",
      "Keep shining and keep smiling. 😊",
      "Happy Birthday! 🎉",
      "With warm wishes, Madhav, Manya, Anushka, Amit, Raviraj and Vardaan"
    ],
    confettiButton: "Throw more confetti! ✨",
    replayButton: "Replay the party 🎁",
    mascotLine: "Happy Birthday again, Siya! We're so lucky to work with you! 🧁"
  },

  // Optional custom GIFs / WebPs inside /gifs (lazy-loaded only when needed)
  gifs: {
    dancingCupcake: "gifs/dancing-cupcake.gif",
    clappingStar: "gifs/clapping-star.gif",
    floatingBalloons: "gifs/floating-balloons.gif",
    partyPopper: "gifs/party-popper.gif",
    catSoloWebp: "gifs/cat-solo.webp",
    catSoloGif: "gifs/cat-solo.gif",
    catTrioGif: "gifs/cat-trio.gif",
    catWishes: "gifs/cat-wishes.gif"
  },

  trioPolaroidCaption: "Our dance squad for your special day 🐾💛",

  // Audio settings
  musicSrc: "music.mp3"
};
