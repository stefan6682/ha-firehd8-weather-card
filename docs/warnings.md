# Warnings and calendar

[← Back to the readme](../README.md)

- [Weather warnings](#weather-warnings)
- [Frost warning](#frost-warning)
- [Lightning sensor](#lightning-sensor)
- [Calendar](#calendar)

## Weather warnings

![Weather warnings on the large and the small card](../images/warning.jpg)

The large card (Weather page) and the small card can show official weather warnings at the top. In the visual editor open
**Official weather warnings** and select your sensors. In YAML:

```yaml
entities:
  warning: sensor.your_region_current_warning_level           # warnings in force
  warning_advance: sensor.your_region_advance_warning_level   # early warnings (optional)
```

- These are the two sensors of the Home Assistant integration **Deutscher Wetterdienst (DWD) Weather Warnings**. The binary sensor of **MeteoAlarm**, for other
  countries in Europe, works for `warning` too.
- The colour follows the level: yellow (1), orange (2), red (3) and violet (4). From level 3 on the warning lies on a coloured strip.
- You see what the warning is for and how long it lasts. If there is not enough room for both, the time is left out.
- With several warnings you see the most severe one and how many more there are, for example "+1". A warning that has ended disappears.
- Tap the line to read all warnings with their time, level, text and safety advice, as in the picture below. A tap on the name of a warning opens
  its sensor in Home Assistant. The list closes with the cross, or by itself after 60 seconds without a touch (`idle_return`, `0` = never).
- Without a warning the card looks as usual. It also shows nothing while the sensor is unavailable, so do not rely on the card alone for severe weather.

![All weather warnings with their texts](../images/warning_texts.jpg)

## Frost warning

With `frost_warning: true`, one line shows when frost comes in the next 24 hours and how cold it gets, for example "Frost from 02:00, −3°".
On the large card it stands below the highest and lowest temperature of the Weather page, on the small card above the forecast.
In the visual editor it is under **Forecast & warnings → Warnings**, on the small card under **Display**.

- It needs a weather entity (`weather`) with an hourly forecast. Frost means 0 °C or below in this forecast.
- There is no line if no frost is expected, or while it freezes already.
- For official warnings, see [Weather warnings](#weather-warnings).

![Weather page at night with the line about the coming frost](../images/frost_warning.jpg)

## Lightning sensor

![Subpage Storm with distance and number of the strikes](../images/storm.jpg)

With a lightning sensor such as the Ecowitt WH57, select its sensors in the visual editor under **Sensors → Lightning sensor** (small card: **Display**), and switch on what you like:

| Switch | Default | Shows |
|---|---|---|
| `lightning_line` | `false` | "Lightning 8 km, 2 min ago" on the Weather page and on the small card, until 30 minutes after the last strike |
| `lightning_page` | `false` | A subpage **Storm** on the History page (large card only) |
| `lightning_flash` | `false` | Lightning in the [animated background](design.md#animated-background) only when there really was a strike, in place of the weather entity |

```yaml
lightning_line: true
lightning_page: true
lightning_flash: true
entities:
  lightning_count: sensor.your_lightning_strikes
  lightning_distance: sensor.your_lightning_strike_distance
  lightning_time: sensor.your_last_lightning_strike   # optional
```

![Weather page with the line about the last strike](../images/lightning_line.jpg)

- On the subpage each dot is a strike: the higher, the nearer. The coloured strip is the zone below 10 km. "Coming closer" or "Moving away" compares the
  last 15 minutes with the half hour before. Touch the chart to read time and distance. 7 days, 30 days and 1 year show how many strikes there were.
- A tap on the line opens the subpage, or without it the details of the sensor in Home Assistant. If a frost line is due at the same time, the lightning goes first.
- The strikes are counted when the number goes up. Without `lightning_count`, a new time or another distance counts as one strike; then there are only 24 hours.
- The sensor reports only the last strike with each update. In a strong storm there are fewer dots than strikes, but the number is right. It does not know the direction.
- Its status, battery and last packet can be shown on the [Station page](pages.md#station-page).
- There is also a [card only for lightning](cards.md#lightning-card).
- While the sensor is unavailable, the background follows the weather entity again. `animated_background` and `background_thunderstorm` have to be on.
- Do not rely on the card for your safety: the sensor can miss strikes, and the display is delayed.

## Calendar

![Weather page with the next event beside a weather warning](../images/calendar.jpg)

The Weather page can show what comes next in your calendars, for example which waste bin has to go out. In the visual editor open **Calendar** on the tab
**Forecast & warnings** and select one or more calendars of Home Assistant. In YAML:

```yaml
calendars:
  - calendar.waste
calendar_from: "12:00"    # show from noon of the day before
calendar_until: "12:00"   # all-day events: until noon of the day
waste_colors:             # only what differs in your region
  paper: green
```

- The next event stands at the top, with "+1" if there are more. It appears on the day before and goes when it is over. An event without a time, such as waste collection, goes at `calendar_until`.
- With a [weather warning](#weather-warnings), the warning stays on the left and the event is on the right. On a narrow card there are two lines.
- Tap the line for all events of the next 14 days. The list closes like that of the warnings.
- The [idle view](design.md#idle-view) shows the event too.
- Waste collection is recognised by its title, in German and English: paper, organic, residual, packaging and glass. `waste_colors` takes blue, brown, grey, black, yellow, green, orange and red. All other events have a calendar symbol.
- The card asks Home Assistant for the events every 15 minutes, and when a calendar changes.
- Everyone who sees the screen can read the titles. For a tablet on the wall, a calendar of its own for waste collection keeps private appointments private.

![All events of the next days](../images/calendar_list.jpg)
