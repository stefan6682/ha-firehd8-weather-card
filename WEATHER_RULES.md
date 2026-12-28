# Weather rules

How the cards find the forecast and the weather image, rule by rule. The tables are made from the code of version 1.50.6.
How to set all this up is in the [documentation](docs/forecast.md#forecast-methods).

- [Which source is used](#which-source-is-used)
- [Pressure and trend](#pressure-and-trend)
- [Method `trend`](#method-trend) (default)
- [Method `zambretti`](#method-zambretti)
- [Method `extended`](#method-extended)
- [Weather entity](#weather-entity)
- [Snow and winter](#snow-and-winter)
- [Rules for the icon, for all methods](#rules-for-the-icon-for-all-methods)
- [All icons](#all-icons)

The icons shown here are the drawn ones of the card. With image files of your own, the file with the same name appears.
Where two icons are shown, the first is for the day and the second for the night. The drawn icon for clouds is the same by day and by night.

## Which source is used

| Situation | Weather page and small card | History page and pressure card |
|---|---|---|
| Barometer with a value (`image_source: pressure`) | Forecast from the pressure | Forecast from the pressure |
| `image_source: weather` | Weather entity | Forecast from the pressure |
| No barometer, or it has no value; the weather entity reports a pressure | Weather entity | Forecast from the pressure of the weather entity |
| No pressure at all | Weather entity | Weather entity |
| Barometer without enough history | Weather entity | "Collecting pressure history…", with a dimmed haze icon |
| Neither a barometer nor a weather entity with a value | A note | A note |

If there is no weather entity either while the history is collected, the Weather page also shows the dimmed haze icon.

## Pressure and trend

1. The reading becomes hPa, and with `altitude` the pressure at sea level: `p / (1 − 0.0065 · h / (288.15 + 0.0065 · h))^5.257`, h in metres.
2. The trend is a straight line through all readings of the last 3 hours (`trend_hours`), so that a single wrong reading matters little. Its slope times 3 hours is the change.
3. It needs readings over at least 1 hour.

| Trend | `trend` | `zambretti` and `extended` |
|---|---|---|
| Steady | Less than 0.8 hPa in 3 hours | Less than 1.6 hPa in 3 hours |
| Rising or falling | From 0.8 hPa | From 1.6 hPa |
| Rapidly | From 3 hPa | From 3.6 hPa; only the text for the trend changes, not the forecast |

`trend_threshold` changes the first limit, and the others along with it: rapidly is 3.75 times this value with `trend` (and rain 1.5 times), and 2.25 times with the other two methods.
With another `trend_hours`, the limits of `trend` change in proportion; those of the other two methods stay.

## Method `trend`

Only the change of the pressure in 3 hours counts, not how high the pressure is.

| Change in 3 hours | Forecast | On the card in German | Icon | Exception |
|---|---|---|---|---|
| +3 hPa or more | Sunny | Sonnig | <img src="images/icons/sunny.svg" width="70" alt="sunny"> <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> | |
| +0.8 to +3 hPa | Sun and clouds | Sonne und Wolken | <img src="images/icons/partly-cloudy.svg" width="70" alt="partly-cloudy"> <img src="images/icons/partly-cloudy-night.svg" width="70" alt="partly-cloudy-night"> | After "Sunny" it stays sunny |
| Between −0.8 and +0.8 hPa | The one before | | The one before | See below if there is none |
| −0.8 to −1.2 hPa | Cloudy | Bewölkt | <img src="images/icons/cloudy.svg" width="70" alt="cloudy"> | After "Stormy" it stays stormy |
| −1.2 to −3 hPa | Rain | Regen | <img src="images/icons/rain.svg" width="70" alt="rain"> | After "Stormy" it stays stormy |
| −3 hPa or less | Stormy | Stürmisch | <img src="images/icons/windy.svg" width="70" alt="windy"> | |

- **The forecast before** is found from the pressure of the last 24 hours, in steps of 5 minutes. The first 3 hours are needed for the first trend.
- **When a fall slows down**, the change passes the range for clouds, so rain turns into clouds before the pressure is steady.
- **After sun**, only a fall of at least 0.8 hPa changes the forecast. **After a storm**, only a rise of at least 0.8 hPa.

### Steady all the time

If the pressure was steady during all 24 hours, the text is "Little change" ("Wenig Änderung") and the icon shows the present weather. The first line that applies counts:

| Situation | Icon |
|---|---|
| It [rains](#rain), and the weather entity reports no snow, hail or thunderstorm | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| The weather entity reports something | As in the table [Weather entity](#weather-entity) |
| [Clouds](#clouds): clear | <img src="images/icons/sunny.svg" width="70" alt="sunny"> <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> |
| Clouds: partly cloudy, or not known | <img src="images/icons/partly-cloudy.svg" width="70" alt="partly-cloudy"> <img src="images/icons/partly-cloudy-night.svg" width="70" alt="partly-cloudy-night"> |
| Clouds: mostly cloudy or overcast | <img src="images/icons/cloudy.svg" width="70" alt="cloudy"> |

The [rules for the icon](#rules-for-the-icon-for-all-methods) apply here too, even to an icon that comes from the weather entity.

## Method `zambretti`

The Zambretti forecaster of 1915: the pressure at sea level, the trend and the season give one of 26 forecasts for about the next 12 hours. The letter is shown below the text.

The season matters while the pressure changes: rising in the winter half of the year is one step worse, falling in the summer half one step better.
South of the equator (`hemisphere: south`) the two halves are swapped. `season_adjust: false` switches this off: then the summer column applies when rising, and the winter column when falling.

### Rising

| Letter | April to September | October to March | Forecast | On the card in German | Icon, by day and by night |
|---|---|---|---|---|---|
| A | from 1028.2 | from 1034.4 | Settled fine | Beständig schön | <img src="images/icons/sunny.svg" width="70" alt="sunny"> <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> |
| B | 1021.9 – 1028.1 | 1028.2 – 1034.3 | Fine weather | Schönes Wetter | <img src="images/icons/sunny.svg" width="70" alt="sunny"> <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> |
| C | 1015.7 – 1021.8 | 1021.9 – 1028.1 | Becoming fine | Wird schön | <img src="images/icons/fair.svg" width="70" alt="fair"> <img src="images/icons/fair-night.svg" width="70" alt="fair-night"> |
| F | 1009.4 – 1015.6 | 1015.7 – 1021.8 | Fairly fine, improving | Ziemlich schön, Besserung | <img src="images/icons/partly-cloudy.svg" width="70" alt="partly-cloudy"> <img src="images/icons/partly-cloudy-night.svg" width="70" alt="partly-cloudy-night"> |
| G | 1003.2 – 1009.3 | 1009.4 – 1015.6 | Fairly fine, possible showers early | Ziemlich schön, anfangs Schauer möglich | <img src="images/icons/partly-cloudy.svg" width="70" alt="partly-cloudy"> <img src="images/icons/partly-cloudy-night.svg" width="70" alt="partly-cloudy-night"> |
| I | 996.9 – 1003.1 | 1003.2 – 1009.3 | Showery early, improving | Anfangs Schauer, Besserung | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| J | 990.7 – 996.8 | 996.9 – 1003.1 | Changeable, mending | Wechselhaft, Besserung | <img src="images/icons/cloudy.svg" width="70" alt="cloudy"> |
| L | 984.4 – 990.6 | 990.7 – 996.8 | Rather unsettled, clearing later | Eher unbeständig, später aufklarend | <img src="images/icons/cloudy.svg" width="70" alt="cloudy"> |
| M | 978.2 – 984.3 | 984.4 – 990.6 | Unsettled, probably improving | Unbeständig, wahrscheinlich Besserung | <img src="images/icons/cloudy.svg" width="70" alt="cloudy"> |
| Q | 971.9 – 978.1 | 978.2 – 984.3 | Unsettled, short fine intervals | Unbeständig, kurze schöne Abschnitte | <img src="images/icons/cloudy.svg" width="70" alt="cloudy"> |
| T | 965.7 – 971.8 | 971.9 – 978.1 | Mostly very unsettled | Überwiegend sehr unbeständig | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| Y | 959.4 – 965.6 | 965.7 – 971.8 | Stormy, may improve | Stürmisch, evtl. Besserung | <img src="images/icons/thunderstorm-day.svg" width="70" alt="thunderstorm-day"> <img src="images/icons/thunderstorm-night.svg" width="70" alt="thunderstorm-night"> |
| Z | below 959.4 | below 965.7 | Stormy, much rain | Stürmisch, viel Regen | <img src="images/icons/thunderstorm.svg" width="70" alt="thunderstorm"> |

### Steady

The same all year.

| Letter | Pressure in hPa | Forecast | On the card in German | Icon, by day and by night |
|---|---|---|---|---|
| A | from 1027.0 | Settled fine | Beständig schön | <img src="images/icons/sunny.svg" width="70" alt="sunny"> <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> |
| B | 1019.3 – 1026.9 | Fine weather | Schönes Wetter | <img src="images/icons/sunny.svg" width="70" alt="sunny"> <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> |
| E | 1011.6 – 1019.2 | Fine, possible showers | Schön, vereinzelt Schauer | <img src="images/icons/partly-cloudy.svg" width="70" alt="partly-cloudy"> <img src="images/icons/partly-cloudy-night.svg" width="70" alt="partly-cloudy-night"> |
| K | 1003.9 – 1011.5 | Fairly fine, showers likely | Ziemlich schön, Schauer wahrscheinlich | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| N | 996.2 – 1003.8 | Showery, bright intervals | Schauer, mit Aufheiterungen | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| P | 988.5 – 996.1 | Changeable, some rain | Wechselhaft, etwas Regen | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| S | 980.8 – 988.4 | Unsettled, some rain | Unbeständig, etwas Regen | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| W | 973.1 – 980.7 | Rain at frequent intervals | Häufig Regen | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| X | 965.4 – 973.0 | Rain, very unsettled | Regen, sehr unbeständig | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| Z | below 965.4 | Stormy, much rain | Stürmisch, viel Regen | <img src="images/icons/thunderstorm.svg" width="70" alt="thunderstorm"> |

### Falling

| Letter | April to September | October to March | Forecast | On the card in German | Icon, by day and by night |
|---|---|---|---|---|---|
| A | from 1037.6 | from 1045.9 | Settled fine | Beständig schön | <img src="images/icons/sunny.svg" width="70" alt="sunny"> <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> |
| B | 1029.2 – 1037.5 | 1037.6 – 1045.8 | Fine weather | Schönes Wetter | <img src="images/icons/sunny.svg" width="70" alt="sunny"> <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> |
| D | 1020.9 – 1029.1 | 1029.2 – 1037.5 | Fine, becoming less settled | Schön, wird unbeständiger | <img src="images/icons/partly-cloudy.svg" width="70" alt="partly-cloudy"> <img src="images/icons/partly-cloudy-night.svg" width="70" alt="partly-cloudy-night"> |
| H | 1012.6 – 1020.8 | 1020.9 – 1029.1 | Fairly fine, showery later | Ziemlich schön, später Schauer | <img src="images/icons/partly-cloudy.svg" width="70" alt="partly-cloudy"> <img src="images/icons/partly-cloudy-night.svg" width="70" alt="partly-cloudy-night"> |
| O | 1004.2 – 1012.5 | 1012.6 – 1020.8 | Showery, becoming less settled | Schauer, wird unbeständiger | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| R | 995.9 – 1004.1 | 1004.2 – 1012.5 | Unsettled, rain later | Unbeständig, später Regen | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| U | 987.6 – 995.8 | 995.9 – 1004.1 | Occasional rain, worsening | Zeitweise Regen, Verschlechterung | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| X | 979.2 – 987.5 | 987.6 – 995.8 | Rain, very unsettled | Regen, sehr unbeständig | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| Z | below 979.2 | below 987.6 | Stormy, much rain | Stürmisch, viel Regen | <img src="images/icons/thunderstorm.svg" width="70" alt="thunderstorm"> |

**Example:** 1015 hPa and steady is E, "Fine, possible showers". Falling by 2 hPa in 3 hours, the same pressure is H in July ("Fairly fine, showery later"), and O in January ("Showery, becoming less settled").

## Method `extended`

The same tables as for `zambretti`, but the pressure is corrected first. These rules are estimates of this card and not an established method.

**Corrected pressure = pressure + wind + turning wind + clouds**, by 12 hPa at most. Then the rule for rain applies. What is not known is left out.

### Wind

The mean direction of the last hour, or the present one if there is no mean. None below 2 km/h or while the station is silent.

| Wind from | N | NNE | NE | ENE | E | ESE | SE | SSE |
|---|---|---|---|---|---|---|---|---|
| Correction in hPa | +7.5 | +8.0 | +7.3 | +5.4 | +2.7 | −0.3 | −3.4 | −5.9 |

| Wind from | S | SSW | SW | WSW | W | WNW | NW | NNW |
|---|---|---|---|---|---|---|---|---|
| Correction in hPa | −7.5 | −8.0 | −7.3 | −5.4 | −2.7 | +0.3 | +3.4 | +5.9 |

The formula is `8 · cos(direction − 20°)`. South of the equator, north and south are swapped.

### Turning wind

The direction of the last hour compared with the one 6 hours before. It needs a sensor in degrees with `state_class: measurement_angle`.

| Wind has turned | Correction | Why |
|---|---|---|
| 45° or more to the right (clockwise) | +4 hPa | The low has passed |
| 45° or more to the left | −4 hPa | The next low is coming |
| Less | 0 | |

South of the equator, left and right are swapped.

### Clouds

The mean brightness of the last hour is compared with a clear sky at the same height of the sun. `solar_radiation` comes first, else `illuminance` (126.7 lx count as 1 W/m²).

| Share of a clear sky | Clouds | Correction |
|---|---|---|
| 70 % or more | Clear | +3 hPa |
| 45 to 70 % | Partly cloudy | 0 |
| 25 to 45 % | Mostly cloudy | −2 hPa |
| Less than 25 % | Overcast | −4 hPa |

If the sun is lower than 10°, or there is no measured value, the weather entity counts:

| Weather entity reports | Clouds |
|---|---|
| `sunny`, `clear-night` | Clear |
| `partlycloudy` | Partly cloudy |
| `windy-variant` | Mostly cloudy |
| `cloudy`, `fog`, `rainy`, `pouring`, `snowy`, `snowy-rainy`, `hail`, `lightning`, `lightning-rainy` | Overcast |

Otherwise the last hour with enough light in the last 14 hours counts, for example in the evening. Without that, the clouds are not known.

### Rain

While it rains, the forecast is at least the one in this table. If the pressure gives a worse one, that one stays.

| Trend | At least | Icon |
|---|---|---|
| Rising | I, "Showery early, improving" | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| Steady | P, "Changeable, some rain" | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| Falling | U, "Occasional rain, worsening" | <img src="images/icons/rain.svg" width="70" alt="rain"> |

"Worse" goes by the letter here. When rising, J, L, M and Q come after I. They keep their text, but the icon shows rain in place of clouds.

What counts as rain:

- **With a rain sensor** (`raining`): only this sensor decides. If it is on but the rain counter does not rise, it is only drizzle and does not count.
- **Without one**: the measured rain per hour is above 0, or the weather entity reports rain, snow or hail.
- **While the station is silent**: only the weather entity decides.

**Example:** 1015 hPa, steady, wind from the south-southwest (−8 hPa) and an overcast sky (−4 hPa) give 1003 hPa. That is N, "Showery, bright intervals", in place of E.

## Weather entity

The weather that the entity reports now, not a forecast.

| Weather entity reports | Text | On the card in German | Icon, by day and by night |
|---|---|---|---|
| `sunny` | Sunny | Sonnig | <img src="images/icons/sunny.svg" width="70" alt="sunny"> <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> |
| `clear-night` | Clear night | Klare Nacht | <img src="images/icons/sunny.svg" width="70" alt="sunny"> <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> |
| `partlycloudy` | Partly cloudy | Teilweise bewölkt | <img src="images/icons/partly-cloudy.svg" width="70" alt="partly-cloudy"> <img src="images/icons/partly-cloudy-night.svg" width="70" alt="partly-cloudy-night"> |
| `cloudy` | Cloudy | Bewölkt | <img src="images/icons/cloudy.svg" width="70" alt="cloudy"> |
| `fog` | Fog | Nebel | <img src="images/icons/fog.svg" width="70" alt="fog"> |
| `rainy` | Rainy | Regnerisch | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| `pouring` | Pouring rain | Starkregen | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| `hail` | Hail | Hagel | <img src="images/icons/sleet.svg" width="70" alt="sleet"> |
| `snowy` | Snowy | Schnee | <img src="images/icons/snow.svg" width="70" alt="snow"> |
| `snowy-rainy` | Sleet | Schneeregen | <img src="images/icons/sleet.svg" width="70" alt="sleet"> |
| `lightning` | Thunderstorm | Gewitter | <img src="images/icons/thunderstorm.svg" width="70" alt="thunderstorm"> |
| `lightning-rainy` | Thunderstorm with rain | Gewitter mit Regen | <img src="images/icons/thunderstorm.svg" width="70" alt="thunderstorm"> |
| `windy` | Windy | Windig | <img src="images/icons/windy.svg" width="70" alt="windy"> |
| `windy-variant` | Windy, cloudy | Windig, bewölkt | <img src="images/icons/windy.svg" width="70" alt="windy"> |
| `exceptional` | Exceptional | Außergewöhnlich | <img src="images/icons/haze.svg" width="70" alt="haze"> |

### Icon changes with the weather entity

**Where the [source](#which-source-is-used) is the weather entity**, only day and night change the icon:

| Weather entity reports | By day | At night |
|---|---|---|
| `sunny`, `clear-night` | <img src="images/icons/sunny.svg" width="70" alt="sunny"> "Sunny" | <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> "Clear night" |
| `partlycloudy` | <img src="images/icons/partly-cloudy.svg" width="70" alt="partly-cloudy"> | <img src="images/icons/partly-cloudy-night.svg" width="70" alt="partly-cloudy-night"> |
| `cloudy` | <img src="images/icons/cloudy.svg" width="70" alt="cloudy"> | `cloudy-night`; the drawn icon looks the same |
| Anything else | As in the table above | The same as by day |

Temperature and humidity change nothing here: `rainy` stays rain at −5 °C, because the entity reports snow and sleet on its own.

**With the method `trend` while the pressure is [steady all the time](#steady-all-the-time)**, the icon also comes from the weather entity, but temperature and humidity change it:

| Weather entity reports | Condition | Icon shown |
|---|---|---|
| `rainy`, `pouring` | Above 2 up to 3.5 °C | <img src="images/icons/freezing-rain.svg" width="70" alt="freezing-rain"> |
| `rainy`, `pouring` | Above 1 up to 2 °C | <img src="images/icons/sleet.svg" width="70" alt="sleet"> |
| `rainy`, `pouring` | 1 °C or colder | <img src="images/icons/snow.svg" width="70" alt="snow"> |
| `cloudy` | 1 °C or colder | <img src="images/icons/frost.svg" width="70" alt="frost"> |
| `lightning`, `lightning-rainy` | 1 °C or colder | <img src="images/icons/snowstorm.svg" width="70" alt="snowstorm"> |
| `sunny`, `clear-night`, `partlycloudy`, `cloudy`, `exceptional` | Humidity 95 % or more (`fog_humidity`), and no frost | <img src="images/icons/fog.svg" width="70" alt="fog"> |
| `fog`, `snowy`, `snowy-rainy`, `hail`, `windy`, `windy-variant` | | No change |

If it [rains](#rain) while the pressure is steady, the rain icon comes first, unless the entity reports snow, sleet, hail or a thunderstorm.

## Snow and winter

The outdoor temperature decides, not the month. The text of the forecast stays the same.

| Icon of the forecast | `trend` | `zambretti` and `extended` | Icon shown |
|---|---|---|---|
| <img src="images/icons/rain.svg" width="70" alt="rain"> | Above 3.5 °C | Above 3.5 °C | <img src="images/icons/rain.svg" width="70" alt="rain"> |
| <img src="images/icons/rain.svg" width="70" alt="rain"> | Above 2 up to 3.5 °C | Above 2 up to 3.5 °C | <img src="images/icons/freezing-rain.svg" width="70" alt="freezing-rain"> |
| <img src="images/icons/rain.svg" width="70" alt="rain"> | Above 1 up to 2 °C | Above 0 up to 2 °C | <img src="images/icons/sleet.svg" width="70" alt="sleet"> |
| <img src="images/icons/rain.svg" width="70" alt="rain"> | 1 °C or colder | 0 °C or colder | <img src="images/icons/snow.svg" width="70" alt="snow"> |
| <img src="images/icons/cloudy.svg" width="70" alt="cloudy"> | 1 °C or colder | 0 °C or colder | <img src="images/icons/frost.svg" width="70" alt="frost"> |
| <img src="images/icons/windy.svg" width="70" alt="windy"> "Stormy" of `trend` | 1 °C or colder | No such forecast; their storms are in the next line | <img src="images/icons/snowstorm.svg" width="70" alt="snowstorm"> |
| <img src="images/icons/thunderstorm.svg" width="70" alt="thunderstorm"> <img src="images/icons/thunderstorm-day.svg" width="70" alt="thunderstorm-day"> <img src="images/icons/thunderstorm-night.svg" width="70" alt="thunderstorm-night"> | 1 °C or colder, only from the weather entity while the pressure is steady | 0 °C or colder | <img src="images/icons/snowstorm.svg" width="70" alt="snowstorm"> |

- Sun, and sun and clouds, have no winter icon; they stay the same in the cold.
- Frost comes before fog: in this cold, clouds become frost even in high humidity.
- For icons from the weather entity, see [Icon changes with the weather entity](#icon-changes-with-the-weather-entity).
- The season (summer or winter half of the year) changes only the letter of `zambretti` and `extended`, see [there](#method-zambretti).

## Rules for the icon, for all methods

These rules are for forecasts from the pressure; for the weather entity see [there](#icon-changes-with-the-weather-entity). After the forecast is found, the icon can change. The text stays the same; with fog, the humidity is added below it. The first line that applies counts:

| Icon of the forecast | Condition | Icon shown |
|---|---|---|
| Rain, clouds or storm | Cold | See [Snow and winter](#snow-and-winter) |
| Any without rain, snow, thunderstorm or wind, such as <img src="images/icons/sunny.svg" width="70" alt="sunny"> <img src="images/icons/partly-cloudy.svg" width="70" alt="partly-cloudy"> <img src="images/icons/cloudy.svg" width="70" alt="cloudy"> | Humidity 95 % or more (`fog_humidity`) | <img src="images/icons/fog.svg" width="70" alt="fog"> |

- The temperature is that of `temperature`, the humidity that of `humidity`. Without a sensor its rules are left out; the small card then takes the values of the weather entity.
- **Night** is while the sun is below the horizon (`sun.sun`), or without that entity from 20:00 to 6:00.

## All icons

The names are also the names of the image files (`.png`) in `weather_icons`.

| Icon | Name | Used for |
|---|---|---|
| <img src="images/icons/sunny.svg" width="70" alt="sunny"> | `sunny` | `trend`: sunny; letters A and B; weather entity |
| <img src="images/icons/clear-night.svg" width="70" alt="clear-night"> | `clear-night` | The same at night |
| <img src="images/icons/fair.svg" width="70" alt="fair"> | `fair` | Letter C |
| <img src="images/icons/fair-night.svg" width="70" alt="fair-night"> | `fair-night` | The same at night |
| <img src="images/icons/partly-cloudy.svg" width="70" alt="partly-cloudy"> | `partly-cloudy` | `trend`: sun and clouds; letters D, E, F, G and H; weather entity |
| <img src="images/icons/partly-cloudy-night.svg" width="70" alt="partly-cloudy-night"> | `partly-cloudy-night` | The same at night |
| <img src="images/icons/cloudy.svg" width="70" alt="cloudy"> | `cloudy` | `trend`: cloudy; letters J, L, M and Q; weather entity |
| <img src="images/icons/cloudy-night.svg" width="70" alt="cloudy-night"> | `cloudy-night` | The same at night |
| <img src="images/icons/rain.svg" width="70" alt="rain"> | `rain` | `trend`: rain; letters I, K, N, O, P, R, S, T, U, V, W and X; weather entity |
| <img src="images/icons/sleet.svg" width="70" alt="sleet"> | `sleet` | Rain a little above freezing; weather entity: sleet and hail |
| <img src="images/icons/freezing-rain.svg" width="70" alt="freezing-rain"> | `freezing-rain` | Rain above 2 up to 3.5 °C |
| <img src="images/icons/frost.svg" width="70" alt="frost"> | `frost` | Clouds in the cold |
| <img src="images/icons/snow.svg" width="70" alt="snow"> | `snow` | Rain in the cold; weather entity |
| <img src="images/icons/thunderstorm.svg" width="70" alt="thunderstorm"> | `thunderstorm` | Letter Z; weather entity |
| <img src="images/icons/thunderstorm-day.svg" width="70" alt="thunderstorm-day"> | `thunderstorm-day` | Letter Y |
| <img src="images/icons/thunderstorm-night.svg" width="70" alt="thunderstorm-night"> | `thunderstorm-night` | Letter Y at night |
| <img src="images/icons/snowstorm.svg" width="70" alt="snowstorm"> | `snowstorm` | `trend`: stormy in the cold; letters Y and Z in the cold |
| <img src="images/icons/windy.svg" width="70" alt="windy"> | `windy` | `trend`: stormy; weather entity |
| <img src="images/icons/fog.svg" width="70" alt="fog"> | `fog` | High humidity; weather entity |
| <img src="images/icons/haze.svg" width="70" alt="haze"> | `haze` | Weather entity: `exceptional`; dimmed while the pressure history is collected |

The letter V belongs to the 26 forecasts, but none of the tables above leads to it.
