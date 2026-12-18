# Sona Toon School

A learning game where cartoon teachers help you learn. It is made for blind and
sighted players, ages 1 to 38.

Every screen talks: instructions, questions, answers and stories are all read
aloud, and each teacher has a voice of their own. You can turn the voice off in
Settings. Catchy music and fun sounds play throughout. Turn them down or off in
Settings, or with F3 and F4.

## The subjects and teachers

- Learning Arcade, with Zuzu: five original learning games that fit every
  level, from toddlers to college students and adults up to 38. Answer Catch (move your basket
  under the falling right answer), Balloon Pop (pop the right balloon before it
  floats away), Stepping Stones (jump across the river on the right answers),
  True or False Speed Spin (T or F against the clock) and Pip's Echo (play back
  a growing tune of notes from left, up, right and down). Sounds come from the
  left or right to show where things are; every game also has buttons. Toddler
  games have no timers.
- Music Class, with Melody Mouse: your computer keyboard is the instrument,
  and every key makes a different sound. The middle row from A is a piano, the
  top row has the in-between notes and four chords, the bottom row plays low
  notes, and the number row plays drums and fun sounds. Six instruments (piano,
  xylophone, flute, guitar, organ, robot synth) with Up and Down, higher or
  lower with Left and Right, record (F5), play back (F6) and note names (F7).
  For every age: Free Play, Learn a Song (seven old public domain songs, easy
  to harder, key by key), Copy
  the Note (higher or lower hints) and Music Facts.
  On a phone or touch screen, tap any key on the keyboard picture, or swipe
  across the keys to play each one; a mouse works the same way on Linux.
- Letters and Sounds, with Pip the Songbird. Learn the ABCs, Find the Letter,
  Letter Sounds, ABC Order, and Pip's Music Ears (count beats, high or low).
- Reading and Spelling, with Biscuit the Mystery Pup. Mystery Words, Spelling
  Detective, Word Match Pairs.
- Math, with Jasper Jackrabbit. Carrot Quick Math, Word Problems, Bigger or
  Smaller, Number Match Pairs.
- Story Time, with Patch and Button the rag dolls. Twelve stories, each
  followed by three questions, and twelve nursery rhymes with Mother Goose.
- Manners and Kindness, with the Tin Man. Magic Words, Kind or Unkind, Manners
  Lessons (ten short lessons read aloud) and Manners Match pairs.
- Matching Pairs, with Button. Animal Friends, Big and Little Letters, Rhyme
  Time and Opposites.
- Rhymes, with Mother Goose. Find the Rhyme, Finish the Rhyme.
- Shapes and Colors, with Hubert Bumbleton the hunter.
- Telling Time, with the White Rabbit.
- Nature and Science, with Peter Rabbit.
- Wonderland Words, with Alice.
- Maps and the World, with Dorothy.
- Brain Puzzles, with the Scarecrow.
- True or False, with Pinocchio. T or F Quick Facts and Pinocchio's Tall Tales.
  Press T for true or F for false.
- Picture Words, with Button. 29 simple words for kids, each with its own
  picture: Learn Picture Words, Find the Picture, and What Is It? riddles.
  Answer buttons show pictures, and every picture is also described in words.
- College and Adult Learning, with Professor Hoot the Owl. College Vocabulary,
  Word Roots, Money Smarts, Study Skills and College Life, Science and
  Psychology, History and Government, Statistics and Logic, and Literature and
  Writing.
- Whirlwind Review, with Zuzu the Whirlwind Wombat: questions from every subject.

There are six levels: Baby and Toddler (ages 1 to 2), Little Learner (ages 3
to 5), Kid (6 to 8), Big Kid (9 to 12), Teen (13 to 17) and College and Adult
(18 to 38). Every activity
changes with the level. Baby and Toddler always has two big choices, with
animal sounds, counting to 3, day and night, and simple true or false.

## About the characters

Biscuit, Patch, Button, Pip, Jasper, Hubert, Zuzu, Professor Hoot and Melody Mouse are new cartoon friends
made for this game. Mother Goose, Peter Rabbit (Beatrix Potter, 1902), Alice and
the White Rabbit (Lewis Carroll, 1865), Dorothy, the Scarecrow and the Tin Man
(L. Frank Baum, 1900) and Pinocchio (Carlo Collodi, 1883) come from old books that are in
the public domain. They are drawn and written fresh for this game, from the
books, not from any film or cartoon. No company's cartoon characters are used.
The stories with the new cast are new. The classic tales are short retellings,
and the nursery rhymes are traditional. All the music is original.

## Sign in and saving

Make a player with your name, an optional password and your level, or play as a
guest. The school menu has a "Sign in and save progress" section: it shows who
is playing, saves now, changes your password, or switches players. Progress
saves by itself after every answer: stars, stickers, trophies, best scores,
stories read, level and settings. A guest can make a player and keep the stars
already earned. Choose Continue to go back where you left off.

## Timers

Settings has "Timers in games". Turn it off and the Learning Arcade waits for
you: answers wait above the basket, balloons and stones never run out of time,
and True or False Speed Spin is 20 statements with no clock. Toddler games
never have timers.

## Keys

- Tab and the arrow keys move. Enter or Space presses a button.
- 1 to 9 choose an answer. R repeats the question. L plays the sounds again.
  N goes to the next question. Escape goes back.
- In True or False, T answers true and F answers false.
- In the Learning Arcade: arrow keys move or jump, 1 to 4 pop balloons, T and F
  answer, S tells your score, R repeats.
- F1 opens help. F2 turns the voice on or off. F3 turns sound effects on or off.
  F4 turns music on or off.

On a phone, tap the buttons, or use TalkBack: swipe to move and double tap to
choose. The Back button goes back.

## Play in a web browser

No download needed, on any phone, tablet or computer, including iPhone and iPad:
https://sona-groop.github.io/sona-toon-school/ (also
https://carol-weeks.github.io/sona-toon-school/). On an iPhone, choose Share,
then Add to Home Screen, to keep it like an app. Progress is saved in that
browser. Screen readers (VoiceOver, TalkBack, NVDA) work with it.

## Builds

- Linux (GTK 3 with GJS): `nix-build`, then run `result/bin/sona-toon-school`.
- Android: `cd mobile/android && nix-shell sdk.nix --run ./build.sh`.
- Windows: `nix-shell -p curl unzip zip nsis librsvg imagemagick python3 --run windows/build.sh`.

The lessons, stories, sounds and pictures are shared by every version, in
`www/`. Every sound and tune is made by the app itself as 24-bit, 48,000 Hz
stereo sound. The Linux app saves them as WAV files in
`~/.cache/sona-toon-school`.

## Tests

- `node tests/test_school.js` checks every activity at every level, every
  sound, and the WAV format.
- `electron tests/web_smoke.js` plays the phone and Windows app on a hidden
  screen.
- `SONA_TOON_SELFTEST=1 SONA_TOON_SILENT=1 result/bin/sona-toon-school` opens
  every page of the Linux app and quits. Run it on a hidden screen with its own
  folders.

## License

Sona Toon School is free software under the GNU Affero General Public License,
version 3 or later. See LICENSE.
Copyright (C) 2026 Carol and Josh (jhdrummer3).
