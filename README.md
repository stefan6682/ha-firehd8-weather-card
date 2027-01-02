# Fire HD 8 Weather Card

A full-screen Home Assistant card that turns a Fire HD 8 (or any other tablet) into a weather
station display. Black or light background, large values, up to five pages. The texts are in English or German.

![Weather page](images/weather.jpg)

| Air | History | Station |
|---|---|---|
| ![Air page](images/air.jpg) | ![History page](images/history.jpg) | ![Station page](images/station.jpg) |

*Screenshots with sample data.*

- **Weather station:** temperature, wind, rain, sun, air pressure, indoor climate and air quality, from any sensors in Home Assistant
- **Forecast:** from your own barometer, from a weather entity, or from both
- **History:** 24 hours to 1 year, with records, wind rose, sun and moon, and a review of each month
- **Warnings:** official weather warnings, frost, lightning, low battery
- **Rooms:** temperatures and thermostats, and pages of your own with any other card
- **Setup without YAML:** everything important is in the visual editor

## More cards in the same file

| Card | Shows |
|---|---|
| [Small weather card](docs/cards.md#small-card) | Weather with the next days or hours, for any dashboard |
| [Pressure card](docs/cards.md#pressure-card) | Barometer with forecast |
| [Lightning card](docs/cards.md#lightning-card) | Last strike and the last 24 hours of a lightning sensor |
| [Review card](docs/cards.md#review-card) | Months and years in review |
| [Indoor cards](docs/cards.md#indoor-cards) | One room, all rooms, or the air quality |

![Small card with days and extra values, with hours, and as one row](images/small.jpg)

## Requirements

- Home Assistant 2024.10 or newer. No other card is needed.
- Optional: photo-like [weather images](docs/forecast.md#weather-images). Without them the card shows its own drawn ones.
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

HACS doesn't install the images. Copy them to `/config/www/weather_icons/`, see [Weather images](docs/forecast.md#weather-images).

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

1. Create a new dashboard, add a view and set its type to **Panel (single card)**, so the card fills the screen.
2. Add a card, search for **Fire HD 8 Weather Card** and select it.
3. Open the **Sensors** tab and pick your sensors, the barometer under **Pressure**. None are selected at first; the [list of sensors](docs/options.md#sensors) explains each one.
4. Without a barometer, select a [weather entity](docs/forecast.md#weather-entity-in-place-of-the-barometer) instead.

You only need the sensors you have; a value without one shows "–". Or start with YAML:

```yaml
type: custom:firehd8-weather-card
entities:
  temperature: sensor.outdoor_temperature
  humidity: sensor.outdoor_humidity
  pressure: sensor.pressure_sea_level
  wind: sensor.wind_speed
  rain: sensor.rain_today
```

[dashboard.yaml](dashboard.yaml) is a complete setup with every option, for an Ecowitt WS90 received with ESPHome.

## Documentation

| Page | About |
|---|---|
| [Setup](docs/setup.md) | [Visual editor](docs/setup.md#with-the-visual-editor), [YAML example](docs/setup.md#with-yaml), [kiosk mode](docs/setup.md#kiosk-mode), [number and date format](docs/setup.md#number-date-and-time-format) |
| [Options and sensors](docs/options.md) | [All options](docs/options.md#options), [all sensors](docs/options.md#sensors), [rain totals](docs/options.md#rain-totals) |
| [Pages](docs/pages.md) | What each page shows, [rooms](docs/pages.md#rooms-page), [station](docs/pages.md#station-page), [extra pages](docs/pages.md#extra-pages) |
| [History page](docs/history.md) | [Subpages](docs/history.md#subpages-of-the-history-page), [wind rose](docs/history.md#wind-rose), [sunshine](docs/history.md#hours-of-sunshine), [sun and moon](docs/history.md#sun-and-moon), [records](docs/history.md#records), [review](docs/history.md#review) |
| [Forecast](docs/forecast.md) | [Methods](docs/forecast.md#forecast-methods), [weather entity](docs/forecast.md#weather-entity-in-place-of-the-barometer), [weather images](docs/forecast.md#weather-images), [Forecast page](docs/forecast.md#forecast-page), [every rule](WEATHER_RULES.md) |
| [Warnings](docs/warnings.md) | [Official warnings](docs/warnings.md#weather-warnings), [frost](docs/warnings.md#frost-warning), [lightning sensor](docs/warnings.md#lightning-sensor), [calendar](docs/warnings.md#calendar) |
| [Design](docs/design.md) | [Your own fields](docs/design.md#your-own-fields), [navigation](docs/design.md#navigation), [light design](docs/design.md#light-design), [graphics](docs/design.md#graphics), [idle view](docs/design.md#idle-view), [animated background](docs/design.md#animated-background) |
| [More cards](docs/cards.md) | [Small](docs/cards.md#small-card), [pressure](docs/cards.md#pressure-card), [lightning](docs/cards.md#lightning-card), [review](docs/cards.md#review-card), [indoor](docs/cards.md#indoor-cards) |
| [Testing](docs/development.md) | [Sample page](docs/development.md#testing-without-home-assistant), [automatic tests](docs/development.md#automatic-tests) |

## Troubleshooting

| Problem | What to check |
|---|---|
| "Custom element doesn't exist" | Is the resource added as a **JavaScript module**? Reload the browser |
| "Entity not found" in place of the weather image | Select the right pressure sensor or a weather entity |
| Drawn images instead of your weather images | Image folder; it must contain `sunny.png`, `rain.png` and so on, see [Weather images](docs/forecast.md#weather-images) |
| Weather image is dimmed | The card is still collecting pressure history (at least 1 h). With a weather entity, its image is shown until then |
| "No forecast from weather.…" | The weather entity is not available or has no forecast. Choose another one |
| Fog is shown too often | Raise the fog humidity (default 95 %) |
| Card is only as wide as a column | Set the view type to **Panel (single card)** |
| Changes don't show up on the tablet | Raise `?v=` in the resource URL and reload |

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the changes in each version.

## License

The card's code is released under the [MIT License](LICENSE).
The drawn weather images are part of the card and covered by this license. The optional [VClouds Weather Icons](https://www.deviantart.com/vclouds/art/VClouds-Weather-Icons-179152045)
are not part of this repository and not covered by this license: they are free for non-commercial use only, with credit and a link to that page.
