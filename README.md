# Fire HD 8 Weather Card

A full-screen Home Assistant card that turns a Fire HD 8 (or any other tablet) into a weather
station display. Black background, large values, four pages, no scrolling.

![Weather page](images/weather.jpg)

| Air | History | Station |
|---|---|---|
| ![Air page](images/air.jpg) | ![History page](images/history.jpg) | ![Station page](images/station.jpg) |

*Screenshots with sample data.*

## Pages

| Page | Shows |
|---|---|
| **Weather** (main) | Outdoor temperature with today's min/max, weather image, wind, gusts, direction, wind force, rain, humidity, absolute humidity, dew point, indoor temperature and humidity, UV index, air quality |
| **Air** | IAQ index on a colour scale, CO₂ and VOC equivalent, indoor climate |
| **History** | Last 24 h of temperature, wind/gusts and rain, plus the forecast text with the pressure curve. Switch to the last 7 days with rain per day and pressure |
| **Station** | Brightness, solar radiation, rain today, per hour, this week, month and year and in total, batteries, solar storage and reception of the station |

- You can add pages of your own with any other card, see [Extra pages](#extra-pages).
- Switch pages with the buttons at the bottom or by swiping.
- The card returns to the main page after 60 s without a touch (adjustable).
- Tap a value to open its Home Assistant history. Tap the weather image to open the History page.
- **24 h** and **7 days** at the top of the History page switch the period of all charts, see [7-day history](#7-day-history).
- Touch a chart to read the values at that time.
- A warning appears at the bottom left if the station battery is low or no data arrives. Tap it to open the Station page.
- "Updated" is the last time an outdoor temperature, humidity or wind value changed.

The layout is designed for 960 × 600 (Fire HD 8 in landscape) and scales to other screen sizes.

## Requirements

- [Pressure Forecast Card](https://github.com/stefan6682/ha-pressure-forecast-card) with its weather images, for the
  weather image and the forecast. Without it, the rest of the card still works.
- Home Assistant 2024.10 or newer.
- Optional: **kiosk-mode** from HACS, to hide the Home Assistant header and sidebar.

## Installation

### HACS

[![Open this repository in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=stefan6682&repository=ha-firehd8-weather-card&category=plugin)

You need [HACS](https://hacs.xyz/docs/use/) in your Home Assistant. Both cards are custom repositories,
so you won't find them in the HACS search until you add them.

**1. Add the two repositories**

Open **HACS → ⋮ (top right) → Custom repositories** and add each of these with type **Dashboard**:

| Card | Repository |
|---|---|
| Fire HD 8 Weather Card | `https://github.com/stefan6682/ha-firehd8-weather-card` |
| Pressure Forecast Card | `https://github.com/stefan6682/ha-pressure-forecast-card` |

**2. Download the cards**

Search HACS for **Fire HD 8 Weather Card**, open it and select **Download**. Do the same for
**Pressure Forecast Card**. HACS adds the dashboard resources for you.

**3. Copy the weather images**

HACS doesn't install the images. Copy them to `/config/www/weather_icons/` as described in the
[Pressure Forecast Card README](https://github.com/stefan6682/ha-pressure-forecast-card#weather-images).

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
4. Fill in the form. New cards start with the default sensors listed below; pick your own where they differ.

| Section | Settings |
|---|---|
| (top) | Language, time until the card returns to the main page |
| Outdoor | Temperature, min, max, humidity, rain, dew point, absolute humidity |
| Wind | Speed, gusts, direction, wind force as number and text |
| Sun and UV | UV index, brightness, solar radiation |
| Station page | Rain per hour and in total, batteries, solar storage, reception |
| Warnings | Battery voltage and time without data that trigger the warning |
| Indoor and air quality | Temperature, humidity, absolute humidity, IAQ, air quality text, CO₂, VOC |
| Graphics | Switches for curve, scales, compass, daylight, rain bars, symbols, night mode and symbols beside the labels |
| Animated background | Main switch, one switch for each weather condition, and an effect to try out |
| Animated background: sensors | Rain sensor and weather entity |
| Weather image: sensor | Pressure sensor |
| Weather image: display | Image folder, sensor altitude, image scaling |
| Weather image: fog | Humidity from which the fog image is shown |

The form is in German or English, depending on your Home Assistant language.

### With YAML

Create a new dashboard, open **Edit → ⋮ → Raw configuration editor** and paste in
[dashboard.yaml](dashboard.yaml). It contains the panel view, all sensors and the kiosk-mode settings.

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
| `weather_icons` | `/local/weather_icons/` | Folder with the weather images |
| `altitude` | `0` | Altitude of the pressure sensor in m; `0` if it already reports sea-level pressure |
| `image_fit` | `contain` | `contain` shows the whole weather image, `width` fills the width and may crop it |
| `battery_low` | `2.4` | Warns below this station battery voltage; `0` = off |
| `data_timeout` | `10` | Warns after this many minutes without data; `0` = off |
| Graphics | see below | Twelve switches, see [Graphics](#graphics) |
| `pages` | – | Extra pages with other cards, see [Extra pages](#extra-pages) (YAML only) |
| `height` | – | Fixed height in px. By default the card fills the screen (YAML only) |
| `entities` | see below | Sensors |
| `forecast` | – | Extra options passed on to the Pressure Forecast Card, e.g. `fog_humidity` or `trend_hours`. The form only offers `fog_humidity` |

### Graphics

Each graphic has its own switch, in the visual editor under **Graphics** or in YAML with `true` or `false`:

| Option | Default | Shows |
|---|---|---|
| `temperature_curve` | `true` | The last 24 h behind the outdoor temperature |
| `minmax_scale` | `true` | Where the current temperature lies between today's minimum and maximum |
| `compass` | `true` | The wind direction as a compass; the arrow sits where the wind comes from |
| `daylight` | `true` | Sunrise and sunset, with a line between them that fills up during the day |
| `rain_bars` | `true` | Rain per hour as bars on the History page instead of the daily total |
| `station_symbols` | `true` | Battery and signal symbols on the Station page |
| `moon_phase` | `true` | The real phase of the moon in the night image, calculated from the date |
| `color_scales` | `false` | Colour scales below the UV index and the air quality |
| `colored_temperature` | `false` | The outdoor temperature in blue when cold and orange when hot |
| `night_mode` | `false` | The whole display dimmed and in warm colours after sunset |
| `label_icons` | `false` | A small symbol beside each label on the Weather, Air and Station pages |
| `animated_background` | `false` | The current weather moves behind the Weather page, see [Animated background](#animated-background) |

![Weather page with symbols beside the labels](images/icons.jpg)

*Symbols beside the labels.*

![Night mode with all graphics switched on](images/night.jpg)

*Night mode with all graphics switched on.*

- `daylight` and `night_mode` use the `sun.sun` entity of Home Assistant. It only knows the next sunrise and sunset,
  so a time that has passed today is taken from tomorrow and can be off by a few minutes.
- The battery symbol is an estimate from the voltage: 2.2 to 3.0 V for the station, 3.3 to 4.15 V for the receiver.
- `moon_phase` works with the four clear and cloudy night images of the Pressure Forecast Card. In the thunderstorm image the
  moon is almost hidden and stays full. Other image sets are not changed.
- Night mode darkens the picture, not the backlight of the tablet.

### Animated background

| Sunshine | Heavy rain | Thunderstorm |
|---|---|---|
| ![Sunbeams behind the values](images/sunny.jpg) | ![Falling rain and drops on the window](images/rain.jpg) | ![Rain and lightning](images/thunderstorm.jpg) |
| **Snow** | **Fog** | **Clear night** |
| ![Falling snowflakes](images/snow.jpg) | ![Drifting fog](images/fog.jpg) | ![Starry sky](images/stars.jpg) |

Switch it on with `animated_background: true`. It follows the weather at your station:

| Effect | Switch | Shown when |
|---|---|---|
| Sunshine | `background_sunny` | The brightness sensor (`illuminance`) measures at least 60 % of what a clear sky gives at the present height of the sun |
| Stars, now and then a shooting star | `background_stars` | At night, instead of the sun, when the sky is clear; fewer stars when partly cloudy. The weather entity decides, without one the forecast image |
| A few raindrops on the window | `background_raindrops` | The rain sensor (`raining`) is wet, but the rain counter (`rain_total`) has not risen in the last 10 minutes |
| Falling rain and drops running down the window | `background_rain` | The rain sensor is wet and the counter has risen. More of both from about 4 mm/h; the falling rain is slanted by the wind |
| Snow | `background_snow` | The rain sensor is wet at 1 °C or below (up to 0 °C only snow, above that mixed with rain), or the weather entity reports snow. Slanted by the wind |
| Thunderstorm | `background_thunderstorm` | The weather entity reports lightning. Without a weather entity: it rains and the forecast image shows a thunderstorm |
| Fog | `background_fog` | Dry, and the humidity is at least `fog_humidity` (95 %), or the weather entity reports fog |
| Storm | `background_wind` | Wind force 6 or more |

- All conditions are on when the background is on. To leave one out, set its switch to `false`, for example
  `background_fog: false`.
- The WS90 cannot detect lightning. For real thunderstorms, select a weather entity, for example of the DWD
  integration, as `weather`. Without one, the lightning is only a guess from the air pressure.
- To see an effect without waiting for the weather, set `background_effect` to `sunny`, `stars`, `raindrops`, `rain`, `heavy_rain`, `snow`, `thunderstorm`,
  `fog` or `wind`. Set it back to `auto` afterwards.
- The WS90 cannot see clouds in the dark. For stars that match the real sky, select a weather entity as `weather`.
- Night mode puts its warm colour over the stars too. For white stars, leave `night_mode` off.
- Sunshine needs the `sun.sun` entity for the height of the sun and is not shown below 3°. If the station stands in the
  shade, it stays off.
- If the station sends no data, sunshine, rain and snow come from the weather entity only.
- It runs only while the Weather page is visible, and not at all if the device asks for reduced motion. If the tablet
  becomes slow, switch it off.

### Rain totals

The Station page shows the rain of this week (from Monday), month and year. The card adds it up from the long-term statistics
of `rain_total`, so the totals start with the first day your station recorded. If you have helpers for this, for example a
`utility_meter`, enter them as `rain_week`, `rain_month` and `rain_year`; the card then shows those values.

### 7-day history

![History page with the last 7 days](images/history_week.jpg)

- The 7 days are calendar days: today and the six days before.
- The values are hourly means (gusts: hourly maximum) from the long-term statistics of Home Assistant. They exist for
  sensors with a `state_class`; the outdoor sensors of the WS90 receiver have one.
- Rain per day comes from `rain_total`. Without statistics for it, the card uses those of `rain`.
- A new sensor has no history yet, so the charts fill up day by day.

### Extra pages

Each entry in `pages` adds a button and a page with one Home Assistant card, built-in or custom:

```yaml
pages:
  - title: Solar
    card:
      type: custom:balcony-solar-card-overengineered
      widescreen: true
      compact_header: true
      # ...the other settings of that card
```

| Key | Default | Description |
|---|---|---|
| `title` | number | Text on the button; keep it short |
| `card` | required | The configuration of the card, as in any dashboard |
| `width` | `928` | Width in px the card is laid out with. The card is then scaled to fit the page. A smaller width makes a narrow card larger |

- The card is always shown completely. A very tall card therefore becomes small.
- For several cards on one page, use a `vertical-stack`, `horizontal-stack` or `grid` card.
- Custom cards must be installed in Home Assistant.
- Swiping works on these pages too, except when you start on a slider or an input field.

### Sensors

The defaults match an Ecowitt WS90 received with ESPHome. A sensor that is left out or cleared uses the default. A sensor without a value shows "–".
Unless a full ID is given, defaults start with `sensor.outdoor_ws90_wetterstation_`.

| Key | Default |
|---|---|
| `temperature` | `…temperatur` |
| `temperature_min` | `…temperatur_min_day` (helper; if missing, calculated from today's temperature history) |
| `temperature_max` | `…temperatur_max_day` (helper; if missing, calculated from today's temperature history) |
| `humidity` | `…luftfeuchtigkeit` |
| `rain` | `…regen_pro_tag` |
| `dew_point` | `…taupunkt` |
| `absolute_humidity` | `…absolute_feuchte` |
| `wind` | `…windgeschwindigkeit` |
| `gust` | `…windboen` |
| `wind_direction` | `…windrichtung_text` (16-point compass text such as `NW` or `NNE`) |
| `beaufort` | `…windstarke` |
| `beaufort_text` | `…windstarke_text` |
| `indoor_temperature` | `sensor.buro_ts0201_temperature` |
| `indoor_humidity` | `sensor.buro_ts0201_humidity` |
| `indoor_absolute_humidity` | `…innen_absolute_feuchte` |
| `iaq` | `…innen_iaq` |
| `air_quality` | `…innen_luftqualitat` |
| `co2` | `…innen_co2_aquivalent` |
| `voc` | `…innen_voc_aquivalent` |
| `pressure` | `…luftdruck` |
| `raining` | `binary_sensor.outdoor_ws90_wetterstation_regen` (for the animated background) |
| `weather` | – (optional weather entity, for the animated background) |
| `uv_index` | `…uv_index` |
| `illuminance` | `…helligkeit` |
| `solar_radiation` | `…sonnenstrahlung` |
| `rain_rate` | `…regen_pro_stunde` |
| `rain_total` | `…regen_gesamt` |
| `rain_week`, `rain_month`, `rain_year` | – (optional helpers; if missing, calculated from the statistics of `rain_total`) |
| `battery` | `…station_batteriespannung` |
| `solar_storage` | `…station_solarspeicher` |
| `signal` | `…empfang_signalstarke` |
| `last_packet` | `…letztes_paket_vor` (unit s, min, h or d) |
| `reception_rate` | `…empfangsrate` |
| `packets` | `…empfang_pakete_pro_stunde` |
| `crc_errors` | `…empfang_pruffehler_pro_stunde` |
| `receiver_battery` | `…esp_batteriespannung` |

## Troubleshooting

| Problem | What to check |
|---|---|
| "Custom element doesn't exist" | Is the resource added as a **JavaScript module**? Reload the browser |
| "pressure-forecast-card not loaded" | Install the [Pressure Forecast Card](https://github.com/stefan6682/ha-pressure-forecast-card). If you installed it manually, add its resource too |
| "Entity not found" in place of the weather image | Select the right pressure sensor |
| Weather image is missing or broken | Image folder; it must contain `sunny.png`, `rain.png` and so on |
| Weather image is dimmed | The forecast card is still collecting pressure history (at least 1.5 h) |
| Fog is shown too often | Raise the fog humidity (default 95 %) |
| Card is only as wide as a column | Set the view type to **Panel (single card)** |
| Changes don't show up on the tablet | Raise `?v=` in the resource URL and reload |

## Testing without Home Assistant

`test/preview.html` shows the card with sample data. Serve the folder that contains both
`ha-firehd8-weather-card` and `ha-pressure-forecast-card` over HTTP, with the weather images at
`/weather_icons/`, and open `/ha-firehd8-weather-card/test/preview.html`.

URL options: `?case=extreme` (very long values), `?case=missing` (unavailable sensors),
`?lang=en`, `?header` (with a Home Assistant header), `?page=air`, `history` or `station`,
`?extra` (extra page with a demo card), `?all` or `?none` (all graphics on or off), `?night` (after sunset),
`?page=history&week` (7-day history), `?fx=rain` (animated background, also `sunny`, `stars`, `raindrops`, `heavy_rain`, `snow`, `thunderstorm`, `fog`, `wind`),
`?scene=rain` (matching sample weather as in the pictures, also `fair`, `sunny`, `thunderstorm`, `snow`, `fog`, `stars`).

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the changes in each version.

## License

The card's code is released under the [MIT License](LICENSE).
The weather images shown in the screenshots belong to VClouds and are not covered by this license; see the
[VClouds Weather Icons](https://www.deviantart.com/vclouds/art/VClouds-Weather-Icons-179152045) page for their terms.
