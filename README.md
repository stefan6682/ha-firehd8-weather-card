# Fire HD 8 Weather Card

A full-screen Home Assistant card that turns a Fire HD 8 (or any other tablet) into a weather
station display. Black or light background, large values, up to five pages, no scrolling.

![Weather page](images/weather.jpg)

| Air | History | Station |
|---|---|---|
| ![Air page](images/air.jpg) | ![History page](images/history.jpg) | ![Station page](images/station.jpg) |

*Screenshots with sample data.*

Also included for your other dashboards: a [small weather card](#small-card), a [barometer with forecast](#pressure-card), a [lightning card](#lightning-card), and three [indoor cards](#indoor-cards): one for a room, one for all rooms, and one for the air quality.

## Pages

| Page | Shows |
|---|---|
| **Weather** (main) | Outdoor temperature with today's min/max, weather image, wind, gusts, direction, wind force, rain today or in the last 24 h, humidity, absolute humidity, dew point, indoor temperature and humidity, UV index, air quality |
| **Forecast** (optional) | The next 7 days and 24 hours from a weather entity, see [Forecast page](#forecast-page) |
| **Rooms** (optional) | All rooms with temperature, humidity and thermostat in a list. Tap a room to see it large and to change its heating, see [Rooms page](#rooms-page) |
| **Air** | IAQ index on a colour scale, CO₂ and VOC equivalent, indoor climate |
| **History** | Last 24 h of temperature, wind/gusts and rain, plus the forecast text with the pressure curve. Switch to 7 days, 30 days or 1 year, with rain per day or month and pressure. A [subpage for each topic](#subpages-of-the-history-page) has a large chart |
| **Station** | Batteries, solar storage and reception of the station |

- You can add pages of your own with any other card, see [Extra pages](#extra-pages).
- Switch pages with the buttons at the bottom or by swiping.
- The card returns to the main page after 60 s without a touch (adjustable).
- Tap a value to open its Home Assistant history, or with `tap_history: true` its History subpage in the card. Tap the weather image to open the History page.
- **24 h**, **7 days**, **30 days** and **1 year** at the top of the History page switch the period of all charts, see
  [7-day history](#7-day-history) and [30 days and 1 year](#30-days-and-1-year).
- Touch a chart to read the values at that time.
- An official [weather warning](#weather-warnings) appears at the top of the Weather page.
- A warning appears at the bottom left if the station battery is low or no data arrives. Tap it to open the Station page.
- "Updated" is the last time an outdoor temperature, humidity or wind value changed.

The layout is designed for 960 × 600 (Fire HD 8 in landscape) and scales to other screen sizes.

## Requirements

- Home Assistant 2024.10 or newer. No other card is needed.
- Optional: photo-like [weather images](#weather-images). Without them the card shows its own drawn ones.
- Optional: **kiosk-mode** from HACS, to hide the Home Assistant header and sidebar.

## Installation

### HACS

[![Open this repository in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=stefan6682&repository=ha-firehd8-weather-card&category=plugin)

You need [HACS](https://hacs.xyz/docs/use/) in your Home Assistant. The card is a custom repository,
so you won't find it in the HACS search until you add it.

**1. Add the repository**

Open **HACS → ⋮ (top right) → Custom repositories** and add
`https://github.com/stefan6682/ha-firehd8-weather-card` with type **Dashboard**.

**2. Download the card**

Search HACS for **Fire HD 8 Weather Card**, open it and select **Download**. HACS adds the dashboard resource for you.

**3. Optional: weather images**

HACS doesn't install the images. Copy them to `/config/www/weather_icons/`, see [Weather images](#weather-images).

**4. Optional: kiosk mode**

Search HACS for **kiosk-mode** and download it to hide the header and sidebar on the tablet.

**5. Reload the browser** and continue with [Setup](#setup).

HACS shows new versions as updates. If you installed the card manually before, delete its old
`/local/firehd8-weather-card.js` resource, so it isn't loaded twice.

### Manual

1. Copy `firehd8-weather-card.js` to `/config/www/firehd8-weather-card.js`.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**
   - URL: `/local/firehd8-weather-card.js?v=1`
   - Type: **JavaScript module**
3. Reload the browser.

After each manual update, raise the number after `?v=`. Otherwise the tablet may keep using the old version.

## Setup

### With the visual editor

1. Create a new dashboard and open it.
2. Add a view and set its type to **Panel (single card)**, so the card fills the screen.
3. Add a card, search for **Fire HD 8 Weather Card** and select it.
4. Open the **Sensors** tab and pick your sensors, the pressure sensor under **Pressure**. A new card has none selected; the [list below](#sensors) explains each one.
   Without a barometer select a weather entity instead, see [Weather entity in place of the barometer](#weather-entity-in-place-of-the-barometer).

The editor has five tabs. The version number of the card that is loaded is shown at the bottom.

**Display**

| Section | Settings |
|---|---|
| (top) | Language, time until the card returns to the main page, design (dark, light, automatic or as Home Assistant), navigation with text or icons |
| Weather page: fields and tapping | Values on the Weather page and their order, and what a tap on them opens |
| Graphics | Switches for curve, scales, compass, daylight, rain bars, symbols, night mode and symbols beside the labels |
| Animated background | Main switch, one switch for each weather condition, and an effect to try out |

**Sensors**

| Section | Settings |
|---|---|
| Outdoor | Temperature, min, max, humidity, dew point, absolute humidity |
| Rain | Today, last 24 hours, per hour, week, month, year and total, rain sensor for the animated background |
| Wind | Speed, gusts, direction, wind force as number and text |
| Pressure | Pressure sensor for the weather image, the forecast text and the pressure chart |
| Lightning sensor | Strikes, distance and time of a [lightning sensor](#lightning-sensor), and what the card shows of it |
| Sun and UV | UV index, brightness, solar radiation, hours of sunshine |
| Indoor and air quality | Temperature, humidity, absolute humidity, IAQ, air quality text, CO₂, VOC |
| Station page | Batteries, solar storage, reception |

**Forecast & warnings**

| Section | Settings |
|---|---|
| Forecast page: weather entity | Weather entity for the Forecast page, the animated background and in place of a missing barometer |
| Forecast method, weather images and altitude | Source of the image on the Weather page, [forecast method](#forecast-methods), image folder, sensor altitude, image scaling |
| Fog detection | Humidity from which the fog image is shown |
| Official weather warnings | Sensors for [weather warnings](#weather-warnings) and early warnings |
| Warnings | Battery voltage and time without data that trigger the warning |

**Rooms**: thermostats and sensors of the rooms and the comfortable range, see [Rooms page](#rooms-page).

**Extra pages**: add pages with any other card, see [Extra pages](#extra-pages).

Options you have not set are shown with their standard value. Only what you change is saved.

The form is in German or English, depending on your Home Assistant language.

### With YAML

Create a new dashboard, open **Edit → ⋮ → Raw configuration editor** and paste in this example. Replace the sensors with your
own and delete the lines you have no sensor for:

```yaml
kiosk_mode:                # only with the HACS plugin kiosk-mode
  hide_header: true
  hide_sidebar: true

views:
  - title: Weather
    path: weather
    icon: mdi:weather-partly-cloudy
    type: panel
    cards:
      - type: custom:firehd8-weather-card
        weather_icons: /local/weather_icons/
        navigation: icons_text        # text, icons_text or icons
        entities:
          # Outdoor
          temperature: sensor.outdoor_temperature
          humidity: sensor.outdoor_humidity
          rain: sensor.rain_today
          dew_point: sensor.outdoor_dew_point
          absolute_humidity: sensor.outdoor_absolute_humidity
          pressure: sensor.pressure_sea_level
          # Wind
          wind: sensor.wind_speed
          gust: sensor.wind_gust
          wind_direction: sensor.wind_direction
          beaufort: sensor.wind_beaufort
          beaufort_text: sensor.wind_beaufort_text
          # Sun
          uv_index: sensor.uv_index
          illuminance: sensor.illuminance
          solar_radiation: sensor.solar_radiation
          # Indoor
          indoor_temperature: sensor.living_room_temperature
          indoor_humidity: sensor.living_room_humidity
          iaq: sensor.living_room_iaq
          air_quality: sensor.living_room_air_quality
          # Station page
          rain_rate: sensor.rain_per_hour
          rain_total: sensor.rain_total
          battery: sensor.station_battery_voltage
          signal: sensor.station_signal_strength
          station_firmware: sensor.station_firmware
```

[dashboard.yaml](dashboard.yaml) is a complete setup with every option, for an Ecowitt WS90 received with ESPHome.

### Kiosk mode

The visual editor doesn't set up kiosk mode. Add this at the top of the raw configuration
(`dashboard.yaml` already has it):

```yaml
kiosk_mode:
  hide_header: true
  hide_sidebar: true
```

To edit the dashboard afterwards, open it with `?disable_km` at the end of the URL.

## Options

| Option | Default | Description |
|---|---|---|
| `language` | `auto` | `auto` (follows Home Assistant), `de` or `en` |
| `idle_return` | `60` | Seconds without a touch until the main page returns; `0` = never |
| `weather_icons` | `/local/weather_icons/` | Folder with the [weather images](#weather-images); empty = the drawn images of the card |
| `altitude` | `0` | Altitude of the pressure sensor in m; `0` if it already reports sea-level pressure |
| `forecast_method` | `trend` | Forecast from the air pressure: `trend`, `zambretti` or `extended`, see [Forecast methods](#forecast-methods) |
| `image_source` | `pressure` | Image on the Weather page: `pressure` (forecast from the barometer) or `weather` (present weather of the weather entity), see [below](#weather-entity-in-place-of-the-barometer) |
| `image_fit` | `contain` | `contain` shows the whole weather image, `width` fills the width and may crop it |
| `theme` | `dark` | `dark`, `light`, `auto` (light while the sun is up) or `ha` (colours of the theme selected in Home Assistant), see [Light design](#light-design) |
| `theme_button` | `true` | Button beside the clock to switch light and dark by hand; only with `theme: light` or `auto` |
| `navigation` | `text` | `text`, `icons_text` (icon above the name) or `icons` (icons only), see [Navigation](#navigation) |
| `fields` | 12 fields | Which values the Weather page shows, and in what order, see [Your own fields](#your-own-fields) |
| `tap_history` | `false` | A tap on temperature, wind, rain, sun or air pressure on the Weather page opens its [subpage of the History page](#subpages-of-the-history-page). Other values, or a tap on the subpage itself, still open the details in Home Assistant |
| `field_names` | – | Short names for your own entities on the Weather page (YAML only) |
| `station_image` | – | Your own picture for the [Station page](#station-page), e.g. `/local/station.jpg`; empty = the drawing of the card |
| `station_name` | – | Model of the station on the Station page; empty = the model Home Assistant knows |
| `receiver_name` | – | Model of the receiver on the Station page; empty = the model Home Assistant knows |
| `battery_low` | `2.4` | Warns below this station battery voltage; `0` = off |
| `data_timeout` | `10` | Warns after this many minutes without data; `0` = off |
| `lightning_line`, `lightning_page`, `lightning_flash` | `false` | What the card shows of a [lightning sensor](#lightning-sensor) |
| Graphics | see below | Thirteen switches, see [Graphics](#graphics) |
| `rooms` | – | Rooms with their thermostats and sensors, see [Rooms page](#rooms-page) |
| `pages` | – | Extra pages with other cards, see [Extra pages](#extra-pages) (YAML only) |
| `height` | – | Fixed height in px. By default the card fills the screen in a panel view. In other views its height follows from its width (8:5), and a [narrow card](#narrow-card) is as high as it needs to be (YAML only) |
| `entities` | – | Your sensors, see [Sensors](#sensors) |
| `forecast` | – | Settings of the forecast from the air pressure, see [Forecast from the air pressure](#forecast-from-the-air-pressure) |

### Forecast from the air pressure

The weather image on the Weather page and the forecast text on the History page come from your own pressure sensor
(`pressure`), without any online service. A [weather entity](#weather-entity-in-place-of-the-barometer) can take its place. By default the card only looks at how
the pressure changed in the last 3 hours; [two other methods](#forecast-methods) also use the pressure itself, the season and more sensors. After the first start it needs at least
one hour of pressure history in Home Assistant.

- Set `altitude` if your sensor reports the pressure at your location and not at sea level.
- With the outdoor temperature, rain becomes freezing rain at 3.5 °C or below, sleet at 2 °C or below and snow at 0 °C or below. At 0 °C or below, clouds become frost and a storm becomes a snowstorm. With `trend`, 1 °C counts in place of 0 °C.
- With the outdoor humidity, dry weather becomes fog from `fog_humidity` on.

These settings go under `forecast`. The visual editor only offers `fog_humidity`:

| Option | Default | Description |
|---|---|---|
| `fog_humidity` | `95` | Humidity in % from which fog is shown |
| `trend_hours` | `3` | Period for the trend |
| `trend_threshold` | `0.8`, with `zambretti` and `extended` `1.6` | Change in hPa over this period from which the pressure counts as rising or falling. With `trend`, rain starts at 1.5 times and sun or storm at 3.75 times this value |
| `history_hours` | `24` | Period of the pressure curve |
| `show_graph` | `true` | Show the pressure curve on the History page |
| `season_adjust` | `true` | Take summer and winter into account |
| `hemisphere` | `north` | `north` or `south` |
| `image_version` | `1` | Raise it after replacing image files, so that browsers load the new ones |

```yaml
forecast:
  fog_humidity: 97
  hemisphere: south
```

### Forecast methods

Choose the method with `forecast_method`, or in the visual editor under **Forecast & warnings → Forecast method, weather images and altitude**. The editor hides the
method while the image on the Weather page comes from the weather entity; the History page still uses it:

| Method | Uses | Result |
|---|---|---|
| `trend` (default) | Only the change of the pressure | Sun, sun and clouds, clouds, rain or storm. Works even if `altitude` is wrong |
| `zambretti` | Pressure at sea level, trend, season | One of 26 forecasts for about the next 12 hours, by the Zambretti forecaster of 1915 |
| `extended` | Also wind direction, wind change, clouds and rain | The same 26 forecasts, with corrections |

Every rule with its limits and icons is in [Weather rules](WEATHER_RULES.md).

`trend` works like many simple weather stations:

| Change in 3 hours | Forecast |
|---|---|
| +3 hPa or more | Sun |
| +0.8 to +3 hPa | Sun and clouds. After sun: still sun |
| Less than 0.8 hPa | The forecast stays as it was |
| −0.8 to −1.2 hPa | Clouds. After a storm: still storm |
| −1.2 to −3 hPa | Rain. After a storm: still storm |
| −3 hPa or less | Storm |

The card finds the forecast before from the pressure of the last 24 hours, so every device shows the same. When a fall slows down, rain turns
into clouds first. If the pressure was steady all the time, the text is "Little change" and the
image shows the present weather.

`extended` corrects the pressure before it looks up the forecast, by 12 hPa at most. Below the forecast text you see by how much. These rules are my own estimates and not an established method:

| Sensor | Correction |
|---|---|
| `wind_direction` | From +8 hPa for wind from the north-northeast to −8 hPa from the south-southwest. None below 2 km/h |
| The same, over 6 hours | Turned at least 45° to the right (clockwise): +4 hPa, to the left: −4 hPa. Needs a sensor in degrees with `state_class: measurement_angle` |
| `solar_radiation`, else `illuminance` | Clear +3, partly cloudy 0, mostly cloudy −2, overcast −4 hPa |
| `raining`, else `rain_total` | While it rains, the forecast is at least "Showery early, improving" (rising), "Changeable, some rain" (steady) or "Occasional rain, worsening" (falling), and the image shows rain |

- A sensor that is missing is left out. South of the equator the wind counts the other way round, with `hemisphere: south`.
- For the clouds, the card compares the mean brightness of the last hour with a clear sky at the height of the sun, from 10° on. When the sun is lower, it uses the
  [weather entity](#weather-entity-in-place-of-the-barometer), or without one the last hour with enough light. Shade on the sensor looks like clouds.

### Weather entity in place of the barometer

With a weather entity (`weather`) you can choose where the image on the Weather page comes from. In the visual editor open
**Forecast method, weather images and altitude** and set **Image on the Weather page from**. In YAML:

```yaml
image_source: weather      # or pressure (default)
```

- `pressure`: the forecast from your barometer for about the next 12 hours.
- `weather`: the weather that the entity reports now.

If the chosen source has no value, the card takes the other one. So the card also works without a barometer, or while it is not available:

- Weather page: the image shows the weather that the entity reports now, also while a new barometer has not collected enough history.
- History page: forecast text, trend and 24-hour curve are calculated from the air pressure of the weather entity; its name is shown beside the value.
  If the entity reports no air pressure, only its present weather is shown.
- The field `pressure` on the Weather page shows the air pressure of the weather entity.
- `altitude` only applies to your own sensor. Weather entities usually report the pressure at sea level.
- The pressure curves for 7 days, 30 days and 1 year need a sensor of your own, because Home Assistant keeps no long-term statistics for weather entities.

### Weather images

The card has its own drawn weather images, so it works without any image files. They appear wherever an image is missing:

![All drawn weather images with their names](images/drawn.jpg)

If you prefer photo-like images, copy them into the image folder. The card is made to fit the [VClouds Weather Icons](https://www.deviantart.com/vclouds/art/VClouds-Weather-Icons-179152045)
by VClouds. They are free for non-commercial use; if you use them in your own work, credit VClouds and link to that page.
They are not part of this repository:

1. Download them there and check the current terms.
2. Rename the files. The download numbers them:
   `7`→`sleet`, `8`→`freezing-rain`, `9`→`rain`, `17`→`thunderstorm`, `18`→`snow`, `20`→`fog`, `22`→`haze`, `23`→`windy`, `25`→`frost`, `26`→`cloudy`, `27`→`cloudy-night`,
   `29`→`partly-cloudy-night`, `30`→`partly-cloudy`, `31`→`clear-night`, `32`→`sunny`, `33`→`fair-night`, `34`→`fair`,
   `37`→`thunderstorm-day`, `43`→`snowstorm`, `47`→`thunderstorm-night` (all `.png`).
3. Copy them to `/config/www/weather_icons/`, or to another folder that you enter under `weather_icons`.

A free photo-like image for frost, made for this card, is [images/frost.png](images/frost.png).

Other images work too if the files have these names. If a file is missing, the card shows its drawn image in its place.

### Forecast page

![Forecast page with seven days and the next 24 hours](images/forecast.jpg)

The page appears between Weather and Air as soon as you select a weather entity. In the visual editor open
**Forecast page: weather entity**. In YAML:

```yaml
entities:
  weather: weather.home      # your weather entity
```

- Up to 7 days with weather image, highest and lowest temperature, chance and amount of rain.
- A blue bar behind each day shows how much rain is expected, compared with the wettest day. In a [narrow card](#narrow-card) the bar lies behind the amount.
  If the entity gives no amounts, the bars show the chance of rain. `rain_bars: false` hides them.
- The next 24 hours with the temperature as a line and the rain as bars. If the entity gives no amount of rain, the bars show the chance of rain.
  Swipe sideways on the hours to see the later ones, or drag them with the mouse. A line and the weekday mark the start of the next day.
  To change the page, swipe on another part of the page or use the buttons.
- `forecast_48h: true` shows 48 hours instead of 24. If the weather entity has fewer, you see as many as there are.
- `rain_soon: true` shows at the top right of the hours when the next rain comes and how much, for example "Rain from 18:00, 3.3 mm", or until when it
  rains. It looks 24 hours ahead and takes the place of the total. A single dry hour does not end the rain. Less than 0.1 mm per hour does
  not count; if the entity gives no amounts, hours with a chance of at least 50 % count. Snow, sleet and hail are named.
- It works with any weather integration of Home Assistant that has a forecast. What you see depends on it: without hourly values the
  lower part is missing, without daily values the days are put together from the hours, and today then only covers the hours still to come.
- The images are the same [weather images](#weather-images) as on the other pages.
- The forecast text and image on the other pages come from your own barometer, unless you [choose the weather entity](#weather-entity-in-place-of-the-barometer) or have no barometer.

### Rooms page

![List of the rooms, and one room large with the controls of its thermostat](images/rooms.jpg)

The page appears once you have added a room. In the visual editor open the **Rooms** tab and select one entity for each room: its thermostat
or, without one, its temperature sensor. Each room then gets a section of its own for the other sensors. If the device of the thermostat
also has a battery or a window sensor, it is filled in; you can change or clear it. In YAML:

```yaml
rooms:
  - climate: climate.office                 # thermostat
    temperature: sensor.office_temperature  # optional, like the rest; without it the thermostat measures
    humidity: sensor.office_humidity
    window: binary_sensor.office_window
    battery: sensor.office_battery
    presence: binary_sensor.office_presence
  - climate: climate.bedroom
    name: Bedroom
    temperature_from: 16                    # this room may be cooler
  - temperature: sensor.basement_temperature # a room without a thermostat
```

- The list shows the last 24 hours, humidity, temperature and what the thermostat is set to. With more than six rooms it can be scrolled.
- The coloured dot, the comfortable range (`temperature_from`, `temperature_to`, `humidity_from`, `humidity_to`) and the symbols for presence, an
  open window and a low battery are those of the [card for all rooms](#indoor-cards). `battery_warning` can be set in YAML too.
- Tap a room to see it large. **−** and **+** change the temperature; several taps are sent as one change. The buttons below choose the mode.
  Drag along the chart, or point with a mouse, to read time and value. Tap a value or the chart to open its details in Home Assistant. The cross or the **Rooms** button leads back to the list.
- Any thermostat with a target temperature works. For thermostats of the **FRITZ!SmartHome** integration the card also shows the next change of
  the schedule. During holidays, the summer break or while the thermostat is locked it shows no buttons, because Home Assistant cannot change it then.
- Home Assistant does not know whether a FRITZ! radiator is heating right now, so the card does not show it.

### Symbols from the area

![Rooms with symbols for lights, TV, presence and an open window](images/rooms_area.jpg)

Select the Home Assistant **area** of a room, and the Rooms page and the [card for all rooms](#indoor-cards) find its lights, windows and other devices themselves.
Temperature and humidity stay your choice. In YAML:

```yaml
rooms:
  - climate: climate.living_room
    temperature: sensor.living_room_temperature
    area: living_room                       # ID of the area
    hide:                                   # optional: leave these out
      - light.living_room_status
area_media: false                           # optional: no symbol for TV and music in any room
```

| Symbol | Appears when | Switch off with |
|---|---|---|
| Light | A light is on. The number shows how many | `area_lights: false` |
| Window or door | A binary sensor for a window, door or opening is on | `area_openings: false` |
| Person | A sensor for presence, occupancy or motion is on | `area_presence: false` |
| TV or music | A TV is on, or another media player is playing | `area_media: false` |
| Drop or triangle | An alarm for water, or for smoke, gas or carbon monoxide. Always first and in orange | `area_alarms: false` |

- Nothing appears while everything is off and closed. New devices are added as soon as they belong to the area.
- In the large view of a room you see the names; tap one to open it in Home Assistant. In the card for all rooms, tap a symbol; with several lights the first one opens.
- The visual editor fills in what is still empty when you select an area: temperature and humidity, if they are set in the area, and the thermostat, if there is
  exactly one. You can change or clear them. Without a `name`, the room is called like the area.
- A part of a device, such as one channel of a switch, belongs to the area of the device unless it has an area of its own.
- Every lamp of the area that is on counts. A group of lights only counts while none of its lamps in the area is on.
- Entities that are hidden or only for diagnostics or settings are left out. If a light is missing, open the room in the visual editor: **Leave out** lists everything the card found in the area. Sockets are not shown,
  because the card cannot know what is connected.
- Do not rely on the card alone for alarms: it shows nothing while a sensor is unavailable.

### Weather warnings

![Weather warnings on the large and the small card](images/warning.jpg)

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

![All weather warnings with their texts](images/warning_texts.jpg)

### Narrow card

![Weather, History and Forecast page in a narrow card](images/narrow.jpg)

A card less than 600 px wide, for example in one column of a dashboard or on a phone, gets a layout of its own. There is nothing to set:

- Three values side by side, larger text, the charts and the forecast days one below the other.
- The card is as high as it needs to be, about 660 px at a width of 440 px. With up to nine [fields](#your-own-fields) the Weather page is lower;
  the other pages keep their height. A panel view is always filled.
- In a sections view leave the number of rows of the card on automatic. With a fixed number the next card may overlap.
- `height` sets a fixed height here too.
- Cards on [extra pages](#extra-pages) are laid out at most 480 px wide.

### Small card

![Small card with days and extra values, with hours, and as one row](images/small.jpg)

A card of its own for any dashboard: weather, temperature with the high and low of today, humidity and the next days or hours, with the [animated background](#animated-background).
It comes with the same file, so there is nothing more to install. Add a card, search for **Fire HD 8 Weather Card (small)** and select your weather entity.
In YAML:

```yaml
type: custom:firehd8-weather-card-small
entities:
  weather: weather.home
  temperature: sensor.outdoor_temperature   # optional
  humidity: sensor.outdoor_humidity         # optional
```

| Option | Default | Description |
|---|---|---|
| `entities` | – | `weather` is required. `temperature` and `humidity` are optional; without them, or while they have no value, the values come from the weather entity. `temperature_max` and `temperature_min` are optional helpers for today; without them the forecast is used. `raining` and `rain_total` are optional rain sensors for the background, see below. `warning` and `warning_advance` show [weather warnings](#weather-warnings) |
| `fields` | – | Up to 4 extra values beside the humidity. From the weather entity: `wind`, `gust`, `wind_direction`, `pressure`, `dew_point`, `uv_index`, as far as it reports them. Or any other entity, such as `sensor.pool` |
| `days` | `6` | Days in the forecast, 1 to 7. A narrower card shows fewer. `0`: no forecast, the card is one low row |
| `forecast_view` | `days` | What the forecast shows first: `days` or `hours` |
| `frost_warning` | `false` | One line that says when frost comes and how cold it gets, see [Frost warning](#frost-warning) |
| `lightning_line`, `lightning_flash` | `false` | One line about the last strike, and flashes of the background, with a [lightning sensor](#lightning-sensor) |
| `rain_soon` | `false` | One line that says when the next rain comes and how much, as on the [Forecast page](#forecast-page) |
| `forecast_48h` | `false` | 48 hours instead of 24, if the weather entity has them |
| `forecast_method` | `zambretti` | With a sensor for `pressure` under `entities`, image and text show the forecast for the next 12 hours: `trend`, `zambretti` or `extended`, see [Forecast methods](#forecast-methods) |
| `image_source` | `pressure` | Image and text from the pressure sensor (`pressure`), or the present weather from the weather entity (`weather`). Without a pressure sensor it is always the weather entity |
| `altitude` | `0` | Altitude of the pressure sensor in m; `0` if it already reports sea-level pressure |
| `theme` | `ha` | `ha` (colours of the Home Assistant theme), `dark`, `light` or `auto` (light while the sun is up) |
| `weather_icons` | `/local/weather_icons/` | Folder with the [weather images](#weather-images); empty = the drawn images of the card |
| `animated_background` | `true` | Animated background |
| `background_…` | `true` | One switch for each weather condition, and `background_effect`, as for the [large card](#animated-background) |

- Tap the forecast to switch between the days and the hours; two dots show which one is on. After 60 seconds it switches back
  (`idle_return`, `0` = never). This needs a weather entity with an hourly forecast.
- Every hour has its own column. Swipe sideways to see the later hours, or drag them with the mouse. The first hour of the next day shows the weekday.
- If it is already warmer or colder than the forecast for today, the high or low follows the present temperature.
- The blue bars show how much rain is expected, compared with the wettest day. If the entity gives no amounts, they show the chance of rain.
- The background follows the weather entity. With a rain sensor (`raining`) of your own, that sensor decides if it rains. With a rain counter
  (`rain_total`) as well, the card tells a few raindrops, rain and heavy rain apart, as in the [large card](#animated-background).
  These sensors do not change text and image, except with `forecast_method: extended` or `trend`.
- The editor offers the sensors for `extended` once you choose that method. They are then also used for the values and the background, as for the large card. In YAML you can add `beaufort` too.
- YAML only: `language`, `rain_bars`, `moon_phase`, `idle_return`, `field_names`, as for the [large card](#options).
- Tap a value or the image to open its details in Home Assistant.

### Pressure card

![Pressure card as a barometer and as a large forecast](images/pressure.jpg)

The [forecast from the air pressure](#forecast-from-the-air-pressure) in a card of its own, in one of two looks. Add **Fire HD 8 Pressure Card** from the card picker, or in YAML:

```yaml
type: custom:firehd8-pressure-card
entities:
  pressure: sensor.pressure_sea_level
design: barometer                           # or forecast
```

| Option | Default | Description |
|---|---|---|
| `entities` | – | `pressure`, or without a sensor `weather`: a weather entity that reports the air pressure |
| `design` | `barometer` | `barometer`: round scale from 950 to 1050 hPa, the blue part is the range of the last 24 hours. `forecast`: large forecast in front of the pressure curve |
| `forecast_method` | `trend` | `trend`, `zambretti` or `extended`, see [Forecast methods](#forecast-methods). With `extended` the editor also offers the sensors for it |
| `altitude` | `0` | Altitude of the sensor in m; `0` if it already reports sea-level pressure |
| `weather_icons` | `/local/weather_icons/` | Folder of the [weather images](#weather-images). Images that are missing are drawn |
| `theme` | `ha` | `ha`, `dark`, `light` or `auto` |

- Only in YAML: the settings under `forecast`, as for the large card, and `temperature` and `humidity` under `entities`, for snow and fog.
- Tap the card to open the sensor.

### Lightning card

![Lightning card with the last 24 hours, with rings, compact and without a thunderstorm](images/lightning_card.jpg)

For a lightning sensor such as the Ecowitt WH57. Add **Fire HD 8 Lightning Card** from the card picker, or in YAML:

```yaml
type: custom:firehd8-lightning-card
entities:
  lightning_count: sensor.your_lightning_strikes
  lightning_distance: sensor.your_lightning_strike_distance
  lightning_time: sensor.your_last_lightning_strike   # optional
design: history                                      # or compact, rings
```

| Option | Default | Description |
|---|---|---|
| `entities` | – | `lightning_count`, `lightning_distance` and `lightning_time`; one of them is enough |
| `design` | `history` | `history`: distance of each strike in the last 24 hours. `rings`: an arc around the house for each distance of the last hour, the newest is the brightest. `compact`: only the values |
| `theme` | `ha` | `ha`, `dark`, `light` or `auto` |

- An hour after the last strike the card becomes one line, "No thunderstorm", with the date and distance of the last strike. While the sensor is unavailable, it says so.
- The arcs go all the way round because the sensor does not know the direction. `rings` needs `lightning_distance`.
- Tap the values to open the sensor. How strikes are counted, and what the sensor cannot do, is explained under [Lightning sensor](#lightning-sensor).

### Indoor cards

![Room card, card for all rooms and air card](images/indoor.jpg)

Three more cards in the same file, each with its own short editor. No sensors are preset.

**Fire HD 8 Room Card**: temperature, humidity, high and low of today, and a chart of the last 24 hours that can be switched off.

```yaml
type: custom:firehd8-room-card
name: Office                              # optional
entities:
  temperature: sensor.office_temperature
  humidity: sensor.office_humidity        # optional
chart: true
```

| Option | Default | Description |
|---|---|---|
| `entities` | – | `temperature` is required, `humidity` is optional. `temperature_max` and `temperature_min` are optional helpers for today; without them the values are calculated from the history. `battery` and `window` are optional, see below |
| `name` | area of the sensor | Without an area, the name of the sensor is used |
| `chart` | `true` | Chart of the last 24 hours |
| `chart_values` | `false` | Drag along the chart, or point with a mouse, to read time and value |
| `chart_comfort` | `false` | Dashed lines in the chart at the limits of the comfortable range set below |
| `chart_humidity` | `false` | Tap the chart to switch between temperature and humidity; two dots show which one is on. After 60 seconds it switches back (`idle_return` in YAML, `0` = never) |
| `temperature_from`, `temperature_to` | `19`, `24` | Comfortable temperature in the unit of the sensor (66 and 75 for °F) |
| `humidity_from`, `humidity_to` | `40`, `60` | Comfortable humidity in % |
| `battery_warning` | `20` | YAML only: the battery turns orange at this value or below. For a sensor in volts there is no warning unless you set one, such as `2.4` |
| `theme` | `ha` | `ha`, `dark`, `light` or `auto` |

A tap on the chart opens the details of the temperature sensor, unless `chart_humidity` is on.

For a sensor with a battery, select its battery sensor as `battery`: a small symbol with the value appears at the top right. It can be a sensor in
% or in volts, or a binary sensor that is on when the battery is low.

With a window sensor as `window`, the card shows when the window is open and since when. If the room is then cooler than
`temperature_from`, it asks you to close it. For several windows in one room, create a **Group** helper in Home Assistant and use that.
After a restart of Home Assistant the time can be that of the restart.

**Fire HD 8 Rooms Card**: all rooms in one card, one line each, with temperature, humidity and a coloured dot that shows whether the room is
comfortable. Symbols appear only when somebody is in the room, a window is open or a battery is low.

```yaml
type: custom:firehd8-rooms-card
name: Rooms                                 # optional
rooms:
  - temperature: sensor.office_temperature
    humidity: sensor.office_humidity        # optional, like the rest
    window: binary_sensor.office_window
    battery: sensor.office_battery
    presence: binary_sensor.office_presence
  - temperature: sensor.bedroom_temperature
    name: Bedroom
    temperature_from: 16                    # this room may be cooler
```

| Option | Default | Description |
|---|---|---|
| `rooms` | – | The rooms in their order. Each needs `temperature`; `humidity`, `window`, `battery`, `presence`, `name`, `area` and `hide` are optional |
| `area_lights`, `area_openings`, `area_presence`, `area_media`, `area_alarms` | `true` | [Symbols from the area](#symbols-from-the-area), for rooms with an `area` |
| `name` | – | Title of the card |
| `temperature_from`, `temperature_to`, `humidity_from`, `humidity_to` | as above | Comfortable range for all rooms. In YAML a room can have its own |
| `room_chart` | `false` | Tap a room to show its last 24 hours below its line |
| `battery_warning` | `20` | YAML only, as above, for all rooms or for one |
| `theme` | `ha` | As above |

- In the visual editor, select the temperature sensors first. Each room then gets its own section. If the same device also has a humidity
  or battery sensor, it is filled in; you can change or clear it.
- Without a name, a room is called like the area of its sensor.
- Tap a room to open its temperature, or the humidity or a symbol to open that sensor.
- With a presence or motion sensor as `presence`, a small blue person appears while somebody is in the room. A pure motion sensor only knows
  whether something moved, so somebody sitting still can look like an empty room.
- With `room_chart: true` a tap on a room shows the last 24 hours of its temperature right below, and a tap on the humidity those of the humidity.
  One chart is open at a time. Tap again to close it; it also closes after 60 seconds (`idle_return` in YAML, `0` = never). Drag along the chart, or point with
  a mouse, to read time and value. Tap the chart to open the sensor.

**Fire HD 8 Air Card**: air quality index on a colour scale, CO₂, VOC, temperature and humidity, and what airing does to the humidity.

```yaml
type: custom:firehd8-air-card
entities:
  iaq: sensor.indoor_iaq
  co2: sensor.indoor_co2
  voc: sensor.indoor_voc
  indoor_temperature: sensor.office_temperature
  indoor_humidity: sensor.office_humidity
  weather: weather.home
```

| Option | Default | Description |
|---|---|---|
| `entities` | – | At least one of `iaq`, `co2` and `voc`. Optional: `air_quality` (text; without it the text follows from the index), `indoor_temperature`, `indoor_humidity`, and for airing `indoor_absolute_humidity`, `absolute_humidity` (outside) or `weather` |
| `name` | Indoor air | |
| `theme` | `ha` | As above |

- Airing compares the water in the air inside and outside in g/m³. Without sensors for it, the card calculates the inside value from
  `indoor_temperature` and `indoor_humidity`, and the outside value from the weather entity. The line is hidden if a value is missing.
- A difference below 1 g/m³ counts as "hardly changes the humidity". The line says nothing about the outdoor temperature.
- Many sensors only estimate CO₂ and VOC. The label then says "equivalent".
- Tap a value to open its details in Home Assistant. `language` can be set in YAML.

### Your own fields

Choose what the Weather page shows below the temperature, and in what order. In the visual editor open **Weather page: fields and tapping**.
In YAML:

```yaml
fields:
  - wind
  - gust
  - rain
  - rain_month
  - pressure
  - sensor.pool_temperature     # any entity of Home Assistant
field_names:
  sensor.pool_temperature: Pool
```

- Up to 12 fields. With fewer fields the rows are filled evenly, and the values get more space.
- Names you can use: `wind`, `gust`, `wind_direction`, `beaufort`, `rain`, `humidity`, `absolute_humidity`, `dew_point`,
  `indoor_temperature`, `indoor_humidity`, `uv_index`, `iaq` (these are the standard), and `indoor_absolute_humidity`, `co2`, `voc`,
  `pressure`, `illuminance`, `solar_radiation`, `rain_24h`, `rain_rate`, `rain_week`, `rain_month`, `rain_year`, `rain_total`, `battery`,
  `solar_storage`, `signal`, `last_packet`, `reception_rate`, `packets`, `crc_errors`, `receiver_battery`, `station_firmware`.
- For any other value enter the ID of its entity. Name, unit and icon come from Home Assistant; `field_names` gives it a shorter name.
- Without `fields` the 12 standard fields are shown. If a sensor for `rain_24h` is selected, it takes the place of `rain`.

### Navigation

![Navigation with icons and text, and with icons only](images/navigation.jpg)

The upper picture shows `navigation: icons_text`, the lower one `navigation: icons`. For [extra pages](#extra-pages) set an
icon with `icon`; a page without one keeps its name.

### Light design

![Weather page in the light design](images/light.jpg)

```yaml
theme: auto        # dark, light, auto or ha
```

- `auto` is light while the sun is up and dark after sunset. It uses the `sun.sun` entity of Home Assistant.
- With `light` and `auto` a sun or moon beside the clock switches by hand. With `auto` your choice counts until the next
  sunrise or sunset, with `light` until you switch back. Each device remembers its own choice.
- `theme_button: false` hides the button.
- While `night_mode` dims the display the card is dark, also with `theme: light`; the button still switches to light.
- The animated background has its own colours in the light design. The stars are only shown in the dark one.
- [Extra pages](#extra-pages) get the light colours too, if their cards use the colours of the Home Assistant theme.

### Colours of the Home Assistant theme

![Weather page with the colours of a Home Assistant theme](images/theme.jpg)

With `theme: ha` the card takes its colours from the theme that is selected in Home Assistant, and changes with it:

- It looks like a regular Home Assistant card: with the border, rounded corners and card background of the theme. In a panel view
  the dashboard background is seen around it. Integrated cards have no border of their own.
  The other designs fill the whole display.
- Text, labels and lines come from the theme too. Its primary color marks the open page, the selected range and the wind direction.
- Blue and orange stay the same with every theme, because they stand for cold and warm.
- To switch between light and dark, use a theme with both modes in Home Assistant. The button beside the clock is not shown.
- Each user and device can have another theme: select it in your user profile. The action `frontend.set_theme`
  changes the default theme, for example in an automation at sunset; it applies to users who have not selected one themselves.
- While `night_mode` dims the display and the theme is a light one, the card uses its own dark design.

### Number, date and time format

Numbers, dates and times follow the formats in your Home Assistant user profile (**Profile → Number format, Date format,
Time format**), for example `1.234,5` or `1,234.5`, `23.12.2026` or `2026/12/23`, 24 hours or AM/PM. The setting
belongs to the user, so check it for the user that is logged in on the tablet.

### Graphics

Each graphic has its own switch, in the visual editor under **Graphics** or in YAML with `true` or `false`:

| Option | Default | Shows |
|---|---|---|
| `temperature_curve` | `true` | The last 24 h behind the outdoor temperature |
| `minmax_scale` | `true` | Where the current temperature lies between today's minimum and maximum |
| `compass` | `true` | The wind direction as a compass; the arrow sits where the wind comes from |
| `daylight` | `true` | Sunrise and sunset, with a line between them that fills up during the day |
| `rain_bars` | `true` | Rain as bars: per hour on the History page instead of the daily total, and behind the days of the Forecast page |
| `station_symbols` | `true` | Battery and signal symbols on the Station page |
| `moon_phase` | `true` | The real phase of the moon in the night image, calculated from the date |
| `value_symbols` | `false` | Symbols beside wind, gusts, rain, humidity and indoor temperature on the Weather page that follow the value |
| `wind_rose` | `false` | A [wind rose](#wind-rose) on the Wind subpage of the History page |
| `sunshine_hours` | `false` | [Hours of sunshine](#hours-of-sunshine) on the Sun subpage of the History page |
| `records` | `false` | A subpage with [records](#records) on the History page |
| `review_page` | `false` | A subpage with the [review](#review) of each month and year on the History page |
| `sky_page` | `false` | A subpage with [sun and moon](#sun-and-moon) on the History page |
| `sky_line` | `false` | In the daylight line the length of the day, and at night the [moon](#sun-and-moon) |
| `color_scales` | `false` | Colour scales below the UV index and the air quality |
| `colored_temperature` | `false` | The outdoor temperature in blue when cold and orange when hot |
| `feels_like` | `false` | What the temperature [feels like](#feels-like-temperature), below its unit |
| `night_mode` | `false` | The whole display dimmed and in warm colours at night |
| `night_from` | sunset | Night mode starts at this time, e.g. `"22:00"` |
| `night_to` | sunrise | Night mode ends at this time, e.g. `"06:30"` |
| `label_icons` | `false` | A small symbol beside each label on the Weather, Air and Station pages and the subpages of the History page |
| `animated_background` | `false` | The current weather moves behind the Weather page, see [Animated background](#animated-background) |

![Weather page with symbols that follow the values](images/symbols.jpg)

*Symbols that follow the values.*

![Weather page with symbols beside the labels](images/icons.jpg)

*Symbols beside the labels.*

![Night mode with all graphics switched on](images/night.jpg)

*Night mode with all graphics switched on.*

- `night_from` and `night_to` may go over midnight, and you can set only one of them. The visual editor shows them when night
  mode is on (older versions of Home Assistant always show them).
- `daylight` and `night_mode` (without own times) use the `sun.sun` entity of Home Assistant. It only knows the next sunrise and sunset,
  so a time that has passed today is taken from tomorrow and can be off by a few minutes.
- The battery symbol is an estimate from the voltage: 2.2 to 3.0 V for the station, 3.3 to 4.15 V for the receiver.
- `value_symbols`: the windmill turns faster in stronger wind and rests without wind or while another page is open. The windsock is horizontal from gusts of 40 km/h.
  The rain gauge (`rain_24h` or `rain`) is full at 30 mm, and the thermometer goes from 10 to 30 °C. These fields then have no symbol beside the label.
  If a value is too long for its field, the symbol is left out.
- `moon_phase` works with the four clear and cloudy night images of the [VClouds set](#weather-images). In the thunderstorm image the
  moon is almost hidden and stays full. Other image sets are not changed. The moon in the drawn images is always a crescent.
- Night mode darkens the picture, not the backlight of the tablet.

### Frost warning

With `frost_warning: true`, one line shows when frost comes in the next 24 hours and how cold it gets, for example "Frost from 02:00, −3°".
On the large card it stands below the highest and lowest temperature of the Weather page, on the small card above the forecast.
In the visual editor it is under **Forecast & warnings → Warnings**, on the small card under **Display**.

- It needs a weather entity (`weather`) with an hourly forecast. Frost means 0 °C or below in this forecast.
- There is no line if no frost is expected, or while it freezes already.
- For official warnings, see [Weather warnings](#weather-warnings).

![Weather page at night with the line about the coming frost](images/frost_warning.jpg)

### Lightning sensor

![Subpage Storm with distance and number of the strikes](images/storm.jpg)

With a lightning sensor such as the Ecowitt WH57, select its sensors in the visual editor under **Sensors → Lightning sensor** (small card: **Display**), and switch on what you like:

| Switch | Default | Shows |
|---|---|---|
| `lightning_line` | `false` | "Lightning 8 km, 2 min ago" on the Weather page and on the small card, until 30 minutes after the last strike |
| `lightning_page` | `false` | A subpage **Storm** on the History page (large card only) |
| `lightning_flash` | `false` | Lightning in the [animated background](#animated-background) only when there really was a strike, in place of the weather entity |

```yaml
lightning_line: true
lightning_page: true
lightning_flash: true
entities:
  lightning_count: sensor.your_lightning_strikes
  lightning_distance: sensor.your_lightning_strike_distance
  lightning_time: sensor.your_last_lightning_strike   # optional
```

![Weather page with the line about the last strike](images/lightning_line.jpg)

- On the subpage each dot is a strike: the higher, the nearer. The coloured strip is the zone below 10 km. "Coming closer" or "Moving away" compares the
  last 15 minutes with the half hour before. Touch the chart to read time and distance. 7 days, 30 days and 1 year show how many strikes there were.
- A tap on the line opens the subpage, or without it the details of the sensor in Home Assistant. If a frost line is due at the same time, the lightning goes first.
- The strikes are counted when the number goes up. Without `lightning_count`, a new time or another distance counts as one strike; then there are only 24 hours.
- The sensor reports only the last strike with each update. In a strong storm there are fewer dots than strikes, but the number is right. It does not know the direction.
- There is also a [card only for lightning](#lightning-card).
- While the sensor is unavailable, the background follows the weather entity again. `animated_background` and `background_thunderstorm` have to be on.
- Do not rely on the card for your safety: the sensor can miss strikes, and the display is delayed.

### Feels-like temperature

With `feels_like: true`, the large card shows below the unit of the temperature what it feels like, but only if that differs by 3 degrees or more.

- If you have a sensor for it, select it as `apparent_temperature`. Without one, the card calculates the value.
- At 10 °C or below it uses the wind (`wind`, wind chill), from 27 °C on the humidity (`humidity`, heat index). In between there is no calculated value.

![Weather page on a cold and windy day](images/feels_like.jpg)

### Animated background

| Sunshine | Heavy rain | Thunderstorm |
|---|---|---|
| ![Sunbeams behind the values](images/sunny.jpg) | ![Falling rain and drops on the window](images/rain.jpg) | ![Rain and lightning](images/thunderstorm.jpg) |
| **Snow** | **Fog** | **Clear night** |
| ![Falling snowflakes](images/snow.jpg) | ![Drifting fog](images/fog.jpg) | ![Starry sky](images/stars.jpg) |
| **Clouds** | **Clouds at night** | |
| ![Drifting clouds by day](images/clouds.jpg) | ![Dark clouds at night](images/clouds_night.jpg) | |
| **Dawn** | **Dusk** | **Moonlight** |
| ![Warm glow on the left before sunrise](images/dawn.jpg) | ![Warm glow on the right before sunset](images/dusk.jpg) | ![Pale glow behind the clouds](images/moonlight.jpg) |

Switch it on with `animated_background: true`. It follows the weather at your station:

| Effect | Switch | Shown when |
|---|---|---|
| Sunshine | `background_sunny` | The brightness sensor (`illuminance`) measures at least 60 % of what a clear sky gives at the present height of the sun |
| Stars, now and then a shooting star | `background_stars` | At night, instead of the sun, when the sky is clear; fewer stars when partly cloudy. The weather entity decides, without one the forecast image |
| Drifting clouds | `background_clouds` | Dry, and neither sunshine, a clear night nor fog. The weather entity decides if there are a few clouds (`partlycloudy`) or many; without one the brightness sensor by day, and the forecast image. Darker at night. They follow the wind, faster when it is stronger |
| Glow at dawn and dusk, moonlight | `background_glow` | From half an hour before to half an hour after sunrise and sunset, strongest at that moment; clouds take on the colour. While the moon is up at night, it shines behind the clouds, brighter the fuller it is. Neither in rain, snow nor fog |
| A few raindrops on the window | `background_raindrops` | The rain sensor (`raining`) is wet, but the rain counter (`rain_total`) has not risen in the last 10 minutes |
| Falling rain and drops running down the window | `background_rain` | The rain sensor is wet and the counter has risen. More of both from about 4 mm/h; the falling rain is slanted by the wind |
| Snow | `background_snow` | The rain sensor is wet at 1 °C or below (up to 0 °C only snow, above that mixed with rain), or the weather entity reports snow. Slanted by the wind |
| Thunderstorm | `background_thunderstorm` | The weather entity reports lightning, or your [lightning sensor](#lightning-sensor) a strike. Without a weather entity: it rains and the forecast image shows a thunderstorm |
| Fog | `background_fog` | Dry, and the humidity is at least `fog_humidity` (95 %), or the weather entity reports fog |
| Storm | `background_wind` | Wind force 6 or more |

- All conditions are on when the background is on. To leave one out, set its switch to `false`, for example
  `background_fog: false`.
- The WS90 cannot detect lightning. With a [lightning sensor](#lightning-sensor) and `lightning_flash: true`, every real strike flashes. Otherwise select a weather entity, for example of the DWD
  integration, as `weather`. Without one, the lightning is only a guess from the air pressure.
- To see an effect without waiting for the weather, set `background_effect` to `sunny`, `stars`, `clouds`, `dawn`, `dusk`, `moonlight`, `raindrops`, `rain`, `heavy_rain`, `snow`, `thunderstorm`,
  `fog` or `wind`. Set it back to `auto` afterwards.
- The WS90 cannot see clouds in the dark. For stars that match the real sky, select a weather entity as `weather`.
- Night mode puts its warm colour over the stars too. For white stars, leave `night_mode` off.
- Sunshine needs the `sun.sun` entity for the height of the sun and is not shown below 3°. If the station stands in the
  shade, it stays off.
- The glow needs `sun.sun` too. The moonlight follows the phase of the moon and only shines while the moon is up. The light design does not show it.
- If the station sends no data, sunshine, rain and snow come from the weather entity only.
- It runs only while the Weather page is visible, and not at all if the device asks for reduced motion. If the tablet
  becomes slow, switch it off.

### Rain totals

The **Rain** subpage of the History page shows the rain of this week (from Monday), month and year. The card adds it up from the long-term statistics
of `rain_total`, so the totals start with the first day your station recorded. If you have helpers for this, for example a
`utility_meter`, enter them as `rain_week`, `rain_month` and `rain_year`; the card then shows those values.

**Last 24 hours:** select a sensor as `rain_24h`, and the Weather page shows it instead of the rain today. If you have none, create a
**Statistics** helper in Home Assistant with your total rain counter, the characteristic **Change**, a **Max age** of 24 hours and
**Keep last sample** switched on. If you add the field `rain_24h` without a sensor, the card calculates it from the history of `rain_total` or `rain`.

### Subpages of the History page

| Rain | Sun |
|---|---|
| ![Rain of the last 30 days](images/history_rain.jpg) | ![Solar radiation of the last 24 hours](images/history_sun.jpg) |

Tap a topic at the top left of the History page. **Overview** shows all charts together. A topic appears if one of its sensors is selected:

| Subpage | Values at the top | Chart | Sensors |
|---|---|---|---|
| **Temperature** | Now, highest and lowest today, humidity, dew point | Temperature | `temperature` |
| **Wind** | Wind, gusts, direction, wind force | Wind and gusts | `wind` or `gust` |
| **Rain** | Today, per hour, this week, month and year | Rain, with the total of the period | `rain` or `rain_total` |
| **Storm** | Last strike, time, strikes and nearest today | Distance and number of the strikes | A [lightning sensor](#lightning-sensor), with `lightning_page` |
| **Sun** | Brightness, solar radiation, highest today, UV index | Solar radiation, or brightness without that sensor | `solar_radiation` or `illuminance` |
| **Air pressure** | Now, change in 3 and 24 hours | Air pressure | `pressure` |

- 24 h, 7 days, 30 days and 1 year work on every subpage. For the sun, 30 days and 1 year show the highest value of each day.
- The History page always opens with the overview.

### Wind rose

| Beside the chart | Large, after a tap |
|---|---|
| ![Wind rose beside the wind chart](images/wind_rose.jpg) | ![Large wind rose](images/wind_rose_large.jpg) |

With `wind_rose: true` (in the editor under **Display → Graphics**), the **Wind** subpage shows where the wind came from in the selected period.
The longer a wedge, the more often the wind came from that direction; the colours show how strong it was. Tap the rose to open it large, and tap again to close it.

- It needs the sensors `wind_direction` and `wind` (or `gust`).
- For 7 days, 30 days and 1 year the direction sensor must report degrees and have `state_class: measurement_angle`, so that Home Assistant
  averages directions correctly. With other sensors, also those with text such as `NW`, only 24 hours work.
- 24 hours are counted in steps of 10 minutes, the longer periods in hours. Wind below 1 km/h counts as calm.
- The colours stand for up to 5, up to 10 and over 10 km/h. If more than a third of the period was windier, the limits are 10 and 20, or 20 and 40 km/h.
  Sensors in m/s, mph or kn have similar round limits.

### Hours of sunshine

| 24 hours | 7 days |
|---|---|
| ![Solar radiation with a strip that shows the sunshine](images/sunshine.jpg) | ![Hours of sunshine of the last 7 days](images/sunshine_week.jpg) |

With `sunshine_hours: true` (in the editor under **Display → Graphics**), the **Sun** subpage shows the hours of sunshine today in place of the
highest value, and a yellow strip below the 24-hour chart shows when the sun was shining. Tap **Sunshine today** for bars per day, or per month in the
1-year view, and tap it again for the solar radiation.

- It needs `solar_radiation` or `illuminance` with a `state_class`, and the location of your home in Home Assistant.
- It counts as sunshine when the sensor measures clearly more light than under clouds at that height of the sun. The first and last minutes of the day, with the sun below 3°, do not count.
- Home Assistant keeps the 5-minute values this needs for about 10 days. Older days are estimated from hourly means, which is less exact on days with quickly changing clouds.
- If you have a helper that counts the hours of today, such as **History stats**, select it as `sunshine`. The card then shows its values, in hours or minutes, wherever it has some.

### Sun and moon

![Subpage Sky with the paths of sun and moon](images/sky.jpg)

With `sky_page: true` (in the editor under **Display → Graphics**), the History page has a subpage **Sky**:

- The paths of sun and moon across today's sky, from midnight to midnight. The higher the line, the higher they stand; the dashed line is now.
- Sun: length of the day and the difference to yesterday, sunrise, sunset, and when and how high it stands at its highest point.
- Moon: its present shape, how much of it is lit, today's rise and set, and the date of the next new or full moon. About once a month the moon
  does not rise or does not set on a day; then "–" is shown.

![Daylight line at night with the moon](images/sky_line.jpg)

With `sky_line: true`, the [daylight line](#graphics) (`daylight`) also shows the length of the day. At night it shows the moon from rise to set while it is up,
otherwise the sun as before. A tap on the line opens the subpage Sky if that is switched on.

No sensor is needed. The card calculates everything itself from the date and the location that is set in Home Assistant; the location is not sent anywhere.
Like in Home Assistant, a higher altitude makes the sun rise a little earlier. Mountains and houses are not taken into account.

### Records

![Records since the station exists and of this year](images/records.jpg)

With `records: true` (in the editor under **Display → Graphics**), the History page has a subpage with the highest and lowest temperature, the strongest gust,
the wettest day, and the highest and lowest pressure, since the station exists and in this year. Each line needs its sensor.

- The values come from the long-term statistics, which Home Assistant keeps permanently. They start with the day the sensor was added.
- A record of today is marked as new, once there are values of at least 7 days before.
- Tap a line to open the sensor.

### Review

| The year | A month |
|---|---|
| ![All months of a year with temperature, frost days, summer days, rain and gusts](images/review_year.jpg) | ![A month with its key values and a chart of all days](images/review_month.jpg) |

With `review_page: true` (in the editor under **Display → Graphics**), the History page has a subpage that shows all months of a year. Tap a month to open it, and use the arrows
for the month or year before and after. In the month, the button with the year leads back.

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

### 7-day history

![History page with the last 7 days](images/history_week.jpg)

- The 7 days are calendar days: today and the six days before.
- The values are hourly means (gusts: hourly maximum) from the long-term statistics of Home Assistant. They exist for
  sensors with a `state_class`; the outdoor sensors of the WS90 receiver have one.
- Rain per day comes from `rain_total`. Without statistics for it, the card uses those of `rain`.
- A new sensor has no history yet, so the charts fill up day by day.

### 30 days and 1 year

| 30 days | 1 year |
|---|---|
| ![History page with the last 30 days](images/history_month.jpg) | ![History page with the last year](images/history_year.jpg) |

- Temperature: highest and lowest value of each day. Wind: daily mean and strongest gust. Pressure: daily mean.
- Rain: per day, or per month in the 1-year view, which shows the last 12 calendar months.
- The values come from the long-term statistics, which Home Assistant keeps permanently. They start with the day the sensor was added.

### Station page

![Station page](images/station.jpg)

Above the values, the Station page shows the station and its receiver. There is nothing to set up; a line without information is left out.

- **Station:** connected or no data (after the time in `data_timeout`; 10 minutes if that is `0`), model, firmware (`station_firmware`), and the time of the last data (needs `last_packet`).
- **Receiver:** online, or offline if none of its sensors is available, with model and firmware.
- Model and firmware come from the devices your sensors belong to in Home Assistant. If station and receiver are one device there, it counts as the receiver. Enter the model of the station yourself then (`station_name`). `receiver_name` does the same for the receiver.
- In the drawing, the waves follow the signal strength (`signal`) and turn orange without data. A weak battery is marked in red.
- To show a photo of your station, copy it to the `www` folder of Home Assistant and enter its address, e.g. `/local/station.jpg`. If it cannot be loaded, the drawing appears.

These options are in the editor under **Display → Station page: picture and models**, the sensor for the firmware under **Sensors → Station page**.

### Extra pages

Add pages with one Home Assistant card each, built-in or custom.

In the visual editor open the **Extra pages** tab, enter a text for the button and an icon, and choose the card. The page is
saved as soon as it has a card. The arrows change the order of the pages.

In YAML each entry in `pages` adds a button and a page:

```yaml
pages:
  - title: Solar
    icon: mdi:solar-power
    card:
      type: custom:balcony-solar-card-overengineered
      widescreen: true
      compact_header: true
      # ...the other settings of that card
```

| Key | Default | Description |
|---|---|---|
| `title` | number | Text on the button; keep it short |
| `icon` | – | Icon for the navigation, e.g. `mdi:solar-power`; used with `navigation: icons_text` or `icons` |
| `card` | required | The configuration of the card, as in any dashboard |
| `width` | `928` | Width in px the card is laid out with. The card is then scaled to fit the page. A smaller width makes a narrow card larger |

- The card is always shown completely. A very tall card therefore becomes small.
- For several cards on one page, use a `vertical-stack`, `horizontal-stack` or `grid` card.
- Custom cards must be installed in Home Assistant.
- Swiping works on these pages too, except when you start on a slider or an input field.

### Sensors

No sensor is preset. A value without a sensor shows "–". For an Ecowitt WS90 received with ESPHome, [dashboard.yaml](dashboard.yaml)
has the matching names.

| Key | Sensor |
|---|---|
| `temperature` | Outdoor temperature |
| `temperature_min` | Lowest temperature today (helper; if missing, calculated from today's history) |
| `temperature_max` | Highest temperature today (helper; if missing, calculated from today's history) |
| `humidity` | Outdoor humidity |
| `rain` | Rain today (daily total) |
| `rain_24h` | Rain in the last 24 hours (optional helper, see [Rain totals](#rain-totals)) |
| `dew_point` | Dew point |
| `apparent_temperature` | [Feels-like temperature](#feels-like-temperature) (optional; if missing, calculated) |
| `absolute_humidity` | Absolute humidity outdoors |
| `wind` | Wind speed |
| `gust` | Gusts |
| `wind_direction` | Wind direction in degrees, or as 16-point compass text such as `NW` or `NNE` |
| `beaufort` | Wind force as a number |
| `beaufort_text` | Wind force as text |
| `indoor_temperature` | Indoor temperature |
| `indoor_humidity` | Indoor humidity |
| `indoor_absolute_humidity` | Absolute humidity indoors |
| `iaq` | IAQ index of a BME680/BME688 |
| `air_quality` | Air quality as text |
| `co2` | CO₂ equivalent |
| `voc` | VOC equivalent |
| `pressure` | Air pressure at sea level (else set `altitude`). For the weather image and the forecast; without it the weather entity takes its place |
| `raining` | Rain sensor, a `binary_sensor` (for the animated background) |
| `lightning_count` | Strikes today, of a [lightning sensor](#lightning-sensor) |
| `lightning_distance` | Distance of the last strike, in km or miles |
| `lightning_time` | Time of the last strike (optional) |
| `warning`, `warning_advance` | Official [weather warnings](#weather-warnings) and early warnings |
| `weather` | Weather entity (optional, for the Forecast page, the animated background and [in place of the barometer](#weather-entity-in-place-of-the-barometer)) |
| `uv_index` | UV index |
| `illuminance` | Brightness |
| `solar_radiation` | Solar radiation |
| `sunshine` | Hours of sunshine today, a helper; only needed if the card should not [calculate them](#hours-of-sunshine) |
| `rain_rate` | Rain per hour |
| `rain_total` | Rain counter that only rises. Also used for the rain totals, the 7-day history and the animated background |
| `rain_week`, `rain_month`, `rain_year` | Rain this week, month and year (optional helpers; if missing, calculated from the statistics of `rain_total`) |
| `battery` | Battery voltage of the station |
| `solar_storage` | Voltage of the solar storage |
| `signal` | Signal strength |
| `last_packet` | Time since the last packet (unit s, min, h or d) |
| `reception_rate` | Share of packets received |
| `packets` | Packets per hour |
| `crc_errors` | Checksum errors per hour |
| `receiver_battery` | Battery voltage of the receiver |
| `station_firmware` | Firmware version of the station (optional; if missing, from the device of the station in Home Assistant) |

## Troubleshooting

| Problem | What to check |
|---|---|
| "Custom element doesn't exist" | Is the resource added as a **JavaScript module**? Reload the browser |
| "Entity not found" in place of the weather image | Select the right pressure sensor or a weather entity |
| Drawn images instead of your weather images | Image folder; it must contain `sunny.png`, `rain.png` and so on, see [Weather images](#weather-images) |
| Weather image is dimmed | The card is still collecting pressure history (at least 1 h). With a weather entity, its image is shown until then |
| "No forecast from weather.…" | The weather entity is not available or has no forecast. Choose another one |
| Fog is shown too often | Raise the fog humidity (default 95 %) |
| Card is only as wide as a column | Set the view type to **Panel (single card)** |
| Changes don't show up on the tablet | Raise `?v=` in the resource URL and reload |

## Testing without Home Assistant

`test/preview.html` shows the card with sample data. Serve the folder that contains
`ha-firehd8-weather-card` over HTTP, with the weather images at `/weather_icons/`, and open `/ha-firehd8-weather-card/test/preview.html`.

URL options: `?case=extreme` (very long values), `?case=missing` (unavailable sensors),
`?card=room`, `?card=rooms` and `?card=air` (the indoor cards, also with `&nochart`, `&window=on`, `&rooms=3`, `&open=temperature:1` (chart of a room), `&presence`, `&title=Office`, `&battery=87`, `&chart=values,comfort,humidity`, `&only=iaq,co2`), `?small` (the small card, also `?small=own` with own sensors; add `&grid&w=490`, `&view=hours`, `&soon`, `&frost`, `&h48`, `&scroll=400` (also for the Forecast page), `&days=0`, `&values=wind,sensor.pool`, `&pressure` (with a pressure sensor)), `?frost` and `?feels` (frost warning and feels-like temperature, with `&scene=frost` and `&scene=chill`), `?noimages` (the drawn weather images), `?w=440` (width of the card), `?lang=en`, `?header` (with a Home Assistant header), `?page=air`, `history` or `station`,
`?warn=3,1` and `?advance=2` (weather warnings by level, both weather cards), `?extra` (extra page with a demo card), `?all` or `?none` (all graphics on or off), `?night` (after sunset),
`?page=rooms` (with `&rooms=9`, `&room=0` (one room large), `&heat=none`, `only`, `holiday` or `lock`, `&presence`), `?page=history&range=week` (also `month`, `year`, and `&topic=rain` for a subpage, `&topic=wind&rose` or `&rose=large` for the wind rose, `&topic=sun&sunshine` or `&sunshine=bars`, `&topic=records&records`, `&topic=review&review` or `&review=2026-7`, `&topic=sky&sky`, `&topic=lightning&storm`), `?storm` (lightning sensor, both cards; `=mi` in miles, `=calm` without strikes), `?card=lightning&storm` (lightning card, also with `&design=rings` or `compact`), `?sky` (daylight line with length of the day and moon), `?method=extended` or `trend` (forecast method), `?page=station` (with `&onedevice` or `&picture=/local/station.jpg`), `?page=forecast` (with `&forecast=daily`, `hourly`, `twice_daily`, `chance` or `error`), `?fields=wind,rain,sensor.pool` (own fields), `?fx=rain` (animated background, also `sunny`, `stars`, `clouds`, `dawn`, `dusk`, `moonlight`, `raindrops`, `heavy_rain`, `snow`, `thunderstorm`, `fog`, `wind`),
`?scene=rain` (matching sample weather as in the pictures, also `fair`, `sunny`, `cloudy`, `cloudy_night`, `dawn`, `dusk`, `frost`, `chill`, `skyday`, `skynight`, `thunderstorm`, `snow`, `fog`, `stars`).

### Automatic tests

GitHub runs these tests on every push; the result is on the **Actions** tab. `test/tests.html` opens over 100 views of all five cards and checks that

- each one appears without an error, no text is wrong (such as "undefined"), sticks out or overlaps another one,
- the rain line, the weather warnings and the number formats say the right thing,
- every card works without entities and its editor saves only what was changed,
- the version in the card and in the changelog agree, and the pictures and links of this README exist.

To run them yourself, serve the folder as above and open `/ha-firehd8-weather-card/test/tests.html`, or run `sh test/run.sh` (needs Python 3 and Chrome, Chromium or Edge).

`test/private.sh` looks for e-mail addresses, addresses in the home network and coordinates. To stop a push that would publish private data, copy
`test/pre-push` to `.git/hooks/`. Your own words, such as the name of your town, go one per line into `.git/private-words`, which is never published.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the changes in each version.

## License

The card's code is released under the [MIT License](LICENSE).
The drawn weather images are part of the card and covered by this license. The optional [VClouds Weather Icons](https://www.deviantart.com/vclouds/art/VClouds-Weather-Icons-179152045)
are not part of this repository and not covered by this license: they are free for non-commercial use only, with credit and a link to that page.
