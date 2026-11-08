# Design

## The idea

A deck was a stack of punched cards. Almost every part of the interface comes from the machines around it, and it should be possible to say which part.

| In the product | Comes from |
| --- | --- |
| Command card | An IBM card with a cut corner. The holes are real character code |
| Card colours | Shops sorted jobs by coloured card stock. Each tool has one |
| Tool picker | Sorter pockets, as tall as the number of cards in them |
| Search field | A keypunch. Each key you press punches a column |
| Blog and text pages | Fanfold printer paper with tractor holes |
| Back to top | Rewinds the deck. The stripe is the line people drew across a deck to keep it in order |
| Job | A stack of cards fed in order |
| Page not found, offline | A card jam, and a reader with its cable out |
| Mouse cursor | The punch die |

If a new part has no answer to "what is this in the machine room?", keep it plain.

## Colour

| Theme | Floor | Panel | Action |
| --- | --- | --- | --- |
| Day shift | `#dde4e9` | `#1b3a8f` | `#d93a14` |
| Night shift | `#0d1418` | `#0f2a33` | `#ffb31a` |
| Graphite | `#1b1c1f` | `#2f3238` | `#ff7a52` |
| Blueprint | `#123a7a` | `#0b2654` | `#ffe066` |

Cards keep their stock colour in the light theme. In dark themes the stock tints the card and the holes light up. Colours are set at the top of `src/css/base.css`.

## Type

Hepta Slab for headings, Archivo for text, JetBrains Mono for commands. Ligatures are off, because `!=` and `--` must look like what you type.

## Layout and touch

One grid, 1136 pixels wide. Touch targets are at least 44 pixels. Sheets rise from the bottom on phones and can be dragged down. Alerts and menus follow iPhone shapes. Nothing uses a browser default dialog.

## Motion, sound and vibration

Things move like cards: they drop, slide, riffle and feed. Short feedback takes 150 to 300 ms, and large moves stay under a second. Sounds are made in code and are off until someone turns them on. With reduced motion set in the system or in Settings, all of it stops.

The movement lives in `src/css/motion.css` and `src/js/motion.js`.

- **Illustrations react.** The reader feeds faster as you scroll, and its green and red keys work. The jam crumples in front of you. The unplugged cable connects when you are back online. The desk shows day or night as it is in Kathmandu, and its lamp has a switch.
- **Drawings are inked first.** Each one draws its outline once, then the colour comes in.
- **Scrolling.** Anything tied to the scroll bar uses transform and opacity only. Cards animate once as they arrive and keep nothing running after that.
- **Loops stop off screen.** So does the paper in the hero, and it also stops when the tab is hidden.
- **Check a slow processor.** Scrolling a tool page should stay near 60 frames a second with the processor slowed to half speed in the browser tools.

## Words

- Say what happens, in the words people use. "Copied git status", not "Success".
- Explain the card terms where they first appear.
- No emoji and no long dashes.
- Do not claim what has not been checked.
- Empty and error states say what to do next.
