# Options and sensors

[← Back to the readme](../README.md)

- [Options](#options)
- [Sensors](#sensors)
- [Rain totals](#rain-totals)

## Options

| Option | Default | Description |
|---|---|---|
| `language` | `auto` | `auto` (follows Home Assistant), `de` or `en` |
| `idle_return` | `60` | Seconds without a touch until the main page returns; `0` = never |
| `idle_view`, `idle_view_after` | `off`, `5` | Large clock and weather after some minutes without a touch, see [Idle view](design.md#idle-view) |
| `weather_icons` | `/local/weather_icons/` | Folder with the [weather images](forecast.md#weather-images); empty = the drawn images of the card |
| `altitude` | `0` | Altitude of the pressure sensor in m; `0` if it already reports sea-level pressure |
| `forecast_method` | `trend` | Forecast from the air pressure: `trend`, `zambretti` or `extended`, see [Forecast methods](forecast.md#forecast-methods) |
| `image_source` | `pressure` | Image on the Weather page: `pressure` (forecast from the barometer) or `weather` (present weather of the weather entity), see [Weather entity in place of the barometer](forecast.md#weather-entity-in-place-of-the-barometer) |
| `image_fit` | `contain` | `contain` shows the whole weather image, `width` fills the width and may crop it |
| `theme` | `dark` | `dark`, `light`, `auto` (light while the sun is up) or `ha` (colours of the theme selected in Home Assistant), see [Light design](design.md#light-design) |
| `theme_button` | `true` | Button beside the clock to switch light and dark by hand; only with `theme: light` or `auto` |
| `navigation` | `text` | `text`, `icons_text` (icon above the name) or `icons` (icons only), see [Navigation](design.md#navigation) |
| `fields` | 12 fields | Which values the Weather page shows, and in what order, see [Your own fields](design.md#your-own-fields) |
| `tap_history` | `false` | A tap on temperature, wind, rain, sun or air pressure on the Weather page opens its [subpage of the History page](history.md#subpages-of-the-history-page). Other values, or a tap on the subpage itself, still open the details in Home Assistant |
| `field_names` | – | Short names for your own entities on the Weather page (YAML only) |
| `station_image` | – | Your own picture for the [Station page](pages.md#station-page), e.g. `/local/station.jpg`; empty = the drawing of the card |
| `station_name` | – | Model of the station on the Station page; empty = the model Home Assistant knows |
| `receiver_name` | – | Model of the receiver on the Station page; empty = the model Home Assistant knows |
| `battery_low` | `2.4` | Warns below this station battery voltage; `0` = off |
| `data_timeout` | `10` | Warns after this many minutes without data; `0` = off |
| `lightning_line`, `lightning_page`, `lightning_flash` | `false` | What the card shows of a [lightning sensor](warnings.md#lightning-sensor) |
| Graphics | – | Many switches, see [Graphics](design.md#graphics) |
| `calendars` | – | List of calendars whose next event stands on the Weather page, see [Calendar](warnings.md#calendar) |
| `calendar_from`, `calendar_until` | `12:00`, `12:00` | An event is shown from this time on the day before; an all-day event until this time of its day |
| `waste_colors` | – | Colours of the waste bins: `paper`, `organic`, `residual`, `packaging`, `glass` |
| `pollen` | – | List of pollen sensors for the Air page, see [Pollen](pages.md#pollen) |
| `pollen_line` | `false` | One line on the Weather page when a plant has a medium or high level, see [Pollen](pages.md#pollen) |
| `rooms` | – | Rooms with their thermostats and sensors, see [Rooms page](pages.md#rooms-page) |
| `pages` | – | Extra pages with other cards, see [Extra pages](pages.md#extra-pages) (YAML only) |
| `height` | – | Fixed height in px. By default the card fills the screen in a panel view. In other views its height follows from its width (8:5), and a [narrow card](design.md#narrow-card) is as high as it needs to be (YAML only) |
| `entities` | – | Your sensors, see [Sensors](#sensors) |
| `forecast` | – | Settings of the forecast from the air pressure, see [Forecast from the air pressure](forecast.md#forecast-from-the-air-pressure) |

## Sensors

No sensor is preset. A value without a sensor shows "–". For an Ecowitt WS90 received with ESPHome, [dashboard.yaml](../dashboard.yaml)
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
| `apparent_temperature` | [Feels-like temperature](design.md#feels-like-temperature) (optional; if missing, calculated) |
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
| `lightning_count` | Strikes today, of a [lightning sensor](warnings.md#lightning-sensor) |
| `lightning_distance` | Distance of the last strike, in km or miles |
| `lightning_time` | Time of the last strike (optional) |
| `warning`, `warning_advance` | Official [weather warnings](warnings.md#weather-warnings) and early warnings |
| `weather` | Weather entity (optional, for the Forecast page, the animated background and [in place of the barometer](forecast.md#weather-entity-in-place-of-the-barometer)) |
| `uv_index` | UV index |
| `illuminance` | Brightness |
| `solar_radiation` | Solar radiation |
| `sunshine` | Hours of sunshine today, a helper; only needed if the card should not [calculate them](history.md#hours-of-sunshine) |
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
| `lightning_status`, `lightning_battery`, `lightning_packet` | Status text, battery and time since the last packet of a [lightning sensor](pages.md#station-page), for its block on the Station page |

## Rain totals

The **Rain** subpage of the History page shows the rain of this week (from Monday), month and year. The card adds it up from the long-term statistics
of `rain_total`, so the totals start with the first day your station recorded. If you have helpers for this, for example a
`utility_meter`, enter them as `rain_week`, `rain_month` and `rain_year`; the card then shows those values.

**Last 24 hours:** select a sensor as `rain_24h`, and the Weather page shows it instead of the rain today. If you have none, create a
**Statistics** helper in Home Assistant with your total rain counter, the characteristic **Change**, a **Max age** of 24 hours and
**Keep last sample** switched on. If you add the field `rain_24h` without a sensor, the card calculates it from the history of `rain_total` or `rain`.
