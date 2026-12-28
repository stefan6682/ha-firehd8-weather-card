# More cards

[← Back to the readme](../README.md)

- [Small card](#small-card)
- [Pressure card](#pressure-card)
- [Lightning card](#lightning-card)
- [Review card](#review-card)
- [Indoor cards](#indoor-cards)

## Small card

![Small card with days and extra values, with hours, and as one row](../images/small.jpg)

A card of its own for any dashboard: weather, temperature with the high and low of today, humidity and the next days or hours, with the [animated background](design.md#animated-background).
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
| `entities` | – | `weather` is required. `temperature` and `humidity` are optional; without them, or while they have no value, the values come from the weather entity. `temperature_max` and `temperature_min` are optional helpers for today; without them the forecast is used. `raining` and `rain_total` are optional rain sensors for the background, see below. `warning` and `warning_advance` show [weather warnings](warnings.md#weather-warnings) |
| `fields` | – | Up to 4 extra values beside the humidity. From the weather entity: `wind`, `gust`, `wind_direction`, `pressure`, `dew_point`, `uv_index`, as far as it reports them. Or any other entity, such as `sensor.pool` |
| `days` | `6` | Days in the forecast, 1 to 7. A narrower card shows fewer. `0`: no forecast, the card is one low row |
| `forecast_view` | `days` | What the forecast shows first: `days` or `hours` |
| `frost_warning` | `false` | One line that says when frost comes and how cold it gets, see [Frost warning](warnings.md#frost-warning) |
| `lightning_line`, `lightning_flash` | `false` | One line about the last strike, and flashes of the background, with a [lightning sensor](warnings.md#lightning-sensor) |
| `rain_soon` | `false` | One line that says when the next rain comes and how much, as on the [Forecast page](forecast.md#forecast-page) |
| `forecast_48h` | `false` | 48 hours instead of 24, if the weather entity has them |
| `forecast_method` | `zambretti` | With a sensor for `pressure` under `entities`, image and text show the forecast for the next 12 hours: `trend`, `zambretti` or `extended`, see [Forecast methods](forecast.md#forecast-methods) |
| `image_source` | `pressure` | Image and text from the pressure sensor (`pressure`), or the present weather from the weather entity (`weather`). Without a pressure sensor it is always the weather entity |
| `altitude` | `0` | Altitude of the pressure sensor in m; `0` if it already reports sea-level pressure |
| `theme` | `ha` | `ha` (colours of the Home Assistant theme), `dark`, `light` or `auto` (light while the sun is up) |
| `weather_icons` | `/local/weather_icons/` | Folder with the [weather images](forecast.md#weather-images); empty = the drawn images of the card |
| `animated_background` | `true` | Animated background |
| `background_…` | `true` | One switch for each weather condition, and `background_effect`, as for the [large card](design.md#animated-background) |

- Tap the forecast to switch between the days and the hours; two dots show which one is on. After 60 seconds it switches back
  (`idle_return`, `0` = never). This needs a weather entity with an hourly forecast.
- Every hour has its own column. Swipe sideways to see the later hours, or drag them with the mouse. The first hour of the next day shows the weekday.
- If it is already warmer or colder than the forecast for today, the high or low follows the present temperature.
- The blue bars show how much rain is expected, compared with the wettest day. If the entity gives no amounts, they show the chance of rain.
- The background follows the weather entity. With a rain sensor (`raining`) of your own, that sensor decides if it rains. With a rain counter
  (`rain_total`) as well, the card tells a few raindrops, rain and heavy rain apart, as in the [large card](design.md#animated-background).
  These sensors do not change text and image, except with `forecast_method: extended` or `trend`.
- The editor offers the sensors for `extended` once you choose that method. They are then also used for the values and the background, as for the large card. In YAML you can add `beaufort` too.
- YAML only: `language`, `rain_bars`, `moon_phase`, `idle_return`, `field_names`, as for the [large card](options.md#options).
- Tap a value or the image to open its details in Home Assistant.

## Pressure card

![Pressure card as a barometer and as a large forecast](../images/pressure.jpg)

The [forecast from the air pressure](forecast.md#forecast-from-the-air-pressure) in a card of its own, in one of two looks. Add **Fire HD 8 Pressure Card** from the card picker, or in YAML:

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
| `forecast_method` | `trend` | `trend`, `zambretti` or `extended`, see [Forecast methods](forecast.md#forecast-methods). With `extended` the editor also offers the sensors for it |
| `altitude` | `0` | Altitude of the sensor in m; `0` if it already reports sea-level pressure |
| `weather_icons` | `/local/weather_icons/` | Folder of the [weather images](forecast.md#weather-images). Images that are missing are drawn |
| `theme` | `ha` | `ha`, `dark`, `light` or `auto` |

- Only in YAML: the settings under `forecast`, as for the large card, and `temperature` and `humidity` under `entities`, for snow and fog.
- Tap the card to open the sensor.

## Lightning card

![Lightning card with the last 24 hours, with rings, compact and without a thunderstorm](../images/lightning_card.jpg)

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
- Tap the values to open the sensor. How strikes are counted, and what the sensor cannot do, is explained under [Lightning sensor](warnings.md#lightning-sensor).

## Review card

![Review card with the months of a year, and with one month](../images/review_card.jpg)

The [review](history.md#review) of the large card as a card of its own: all years, a year with its months, or a month with its days. Add **Fire HD 8 Review Card** from the card
picker, or in YAML:

```yaml
type: custom:firehd8-review-card
entities:
  temperature: sensor.your_outdoor_temperature
  rain_total: sensor.your_total_rain
  gust: sensor.your_wind_gust
view: year                       # or month, all
```

| Option | Default | Description |
|---|---|---|
| `entities` | – | `temperature`, `rain_total` or `rain` (rain today), and `gust`; one of them is enough. Optional: `pressure` (records), `solar_radiation` or `illuminance` (hours of sunshine), `lightning_count` (storm days) |
| `view` | `year` | What the card shows first: `month` (this month), `year` (this year) or `all` (all years) |
| `theme` | `ha` | `ha`, `dark`, `light` or `auto` |

- Tap a year, a month or a record to open it. A minute after the last touch the card returns to `view`; `idle_return: 0` in YAML switches that off, another number sets the seconds.
- The card is as high as its content, so its height changes when you open another view. In a narrow card a year shows only temperature and rain; tap a month for the rest.
- The values come from the long-term statistics of Home Assistant, as described under [Review](history.md#review).

## Indoor cards

![Room card, card for all rooms and air card](../images/indoor.jpg)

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
| `area_lights`, `area_openings`, `area_presence`, `area_media`, `area_alarms` | `true` | [Symbols from the area](pages.md#symbols-from-the-area), for rooms with an `area` |
| `name` | – | Title of the card |
| `temperature_from`, `temperature_to`, `humidity_from`, `humidity_to` | as above | Comfortable range for all rooms. In YAML a room can have its own |
| `room_chart` | `false` | Tap a room to show its last 24 hours below its line |
| `airing_tip` | `false` | A room that is too humid shows whether airing helps, see [Tip for airing](pages.md#tip-for-airing) |
| `entities` | – | Only for `airing_tip`: the humidity outside, either `absolute_humidity` (sensor in g/m³) or `weather` |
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
