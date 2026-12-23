# Nobody sat with Croc

An illustrated children's story about a crocodile, a panda and the friends who sat down beside them.

**Read it here:** https://nobody-sat-with-croc.vercel.app/

![The valley where the story happens](story-images/preview.jpg)

## Features

- **Book:** read one page at a time with buttons, arrow keys or a swipe. It remembers your page.
- **Read to me:** the device's own voice reads the story, lights up each word and turns the pages. Tap a word to hear it alone.
- **Games and quiz:** find the apple pip, match the pairs, then see what you remember
- **Postcards:** choose a place, friends and a message, then save or share the picture
- **Stickers:** six to collect, kept in your browser, with a certificate for finding them all
- **Works offline:** after the first visit the story opens without internet, and it can be installed like an app

## Accessibility

- Works with a keyboard, with a skip link and clear focus outlines
- Page changes, hints and quiz answers are announced to screen readers
- Every story picture has a description
- Preferences for text size, letter spacing, high contrast, night colours, voice speed and movement
- Follows the device's dark mode and reduced motion settings

## Run it on your computer

Double-click `index.html`. Saving pictures, offline reading and installing need a web address, so they work only on the live site or a local server.

## Files

```
index.html              the page and the words of the story
css/story.css           the design
js/prefs.js             applies saved preferences before the page is drawn
js/story.js             book, voice, apple game, quiz, stickers and sharing
js/pairs.js             the matching game
js/pictures.js          the postcard and certificate
sw.js                   keeps a copy for reading offline
manifest.webmanifest    lets people install it
story-images/           the pictures
```

The pictures were generated with AI (Google Gemini).
