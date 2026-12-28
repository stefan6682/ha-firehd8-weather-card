# Forecast

[← Back to the readme](../README.md)

- [Forecast from the air pressure](#forecast-from-the-air-pressure)
- [Forecast methods](#forecast-methods)
- [Weather entity in place of the barometer](#weather-entity-in-place-of-the-barometer)
- [Weather images](#weather-images)
- [Forecast page](#forecast-page)

## Forecast from the air pressure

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

## Forecast methods

Choose the method with `forecast_method`, or in the visual editor under **Forecast & warnings → Forecast method, weather images and altitude**. The editor hides the
method while the image on the Weather page comes from the weather entity; the History page still uses it:

| Method | Uses | Result |
|---|---|---|
| `trend` (default) | Only the change of the pressure | Sun, sun and clouds, clouds, rain or storm. Works even if `altitude` is wrong |
| `zambretti` | Pressure at sea level, trend, season | One of 26 forecasts for about the next 12 hours, by the Zambretti forecaster of 1915 |
| `extended` | Also wind direction, wind change, clouds and rain | The same 26 forecasts, with corrections |

Every rule with its limits and icons is in [Weather rules](../WEATHER_RULES.md).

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

## Weather entity in place of the barometer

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

## Weather images

The card has its own drawn weather images, so it works without any image files. They appear wherever an image is missing:

![All drawn weather images with their names](../images/drawn.jpg)

If you prefer photo-like images, copy them into the image folder. The card is made to fit the [VClouds Weather Icons](https://www.deviantart.com/vclouds/art/VClouds-Weather-Icons-179152045)
by VClouds. They are free for non-commercial use; if you use them in your own work, credit VClouds and link to that page.
They are not part of this repository:

1. Download them there and check the current terms.
2. Rename the files. The download numbers them:
   `7`→`sleet`, `8`→`freezing-rain`, `9`→`rain`, `17`→`thunderstorm`, `18`→`snow`, `20`→`fog`, `22`→`haze`, `23`→`windy`, `25`→`frost`, `26`→`cloudy`, `27`→`cloudy-night`,
   `29`→`partly-cloudy-night`, `30`→`partly-cloudy`, `31`→`clear-night`, `32`→`sunny`, `33`→`fair-night`, `34`→`fair`,
   `37`→`thunderstorm-day`, `43`→`snowstorm`, `47`→`thunderstorm-night` (all `.png`).
3. Copy them to `/config/www/weather_icons/`, or to another folder that you enter under `weather_icons`.

A free photo-like image for frost, made for this card, is [images/frost.png](../images/frost.png).

Other images work too if the files have these names. If a file is missing, the card shows its drawn image in its place.

## Forecast page

![Forecast page with seven days and the next 24 hours](../images/forecast.jpg)

The page appears between Weather and Air as soon as you select a weather entity. In the visual editor open
**Forecast page: weather entity**. In YAML:

```yaml
entities:
  weather: weather.home      # your weather entity
```

- Up to 7 days with weather image, highest and lowest temperature, chance and amount of rain.
- A blue bar behind each day shows how much rain is expected, compared with the wettest day. In a [narrow card](design.md#narrow-card) the bar lies behind the amount.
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
