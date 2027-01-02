# Design

[← Back to the readme](../README.md)

- [Your own fields](#your-own-fields)
- [Navigation](#navigation)
- [Light design](#light-design)
- [Colours of the Home Assistant theme](#colours-of-the-home-assistant-theme)
- [Graphics](#graphics)
- [Idle view](#idle-view)
- [Animated background](#animated-background)
- [Feels-like temperature](#feels-like-temperature)
- [Narrow card](#narrow-card)

## Your own fields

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
  `solar_storage`, `signal`, `last_packet`, `reception_rate`, `packets`, `crc_errors`, `receiver_battery`, `station_firmware`, `humidity_with_absolute`,
  `indoor_humidity_with_absolute`, `wind_with_gusts`, `pressure_with_trend`, `airing`, `pollen`.
- `humidity_with_absolute` shows the humidity and, smaller beside it, the absolute humidity; `indoor_humidity_with_absolute` does the same for indoors. It can take the place of the two single fields.
  Without a sensor for the absolute humidity the card calculates it from temperature and humidity. With `value_symbols` the drop is left out if there is no room for it.

  ![Humidity with the absolute humidity beside it](../images/humidity_with_absolute.jpg)

- `pollen` shows the two plants with the most pollen today, see [Pollen](pages.md#pollen).
- `wind_with_gusts` shows the gusts beside the wind. They are orange when they exceed the wind by 18 km/h or more.
- `pressure_with_trend` shows how much the pressure has changed in the last 3 hours (`trend_hours` under `forecast`). It is orange when the pressure falls by 3 hPa or more in 3 hours.
  Without a pressure sensor the value comes from the weather entity.
- `airing` compares the water in the air inside and outside: "Helps", "Little effect" (less than 1 g/m³ apart) or "Keep closed". It only looks at the humidity, not at CO₂ or the temperature.
  Without sensors for the absolute humidity it is calculated from temperature and humidity.

  ![Fields for wind with gusts, pressure with trend and airing](../images/new_fields.jpg)
- For any other value enter the ID of its entity. Name, unit and icon come from Home Assistant; `field_names` gives it a shorter name.
- Without `fields` the 12 standard fields are shown. If a sensor for `rain_24h` is selected, it takes the place of `rain`.

## Navigation

![Navigation with icons and text, and with icons only](../images/navigation.jpg)

The upper picture shows `navigation: icons_text`, the lower one `navigation: icons`. For [extra pages](pages.md#extra-pages) set an
icon with `icon`; a page without one keeps its name.

## Light design

![Weather page in the light design](../images/light.jpg)

```yaml
theme: auto        # dark, light, auto or ha
```

- `auto` is light while the sun is up and dark after sunset. It uses the `sun.sun` entity of Home Assistant.
- With `light` and `auto` a sun or moon beside the clock switches by hand. With `auto` your choice counts until the next
  sunrise or sunset, with `light` until you switch back. Each device remembers its own choice.
- `theme_button: false` hides the button.
- While `night_mode` dims the display the card is dark, also with `theme: light`; the button still switches to light.
- The animated background has its own colours in the light design. The stars are only shown in the dark one.
- [Extra pages](pages.md#extra-pages) get the light colours too, if their cards use the colours of the Home Assistant theme.

## Colours of the Home Assistant theme

![Weather page with the colours of a Home Assistant theme](../images/theme.jpg)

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

## Graphics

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
| `wind_rose` | `false` | A [wind rose](history.md#wind-rose) on the Wind subpage of the History page |
| `gust_band` | `false` | The wind chart as a [band from wind to gusts](history.md#gusts-as-a-band) |
| `sunshine_hours` | `false` | [Hours of sunshine](history.md#hours-of-sunshine) on the Sun subpage of the History page |
| `records` | `false` | A subpage with [records](history.md#records) on the History page |
| `review_page` | `false` | A subpage with the [review](history.md#review) of each month and year on the History page |
| `sky_page` | `false` | A subpage with [sun and moon](history.md#sun-and-moon) on the History page |
| `sky_line` | `false` | In the daylight line the length of the day, and at night the [moon](history.md#sun-and-moon) |
| `night_line` | `false` | At night the daylight line goes [from sunset to sunrise](history.md#daylight-line-at-night) |
| `color_scales` | `false` | Colour scales below the UV index and the air quality |
| `colored_temperature` | `false` | The outdoor temperature in blue when cold and orange when hot |
| `feels_like` | `false` | What the temperature [feels like](#feels-like-temperature), below its unit |
| `night_mode` | `false` | The whole display dimmed and in warm colours at night |
| `night_from` | sunset | Night mode and the night of the [idle view](#idle-view) start at this time, e.g. `"22:00"` |
| `night_to` | sunrise | They end at this time, e.g. `"06:30"` |
| `label_icons` | `false` | A small symbol beside each label on the Weather, Air and Station pages and the subpages of the History page |
| `animated_background` | `false` | The current weather moves behind the Weather page, see [Animated background](#animated-background) |

![Weather page with symbols that follow the values](../images/symbols.jpg)

*Symbols that follow the values.*

![Weather page with symbols beside the labels](../images/icons.jpg)

*Symbols beside the labels.*

![Night mode with all graphics switched on](../images/night.jpg)

*Night mode with all graphics switched on.*

- `night_from` and `night_to` may go over midnight, and you can set only one of them.
- `daylight` and `night_mode` (without own times) use the `sun.sun` entity of Home Assistant. It only knows the next sunrise and sunset,
  so a time that has passed today is taken from tomorrow and can be off by a few minutes.
- The battery symbol is an estimate from the voltage: 2.2 to 3.0 V for the station, 3.3 to 4.15 V for the receiver.
- `value_symbols`: the windmill turns faster in stronger wind and rests without wind or while another page is open. The windsock is horizontal from gusts of 40 km/h.
  The rain gauge (`rain_24h` or `rain`) is full at 30 mm, and the thermometer goes from 10 to 30 °C. These fields then have no symbol beside the label.
  If a value is too long for its field, the symbol is left out.
- `moon_phase` works with the four clear and cloudy night images of the [VClouds set](forecast.md#weather-images). In the thunderstorm image the
  moon is almost hidden and stays full. Other image sets are not changed. The moon in the drawn images is always a crescent.
- Night mode darkens the picture, not the backlight of the tablet.

## Idle view

| By day | At night |
|---|---|
| ![Large clock with date, temperature and weather image](../images/idle.jpg) | ![The same, dark and in a warm colour](../images/idle_night.jpg) |

After some time without a touch the card shows only the time, the date, the temperature with today's highest and lowest, and the weather image. A current [weather warning](warnings.md#weather-warnings) is shown too.
A tap closes it and does nothing else.

| Option | Default | Description |
|---|---|---|
| `idle_view` | `off` | `off`, `night` (only at night) or `always` (by day and at night) |
| `idle_view_after` | `5` | Minutes without a touch until it opens |

- At night it is dark and warm like the night mode, also with a light design. The night is the one of the night mode: `night_from` to `night_to`, without them from sunset to sunrise (needs `sun.sun`).
  `night_mode` itself does not have to be on: that also dims the card while you use it.
- With `night` the card comes back by itself in the morning.
- The backlight of the tablet stays as it is. It does not open while the dashboard is being edited.

## Animated background

| Sunshine | Heavy rain | Thunderstorm |
|---|---|---|
| ![Sunbeams behind the values](../images/sunny.jpg) | ![Falling rain and drops on the window](../images/rain.jpg) | ![Rain and lightning](../images/thunderstorm.jpg) |
| **Snow** | **Fog** | **Clear night** |
| ![Falling snowflakes](../images/snow.jpg) | ![Drifting fog](../images/fog.jpg) | ![Starry sky](../images/stars.jpg) |
| **Clouds** | **Clouds at night** | **Sunshine, rain in the forecast** |
| ![Drifting clouds by day](../images/clouds.jpg) | ![Dark clouds at night](../images/clouds_night.jpg) | ![Slanted light shafts](../images/light_shafts.jpg) |
| **Dawn** | **Dusk** | **Moonlight** |
| ![Warm glow on the left before sunrise](../images/dawn.jpg) | ![Warm glow on the right before sunset](../images/dusk.jpg) | ![Pale glow behind the clouds](../images/moonlight.jpg) |

Switch it on with `animated_background: true`. It follows the weather at your station:

| Effect | Switch | Shown when |
|---|---|---|
| Sunshine | `background_sunny` | The brightness sensor (`illuminance`) measures at least 60 % of what a clear sky gives at the present height of the sun. Sunbeams behind the weather image if it shows a sun (`sunny`, `fair`, `partly-cloudy`), otherwise light shafts |
| Stars, now and then a shooting star | `background_stars` | At night, instead of the sun, when the sky is clear; fewer stars when partly cloudy. The weather entity decides, without one the forecast image |
| Drifting clouds | `background_clouds` | Dry, and neither sunshine, a clear night nor fog. The weather entity decides if there are a few clouds (`partlycloudy`) or many; without one the brightness sensor by day, and the forecast image. Darker at night. They follow the wind, faster when it is stronger |
| Glow at dawn and dusk, moonlight | `background_glow` | From half an hour before to half an hour after sunrise and sunset, strongest at that moment; clouds take on the colour. While the moon is up at night, it shines behind the clouds, brighter the fuller it is. Neither in rain, snow nor fog |
| A few raindrops on the window | `background_raindrops` | The rain sensor (`raining`) is wet, but the rain counter (`rain_total`) has not risen in the last 10 minutes |
| Falling rain and drops running down the window | `background_rain` | The rain sensor is wet and the counter has risen. More of both from about 4 mm/h; the falling rain is slanted by the wind |
| Snow | `background_snow` | The rain sensor is wet at 1 °C or below (up to 0 °C only snow, above that mixed with rain), or the weather entity reports snow. Slanted by the wind |
| Thunderstorm | `background_thunderstorm` | The weather entity reports lightning, or your [lightning sensor](warnings.md#lightning-sensor) a strike. Without a weather entity: it rains and the forecast image shows a thunderstorm |
| Fog | `background_fog` | Dry, and the humidity is at least `fog_humidity` (95 %), or the weather entity reports fog |
| Storm | `background_wind` | Wind force 6 or more |

- All conditions are on when the background is on. To leave one out, set its switch to `false`, for example
  `background_fog: false`.
- The WS90 cannot detect lightning. With a [lightning sensor](warnings.md#lightning-sensor) and `lightning_flash: true`, every real strike flashes. Otherwise select a weather entity, for example of the DWD
  integration, as `weather`. Without one, the lightning is only a guess from the air pressure.
- To see an effect without waiting for the weather, set `background_effect` to `sunny`, `light_shafts`, `stars`, `clouds`, `dawn`, `dusk`, `moonlight`, `raindrops`, `rain`, `heavy_rain`, `snow`, `thunderstorm`,
  `fog` or `wind`. Set it back to `auto` afterwards.
- The WS90 cannot see clouds in the dark. For stars that match the real sky, select a weather entity as `weather`.
- Night mode puts its warm colour over the stars too. For white stars, leave `night_mode` off.
- Sunshine needs the `sun.sun` entity for the height of the sun and is not shown below 3°. If the station stands in the
  shade, it stays off.
- The glow needs `sun.sun` too. The moonlight follows the phase of the moon and only shines while the moon is up. The light design does not show it.
- If the station sends no data, sunshine, rain and snow come from the weather entity only.
- It runs only while the Weather page is visible, and not at all if the device asks for reduced motion. If the tablet
  becomes slow, switch it off.

## Feels-like temperature

With `feels_like: true`, the large card shows below the unit of the temperature what it feels like, but only if that differs by 3 degrees or more.

- If you have a sensor for it, select it as `apparent_temperature`. Without one, the card calculates the value.
- At 10 °C or below it uses the wind (`wind`, wind chill), from 27 °C on the humidity (`humidity`, heat index). In between there is no calculated value.

![Weather page on a cold and windy day](../images/feels_like.jpg)

## Narrow card

![Weather, History and Forecast page in a narrow card](../images/narrow.jpg)

A card less than 600 px wide, for example in one column of a dashboard or on a phone, gets a layout of its own. There is nothing to set:

- Three values side by side, larger text, the charts and the forecast days one below the other.
- The card is as high as it needs to be, about 660 px at a width of 440 px. With up to nine [fields](#your-own-fields) the Weather page is lower;
  the other pages keep their height. A panel view is always filled.
- In a sections view leave the number of rows of the card on automatic. With a fixed number the next card may overlap.
- `height` sets a fixed height here too.
- Cards on [extra pages](pages.md#extra-pages) are laid out at most 480 px wide.
