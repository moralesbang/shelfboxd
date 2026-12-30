# Research

This document holds what we found out about external sources, with the date of each finding. Check a finding again before you depend on it.

## IGDB

Checked on 2026-12-19 in the [official documentation](https://api-docs.igdb.com/).

- **Limits:** 4 requests per second, 8 open at once and 500 results per request. The token lasts about 60 days, and then it has to be renewed.
- **Search:** the search of IGDB only finds whole words, so it fails while someone types. Our search compares parts of the name instead, ignores accents and sorts by popularity.
- **Case images:** only the front. `image_types` has no type for the spine, the back or the disc.
- **Covers:** they are 3:4 and have no platform logos. In a sample of 7, the original size went from 600x800 to 1851x2468.
- **Platform logos:** the PlayStation logo and the console wordmarks belong to Sony. The case reads them from `public/logos/local/`, which Git ignores, and draws a plain text band when they are missing.
- **Platforms:** [`platforms`](https://api-docs.igdb.com/#game) lists the identifiers of the platforms of a game, and `platforms.name` gives their names. Our search filters by PlayStation, and the page of a game asks for its list.
- **Release year:** `first_release_date` can be missing. A query for PlayStation games without a date returned eight, which was the limit of that query, so we do not know how common this is.
- **Terms:** access is free for non-commercial use. A commercial project needs an agreement with IGDB.

**Storing IGDB data**, checked on 2026-12-21:

- The FAQ in the [IGDB documentation](https://api-docs.igdb.com/) says that apps can store the data, and that IGDB prefers it.
- The [Twitch developer agreement](https://legal.twitch.com/legal/developer-agreement/) limits copies to 24 hours unless Twitch authorizes more in writing. It also forbids mixing its data with other data, and asks for a clear path to the source.
- We read the FAQ as that authorization, but nobody has confirmed it. The review is [pending](plan.md#foundations).

## Spine, back and disc images

Checked on 2026-12-19. None of the sources that we could verify has these images for most modern games. That is why code draws the spine and the back.

### LaunchBox

[LaunchBox Games Database](https://gamesdb.launchbox-app.com) is a community catalog of games for many consoles.

- **Content:** front, spine, back and disc, with the region of each image.
- **Access:** it has no API, although there is an [open request for one](https://feedback.launchbox-app.com/submissions/6805429ae5576641a06e5ae6). It publishes the whole catalog in a file each day: 112 MB compressed and 531 MB as XML. We would have to import it into our own database.
- **Quality:** the PS5 spines in the sample were narrow and had a low resolution. The one of GTA V is 67x800. Its front, 1204x1471, is the best that we found for that game.
- **Use in the 3D case:** the browser cannot load its images directly as textures, so they would have to go through our server.
- **Discs:** 129 of 1,080 PS5 games have one, at about 770 pixels.

Games with a front, spine and back from the same region:

| Console | Of the 100 with most votes | Of the whole catalog |
|---|---|---|
| PS5 | 55 | 118 of 1,080 |
| PS4 | 55 | 312 of 4,854 |
| Switch | 80 | 330 of 8,937 |
| PS3 | 74 | 558 of 2,606 |
| PS2 | 100 | 2,601 of 4,788 |
| Xbox Series | 0 | 0 of 132 |

The catalog includes games that were only sold as downloads. PS5 games have very few votes, so that top 100 is not reliable.

**The permission to use it is not clear:**

- In an [old forum message](https://forums.launchbox-app.com/topic/30123-launchbox-games-db-external-scraper/), someone from the team seems to say that any app can use the data. We have not confirmed it at the source.
- Its `robots.txt` does not allow automatic downloads of `.zip` files and blocks AI crawlers.
- We found no terms page and no license for the images. The publishers own the rights to the covers.

**Questions to answer:**

- [ ] Can a public, non-commercial site use the daily file and the images? It is best to ask them in writing.
- [ ] Do they need credit, and in what form?
- [ ] Can we keep copies of the images on our server?
- [ ] How well do their games match those of IGDB? A test with 50 games would tell.

### Other sources

| Source | Content | Limits |
|---|---|---|
| [GameTDB](https://www.gametdb.com/Switch/Downloads) | The best one for Switch: the full cover in one image | We saw no sections for PS4, PS5 or Xbox. It does not state the license of the images. |
| [ScreenScraper](https://www.screenscraper.fr/webapi2.php) | Front, spine, back and disc | Access has to be requested in its forum. We did not check its coverage. |
| [MobyGames](https://www.mobygames.com/info/api/) | Front, back and disc | Paid, from about $10 a month. We did not check the price or the coverage. |

## Tools to make 3D models with AI

Meshy, Tripo and Higgsfield turn text or images into 3D models. The plan also names Astra, from OpenAI, for the shelf. None of them has been tested for this project.

Always ask for the GLB format. The results can be heavy or flawed, and Blender, which is free, can clean them up.

## Radio stations for the stereo

The stereo of the room plays live internet radio instead of tracks of its own, so the repository holds no music. The stations live in `src/music/station.ts`, and a station can be replaced without touching the interface. They were found with the [Radio Browser](https://api.radio-browser.info) directory, which is free and needs no key, by the tags `pop punk`, `punk rock`, `alternative rock` and `emo`, keeping only streams over HTTPS. Checked on 2026-12-29.

| Station | Music | Stream | Song in play | Doubts |
| --- | --- | --- | --- | --- |
| Static | 90s and 2000s alt rock | `https://r.bgp.rodeo/listen/static/radio.mp3`, MP3 at 320 kbps | Its [AzuraCast API](https://r.bgp.rodeo/api/nowplaying/static) gives the artist, title, cover, start and length, with CORS open and a cache of 15 seconds | It looks like a personal server, and its titles carry file numbers such as "096 - Audioslave - Cochise", so its license to broadcast is unclear and it may disappear |
| Big R Radio, Emo and Pop Punk | Emo and pop punk | `https://bigrradio.cdnstream1.com/5257_128`, MP3 at 128 kbps | None found | A network running since 2004. Its terms for players on other sites were not found |

Both answer `audio/mpeg` and allow the origin of the page, but plain playback does not need CORS. The browser blocks `http://` streams on an HTTPS page, and it shows no song for a station without an API, because it cannot read the ICY metadata of a stream.

Other options seen: [The Indie Beat](https://theindiebeat.fm/rock/), independent artists from the Fediverse with the same AzuraCast API but without CORS on it and not CD-era music; the station networks of `exclusive.radio` and `uber.radio`, with one band each; SomaFM, free and without ads, but with no pop punk channel and no terms found for other players; and Jamendo radios, with a free license but no punk and limits on online radio.

**Before production:** read the terms of each station, or replace Static with one that allows playing its stream on another site.
