// ============================================================
// MEDIA CONFIGURATION
// Add your photos, videos, and audio paths here.
// Place files in the public/ folder.
// ============================================================

export const MEDIA = {
  // ---- Background music (plays throughout) ----
  bgMusic: '/audio/background.mp3',

  // ---- Your recorded voice message ----
  voiceMessage: '/audio/myvoice.mp3',

  // ---- Carrying video (most important romantic scene) ----
  carryingVideo: '/videos/romantic-birthday-garden.mp4',
  carryingVideoFallback: '/videos/birthday-carry.mp4',

  // ---- Photos: add as many as you want ----
  // Format: { src: '/images/filename.jpg', caption: 'Your caption here' }
  photos: [
    {
      src: '/images/photo1.jpg',
      caption: 'Every moment with you is magic ❤️',
    },
    {
      src: '/images/photo2.jpg',
      caption: 'My favourite person in the world 🌹',
    },
    {
      src: '/images/photo3.jpg',
      caption: 'Forever and always, yours ❤️',
    },
    {
      src: '/images/photo4.jpg',
      caption: 'You make everything beautiful 💫',
    },
    {
      src: '/images/photo5.jpg',
      caption: 'My heart is home when I am with you ❤️',
    },
  ],

  // ---- Girlfriend's main photo (shown in birthday reveal) ----
  girlfriendPhoto: '/images/girlfriend.jpg',

  // ---- Couple photo (used in final scene) ----
  couplePhoto: '/images/couple.jpg',
};

// ============================================================
// PERSONAL MESSAGES — customise freely
// ============================================================
export const MESSAGES = {
  heroLine1: 'Hey, Bachaa... ❤️',
  heroLine2: 'I have created something special just for you.',
  openButton: 'OPEN YOUR GIFT ❤️',

  birthdayHeading: 'HAPPY BIRTHDAY, MY PRINCESS ❤️',
  birthdaySubtitle: 'Today is your special day!',

  carryingCaption: 'Happy Birthday, Bachaa! ❤️',

  voiceSubtitles: 'हैप्पी बर्थडे बच्चा। तुम मेरे लाइफ स्पेशल person हो। I love you.',

  galleryTitle: 'Every moment with you is a beautiful memory ❤️',

  cakeTitle: 'Make a Wish, Bachaa! 🎂',
  cakeButton: 'BLOW THE CANDLES ❤️',

  loveLetter: `Happy Birthday, Bachaa ❤️

Tum meri life ke sabse special person ho.
Tumhari smile meri duniya ko beautiful bana deti hai.
Main hamesha chahta hoon ki tum khush raho.
Tumhari har wish poori ho.

I love you so much! ❤️`,

  finalHeading: 'HAPPY BIRTHDAY, BACHA ❤️',
  finalSub: 'Forever Special. Forever Loved.',
  replayButton: 'RELIVE OUR MAGIC ❤️',
};
