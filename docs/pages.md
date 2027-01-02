# Pages

[← Back to the readme](../README.md)

- [Rooms page](#rooms-page)
- [Symbols from the area](#symbols-from-the-area)
- [Tip for airing](#tip-for-airing)
- [Pollen](#pollen)
- [Station page](#station-page)
- [Extra pages](#extra-pages)

| Page | Shows |
|---|---|
| **Weather** (main) | Outdoor temperature with today's min/max, weather image, wind, gusts, direction, wind force, rain today or in the last 24 h, humidity, absolute humidity, dew point, indoor temperature and humidity, UV index, air quality |
| **Forecast** (optional) | The next 7 days and 24 hours from a weather entity, see [Forecast page](forecast.md#forecast-page) |
| **Rooms** (optional) | All rooms with temperature, humidity and thermostat in a list. Tap a room to see it large and to change its heating, see [Rooms page](#rooms-page) |
| **Air** | IAQ index on a colour scale, CO₂ and VOC equivalent, indoor climate |
| **History** | Last 24 h of temperature, wind/gusts and rain, plus the forecast text with the pressure curve. Switch to 7 days, 30 days or 1 year, with rain per day or month and pressure. A [subpage for each topic](history.md#subpages-of-the-history-page) has a large chart |
| **Station** | Batteries, solar storage and reception of the station |

- You can add pages of your own with any other card, see [Extra pages](#extra-pages).
- Switch pages with the buttons at the bottom or by swiping sideways. On charts a finger reads the values instead: start beside them, for example at the bottom.
- The card returns to the main page after 60 s without a touch (adjustable).
- Tap a value to open its Home Assistant history, or with `tap_history: true` its History subpage in the card. Tap the weather image to open the History page.
- **24 h**, **7 days**, **30 days** and **1 year** at the top of the History page switch the period of all charts, see
  [7-day history](history.md#7-day-history) and [30 days and 1 year](history.md#30-days-and-1-year).
- Touch a chart to read the values at that time.
- An official [weather warning](warnings.md#weather-warnings) appears at the top of the Weather page.
- A warning appears at the bottom left if the station battery is low or no data arrives. Tap it to open the Station page.
- "Updated" is the last time an outdoor temperature, humidity or wind value changed.

The layout is designed for 960 × 600 (Fire HD 8 in landscape) and scales to other screen sizes.

## Rooms page

![List of the rooms, and one room large with the controls of its thermostat](../images/rooms.jpg)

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
  open window and a low battery are those of the [card for all rooms](cards.md#indoor-cards). `battery_warning` can be set in YAML too.
- With `airing_tip: true`, a room that is too humid shows whether airing helps, see [Tip for airing](#tip-for-airing).
- Tap a room to see it large. **−** and **+** change the temperature; several taps are sent as one change. The buttons below choose the mode.
  Drag along the chart, or point with a mouse, to read time and value. Tap a value or the chart to open its details in Home Assistant. The cross or the **Rooms** button leads back to the list.
- Any thermostat with a target temperature works. For thermostats of the **FRITZ!SmartHome** integration the card also shows the next change of
  the schedule. During holidays, the summer break or while the thermostat is locked it shows no buttons, because Home Assistant cannot change it then.
- Home Assistant does not know whether a FRITZ! radiator is heating right now, so the card does not show it.

## Symbols from the area

![Rooms with symbols for lights, TV, presence and an open window](../images/rooms_area.jpg)

Select the Home Assistant **area** of a room, and the Rooms page and the [card for all rooms](cards.md#indoor-cards) find its lights, windows and other devices themselves.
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

## Tip for airing

![Rooms page: the basement is too humid, and its window should stay closed](../images/rooms_airing.jpg)

With `airing_tip: true` (in the editor on the **Rooms** tab), a room that is too humid shows whether airing helps. The [card for all rooms](cards.md#indoor-cards) has the same switch.

| Tip | Meaning |
|---|---|
| **Air now** | The air outside holds at least 1 g/m³ less water. An open window dries the room. No tip while the window is open already |
| **Keep window closed** | The air outside holds at least 1 g/m³ more water, as often for a basement in summer |
| **Close window** | The same, but the window is open |
| none | Airing would hardly change the humidity, or a value is missing |

- A room is too humid above `humidity_to` (60 %, or its own limit). It needs a humidity sensor; the window sensor is optional.
- The humidity outside comes from `absolute_humidity`, else from `temperature` and `humidity`, else from the weather entity. In the card for all rooms, select a sensor in
  g/m³ or a weather entity under `entities`.
- The tip only looks at the humidity, not at the heat that is lost.
- If there is not enough room for the state and the tip, only the tip is shown.

## Pollen

| Air page | After a tap |
|---|---|
| ![Air page with the pollen of four plants](../images/pollen.jpg) | ![All plants for three days](../images/pollen_all.jpg) |

The Air page can show how much pollen is in the air. Select the sensors in the editor under **Sensors → Pollen**, or in YAML:

```yaml
pollen:
  - sensor.birch_pollen
  - sensor.grass_pollen
```

- The first four stand on the page, with today and tomorrow. A tap shows all of them for three days, those with the most pollen first. Tap a plant there for its details in Home Assistant.
- To make room, CO₂, VOC and indoor humidity then share one row, and indoor temperature and absolute humidity are left out.
- The card is made for the sensors of the custom integration [DWD Pollenflug](https://github.com/mampfes/hacs_dwd_pollenflug) for Germany. Their state is a level from 0 (none) to 3 (high) in halves, and `state_tomorrow` and `state_in_2_days` are attributes.
- Other sensors work if their state is such a number, or a word such as `low`, `moderate` or `high`. Numbers above 3, such as grains per cubic metre, are not shown. Without the two attributes there is only today.
- The card finds the name of the plant in the name of the sensor. You can give another one with `field_names`, as for [your own fields](design.md#your-own-fields).

With `pollen_line: true`, one line on the Weather page names the plant with the most pollen today, for example "Birch high". It appears from a medium level on. A tap opens the table of all plants. There is room for one line only: the last lightning strike comes first, then frost, then pollen.

![Weather page with the line about pollen](../images/pollen_line.jpg)

The Weather page can also show pollen as a field: add `pollen` to [your own fields](design.md#your-own-fields). It shows the two plants with the most pollen today, each with three level bars, or "None". A tap opens the table of all plants.

![Weather page with pollen as a field](../images/pollen_field.jpg)

## Station page

![Station page](../images/station.jpg)

Above the values, the Station page shows the station and its receiver. There is nothing to set up; a line without information is left out.

- **Station:** connected or no data (after the time in `data_timeout`; 10 minutes if that is `0`), model, firmware (`station_firmware`), and the time of the last data (needs `last_packet`).
- **Receiver:** online, or offline if none of its sensors is available, with model and firmware.
- **Lightning sensor** such as the Ecowitt WH57 (optional): appears in the drawing and with its own block once one of `lightning_status`, `lightning_battery` or `lightning_packet` is set and exists in Home Assistant. Without one, the page shows nothing of it.
  - Connected or no data comes from `lightning_packet`, with the same time limit as the station. The status text of the sensor stands beside it.
  - The battery can be a word (such as "gut" or "low"), per cent, a level from 0 to 5, or on and off. It turns orange when it is weak; volts are only shown.
  - "Strikes counted" is the value of `lightning_count`. The model is "Ecowitt WH57" unless its device in Home Assistant or `lightning_name` says something else.
- Model and firmware come from the devices your sensors belong to in Home Assistant. If station and receiver are one device there, it counts as the receiver. Enter the model of the station yourself then (`station_name`). `receiver_name` does the same for the receiver.
- In the drawing, the waves follow the signal strength (`signal`) and turn orange without data. A weak battery is marked in red.
- To show a photo of your station, copy it to the `www` folder of Home Assistant and enter its address, e.g. `/local/station.jpg`. If it cannot be loaded, the drawing appears.

![Station page with a lightning sensor and symbols beside the labels](../images/station_wh57.jpg)

These options are in the editor under **Display → Station page: picture and models**, the sensors for the firmware and the lightning sensor under **Sensors → Station page**.
With [`label_icons`](design.md), the lines have symbols too.

## Extra pages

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
