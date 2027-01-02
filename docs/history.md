# History page

[← Back to the readme](../README.md)

- [Subpages of the History page](#subpages-of-the-history-page)
- [7-day history](#7-day-history)
- [30 days and 1 year](#30-days-and-1-year)
- [Wind rose](#wind-rose)
- [Gusts as a band](#gusts-as-a-band)
- [Hours of sunshine](#hours-of-sunshine)
- [Sun and moon](#sun-and-moon)
- [Records](#records)
- [Review](#review)

## Subpages of the History page

| Rain | Sun |
|---|---|
| ![Rain of the last 30 days](../images/history_rain.jpg) | ![Solar radiation of the last 24 hours](../images/history_sun.jpg) |

Tap a topic at the top left of the History page. **Overview** shows all charts together. A topic appears if one of its sensors is selected:

| Subpage | Values at the top | Chart | Sensors |
|---|---|---|---|
| **Temperature** | Now, highest and lowest today, humidity, dew point | Temperature | `temperature` |
| **Wind** | Wind, gusts, direction, wind force | Wind and gusts | `wind` or `gust` |
| **Rain** | Today, per hour, this week, month and year | Rain, with the total of the period | `rain` or `rain_total` |
| **Storm** | Last strike, time, strikes and nearest today | Distance and number of the strikes | A [lightning sensor](warnings.md#lightning-sensor), with `lightning_page` |
| **Sun** | Brightness, solar radiation, highest today, UV index | Solar radiation, or brightness without that sensor | `solar_radiation` or `illuminance` |
| **Air pressure** | Now, change in 3 and 24 hours | Air pressure | `pressure` |

- 24 h, 7 days, 30 days and 1 year work on every subpage. For the sun, 30 days and 1 year show the highest value of each day.
- The History page always opens with the overview.
- If there are more names than room, the row scrolls sideways: with a finger, or by dragging it with the mouse. It fades out where it goes on.

## 7-day history

![History page with the last 7 days](../images/history_week.jpg)

- The 7 days are calendar days: today and the six days before.
- The values are hourly means (gusts: hourly maximum) from the long-term statistics of Home Assistant. They exist for
  sensors with a `state_class`; the outdoor sensors of the WS90 receiver have one.
- Rain per day comes from `rain_total`. Without statistics for it, the card uses those of `rain`.
- A new sensor has no history yet, so the charts fill up day by day.

## 30 days and 1 year

| 30 days | 1 year |
|---|---|
| ![History page with the last 30 days](../images/history_month.jpg) | ![History page with the last year](../images/history_year.jpg) |

- Temperature: highest and lowest value of each day. Wind: daily mean and strongest gust. Pressure: daily mean.
- Rain: per day, or per month in the 1-year view, which shows the last 12 calendar months.
- The values come from the long-term statistics, which Home Assistant keeps permanently. They start with the day the sensor was added.

## Wind rose

| Beside the chart | Large, after a tap |
|---|---|
| ![Wind rose beside the wind chart](../images/wind_rose.jpg) | ![Large wind rose](../images/wind_rose_large.jpg) |

With `wind_rose: true` (in the editor under **Display → Graphics**), the **Wind** subpage shows where the wind came from in the selected period.
The longer a wedge, the more often the wind came from that direction; the colours show how strong it was. Tap the rose to open it large, and tap again to close it.

- It needs the sensors `wind_direction` and `wind` (or `gust`).
- For 7 days, 30 days and 1 year the direction sensor must report degrees and have `state_class: measurement_angle`, so that Home Assistant
  averages directions correctly. With other sensors, also those with text such as `NW`, only 24 hours work.
- 24 hours are counted in steps of 10 minutes, the longer periods in hours. Wind below 1 km/h counts as calm.
- The colours stand for up to 5, up to 10 and over 10 km/h. If more than a third of the period was windier, the limits are 10 and 20, or 20 and 40 km/h.
  Sensors in m/s, mph or kn have similar round limits.

## Gusts as a band

![Wind chart with a band up to the gusts and an orange gusty part](../images/gust_band.jpg)

With `gust_band: true` (in the editor under **Display → Graphics**) the wind chart fills the area between wind and gusts: the wider the band, the gustier it was.

- Orange in the 24-hour chart: the gusts were at least 18 km/h (5 m/s) above the wind.
- On the Wind subpage the strongest gust of the chosen period stands at the top, and the chart shows its time.
- It needs both sensors, `wind` and `gust`.

## Hours of sunshine

| 24 hours | 7 days |
|---|---|
| ![Solar radiation with a strip that shows the sunshine](../images/sunshine.jpg) | ![Hours of sunshine of the last 7 days](../images/sunshine_week.jpg) |

With `sunshine_hours: true` (in the editor under **Display → Graphics**), the **Sun** subpage shows the hours of sunshine today in place of the
highest value, and a yellow strip below the 24-hour chart shows when the sun was shining. Tap **Sunshine today** for bars per day, or per month in the
1-year view, and tap it again for the solar radiation.

- It needs `solar_radiation` or `illuminance` with a `state_class`, and the location of your home in Home Assistant.
- It counts as sunshine when the sensor measures clearly more light than under clouds at that height of the sun. The first and last minutes of the day, with the sun below 3°, do not count.
- Home Assistant keeps the 5-minute values this needs for about 10 days. Older days are estimated from hourly means, which is less exact on days with quickly changing clouds.
- If you have a helper that counts the hours of today, such as **History stats**, select it as `sunshine`. The card then shows its values, in hours or minutes, wherever it has some.

## Sun and moon

![Subpage Sky with the paths of sun and moon](../images/sky.jpg)

With `sky_page: true` (in the editor under **Display → Graphics**), the History page has a subpage **Sky**:

- The paths of sun and moon across today's sky, from midnight to midnight. The higher the line, the higher they stand; the dashed line is now.
- Sun: length of the day and the difference to yesterday, sunrise, sunset, and when and how high it stands at its highest point.
- Moon: its present shape, how much of it is lit, today's rise and set, and the date of the next new or full moon. About once a month the moon
  does not rise or does not set on a day; then "–" is shown.

![Daylight line at night with the moon](../images/sky_line.jpg)

With `sky_line: true`, the [daylight line](design.md#graphics) (`daylight`) also shows the length of the day. At night it shows the moon from rise to set while it is up,
otherwise the sun as before. A tap on the line opens the subpage Sky if that is switched on.

### Daylight line at night

![Daylight line from sunset to sunrise](../images/night_line.jpg)

With `night_line: true`, the daylight line goes from sunset to sunrise at night and fills up as the night passes. By day it stays as it is.
Together with `sky_line` it also shows the length of the night, and the moon is then only on the subpage Sky.
Without a location in Home Assistant, the last sunset comes from `sun.sun` and can be off by a few minutes.

No sensor is needed. The card calculates everything itself from the date and the location that is set in Home Assistant; the location is not sent anywhere.
Like in Home Assistant, a higher altitude makes the sun rise a little earlier. Mountains and houses are not taken into account.

## Records

![Records since the station exists and of this year](../images/records.jpg)

With `records: true` (in the editor under **Display → Graphics**), the History page has a subpage with the highest and lowest temperature, the strongest gust,
the wettest day, and the highest and lowest pressure, since the station exists and in this year. Each line needs its sensor.

- The values come from the long-term statistics, which Home Assistant keeps permanently. They start with the day the sensor was added.
- A record of today is marked as new, once there are values of at least 7 days before.
- Tap a line to open the sensor.

## Review

| The year | A month |
|---|---|
| ![All months of a year with temperature, frost days, summer days, rain and gusts](../images/review_year.jpg) | ![A month with its key values and a chart of all days](../images/review_month.jpg) |

With `review_page: true` (in the editor under **Display → Graphics**), the History page has a subpage that shows all months of a year. Tap a month to open it, and use the arrows
for the month or year before and after. In the month, the button with the year leads back.

The review is also available as a [card of its own](cards.md#review-card).

![All years with the records above them](../images/review_all.jpg)

In the year, the button **All years** leads to a comparison of all years. Above them are the [records](#records) since the station exists, also if the subpage Records is
switched off. Tap a year to open it, or a record to open the month it happened in. The first and the present year may not be complete, which matters most for the rain.

![July of all years with the average](../images/review_same.jpg)

In the month, the button **Compare** leads to the same month of all years, if there is more than one. The arrows lead to the month before and after, a tap on a year opens
its month. The column **± Ø** and the last line need at least three years in which the month is complete (values for at least 80 % of its days).

| Value | Meaning | Needs |
|---|---|---|
| Frost days, ice days | lowest / highest temperature below 0 °C | `temperature` |
| Summer days, hot days | highest temperature at least 25 °C / 30 °C | `temperature` |
| Tropical nights | lowest temperature of the day at least 20 °C | `temperature` |
| Rainy days, wettest day, dry | at least 0.1 mm; the longest time without a rainy day within the month | `rain_total` or `rain` |
| Strongest gust | highest value of the month | `gust` or `wind` |
| Hours of sunshine | as under [Hours of sunshine](#hours-of-sunshine), for older months an estimate | `solar_radiation` or `illuminance`, and your location |
| Storm days | days with at least one strike | `lightning_count` |

- Only values that occur are shown, so there are no frost days in July.
- The comparison with the year before uses only days that are known in both years, and appears if that is the case for at least 80 % of them.
- The values come from the long-term statistics, which Home Assistant keeps permanently. They start with the day the sensor was added.
- Touch the chart to see the values of a day. Tap a value to open the sensor.
