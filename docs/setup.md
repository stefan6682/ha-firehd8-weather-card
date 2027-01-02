# Setup

[← Back to the readme](../README.md)

- [With the visual editor](#with-the-visual-editor)
- [With YAML](#with-yaml)
- [Kiosk mode](#kiosk-mode)
- [Number, date and time format](#number-date-and-time-format)

## With the visual editor

1. Create a new dashboard and open it.
2. Add a view and set its type to **Panel (single card)**, so the card fills the screen.
3. Add a card, search for **Fire HD 8 Weather Card** and select it.
4. Open the **Sensors** tab and pick your sensors, the pressure sensor under **Pressure**. A new card has none selected; the [list of sensors](options.md#sensors) explains each one.
   Without a barometer select a weather entity instead, see [Weather entity in place of the barometer](forecast.md#weather-entity-in-place-of-the-barometer).

The editor has five tabs. The version number of the card that is loaded is shown at the bottom.

**Display**

| Section | Settings |
|---|---|
| (top) | Language, time until the card returns to the main page, design (dark, light, automatic or as Home Assistant), navigation with text or icons |
| Weather page: fields and tapping | Values on the Weather page and their order, and what a tap on them opens |
| Graphics | Switches for curve, scales, compass, daylight, rain bars, symbols and symbols beside the labels |
| Idle view and night mode | Large clock when nobody touches the tablet, only at night or always; night mode, and when the night begins and ends |
| Animated background | Main switch, one switch for each weather condition, and an effect to try out |

**Sensors**

| Section | Settings |
|---|---|
| Outdoor | Temperature, min, max, humidity, dew point, absolute humidity |
| Rain | Today, last 24 hours, per hour, week, month, year and total, rain sensor for the animated background |
| Wind | Speed, gusts, direction, wind force as number and text |
| Pressure | Pressure sensor for the weather image, the forecast text and the pressure chart |
| Lightning sensor | Strikes, distance and time of a [lightning sensor](warnings.md#lightning-sensor), and what the card shows of it |
| Pollen | Pollen sensors for the Air page |
| Sun and UV | UV index, brightness, solar radiation, hours of sunshine |
| Indoor and air quality | Temperature, humidity, absolute humidity, IAQ, air quality text, CO₂, VOC |
| Station page | Batteries, solar storage, reception |

**Forecast & warnings**

| Section | Settings |
|---|---|
| Forecast page: weather entity | Weather entity for the Forecast page, the animated background and in place of a missing barometer |
| Forecast method, weather images and altitude | Source of the image on the Weather page, [forecast method](forecast.md#forecast-methods), image folder, sensor altitude, image scaling |
| Fog detection | Humidity from which the fog image is shown |
| Calendar | [Calendars](warnings.md#calendar) for the next events, such as waste collection |
| Official weather warnings | Sensors for [weather warnings](warnings.md#weather-warnings) and early warnings |
| Warnings | Battery voltage and time without data that trigger the warning |

**Rooms**: thermostats and sensors of the rooms and the comfortable range, see [Rooms page](pages.md#rooms-page).

**Extra pages**: add pages with any other card, see [Extra pages](pages.md#extra-pages).

Options you have not set are shown with their standard value. Only what you change is saved.

The form is in German or English, depending on your Home Assistant language.

## With YAML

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
          # lightning_status: sensor.lightning_status       # optional: lightning sensor on the Station page
          # lightning_battery: sensor.lightning_battery
          # lightning_packet: sensor.lightning_last_packet
```

[dashboard.yaml](../dashboard.yaml) is a complete setup with every option, for an Ecowitt WS90 received with ESPHome.

## Kiosk mode

The visual editor doesn't set up kiosk mode. Add this at the top of the raw configuration
(`dashboard.yaml` already has it):

```yaml
kiosk_mode:
  hide_header: true
  hide_sidebar: true
```

To edit the dashboard afterwards, open it with `?disable_km` at the end of the URL.

## Number, date and time format

Numbers, dates and times follow the formats in your Home Assistant user profile (**Profile → Number format, Date format,
Time format**), for example `1.234,5` or `1,234.5`, `23.12.2026` or `2026/12/23`, 24 hours or AM/PM. The setting
belongs to the user, so check it for the user that is logged in on the tablet.
