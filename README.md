# Fire HD 8 Weather Card

A full-screen Home Assistant card that turns a Fire HD 8 (or any other tablet) into a weather
station display. Black background, large values, three pages, no scrolling.

![Weather page](images/weather.jpg)

| Air | History |
|---|---|
| ![Air page](images/air.jpg) | ![History page](images/history.jpg) |

*Screenshots with sample data.*

## Pages

| Page | Shows |
|---|---|
| **Weather** (main) | Outdoor temperature with today's min/max, weather image, wind, gusts, direction, wind force, rain, humidity, absolute humidity, dew point, indoor climate, air quality |
| **Air** | IAQ index on a colour scale, CO₂ and VOC equivalent, indoor climate |
| **History** | Last 24 h of temperature, wind/gusts and rain, plus the forecast text with the pressure curve |

- Switch pages with the buttons at the bottom or by swiping.
- The card returns to the main page after 60 s without a touch (adjustable).
- Tap a value to open its Home Assistant history. Tap the weather image to open the History page.
- Touch a chart to read the values at that time.
- "Updated" is the last time an outdoor temperature, humidity or wind value changed.

The layout is designed for 960 × 600 (Fire HD 8 in landscape) and scales to other screen sizes.

## Requirements

- [Pressure Forecast Card](https://github.com/stefan6682/ha-pressure-forecast-card) with its weather images, for the
  weather image and the forecast. Without it, the rest of the card still works.
- Home Assistant 2024.10 or newer.
- Optional: **kiosk-mode** from HACS, to hide the Home Assistant header and sidebar.

## Installation

### HACS

[![Open this repository in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=stefan6682&repository=ha-firehd8-dashboard&category=plugin)

You need [HACS](https://hacs.xyz/docs/use/) in your Home Assistant. Both cards are custom repositories,
so you won't find them in the HACS search until you add them.

**1. Add the two repositories**

Open **HACS → ⋮ (top right) → Custom repositories** and add each of these with type **Dashboard**:

| Card | Repository |
|---|---|
| Fire HD 8 Weather Card | `https://github.com/stefan6682/ha-firehd8-dashboard` |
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
| Indoor and air quality | Temperature, humidity, absolute humidity, IAQ, air quality text, CO₂, VOC |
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
| `height` | – | Fixed height in px. By default the card fills the screen (YAML only) |
| `entities` | see below | Sensors |
| `forecast` | – | Extra options passed on to the Pressure Forecast Card, e.g. `fog_humidity` or `trend_hours`. The form only offers `fog_humidity` |

### Sensors

A sensor that is left out or cleared uses the default. A sensor without a value shows "–".
Unless a full ID is given, defaults start with `sensor.outdoor_wh1080_wetterstation_`.

| Key | Default |
|---|---|
| `temperature` | `…temperatur` |
| `temperature_min` | `…temperatur_min_day` |
| `temperature_max` | `…temperatur_max_day` |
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
`ha-firehd8-dashboard` and `ha-pressure-forecast-card` over HTTP, with the weather images at
`/weather_icons/`, and open `/ha-firehd8-dashboard/test/preview.html`.

URL options: `?case=extreme` (very long values), `?case=missing` (unavailable sensors),
`?lang=en`, `?header` (with a Home Assistant header).

## License

The card's code is released under the [MIT License](LICENSE).
The weather images shown in the screenshots belong to VClouds and are not covered by this license; see the
[VClouds Weather Icons](https://www.deviantart.com/vclouds/art/VClouds-Weather-Icons-179152045) page for their terms.
