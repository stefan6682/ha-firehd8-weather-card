# Changelog

Changes to the Fire HD 8 Weather Card, newest first.

Version numbers: the last digit goes up for fixes, the middle one for new features. The browser console
shows the version that is loaded (`FIREHD8-WEATHER-CARD v…`).

## 1.66.0 (2027-01-02)

### Added
- New field `indoor_humidity_with_absolute` for the Weather page: the indoor humidity in %, with the absolute humidity in g/m³ beside it. Add it to your fields in the editor; the standard fields stay as they are.
- New field `wind_with_gusts`: the wind, with the gusts smaller beside it, in orange when they are much stronger than the wind.
- New field `pressure_with_trend`: the air pressure, with its change in the last 3 hours beside it, in orange when it falls fast.
- New field `airing`: whether airing makes the rooms drier, from the absolute humidity inside and outside.

## 1.65.0 (2027-01-02)

### Added
- Night line (`night_line`): at night the daylight line goes from sunset to sunrise and fills up as the night passes. With `sky_line` it also shows the length of the night. Off by default.
- New field `humidity_with_absolute` for the Weather page: the humidity in %, with the absolute humidity in g/m³ beside it. Add it to your fields in the editor; the standard fields stay as they are.
- New field `pollen` for the Weather page: the two plants with the most pollen today, with level bars. A tap opens the table of all plants. It uses the sensors selected under **Pollen**.

## 1.64.0 (2027-01-02)

### Added
- One line about pollen on the Weather page (`pollen_line`), for example "Birch high": the plant with the most pollen today, from a medium level on. A tap opens the table of all plants. Off by default.
- Events from your Home Assistant calendars (`calendars`), such as waste collection: the next one stands at the top of the Weather page, beside a weather warning, and in the idle view. A tap shows all events of the next 14 days. Waste bins have their colour (`waste_colors`), and you choose from when until when an event is shown (`calendar_from`, `calendar_until`). Without a calendar nothing changes.

## 1.63.0 (2027-01-02)

### Added
- Idle view (`idle_view`): after 5 minutes without a touch (`idle_view_after`) the card shows only a large clock, the date, the temperature, the weather image and the current
  weather warning. Choose **Only at night** or **By day and at night**. At night it is dark and warm like the night mode, and uses its hours. A tap closes it. Off by default.
- Pollen on the Air page (`pollen`, a list of sensors such as those of the DWD pollen forecast): the level of up to four plants today and tomorrow. A tap shows all plants for three days.
- Wind chart with `gust_band: true`: the area between wind and gusts is filled, gusty hours are orange, and the strongest gust has its value and time. Off by default.

### Changed
- A page that you swipe to now slides in from its side.
- Editor: the night mode moved from **Graphics** to the new section **Idle view and night mode**. `night_from` and `night_to` count for both.

## 1.62.0 (2027-01-02)

### Changed
- Animated background, sunshine: if the weather image shows no sun, for example with rain or storm in the forecast, slanted light shafts take the place of the sunbeams behind the
  image. With a sun in the image, also behind clouds, the sunbeams stay as they were. Large and small card.
- `background_effect: light_shafts` shows them to try out.

## 1.61.0 (2026-12-30)

### Added
- Station page: a lightning sensor such as the Ecowitt WH57, in the drawing and with its own block: connected or no data, status, model, battery, last data and number of
  strikes. It appears once one of the new entities `lightning_status`, `lightning_battery` or `lightning_packet` is set (editor: **Sensors → Station page**).
- Station page: with `label_icons: true` the lines about station and receiver have symbols too.

## 1.60.0 (2026-12-28)

### Added
- New card **Fire HD 8 Review Card**: the review of months and years for any dashboard, without the large card. It shows this month, this year or all years first (`view`), and
  fits wide and narrow columns. The review on the History page stays as it is.

## 1.59.0 (2026-12-28)

### Added
- Review: the button **Compare** in a month shows the same month in all years, one line per year. From three complete years on, a column tells how much warmer or colder
  than the average it was, and the last line shows the average.
- Rooms page and card for all rooms: with `airing_tip: true`, a room that is too humid shows whether airing helps: **Air now**, **Keep window closed** or **Close window**.
  Nothing is shown if airing would hardly change the humidity. Off at first.

## 1.58.0 (2026-12-28)

### Added
- Review: new top level **All years**. It compares all years since the station exists, with the records above them: highest and lowest temperature, strongest gust, wettest
  day, highest and lowest pressure. The button **All years** in a year leads there. Tap a year to open it, or a record to open the month it happened in.

## 1.57.0 (2026-12-28)

### Changed
- History page: with many subpages their names no longer get smaller or need two lines. The row scrolls sideways, with a finger or by dragging it with the mouse, and fades
  out where it goes on. The open subpage is always in view. If all names fit, nothing changes.
- The readme is a short start page now. The details are in the folder [docs](docs), one file per topic.

## 1.56.0 (2026-12-28)

### Added
- History page: subpage **Review** (`review_page`, off at first). The year shows for each month the range and mean of the temperature, frost days, summer days, rain and
  strongest gust. Tap a month for its warmest and coldest day, ice days, hot days and tropical nights, rainy days, wettest day, longest dry spell, hours of sunshine, days
  with a thunderstorm, the comparison with the year before, and a chart with all days. It uses the statistics that Home Assistant already keeps.

## 1.55.0 (2026-12-28)

### Added
- New **lightning card** (`firehd8-lightning-card`) for a lightning sensor such as the Ecowitt WH57: distance and time of the last strike, if the storm comes closer,
  strikes today and in the last hour. In three looks: compact, with the last 24 hours, or with rings for the distance. Without a thunderstorm it is one line.

### Fixed
- Subpage Storm: on narrow screens with a 12-hour clock the times below the chart overlapped.

## 1.54.1 (2026-12-28)

### Fixed
- History page: with many subpages, the last button at the top right was cut off on devices with another font. The buttons now become as much smaller as needed.

## 1.54.0 (2026-12-28)

### Added
- Lightning sensor, such as the Ecowitt WH57: sensors `lightning_count`, `lightning_distance` and `lightning_time`, and three switches, all off at first:
  - `lightning_line`: distance and time of the last strike on the Weather page and on the small card, for 30 minutes.
  - `lightning_page`: subpage **Storm** of the History page with the distance of each strike, strikes per hour, day or month, and if the storm comes closer.
  - `lightning_flash`: lightning in the animated background only when there really was a strike.

## 1.53.0 (2026-12-28)

### Added
- History page: subpage **Sky** (`sky_page`) with the paths of sun and moon across today's sky, the length of the day, the times of rise and set,
  the phase of the moon and the next new or full moon. It needs no sensor.
- Daylight line (`sky_line`): the length of the day beside the sunset, and at night the moon from rise to set, while it is up. A tap on the line opens the subpage Sky.

### Changed
- Animated background: the moonlight only shines while the moon is up.

## 1.52.1 (2026-12-28)

### Fixed
- Card for all rooms: since 1.52.0, the rooms were no longer as wide as the card.

## 1.52.0 (2026-12-28)

### Added
- Large and small card: option `frost_warning`, which shows when frost comes in the next 24 hours and how cold it gets, for example "Frost from 02:00, −3°".
  It needs a weather entity with an hourly forecast.
- Large card: option `feels_like`, which shows what the temperature feels like, if it differs by 3 degrees or more. From your own sensor
  (`apparent_temperature`), or calculated from wind and humidity.
- Animated background: a warm glow around sunrise and sunset that also colours the clouds, and moonlight behind the clouds at night, stronger at full moon.
  Own switch `background_glow`, on when the animated background is on.

## 1.51.0 (2026-12-28)

### Added
- Animated background: drifting clouds in dry weather without sunshine or a clear night, a few or many, darker at night.
  They follow the wind. Own switch `background_clouds`, on when the animated background is on.

## 1.50.6 (2026-12-28)

### Changed
- `forecast_method: zambretti` and `extended` also show freezing rain (rain above 2 up to 3.5 °C) and frost (clouds at 0 °C or below).
- [Weather rules](WEATHER_RULES.md): the icon changes when the weather entity is used.

### Fixed
- `forecast_method: trend`, steady pressure, without a rain sensor: the image showed rain when the weather entity reported snow, hail or a thunderstorm with rain.

## 1.50.5 (2026-12-28)

### Added
- Weather images `freezing-rain` and `frost`, drawn in the card. With an image folder of your own, add the two files; until then the drawn ones appear.
- `images/frost.png`: a photo-like frost image for the image folder.

### Changed
- `forecast_method: trend` has winter rules of its own for the image: rain becomes freezing rain at 3.5 °C, sleet at 2 °C and snow at 1 °C or below.
  At 1 °C or below, clouds become frost and a storm becomes a snowstorm. The other methods keep their limits (sleet at 2 °C, snow at 0 °C).

## 1.50.4 (2026-12-27)

### Added
- [Weather rules](WEATHER_RULES.md): every rule of the forecast methods, with its limits, texts and icons.

### Fixed
- `forecast_method: trend`, steady pressure: when the weather entity reported snow or sleet, the image changed to fog in high humidity.
- `forecast_method: extended`, rising pressure: the image showed clouds without rain although it was raining.

## 1.50.3 (2026-12-27)

### Changed
- Editor of the large card: the pressure sensor is now on the **Sensors** tab, in the section **Pressure**. The forecast method is hidden while the image on the Weather page comes from the weather entity; the method you had set is kept, and the History page still uses it.

## 1.50.2 (2026-12-27)

### Changed
- **The forecast from the pressure now uses `forecast_method: trend` by default**, on the large, the small and the pressure card. To keep the forecast you had, select **Zambretti** in the editor or set `forecast_method: zambretti`. Cards with a method of their own stay as they are.
- `forecast_method: trend` now tells sun, sun and clouds, clouds, rain and storm apart, reacts from 0.8 hPa in 3 hours (before: 1.6), and keeps its forecast while the pressure is steady. Sun stays until the pressure falls, storm until it rises. A `trend_threshold` of your own still counts. The other two methods are unchanged.
- Editor of the small card: **Image and text from** comes first, and the settings for the air pressure only appear with the barometer. What you had set is kept.
- Editor of the large card: **Image on the Weather page from** comes first in its section.

## 1.50.1 (2026-12-27)

### Fixed
- Rooms with an area: lights and other devices were missing if they belong to a part of a device, such as one channel of a switch with several channels. They are now found in the area of the device, as in Home Assistant.

## 1.50.0 (2026-12-27)

### Added
- History page, subpage **Records**, with `records: true`: highest and lowest temperature, strongest gust, wettest day, and highest and lowest pressure, each with its date, since the station exists and in this year. A record of today is marked as new.
- History page, subpage **Sun**, with `sunshine_hours: true`: the hours of sunshine today, and a strip below the chart that shows when the sun was shining. Tap the value for bars per day or month. If you have a helper for this, select it as `sunshine`.

### Fixed
- Rooms with an area: a lamp was missing if a group of lights in the area had lamps in other rooms as well. Now every lamp that is on counts.

## 1.49.0 (2026-12-27)

### Added
- Small card: image and text can show the forecast from the air pressure, with the same settings as the large card: `pressure`, `forecast_method`, `image_source` and `altitude`. Without a pressure sensor it stays as it was.
- Small card: the editor has two tabs, **Display** and **Forecast from the pressure**.

### Changed
- Small card with `pressure` in YAML: the text now matches the image, which already came from the barometer. `image_source: weather` shows the present weather for both.

### Fixed
- Small card: in the cold, the image of the pressure forecast shows snow, also without a temperature sensor of its own.

## 1.48.0 (2026-12-27)

### Added
- Rooms page and card for all rooms: symbols from the Home Assistant area of a room. Select an `area` for the room, and the card shows lights that are on, open windows and doors, presence, TV and music, and alarms for water, smoke and gas. New devices of the area appear by themselves.
- One room large: what is on or open is listed by name. Tap a name to open it.
- New card **Fire HD 8 Pressure Card**: the forecast from the air pressure on its own, as a round barometer (`design: barometer`) or as a large forecast in front of the pressure curve (`design: forecast`). It has a short editor.
- `hide` leaves out devices of a room, and `area_lights`, `area_openings`, `area_presence`, `area_media` and `area_alarms` switch off a kind of symbol. Rooms without an `area` look as before.

### Changed
- History page: the pressure below the forecast is now a chart like the others, in blue, with a scale and hours, and you can read its values by touch. The colour that changed with the forecast and the shaded last 3 hours are gone.

## 1.47.0 (2026-12-27)

### Added
- History page, subpage **Wind**: a wind rose beside the chart, with `wind_rose: true`. It shows how often the wind came from each of 16 directions and how strong it was, for 24 hours, 7 days, 30 days and 1 year. Tap it for a large view with the most frequent direction, the strongest gust and the calm time. In the editor under **Display → Graphics**; off by default.
- `wind_direction` also takes a sensor in degrees. The card then writes the direction in its own language, and the compass shows the exact angle. Sensors with text such as `NW` work as before.
- Forecast from the air pressure: choose the method with `forecast_method`. `zambretti` is the forecast as before, `extended` also takes wind, wind change, clouds (from the brightness) and rain into account, and `trend` only says whether the weather gets better or worse. In the editor under **Forecast & warnings → Forecast method, weather images and altitude**.

## 1.46.0 (2026-12-25)

### Added
- Weather page: symbols beside the values that follow them, with `value_symbols: true`: a windmill that turns with the wind, a windsock for the gusts, a rain gauge, drops for the humidity and a thermometer indoors. In the editor under **Display → Graphics**; off by default.

## 1.45.0 (2026-12-25)

### Added
- Weather page: with `tap_history: true`, a tap on temperature, wind, rain, sun or air pressure opens its subpage of the History page instead of the details in Home Assistant. In the editor under **Display → Weather page: fields and tapping**; off by default.

### Fixed
- Packets and checksum errors per hour now have their unit in the language of the card ("packets/h" and "errors/h", or "Pakete/h" and "Fehler/h"), whatever the sensor reports.

## 1.44.0 (2026-12-25)

### Added
- Station page: the firmware of the station (`station_firmware`), from a sensor or from its device in Home Assistant.
- Station page: enter the model of the receiver yourself with `receiver_name`, in the editor under **Display → Station page: picture and models**.

## 1.43.0 (2026-12-25)

### Added
- History page: a subpage for each topic (temperature, wind, rain, sun and air pressure) with the present values, a large chart and the total or the highest and lowest value of the period. **Overview** shows all charts as before. A topic appears if its sensor is selected.
- Station page: a drawing of the station and its receiver above the values, with their state, model and firmware and the time of the last data. The waves follow the signal strength and turn orange without data; a weak battery is marked. Choose your own picture with `station_image`, and the model with `station_name` if Home Assistant does not know it.
- New charts for solar radiation or brightness, and for the air pressure of the last 24 hours.

### Changed
- Brightness, solar radiation and the rain values moved from the Station page to the subpages **Sun** and **Rain** of the History page. The Station page now shows only the station itself. The total of the rain counter (`rain_total`) is no longer shown there, but you can still choose it as a field of the Weather page.

## 1.42.2 (2026-12-25)

### Changed
- Large card: with many pages and `navigation: icons`, the icons are a bit further apart.

## 1.42.1 (2026-12-25)

### Fixed
- Large card: with many pages, date and time at the bottom right were cut off. The navigation now leaves enough room for them, and a narrow card shows the names of the pages in two rows.

### Changed
- Rooms page: a few rooms start at the top instead of the middle.

## 1.42.0 (2026-12-25)

### Changed
- Large and small card: a tap on the weather warning shows all warnings in the card, with time, level, text and safety advice. Before, it opened the sensor; now a tap on the name of a warning in the list does that.

## 1.41.0 (2026-12-25)

### Added
- Large card: optional page **Rooms** (`rooms`), a list of all rooms with temperature, humidity, a small chart and the thermostat. It can be scrolled if there are more rooms than fit. A tap on a room shows it large, with buttons for temperature and mode. For FRITZ! thermostats it also shows the next change.
- Card for all rooms: drag along the opened chart, or point with a mouse, to read time and value, as in the room card.

## 1.40.0 (2026-12-24)

### Added
- Card for all rooms: optional presence or motion sensor for each room (`presence`). A small blue person shows that somebody is in the room.

## 1.39.0 (2026-12-24)

### Added
- Card for all rooms: option `room_chart`. A tap on a room shows its last 24 hours below its line, a tap on the humidity those of the humidity.

## 1.38.1 (2026-12-24)

### Changed
- Room card: the chart has the filled background and the smooth line in every width, not only in half the width.

## 1.38.0 (2026-12-24)

### Added
- Large and small card: official weather warnings at the top, with the colours of the four warning levels. Select your sensors in the editor under "Official weather warnings"; made for the DWD integration of Home Assistant, MeteoAlarm works too.

## 1.37.0 (2026-12-24)

### Added
- Large and small card: option `rain_soon`, which shows when the next rain comes and how much, for example "Rain from 18:00, 3.3 mm".
- Large and small card: option `forecast_48h` for 48 instead of 24 hours in the hourly forecast.

## 1.36.0 (2026-12-24)

### Added
- Large and small card: in the hourly forecast, the first hour of the next day shows the weekday.

### Changed
- Large card: the Forecast page shows every hour with weather image and temperature instead of every third, and the hours can be scrolled sideways with a finger or the mouse.

## 1.35.0 (2026-12-24)

### Added
- New card for all rooms (`firehd8-rooms-card`): one line per room with temperature, humidity and comfort, and symbols for an open window or a low battery.
- Room card: optional window sensor. The card shows since when the window is open, and asks you to close it when the room gets cool.

### Changed
- README: new pictures of the small card and the indoor cards.

## 1.34.0 (2026-12-24)

### Changed
- Small card: the hourly view shows every hour instead of steps of 3 or 4, and can be scrolled sideways with a finger or the mouse.

## 1.33.0 (2026-12-24)

### Added
- Room card: optional battery sensor, shown small at the top right. It turns orange when the battery is low.
- Room card, options for the chart: read values by dragging (`chart_values`), show the limits of the comfortable range (`chart_comfort`) and tap to switch to the humidity (`chart_humidity`).

## 1.32.1 (2026-12-24)

### Changed
- Room card in half the width: calmer layout with more space, smaller high and low, and a smooth chart from edge to edge.

## 1.32.0 (2026-12-24)

### Added
- Room card (`firehd8-room-card`): temperature, humidity, high and low of today and an optional chart of the last 24 hours.
- Air card (`firehd8-air-card`): air quality index, CO₂, VOC, and whether airing makes the air drier.

## 1.31.0 (2026-12-24)

### Added
- Small card: rain sensor and rain counter for the animated background in the visual editor, and the switch for a few raindrops.

## 1.30.0 (2026-12-24)

### Added
- Small card: field for the folder of the weather images in the visual editor.

### Fixed
- Visual editor: emptying the folder of the weather images is now saved, so that the drawn images appear. Before, the standard folder could come back.

## 1.29.0 (2026-12-24)

### Added
- Small card: tap the forecast to switch between the days and the next 24 hours. `forecast_view` sets which one comes first.
- Small card: high and low of today beside the temperature, from your helpers or from the forecast.
- Small card: up to 4 extra values beside the humidity (`fields`), from the weather entity or any other entity.
- Small card: `days: 0` makes it one low row without the forecast.

### Changed
- Small card: a tap on the forecast no longer opens the weather entity if it has an hourly forecast. A tap on the image still does.

## 1.28.0 (2026-12-24)

### Added
- Small card for any dashboard, `custom:firehd8-weather-card-small`: weather, temperature, humidity and the forecast for up to 7 days, with the
  animated background and an editor of its own. It is in the same file, so nothing more has to be installed. The large card is unchanged.

## 1.27.0 (2026-12-24)

### Added
- The weather entity takes the place of the barometer if no pressure sensor is selected, it has no value or it has not collected enough history yet.
  Image, forecast text, 24-hour pressure curve and the field `pressure` then come from the weather entity.
- `image_source`: choose whether the image on the Weather page shows the forecast from the barometer (`pressure`, as before) or the
  present weather of the weather entity (`weather`). In the visual editor under **Weather images and altitude**.

## 1.26.0 (2026-12-23)

### Added
- Drawn weather images are built into the card. They take the place of missing image files, instead of the icons of Home Assistant.
  Your own images in the image folder are still shown first.

## 1.25.1 (2026-12-23)

### Fixed
- In a sections view (and every other view except a panel view) a wide card no longer stretches to the bottom of the window.
  Its height now follows from its width. A panel view is filled as before.

## 1.25.0 (2026-12-23)

### Changed
- Visual editor: all rain sensors are now in a section of their own, **Rain**. Your selected sensors stay as they are.

## 1.24.0 (2026-12-23)

### Added
- The card works on its own: the forecast from the air pressure is now built in. The Pressure Forecast Card is no longer needed,
  and your settings stay the same. You can uninstall it unless you use it elsewhere, for example on another dashboard or an extra page.
- Icons of Home Assistant in place of weather images that are missing.

## 1.23.0 (2026-12-23)

### Added
- Forecast page: bars behind the days show the expected rain. The option `rain_bars` switches them off.

## 1.22.0 (2026-12-23)

### Added
- Layout for narrow cards: below a width of 600 px all pages are arranged anew, with larger text. Wider cards look as before.

### Changed
- In a sections view the card takes as many rows as its height needs instead of always 10, unless you have set a number yourself.

## 1.21.3 (2026-12-23)

### Fixed
- Design "Home Assistant theme": themes with a glow or glass effect drew a frame around the weather image and the forecast.

## 1.21.2 (2026-12-23)

### Added
- Design "Home Assistant theme" (`theme: ha`): the card takes its colours from the theme selected in Home Assistant and changes with it.
  It has the border and background of a regular Home Assistant card.

### Fixed
- Cards in a stack on an extra page no longer have a border in a panel view.

## 1.20.0 (2026-12-23)

### Added
- Rain in the last 24 hours: sensor and field `rain_24h`. With a sensor it takes the place of "Rain today" among the
  standard fields of the Weather page; "Rain today" stays on the Station page.

### Changed
- Visual editor: the list of fields shows the standard fields if none are set.

## 1.19.0 (2026-12-23)

### Added
- Visual editor: new tab "Extra pages" to add, edit, move and delete pages with other cards.

### Fixed
- Visual editor: switches and fields that are not set in YAML looked off or empty although their standard value was in use.

## 1.18.2 (2026-12-23)

### Changed
- Visual editor: "Weather image: display" is now called "Weather images and altitude", and "Weather image: fog" is "Fog detection".

## 1.18.1 (2026-12-23)

### Changed
- Visual editor: the section "Weather image: sensor" is now called "Pressure for the forecast".

## 1.18.0 (2026-12-23)

### Changed
- Visual editor: the sections are sorted into three tabs, "Display", "Sensors" and "Forecast & warnings".

## 1.17.0 (2026-12-23)

### Added
- Forecast page: the next 7 days and 24 hours from a weather entity. It appears when `weather` is set.

### Changed
- Visual editor: the weather entity has its own group, "Forecast page: weather entity".

## 1.16.0 (2026-12-23)

### Added
- Night mode with your own times: `night_from` and `night_to`. Without them it still runs from sunset to sunrise.

## 1.15.0 (2026-12-23)

### Added
- Light design: `theme: light`, or `theme: auto` for light by day and dark after sunset. The dark design stays the standard.
- A sun or moon beside the clock switches by hand (`theme_button`).
- The visual editor shows the version number of the card at the bottom.

## 1.14.0 (2026-12-23)

### Added
- History page: 30 days and 1 year, with the highest and lowest temperature of each day and rain per day or month.
- `fields`: choose the values of the Weather page and their order, also with any other entity of Home Assistant.
  `field_names` gives those a short name.

### Changed
- The switch for the time range has its own row above the charts.

## 1.13.1 (2026-12-23)

### Fixed
- Dates and times follow the date and time format in the Home Assistant user profile, on every page and in the charts.

### Changed
- The date in the footer includes the year.

## 1.13.0 (2026-12-23)

### Added
- `navigation`: buttons with icon and text (`icons_text`) or with icons only (`icons`). Extra pages get theirs with `icon`.
- README: example configuration.

### Changed
- Numbers follow the number format in the Home Assistant user profile, including the thousands separator.
- **No sensors are preset any more.** If your configuration does not list its sensors, add them under `entities`;
  `dashboard.yaml` has the names that were preset until now.

### Fixed
- Without a pressure sensor the card says so instead of failing to load the weather image.

## 1.12.0 (2026-12-23)

### Added
- Station page: rain today and rain totals for this week, month and year, calculated from the long-term statistics. Your own
  helpers are used instead if you enter them as `rain_week`, `rain_month` and `rain_year`.
- `moon_phase`: the night image shows the real phase of the moon instead of always a full moon. On by default.

## 1.11.0 (2026-12-23)

### Added
- Animated background: twinkling stars and now and then a shooting star on clear nights, where the sun shines during the
  day. Its switch is `background_stars`, on by default.

## 1.10.1 (2026-12-23)

### Added
- A switch for each condition of the animated background: `background_sunny`, `background_raindrops`, `background_rain`,
  `background_snow`, `background_thunderstorm`, `background_fog` and `background_wind`. All are on by default.
- `label_icons`: a small symbol beside each label on the Weather, Air and Station pages. Off by default.
- Own section for the animated background in the visual editor.

### Changed
- Rain now looks like drops on a window pane, some of them running down. Behind it the rain falls, slanted by the
  wind; if the sensor is only wet, there are just a few drops on the window.

## 1.9.0 (2026-12-23)

### Changed
- Animated background: rain now depends on the rain sensor and the rain counter together. If the sensor is only wet,
  a few drops fall; if the counter rises as well, it rains, and from about 4 mm/h it pours. Without a weather entity,
  lightning is only shown when the counter rises.

### Added
- `raindrops` for `background_effect`.

## 1.8.0 (2026-12-23)

### Added
- Optional animated background on the Weather page: sunshine, rain, snow, thunderstorm, fog and storm, following the
  current weather. Sunshine is detected with the brightness sensor of the station. Off by default; switch it on with `animated_background`. `background_effect` shows a single effect to try out.

## 1.7.0 (2026-12-23)

### Added
- 7-day history: a switch on the History page changes all charts from 24 h to the last 7 days, with rain per day
  and the pressure curve. It uses the long-term statistics of Home Assistant, which keeps it fast on a tablet.

### Changed
- The daylight line has no sun dot any more; the yellow part ends at the current time.

### Fixed
- The HACS links in the README point to the right repository, `stefan6682/ha-firehd8-weather-card`.

## 1.6.0 (2026-12-23)

### Added
- Graphics, each with its own switch in the visual editor. On by default:
  - Main page: temperature curve of the last 24 h, min/max scale, compass for the wind direction, daylight line
    with sunrise and sunset.
  - History page: rain per hour as bars instead of the daily total.
  - Station page: battery and signal symbols.
- Off by default: colour scales for UV index and air quality, coloured temperature, night mode.

## 1.5.0 (2026-12-22)

### Added
- Extra pages: the `pages` option shows any other Home Assistant card on a page of its own, scaled to fit.

## 1.4.0 (2026-12-22)

### Added
- Station page: brightness, solar radiation, rain per hour and in total, batteries, solar storage, signal
  strength and reception.
- UV index on the main page, with a coloured dot and text.
- Warning at the bottom left when the station battery is low or no data arrives. The limits are set with
  `battery_low` (2.4 V) and `data_timeout` (10 minutes).
- The new sensors and both warning limits in the visual editor.

### Changed
- Today's minimum and maximum temperature come from the Home Assistant helpers again. The card calculates a
  value only if its helper is missing or has no value.
- The UV index replaces the indoor absolute humidity on the main page. It is still on the Air page.

## 1.3.0 (2026-12-22)

### Changed
- The default sensors are now those of an Ecowitt WS90 (`sensor.outdoor_ws90_wetterstation_…`) instead of the
  WH1080. **To keep using a WH1080, enter its sensors in the card.**

### Added
- Today's minimum and maximum temperature are calculated from the temperature history if no sensor is set.

## 1.2.1 (2026-12-19)

### Fixed
- The forecast on the History page now fills its quarter of the screen and scales with the display.

## 1.2.0 (2026-12-19)

### Added
- Visual editor for all settings and sensors, in German and English.
- README with pictures, `hacs.json` for HACS and the MIT license.

## 1.1.0 (2026-12-19)

### Added
- Wind force (Bft) as number and text, next to the wind direction.

## 1.0.1 (2026-12-19)

### Fixed
- Values and labels are centred in their fields instead of sitting too far left.

## 1.0.0 (2026-12-19)

First version.

- Full-screen display with the pages Weather, Air and History, made for a Fire HD 8 in kiosk mode.
- Weather image and forecast from the Pressure Forecast Card.
- 24-hour charts for temperature, wind and rain; touch them to read the values.
- Returns to the main page after 60 seconds without a touch.
