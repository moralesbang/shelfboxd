# Product

Shelfboxd is a website in the style of Letterboxd that starts with video games. People log the games they have played, rate and review them, and keep a list of games to play.

Two things set it apart:

1. **An immersive experience.** Each person has a 3D shelf of games. They can take a case out, turn it almost as if they held it, and see its cover and details.
2. **How a game was played.** People watch a film, but they play a game in many ways. Shelfboxd records how someone played a game, not only that they played it.

## Scope

- It starts with games, and for now only with PlayStation games (decided on 2026-12-19).
- It is only a website. There is no mobile app for now.
- One idea for the future is to add books and films, and perhaps other hobbies. The data is generic from the start for that reason: see [ADR 04](adr/04-store-items-with-a-type.md).

It is a personal, non-commercial portfolio project. It has no users yet and no planned launch.

## The name

The name nods to Letterboxd, so people get the reference at once. It also names the shelf, which is what makes the experience different. A shelf can hold any collection, so the name does not tie the project to games.

## Rules for the first version

### Language

- The interface is in English and Spanish.
- It follows the language that the person has set in their browser. If that is neither of the two, it uses English.

The status labels below are the Spanish ones. The English ones are an [open question](#open-questions).

### Account and privacy

- Google is the only way to sign in. See [ADR 06](adr/06-sign-in-with-google-through-better-auth.md).
- After the first sign-in, each person chooses a unique username, which they can change later. The home page sends them to that screen until they have one.
- A username has 3 to 20 characters: only unaccented letters from A to Z, numbers and underscores. Uppercase and lowercase letters count as the same.
- The public profile shows the username. It never shows the name, the photo or the email of the Google account.
- People can upload a profile photo. Without one, the profile shows a small symmetrical creature in pixel art, with its own colors. It is generated from the identifier of the account, so it stays the same if the username changes.
- Every profile, shelf, review and rating is public. There are no private profiles and no visibility settings.
- The wishlist is always private, with no setting to publish it.
- Signed-in owners can reach their settings and display preferences. These are private and stay out of the public profile. Only the owner can manage their content.

### Library

- There is one entry for each person and game, with no history of playthroughs.
- An entry has a status, the year played, the consoles, and an optional rating and review. The first version records nothing else about how the game was played.
- Shelfboxd stores the exact date when the game was added. This is internal data that the interface does not show for now.
- Owners can edit an entry, including its status and consoles. They can also [return a game to the wishlist](#wishlist).

### Status

An entry has one status, shared by all its consoles:

- «Lo jugué» (I played it). It does not mean that the person finished the game.
- «Lo estoy jugando» (I'm playing it).
- «Lo dejé a medias» (I left it unfinished).

Shelfboxd does not record a percentage of progress.

### Year played

- To log a game with any status, the person must choose or confirm the year they played it. They can estimate it if they do not remember.
- The month is optional. Shelfboxd does not ask for the day or store it.
- If IGDB has the year of the first release, the picker suggests it. The suggestion alone is not enough to save the entry. If IGDB has no year, the person still has to choose one.
- The picker is not a generic list of years that goes back to 1900. The first year is 1994, when PlayStation went on sale.
- The year and the month cannot be in the future.

### Consoles

- An entry needs at least one console, whatever its status.
- The options are the platforms that IGDB lists for the game and that Shelfboxd supports.
- If there is one option, Shelfboxd assigns it without asking. If there are several, the person marks one or more.
- On the shelf, someone who played on several consoles can choose which case is the main one and appears first. Until they do, it is the first console that they marked. They can switch between the cases without duplicating the entry.

### The case

- The game page uses the newest console in `supportedConsoles` with a case model. A PS3 game gets the clear PS3 case unless it also supports PS4 or PS5. A PS4 game gets PS4 unless it also supports PS5. PS5 games, including cross-generation releases, get PS5. Until older models exist, a list with only PS1 or PS2, or an empty list, falls back to PS5. Ember Hollow stays on PS5. There is no console picker on this page yet.

- For now, the back of the case shows the name and the summary of the game, as it does today.

### Rating and review

- Both are optional with any status, and people can add them later.
- Each person gives a game one rating, shared by all its consoles.
- The scale goes from half a star to five stars, in steps of half a star.

### Wishlist

- The wishlist is a separate list of games to play later, as in Letterboxd. It is not a fourth status.
- Adding a game to it does not ask for a console or a year.
- When a person logs a game from the wishlist, it leaves the wishlist automatically. This happens once the year is chosen or confirmed and the entry has at least one console.
- A game cannot be on the shelf and in the wishlist at once, not even to play it again on another console.
- A game that came from the wishlist can always return to it, with its original date. The entry is deleted. If it has a rating or a review, Shelfboxd first warns that they will be lost, and the person confirms or cancels.
- Search results show whether a game is already in the wishlist. The person can log it there, without opening the wishlist or removing the game by hand.

**Example.** *Elden Ring* is in someone's wishlist. They find it in the search, choose «Lo estoy jugando» and confirm the year. Shelfboxd assigns the console if there is one option, or asks if there are several. The game then moves from the wishlist to the shelf.

## Open questions

Before writing the interface text:

- [ ] What are the English labels of the three statuses? The proposal is "Played", "Playing" and "Unfinished".

Before building the public profile:

- [ ] Where are the uploaded profile photos stored?

Before building the shelf:

- [ ] What exactly happens when someone takes a case out and turns it?
- [ ] What do the shelf and its surroundings look like?
