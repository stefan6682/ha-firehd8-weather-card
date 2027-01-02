# Testing

[← Back to the readme](../README.md)

- [Testing without Home Assistant](#testing-without-home-assistant)
- [Automatic tests](#automatic-tests)
- [Releases](#releases)

## Testing without Home Assistant

`test/preview.html` shows the card with sample data. Serve the folder that contains
`ha-firehd8-weather-card` over HTTP, with the weather images at `/weather_icons/`, and open `/ha-firehd8-weather-card/test/preview.html`.

URL options: `?case=extreme` (very long values), `?case=missing` (unavailable sensors),
`?card=room`, `?card=rooms` and `?card=air` (the indoor cards, also with `&nochart`, `&window=on`, `&rooms=3`, `&open=temperature:1` (chart of a room), `&presence`, `&title=Office`, `&battery=87`, `&chart=values,comfort,humidity`, `&only=iaq,co2`), `?small` (the small card, also `?small=own` with own sensors; add `&grid&w=490`, `&view=hours`, `&soon`, `&frost`, `&h48`, `&scroll=400` (also for the Forecast page), `&days=0`, `&values=wind,sensor.pool`, `&pressure` (with a pressure sensor)), `?frost` and `?feels` (frost warning and feels-like temperature, with `&scene=frost` and `&scene=chill`), `?noimages` (the drawn weather images), `?w=440` (width of the card), `?lang=en`, `?header` (with a Home Assistant header), `?page=air`, `history` or `station`,
`?warn=3,1` and `?advance=2` (weather warnings by level, both weather cards), `?extra` (extra page with a demo card), `?all` or `?none` (all graphics on or off), `?night` (after sunset), `?scene=skynight&nightline` (daylight line at night), `?idle` and `?idle=night` (idle view), `?page=air&pollen` (also `=2` and `=open`), `?pollen=line` (line on the Weather page), `?calendar` (also `=one` and `=open`), `?page=history&topic=wind&band` (gusts as a band),
`?page=rooms` (with `&rooms=9`, `&room=0` (one room large), `&heat=none`, `only`, `holiday` or `lock`, `&presence`, `&airing` or `&airing=muggy` (tip for airing)), `?page=station&storm&wh57` (lightning sensor, `&wh57=lost` without data), `?page=history&range=week` (also `month`, `year`, and `&topic=rain` for a subpage, `&topic=wind&rose` or `&rose=large` for the wind rose, `&topic=sun&sunshine` or `&sunshine=bars`, `&topic=records&records`, `&topic=review&review` or `&review=2026-7` or `&review=all` or `&review=all-7`, `&topic=sky&sky`, `&topic=lightning&storm`), `?storm` (lightning sensor, both cards; `=mi` in miles, `=calm` without strikes), `?card=lightning&storm` (lightning card, also with `&design=rings` or `compact`), `?sky` (daylight line with length of the day and moon), `?method=extended` or `trend` (forecast method), `?page=station` (with `&onedevice` or `&picture=/local/station.jpg`), `?page=forecast` (with `&forecast=daily`, `hourly`, `twice_daily`, `chance` or `error`), `?fields=wind,rain,sensor.pool` (own fields), `?fx=rain` (animated background, also `sunny`, `stars`, `clouds`, `dawn`, `dusk`, `moonlight`, `raindrops`, `heavy_rain`, `snow`, `thunderstorm`, `fog`, `wind`), `?card=review&review` (review card, also `&review=2026-7`, `=all` or `=all-7`),
`?scene=rain` (matching sample weather as in the pictures, also `fair`, `sunny`, `cloudy`, `cloudy_night`, `dawn`, `dusk`, `frost`, `chill`, `skyday`, `skynight`, `thunderstorm`, `snow`, `fog`, `stars`).

## Automatic tests

GitHub runs these tests on every push; the result is on the **Actions** tab. `test/tests.html` opens over 100 views of all cards and checks that

- each one appears without an error, no text is wrong (such as "undefined"), sticks out or overlaps another one,
- the rain line, the weather warnings and the number formats say the right thing,
- every card works without entities and its editor saves only what was changed,
- the version in the card and in the changelog agree, and the pictures and links of the readme and the pages in `docs` exist.

To run them yourself, serve the folder as above and open `/ha-firehd8-weather-card/test/tests.html`, or run `sh test/run.sh` (needs Python 3 and Chrome, Chromium or Edge).

`test/private.sh` looks for e-mail addresses, addresses in the home network and coordinates. To stop a push that would publish private data, copy
`test/pre-push` to `.git/hooks/`. Your own words, such as the name of your town, go one per line into `.git/private-words`, which is never published.

## Releases

A pushed tag such as `v1.62.0` starts the workflow **Release**: it runs the tests, and if all pass, it creates the GitHub release with the text from `CHANGELOG.md` and the card as a file.
The tag has to match `FHD8_VERSION` in the card, and the changelog needs an entry for it.
