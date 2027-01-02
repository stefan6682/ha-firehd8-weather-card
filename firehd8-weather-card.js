/*
 * Fire HD 8 Weather Card for Home Assistant
 * -----------------------------------------
 * Full-screen kiosk display with the pages weather, forecast (with a weather entity), rooms (if chosen), air, history and station
 * and optional extra pages with any other Home Assistant card.
 * Designed on a 960 x 600 grid (Fire HD 8 landscape) and scaled to fit any screen.
 * A second, small card shows weather, temperature, humidity and the next days (firehd8-weather-card-small).
 * Weather image and forecast text come from the own barometer. No dependencies.
 */

const FHD8_VERSION = "1.66.0";

const DEFAULT_OPTIONS = {
  language: "auto", idle_return: 60, weather_icons: "/local/weather_icons/", altitude: 0, image_fit: "contain",
  image_source: "pressure", // image on the Weather page: forecast from the barometer, or "weather": present condition of the weather entity
  forecast_method: "trend", // only the change of the pressure, or "zambretti": also the pressure and the season, or "extended": also wind, clouds and rain
  battery_low: 2.4, // V; the WS90 runs on two AA cells
  data_timeout: 10, // minutes; the WS90 sends every 8.8 s
  navigation: "text", // or "icons_text", "icons"
  theme: "dark", // or "light", or "auto": light while the sun is up, or "ha": colours of the theme selected in Home Assistant
  theme_button: true, // sun or moon beside the clock, to switch by hand; only with theme "light" or "auto"
  // Graphics; each one can be switched off
  temperature_curve: true, minmax_scale: true, compass: true, daylight: true, rain_bars: true, station_symbols: true, moon_phase: true,
  tap_history: false, // a tap on a value of the Weather page opens its subpage of the History page, not its details in Home Assistant
  frost_warning: false, // "Frost from 02:00, -3°" on the Weather page, from the hourly forecast
  idle_view: "off", // large clock and weather after idle_view_after minutes without a touch: "night" = only at night, "always"
  idle_view_after: 5,
  feels_like: false, // below the unit of the temperature, if it differs by 3 degrees or more
  airing_tip: false, // Rooms page: whether airing helps in a room that is too humid
  lightning_line: false, lightning_page: false, lightning_flash: false, // with a lightning sensor: last strike on the Weather page, subpage of the History page, flashes of the background
  calendar_from: "12:00", calendar_until: "12:00", // with "calendars": an event is shown from this time on the day before, one without a time until this time of its (last) day
  waste_colors: { paper: "blue", organic: "brown", residual: "grey", packaging: "yellow", glass: "green" },
  pollen_line: false, // on the Weather page, if a plant of "pollen" has at least a medium level today
  rain_soon: false, forecast_48h: false, // when it will rain, and 48 instead of 24 hours in the hourly forecast
  value_symbols: false, wind_rose: false, gust_band: false, sunshine_hours: false, records: false, review_page: false, sky_page: false, sky_line: false, night_line: false, color_scales: false, colored_temperature: false, night_mode: false, label_icons: false, animated_background: false,
  // Conditions of the animated background, each with its own switch
  background_sunny: true, background_stars: true, background_clouds: true, background_glow: true, background_raindrops: true, background_rain: true, background_snow: true,
  background_thunderstorm: true, background_fog: true, background_wind: true,
  background_effect: "auto", // or one of EFFECTS, to try it out
};
// Small card; the switches of the animated background are those of the large card
const SMALL_OPTIONS = { theme: "ha", days: 6, forecast_view: "days", animated_background: true };
const SMALL_FIELDS = ["wind", "gust", "wind_direction", "pressure", "dew_point", "uv_index"]; // values that a weather entity may report
const MAX_SMALL_FIELDS = 4;
const RAIN_WINDOW = 10 * 60000; // the rise of the rain counter is measured over this time
const LIGHTNING = ["lightning_count", "lightning_time", "lightning_distance"]; // the first one there is tells that there was a strike
const REVIEW_OPTIONS = { theme: "ha", view: "year" }; // or "month", "all": what the review card shows first
const LIGHTNING_OPTIONS = { theme: "ha", design: "history" }; // or "compact", "rings"
const STORM_OVER = 60 * 60000; // without a strike for this time the lightning card is one line
const STRIKE_SHOWN = 30 * 60000; // the line about the last strike disappears after this time
const RAIN_SUMS = ["rain_week", "rain_month", "rain_year"];
// Number format of the Home Assistant user profile, with the same languages as Home Assistant itself
const NUMBER_LOCALES = {
  comma_decimal: ["en-US", "en"], decimal_comma: ["de", "es", "it"], space_comma: ["fr", "sv", "fi"], quote_decimal: ["de-CH"], none: ["en-US"],
};
const EFFECTS = ["sunny", "light_shafts", "stars", "clouds", "dawn", "dusk", "moonlight", "raindrops", "rain", "heavy_rain", "snow", "thunderstorm", "fog", "wind"];
const CONDITIONS = ["sunny", "stars", "clouds", "glow", "raindrops", "rain", "snow", "thunderstorm", "fog", "wind"].map((c) => `background_${c}`);
const GRAPHICS = ["temperature_curve", "minmax_scale", "compass", "daylight", "rain_bars", "station_symbols", "moon_phase",
  "value_symbols", "wind_rose", "gust_band", "sunshine_hours", "records", "review_page", "sky_page", "sky_line", "night_line", "color_scales", "colored_temperature", "feels_like", "night_mode", "label_icons", "animated_background"];

const TEXT = {
  de: {
    main: "Wetter", forecast: "Vorhersage", rooms: "Räume", next24: "Nächste 24 Stunden", rain_sum: "Regen", rain_chance: "Regen bis", rain_from: "ab", rain_until: "bis", rain_all: "für 24 Stunden", rain_none: "24 Stunden kein Regen", frost: "Frost ab", feels: "gefühlt", fc_loading: "Lade Vorhersage…", fc_none: "Keine Vorhersage von",
    air: "Luft", history: "Verlauf", updated: "Aktualisiert",
    wind: "Wind", gust: "Böen", direction: "Windrichtung", bft: "Windstärke (Bft)", rain: "Regen heute", rain24: "Regen 24 h", today: "Heute", east: "O",
    humidity: "Luftfeuchte", hum_both: "Luftfeuchte mit absoluter Feuchte", abs: "Absolute Feuchte", dew: "Taupunkt",
    in_temp: "Innen", in_hum: "Innen Luftfeuchte", in_both: "Innen Luftfeuchte mit absoluter Feuchte", wind_both: "Wind mit Böen", pressure_both: "Luftdruck mit Tendenz", airing: "Lüften", air_helps: "Hilft", air_closed: "Zu lassen", air_little: "Kaum Wirkung", air_in: "innen", air_out: "außen", in_abs: "Innen abs. Feuchte", iaq: "Luftqualität",
    co2: "CO₂-Äquivalent", voc: "VOC-Äquivalent", temp: "Temperatur", scale: "IAQ-Index",
    last24: "24 h", last7: "7 Tage", last30: "30 Tage", last365: "1 Jahr", per_day: "Regen pro Tag", per_month: "Regen pro Monat", this_month: "Dieser Monat", max: "max", min: "min", pressure: "Luftdruck", loading: "Lade Verlauf…", nodata: "Keine Daten",
    select_weather: "Bitte eine Wetter-Entität auswählen", nopressure: "Weder Luftdrucksensor noch Wetter-Entität ausgewählt", to_dark: "Dunkles Design", to_light: "Helles Design",
    station: "Station", uv: "UV-Index", uv_level: ["Niedrig", "Mittel", "Hoch", "Sehr hoch", "Extrem"],
    lux: "Helligkeit", solar: "Sonnenstrahlung", rate: "Regen pro Stunde", week: "Regen Woche", month: "Regen Monat", year: "Regen Jahr", total: "Regen gesamt",
    battery: "Batterie Station", storage: "Solarspeicher", signal: "Signalstärke", last: "Letztes Paket vor",
    overview: "Überblick", sun: "Sonne", temp_max: "Höchste heute", temp_min: "Tiefste heute", sun_max: "Höchste heute", change3: "Änderung 3 h", change24: "Änderung 24 h",
    sunshine: "Sonnenschein heute", sun_hours: "Sonnenschein", records: "Rekorde", since: "Seit", this_year: "Dieses Jahr", new: "neu",
    review: "Rückblick", rv_rain: "Regen · Regentage", rv_open: "Monat antippen für Einzelheiten", rv_all: "Alle Jahre", rv_open_year: "Jahr antippen für Einzelheiten", rv_same: "Vergleich", rv_open_same: "Jahr antippen, um diesen Monat zu öffnen", rv_range: "Tiefste · Mittel · Höchste", rv_high: "Höchste", rv_low: "Tiefste", rv_mean: "Mittel", rv_wettest: "Nassester Tag", rv_dry: "Trocken", rv_row: "am Stück", rv_gust: "Stärkste Böe", rv_frost: "Frosttage", rv_ice: "davon # Eistage", rv_summer: "Sommertage", rv_hot: "davon # heiß", rv_tropic: "Tropennächte", rv_sun: "Sonnenstunden", rv_storm: "Gewittertage",
    rv_days: ["# Tag", "# Tage"], rv_wet: ["# Regentag", "# Regentage"], rv_strikes: ["# Blitz", "# Blitze"], rv_warmer: "# wärmer", rv_colder: "# kälter", rv_equal: "gleich warm", rv_more: "# mehr Regen", rv_less: "# weniger Regen", rv_than: "als", rv_from: "Daten ab", rv_chart: "Tiefste bis höchste Temperatur und Regen je Tag", rv_none: "Noch keine Statistik vorhanden",
    sky: "Himmel", sky_rise: "Aufgang", sky_set: "Untergang", sky_top: "Höchststand", sky_length: "Tageslänge", sky_longer: "länger als gestern", sky_shorter: "kürzer als gestern", sky_same: "wie gestern", sky_lit: "beleuchtet", sky_new: "Nächster Neumond", sky_full: "Nächster Vollmond",
    lightning: "Blitz", storm: "Gewitter", storm_last: "Letzter Blitz", storm_time: "Zeit", storm_today: "Blitze heute", storm_near: "Nächster heute", storm_distance: "Entfernung", storm_hours: "Blitze pro Stunde", storm_days: "Blitze pro Tag", storm_months: "Blitze pro Monat", storm_none: "Keine Blitze in dieser Zeit", storm_closer: "Kommt näher", storm_away: "Zieht ab", storm_hour: "Letzte Stunde", storm_quiet: "Kein Gewitter", storm_lost: "Blitzsensor nicht verfügbar", ago: "vor # min", just_now: "gerade eben",
    sky_place: "In Home Assistant ist kein Standort eingestellt", moon_names: ["Neumond", "Zunehmende Sichel", "Erstes Viertel", "Zunehmender Mond", "Vollmond", "Abnehmender Mond", "Letztes Viertel", "Abnehmende Sichel"],
    warmest: "Höchste Temperatur", coldest: "Tiefste Temperatur", strongest: "Stärkste Böe", wettest: "Regenreichster Tag", high_pressure: "Höchster Luftdruck", low_pressure: "Tiefster Luftdruck",
    events: "Termine", event: "Termin", event_today: "heute", all_day: "ganztägig",
    pollen: "Pollen", pollen_today: "Pollen heute", pollen_all: "alle", tomorrow: "morgen", day_tomorrow: "Morgen", gusty: "Böig",
    pollen_level: ["keine", "keine bis gering", "gering", "gering bis mittel", "mittel", "mittel bis hoch", "hoch"],
    rose: "Windrose", rose_dir: "Häufigste Richtung", rose_gust: "Stärkste Böe aus", rose_calm: "Windstill", rose_speed: "Windgeschwindigkeit", over: "über",
    rose_angle: "Für diesen Zeitraum braucht der Richtungssensor Grad und state_class: measurement_angle",
    highest: "Höchste", lowest: "Tiefste", sum: "Gesamt", rain_days: ["Regentag", "Regentage"], per_day_max: "Höchste pro Tag",
    reception: "Empfangsrate", packets: "Pakete", crc: "Prüffehler", esp: "Batterie Empfänger",
    advance: "Vorwarnung", alerts: "Amtliche Wetterwarnungen", alert_level: "Stufe", close: "Schließen", warn_battery: "Batterie schwach", warn_data: "Keine Daten seit",
    bolt_sensor: "Blitzsensor", bolt_battery: "Batterie", bolt_count: "Blitze gezählt", level_low: "Schwach", level_ok: "Gut", connected: "Verbunden", no_data: "Keine Daten", receiver: "Empfänger", online: "Online", offline: "Offline", model: "Modell", firmware: "Firmware", received: "Daten empfangen",
  },
  en: {
    main: "Weather", forecast: "Forecast", rooms: "Rooms", next24: "Next 24 hours", rain_sum: "Rain", rain_chance: "Rain up to", rain_from: "from", rain_until: "until", rain_all: "for 24 hours", rain_none: "No rain for 24 hours", frost: "Frost from", feels: "feels like", fc_loading: "Loading forecast…", fc_none: "No forecast from",
    air: "Air", history: "History", updated: "Updated",
    wind: "Wind", gust: "Gusts", direction: "Wind direction", bft: "Wind force (Bft)", rain: "Rain today", rain24: "Rain 24 h", today: "Today", east: "E",
    humidity: "Humidity", hum_both: "Humidity with absolute humidity", abs: "Absolute humidity", dew: "Dew point",
    in_temp: "Indoor", in_hum: "Indoor humidity", in_both: "Indoor humidity with absolute humidity", wind_both: "Wind with gusts", pressure_both: "Pressure with trend", airing: "Airing", air_helps: "Helps", air_closed: "Keep closed", air_little: "Little effect", air_in: "inside", air_out: "outside", in_abs: "Indoor abs. humidity", iaq: "Air quality",
    co2: "CO₂ equivalent", voc: "VOC equivalent", temp: "Temperature", scale: "IAQ index",
    last24: "24 h", last7: "7 days", last30: "30 days", last365: "1 year", per_day: "Rain per day", per_month: "Rain per month", this_month: "This month", max: "max", min: "min", pressure: "Pressure", loading: "Loading history…", nodata: "No data",
    select_weather: "Please select a weather entity", nopressure: "Neither a pressure sensor nor a weather entity selected", to_dark: "Dark design", to_light: "Light design",
    station: "Station", uv: "UV index", uv_level: ["Low", "Moderate", "High", "Very high", "Extreme"],
    lux: "Brightness", solar: "Solar radiation", rate: "Rain per hour", week: "Rain this week", month: "Rain this month", year: "Rain this year", total: "Total rain",
    battery: "Station battery", storage: "Solar storage", signal: "Signal strength", last: "Last packet",
    overview: "Overview", sun: "Sun", temp_max: "Highest today", temp_min: "Lowest today", sun_max: "Highest today", change3: "Change in 3 h", change24: "Change in 24 h",
    sunshine: "Sunshine today", sun_hours: "Sunshine", records: "Records", since: "Since", this_year: "This year", new: "new",
    review: "Review", rv_rain: "Rain · rainy days", rv_open: "Tap a month for its details", rv_all: "All years", rv_open_year: "Tap a year for its details", rv_same: "Compare", rv_open_same: "Tap a year to open this month", rv_range: "Lowest · mean · highest", rv_high: "Highest", rv_low: "Lowest", rv_mean: "Mean", rv_wettest: "Wettest day", rv_dry: "Dry", rv_row: "in a row", rv_gust: "Strongest gust", rv_frost: "Frost days", rv_ice: "# of them ice days", rv_summer: "Summer days", rv_hot: "# of them hot", rv_tropic: "Tropical nights", rv_sun: "Hours of sunshine", rv_storm: "Storm days",
    rv_days: ["# day", "# days"], rv_wet: ["# rainy day", "# rainy days"], rv_strikes: ["# strike", "# strikes"], rv_warmer: "# warmer", rv_colder: "# colder", rv_equal: "just as warm", rv_more: "# more rain", rv_less: "# less rain", rv_than: "than", rv_from: "Data from", rv_chart: "Lowest to highest temperature and rain per day", rv_none: "No statistics yet",
    sky: "Sky", sky_rise: "Rise", sky_set: "Set", sky_top: "Highest point", sky_length: "Day length", sky_longer: "longer than yesterday", sky_shorter: "shorter than yesterday", sky_same: "as yesterday", sky_lit: "lit", sky_new: "Next new moon", sky_full: "Next full moon",
    lightning: "Lightning", storm: "Storm", storm_last: "Last strike", storm_time: "Time", storm_today: "Strikes today", storm_near: "Nearest today", storm_distance: "Distance", storm_hours: "Strikes per hour", storm_days: "Strikes per day", storm_months: "Strikes per month", storm_none: "No strikes in this time", storm_closer: "Coming closer", storm_away: "Moving away", storm_hour: "Last hour", storm_quiet: "No thunderstorm", storm_lost: "Lightning sensor not available", ago: "# min ago", just_now: "just now",
    sky_place: "No location is set in Home Assistant", moon_names: ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"],
    warmest: "Highest temperature", coldest: "Lowest temperature", strongest: "Strongest gust", wettest: "Wettest day", high_pressure: "Highest pressure", low_pressure: "Lowest pressure",
    events: "Coming up", event: "Event", event_today: "today", all_day: "all day",
    pollen: "Pollen", pollen_today: "Pollen today", pollen_all: "all", tomorrow: "tomorrow", day_tomorrow: "Tomorrow", gusty: "Gusty",
    pollen_level: ["none", "none to low", "low", "low to medium", "medium", "medium to high", "high"],
    rose: "Wind rose", rose_dir: "Most frequent direction", rose_gust: "Strongest gust from", rose_calm: "Calm", rose_speed: "Wind speed", over: "over",
    rose_angle: "For this period, the direction sensor needs degrees and state_class: measurement_angle",
    highest: "Highest", lowest: "Lowest", sum: "Total", rain_days: ["rainy day", "rainy days"], per_day_max: "Highest per day",
    reception: "Reception rate", packets: "Packets", crc: "Checksum errors", esp: "Receiver battery",
    advance: "Early warning", alerts: "Official weather warnings", alert_level: "Level", close: "Close", warn_battery: "Battery low", warn_data: "No data for",
    bolt_sensor: "Lightning sensor", bolt_battery: "Battery", bolt_count: "Strikes counted", level_low: "Low", level_ok: "Good", connected: "Connected", no_data: "No data", receiver: "Receiver", online: "Online", offline: "Offline", model: "Model", firmware: "Firmware", received: "Data received",
  },
};

// Colour of the outdoor temperature (option colored_temperature): [°C, r, g, b], mixed in between
const TEMP_COLORS = [[-15, 106, 160, 255], [0, 150, 203, 255], [14, 255, 255, 255], [25, 255, 200, 110], [35, 255, 122, 69]];
const TEMP_COLORS_LIGHT = [[-15, 36, 78, 200], [0, 31, 111, 196], [14, 20, 32, 43], [25, 168, 92, 8], [35, 200, 50, 10]];
function tempColor(t, light) {
  const c = light ? TEMP_COLORS_LIGHT : TEMP_COLORS, i = Math.max(1, c.findIndex((s) => t <= s[0]) < 0 ? c.length - 1 : c.findIndex((s) => t <= s[0]));
  const f = Math.min(1, Math.max(0, (t - c[i - 1][0]) / (c[i][0] - c[i - 1][0])));
  return `rgb(${[1, 2, 3].map((k) => Math.round(c[i - 1][k] + f * (c[i][k] - c[i - 1][k]))).join(",")})`;
}

// 16-point compass; German "O" (Ost) is accepted as well as "E"
const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
/** Degrees of a wind direction in degrees or as compass text, else null. */
function bearing(state) {
  const text = String(state).trim().toUpperCase(), i = COMPASS.indexOf(text.replace(/O/g, "E"));
  if (i >= 0) return i * 22.5;
  const angle = /^-?\d+(\.\d+)?$/.test(text) ? Number(text) % 360 : null;
  return angle < 0 ? angle + 360 : angle;
}
/** Mean of directions: 350 and 10 degrees are 0, not 180. */
function meanBearing(list) {
  const sum = (f) => list.reduce((a, v) => a + f((v * Math.PI) / 180), 0);
  return ((Math.atan2(sum(Math.sin), sum(Math.cos)) * 180) / Math.PI + 360) % 360;
}
// Wind rose: limits of the three speeds in the unit of the sensor, about 5 and 10 km/h; twice or four times as much where it is windy
const ROSE_STEPS = { "m/s": [1.5, 3], mph: [3, 6], kn: [3, 5] }, ROSE_COLORS = ["var(--blue)", "var(--sun)", "var(--orange)"];

// Same class limits as iaq_text() in the ESPHome firmware
const iaqColor = (v) => (v <= 100 ? "#0aac23" : v <= 150 ? "#fbb315" : v <= 200 ? "#f18a59" : "#dc3c3d");
const IAQ_MAX = 350;

// WHO classes of the (rounded) UV index: 0-2, 3-5, 6-7, 8-10, 11+
const UV_COLORS = ["#0aac23", "#fbb315", "#f18a59", "#dc3c3d", "#a65fd6"];
const UV_MAX = 12;
const uvLevel = (v) => [3, 6, 8, 11].filter((min) => Math.round(v) >= min).length;

/** Minutes after midnight of "22:00" or "22:00:00"; null = not set, NaN = not a time. */
function minuteOfDay(time) {
  if (time == null || time === "") return null;
  // YAML can read 22:00 without quotes as a number: 1320 minutes, 22:00:00 as 79200 seconds
  if (typeof time === "number") return time >= 0 && time < 86400 ? Math.floor(time < 1440 ? time : time / 60) : NaN;
  const [, h, m] = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(String(time).trim()) || [];
  return h < 24 && m < 60 ? h * 60 + Number(m) : NaN;
}

const BLUE = "var(--blue)", ORANGE = "var(--orange)"; // different in the dark and the light design
// Symbols of lights, TV and music in a room, on the Rooms page and in the card for all rooms
const SIGN_STYLE = `.root svg.sign_light.sign_light { color: var(--sun); fill: currentColor; fill-opacity: .25; } .root svg.sign_tv.sign_tv, .root svg.sign_music.sign_music { color: ${BLUE}; }
  .signs svg.many { overflow: visible; margin-right: .65em; } .signs text { font-size: 14px; stroke: none; fill: currentColor; fill-opacity: 1; }`;
const CHARTS = [
  // "long": highest and lowest value of each day, for 30 days and 1 year
  { id: "temp", series: [{ key: "temperature", color: BLUE }], digits: 1, minSpan: 4, long: [
    { key: "temperature_max", unit: "temperature", color: ORANGE, label: "max" }, { key: "temperature_min", unit: "temperature", color: BLUE, label: "min" }] },
  { id: "wind", series: [{ key: "wind", color: BLUE, label: "wind" }, { key: "gust", color: ORANGE, label: "gust", agg: "max" }],
    digits: 1, zero: true, minSpan: 10 },
  { id: "rain", series: [{ key: "rain", color: BLUE, agg: "last" }], digits: 1, zero: true, minSpan: 2, bars: true },
  // Not in the 24-hour view, which shows the forecast in this place
  { id: "pressure", series: [{ key: "pressure", color: BLUE }], digits: 1, minSpan: 8, week: true },
  // Below the forecast in the 24-hour view: the pressure at sea level that the forecast uses, see _dataOf()
  { id: "barometer", series: [{ key: "sealevel", color: BLUE }], digits: 1, minSpan: 8, inside: true },
  // Only on its own subpage. The sensor is chosen in _seriesOf()
  { id: "sun", series: [], digits: 0, zero: true, minSpan: 100, area: true, own: true },
  // In its place after a tap on the sunshine today: hours per day or month, see _fetchSun()
  { id: "sunshine", series: [{ key: "sunshine", color: "var(--sun)" }], digits: 1, zero: true, minSpan: 2, bars: true, own: true, calc: true },
];
const GUSTY = 18; // km/h: gusts that exceed the wind by this much (5 m/s) count as gusty
// Pollen: plants of the DWD in German and English, and levels that other integrations report as a word
const PLANTS = [["Hasel", "Hazel"], ["Erle", "Alder"], ["Esche", "Ash"], ["Birke", "Birch"], ["Gräser", "Grasses"], ["Roggen", "Rye"], ["Beifuß", "Mugwort"], ["Ambrosia", "Ragweed"]];
const POLLEN_WORDS = { none: 0, keine: 0, "very low": 0.5, "sehr gering": 0.5, low: 1, gering: 1, niedrig: 1, moderate: 2, medium: 2, mittel: 2, "mäßig": 2, high: 3, hoch: 3, "very high": 3, "sehr hoch": 3 };
const POLLEN_LINE = 2; // from this level on, medium, there is a line on the Weather page
const MAX_PLANTS = 4; // on the Air page; a tap shows all
// Subpages of the History page: text key, chart, the sensors of which one is needed, and the values at the top (key, label, decimals)
const TOPICS = {
  temperature: { label: "temp", chart: "temp", needs: ["temperature"], values: [["temperature", "temp", 1], ["temperature_max", "temp_max", 1], ["temperature_min", "temp_min", 1], ["humidity", "humidity", 0], ["dew_point", "dew", 1]] },
  wind: { label: "wind", chart: "wind", needs: ["wind", "gust"], values: [["wind", "wind", 1], ["gust", "gust", 1], ["gust_max", "strongest", 1], ["wind_direction", "direction"], ["beaufort", "bft"]] },
  rain: { label: "rain_sum", chart: "rain", needs: ["rain", "rain_total"], values: [["rain", "rain", 1], ["rain_rate", "rate", 1], ["rain_week", "week", 1], ["rain_month", "month", 1], ["rain_year", "year", 1]] },
  lightning: { label: "storm", option: "lightning_page", needs: LIGHTNING, values: [] }, // its own chart
  sun: { label: "sun", chart: "sun", needs: ["solar_radiation", "illuminance"], values: [["illuminance", "lux", 0], ["solar_radiation", "solar", 0], ["sun_max", "sun_max", 0], ["uv_index", "uv", 0]] },
  sky: { label: "sky", option: "sky_page", values: [] }, // calculated, needs no sensor
  pressure: { label: "pressure", chart: "pressure", needs: ["pressure"], values: [["pressure", "pressure", 1], ["change3", "change3", 1], ["change24", "change24", 1]] },
  records: { label: "records", option: "records", needs: ["temperature", "wind", "gust", "rain", "rain_total", "pressure"], values: [] }, // a list in place of a chart
};
TOPICS.review = { label: "review", option: "review_page", needs: ["temperature", "wind", "gust", "rain", "rain_total"], values: [] }; // months and years
// Colours of the temperature in the review: [°C, r, g, b], mixed in between
const REVIEW_COLORS = [[-10, 90, 125, 235], [0, 90, 170, 235], [8, 110, 185, 170], [16, 235, 185, 80], [30, 230, 95, 45]];
function reviewColor(t) {
  const c = REVIEW_COLORS, i = t >= 30 ? 4 : Math.max(1, c.findIndex((x) => t <= x[0])), k = Math.min(1, Math.max(0, (t - c[i - 1][0]) / (c[i][0] - c[i - 1][0])));
  return `rgb(${[1, 2, 3].map((n) => Math.round(c[i - 1][n] + k * (c[i][n] - c[i - 1][n]))).join(",")})`;
}
// Records: text key, value, 1 = highest or -1 = lowest
const RECORDS = [["warmest", "temperature", 1], ["coldest", "temperature", -1], ["strongest", "gust", 1], ["wettest", "rain", 1], ["high_pressure", "pressure", 1], ["low_pressure", "pressure", -1]];
// Subpage with the chart of a value; humidity, UV index and others have none there and keep opening their details
const TOPIC_OF = { temperature: "temperature", apparent_temperature: "temperature", temperature_max: "temperature", temperature_min: "temperature", wind: "wind", gust: "wind", wind_direction: "wind", beaufort: "wind",
  rain: "rain", rain_24h: "rain", rain_rate: "rain", rain_week: "rain", rain_month: "rain", rain_year: "rain", rain_total: "rain", illuminance: "sun", solar_radiation: "sun", pressure: "pressure" };
// Words in the units of the receiver, German and English
const UNIT_WORDS = [["Pakete", "packets"], ["Fehler", "errors"]];
const HOURS = 24, BUCKETS = 144; // 10-minute buckets
const HOUR = 3600000, DAY = 24 * HOUR, WEEK_DAYS = 7;
const RANGES = { day: "last24", week: "last7", month: "last30", year: "last365" }; // with their text keys

const cell = (key, label, digits, cls = "") =>
  `<div class="cell ${cls}" data-more="${key}"><div class="label" data-t="${label}"></div>
   <div class="value"><span data-v="${key}" data-d="${digits}"></span><span class="unit" data-u="${key}"></span></div></div>`;

const scale = (id, colors) =>
  `<div class="cscale">${colors.map(([size, color]) => `<i style="flex:${size};background:${color}"></i>`).join("")}<b id="${id}"></b></div>`;

// Symbols beside the labels, by text key: lines in a 24 x 24 field
const HOUSE = "M3 11l9-7 9 7M5.5 9.5V20.5h13V9.5", BATTERY = "M3 7.5h15v9H3zM21 10.5v3", WINDOW = "M5 3.5h14v17H5zM5 3.5l7.500 3.500v17L5 20.500";
const RAIN = "M7 13.5a4 4 0 0 1 .5-7.9A5.5 5.5 0 0 1 18 7a3.3 3.3 0 0 1-.5 6.5zM8 17l-1.2 3.5M12.7 17l-1.2 3.5M17.4 17l-1.2 3.5";
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
// Condition of the weather entity -> weather image [day, night]
const CONDITION_IMAGES = {
  sunny: ["sunny", "clear-night"], "clear-night": ["sunny", "clear-night"], partlycloudy: ["partly-cloudy", "partly-cloudy-night"],
  cloudy: ["cloudy", "cloudy-night"], fog: ["fog", "fog"], rainy: ["rain", "rain"], pouring: ["rain", "rain"], hail: ["sleet", "sleet"],
  snowy: ["snow", "snow"], "snowy-rainy": ["sleet", "sleet"], lightning: ["thunderstorm", "thunderstorm"], "lightning-rainy": ["thunderstorm", "thunderstorm"],
  windy: ["windy", "windy"], "windy-variant": ["windy", "windy"], exceptional: ["haze", "haze"],
};
// Weather images with the sun in the place where the sunbeams start. Not "thunderstorm-day": its sun is hidden behind the storm
const SUN_IMAGES = ["sunny", "fair", "partly-cloudy"];
const CONDITION_TEXT = { // [en, de]
  sunny: ["Sunny", "Sonnig"], "clear-night": ["Clear night", "Klare Nacht"], partlycloudy: ["Partly cloudy", "Teilweise bewölkt"], cloudy: ["Cloudy", "Bewölkt"],
  fog: ["Fog", "Nebel"], rainy: ["Rainy", "Regnerisch"], pouring: ["Pouring rain", "Starkregen"], hail: ["Hail", "Hagel"], snowy: ["Snowy", "Schnee"],
  "snowy-rainy": ["Sleet", "Schneeregen"], lightning: ["Thunderstorm", "Gewitter"], "lightning-rainy": ["Thunderstorm with rain", "Gewitter mit Regen"],
  windy: ["Windy", "Windig"], "windy-variant": ["Windy, cloudy", "Windig, bewölkt"], exceptional: ["Exceptional", "Außergewöhnlich"],
};
const FORECAST_DAYS = 7;
const NAV_ICONS = {
  rooms: "M3 11l9-7 9 7M5.5 9.500V20.500h13V9.500M10 20.500v-6h4v6",
  forecast: "M4 5.5h16v15H4zM4 10h16M8 3v4M16 3v4M7.5 13.5h.1M12 13.5h.1M16.5 13.5h.1M7.5 17h.1M12 17h.1",
  main: "M11 2.5v2M4.6 5.2l1.4 1.4M2 11.7h2M17.4 5.2L16 6.6M6.9 13.6a4.5 4.5 0 1 1 8-3.9M9.3 20.5a3.8 3.8 0 0 1 .2-7.6 5 5 0 0 1 9.4 1.2 3.2 3.2 0 0 1-.4 6.4z",
  air: "M6 17.5C3.5 9.5 9.5 4 20 4c0 11-6 16.5-14 13.5zM3.5 21c2-5 5.5-8.7 10-11",
  history: "M3.5 3.5v17h17M7 15.5l4-5 3.5 3L20 6.5",
  station: "M12 12v9M8.8 15.2a4.5 4.5 0 0 1 0-6.4M15.2 8.8a4.5 4.5 0 0 1 0 6.4M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8",
};
const THERMOMETER = "M9.500 13.700V5.500a2.500 2.500 0 0 1 5 0v8.200a4.300 4.300 0 1 1-5 0zM12 9v8";
const LABEL_ICONS = {
  airing: "M4 3h16v18H4zM4 3l9 3v18l-9-3M10.500 14v2",
  pollen: "M12 9.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5M12 9.500C8.500 6.500 9.500 3 12 3s3.500 3.500 0 6.500M14.500 12c3-3.500 6.500-2.500 6.500 0s-3.500 3.500-6.500 0M12 14.500c3.500 3 2.500 6.500 0 6.500s-3.500-3.500 0-6.500M9.500 12C6.500 15.500 3 14.500 3 12s3.500-3.500 6.500 0",
  temp: THERMOMETER, temp_max: THERMOMETER, temp_min: THERMOMETER,
  wind: "M3 9h10.5a2.8 2.8 0 1 0-2.8-2.8M3 13.5h14.5a2.8 2.8 0 1 1-2.8 2.8M3 18h7",
  gust: "M2 7.5h9.5A2.5 2.5 0 1 0 9 5M2 12h16.5A2.7 2.7 0 1 0 15.8 9.3M2 16.5h10.5A2.5 2.5 0 1 1 10 19",
  direction: `${circle(12, 12, 9)}M12 6.5l3.2 10-3.2-2.3-3.2 2.3z`,
  bft: "M5 3v18.5M5 4l14.5 3v4.5L5 14.500",
  rain: RAIN, rain24: RAIN, rate: RAIN, week: RAIN, month: RAIN, year: RAIN,
  total: "M7 3.500v15a2.500 2.500 0 0 0 2.500 2.500h5a2.500 2.500 0 0 0 2.500-2.500v-15M7 13h10M13.500 6.500h3.500M13.500 9.700h3.500",
  humidity: "M12 3c4.2 5 6.300 8 6.300 11.200a6.300 6.300 0 0 1-12.600 0C5.700 11 7.800 8 12 3z",
  abs: "M9 4c3.400 4.200 5 6.700 5 9.200a5 5 0 0 1-10 0C4 10.700 5.600 8.200 9 4zM18 12.500c1.800 2.300 2.700 3.700 2.700 5a2.700 2.700 0 0 1-5.400 0c0-1.300.9-2.700 2.700-5z",
  dew: "M12 2.500c3.200 4 4.800 6.300 4.800 8.700a4.800 4.800 0 0 1-9.600 0c0-2.400 1.600-4.700 4.800-8.700zM3 20.500h18",
  in_temp: `${HOUSE}M12 10v4.500${circle(12, 16, 1.5)}`,
  in_hum: `${HOUSE}M12 10c1.900 2.300 2.800 3.700 2.800 4.900a2.800 2.800 0 0 1-5.600 0c0-1.200.9-2.600 2.800-4.900z`,
  in_abs: `${HOUSE}M9 12.500h6M9 16.500h6`,
  uv: `${circle(12, 12, 4)}M12 2v2.700M12 19.300V22M2 12h2.700M19.300 12H22M4.900 4.900l1.900 1.900M17.200 17.200l1.900 1.900M4.900 19.100l1.900-1.900M17.200 6.800l1.900-1.900`,
  iaq: "M6 17.500C3.500 9.500 9.500 4 20 4c0 11-6 16.500-14 13.500zM3.500 21c2-5 5.500-8.700 10-11",
  co2: `${circle(12, 12, 3.5)}${circle(3.8, 12, 2)}${circle(20.2, 12, 2)}M5.800 12h2.700M15.500 12h2.700`,
  voc: "M8.500 3h7M10 3v6L4.800 18.700A1.500 1.500 0 0 0 6.200 21h11.600a1.500 1.500 0 0 0 1.400-2.300L14 9V3M7.500 15h9",
  lux: "M9 17a6.500 6.500 0 1 1 6 0v1.500H9zM10 21.500h4",
  sunshine: `${circle(12, 12, 4.5)}M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19`,
  strongest: "M2 7.5h9.5A2.5 2.5 0 1 0 9 5M2 12h16.5A2.7 2.7 0 1 0 15.8 9.3M2 16.5h10.5A2.5 2.5 0 1 1 10 19",
  sun_max: "M6 5h12l3.500 13.500h-19zM12 5v13.500M4.300 11.700h15.400",
  solar: "M6 5h12l3.500 13.500h-19zM12 5v13.500M4.300 11.700h15.400",
  battery: BATTERY, esp: BATTERY, storage: `${BATTERY}M11.500 8.700l-3 3.500h4l-3 3.300`,
  signal: "M4.500 20v-3M9.500 20v-7M14.500 20V9M19.500 20V4.500",
  last: `${circle(12, 12, 9)}M12 6.500V12l3.700 2.200`,
  reception: "M12 12v9M8.800 15.200a4.500 4.500 0 0 1 0-6.400M15.200 8.800a4.500 4.500 0 0 1 0 6.400M5.600 18.400a9 9 0 0 1 0-12.800M18.400 5.600a9 9 0 0 1 0 12.800",
  pressure: `${circle(12, 12, 9)}M12 12l4-4.5M6.5 14.5h.1M8 8h.1M17.4 14.5h.1`,
  change3: "M3 17l6-6 4 4 8-8.500M15.500 6.500H21V12", change24: "M3 17l6-6 4 4 8-8.500M15.500 6.500H21V12",
  packets: "M4 7.500l8-4 8 4v9l-8 4-8-4zM4 7.500l8 4 8-4M12 11.500v9",
  crc: "M12 3.500L2.500 20h19zM12 9.500v5M12 17v.4",
};

// Station page: sensors of the receiver and of the station, to find their devices in Home Assistant
const RECEIVER_SENSORS = ["receiver_battery", "reception_rate", "packets", "crc_errors", "last_packet", "signal"], STATION_SENSORS = ["battery", "solar_storage", "station_firmware"];
// Lightning sensor on the Station page: one of these is enough for its block
const BOLT_SENSORS = ["lightning_status", "lightning_battery", "lightning_packet"], NO_VALUE = ["unknown", "unavailable", ""];
const BATTERY_IS_LOW = /niedrig|schwach|schlecht|leer|kritisch|low|weak|bad|empty|critical/i;
// Symbols of the lines, with "label_icons"
const SITE_ICONS = {
  model: `M3.500 11.500v-7a1 1 0 0 1 1-1h7l9 9-8 8zM8 8v.1`, firmware: "M7 7h10v10H7zM10 7V3.500M14 7V3.500M10 20.500V17M14 20.500V17M3.500 10H7M3.500 14H7M17 10h3.500M17 14h3.500",
  received: LABEL_ICONS.last, bolt_battery: LABEL_ICONS.battery, bolt_count: "M13 3L5.500 13.500h5.500L10 21l7.500-10.500H12z",
};
// Drawn station and receiver, in place of an own picture; classes on ".site" change the waves and show an empty battery
const STATION_PICTURE = (() => {
  const low = (cls, x, y) => `<g class="${cls}" transform="translate(${x} ${y})"><rect width="36" height="19" rx="4" fill="none" stroke="#dc3c3d" stroke-width="3"/><path d="M41 6v7" stroke="#dc3c3d" stroke-width="4" stroke-linecap="round"/><rect x="5" y="5" width="6" height="9" fill="#dc3c3d"/></g>`;
  return `<svg class="drawn" viewBox="30 12 446 284" aria-hidden="true">
    <g transform="translate(20 -26)"><path d="M142 262h16v60h-16z" fill="#666e78"/><rect x="132" y="250" width="36" height="22" rx="4" fill="#858c95"/>
      <g stroke="#929ba6"><path d="M88 58v20a62 13 0 0 0 124 0V58z" fill="#cdd3da"/><ellipse cx="150" cy="58" rx="62" ry="13" fill="#eef1f4"/></g>
      <path d="M98 88h7v30h-7zM146 91h8v31h-8zM195 88h7v30h-7z" fill="#9aa2ac"/>
      <g stroke="#929ba6"><path d="M88 118v52a62 13 0 0 0 124 0v-52z" fill="#d5dae0"/><ellipse cx="150" cy="118" rx="62" ry="13" fill="#e3e7ec"/></g>
      <path d="M112 137q38 9 76 0v32q-38 9-76 0z" fill="#17324f" stroke="#8d96a1"/><path d="M137 141v32M163 141v32M112 153q38 9 76 0" fill="none" stroke="#44688e"/>
      <g fill="#dfe3e8" stroke="#929ba6"><path d="M92 186h116l-7 13H99z"/><path d="M92 202h116l-7 13H99z"/><path d="M92 218h116l-7 13H99z"/><path d="M98 234h104l-9 15h-86z"/></g></g>
    <g class="waves" fill="none" stroke-width="5" stroke-linecap="round"><path d="M264 98a34 34 0 0 1 0 44"/><path d="M284 84a56 56 0 0 1 0 72"/><path d="M304 70a78 78 0 0 1 0 100"/></g>
    <g class="wh57"><path d="M276 240h10v56h-10z" fill="#666e78"/><g stroke="#929ba6"><path d="M257 202v34q0 7 7 7h34q7 0 7-7v-34z" fill="#d5dae0"/><path d="M257 204c0-33 48-33 48 0z" fill="#e3e7ec"/></g>
      <path d="M284 200l-13 21h9l-3 15 14-21h-9z" fill="#f0b323"/><g class="waves57" fill="none" stroke-width="4" stroke-linecap="round"><path d="M315 206a16 16 0 0 1 0 20"/><path d="M326 198a30 30 0 0 1 0 36"/></g></g>
    <path d="M434 180v-64" stroke="#858c95" stroke-width="5" stroke-linecap="round"/><rect x="356" y="180" width="92" height="60" rx="7" fill="#2b3036" stroke="#858c95"/><rect x="367" y="192" width="52" height="27" rx="3" fill="#0d2136"/>
    <path class="bars" d="M376 213v-5M384 213v-9M392 213v-13M400 213v-17" stroke="#6aabf1" stroke-width="4"/><circle class="led" cx="435" cy="199" r="3.5"/><path d="M336 241h132" stroke="#666e78" stroke-width="3"/>
    ${low("low1", 56, 200)}${low("low2", 366, 144)}</svg>`;
})();
// Station page: value with a symbol in front
const symbolCell = (key, label, digits, symbol) => cell(key, label, digits, "with_symbol")
  .replace(`<div class="value">`, `<div class="value"><svg class="symbol" data-symbol="${symbol}" data-key="${key}" viewBox="0 0 44 26"></svg>`);

// Fields for the weather page: text key and decimals, some with a symbol. Named like the sensors
const FIELDS = {
  wind: ["wind", 1], gust: ["gust", 1], wind_direction: ["direction"], beaufort: ["bft"],
  rain: ["rain", 1], humidity: ["humidity", 0], absolute_humidity: ["abs", 1], dew_point: ["dew", 1],
  indoor_temperature: ["in_temp", 1], indoor_humidity: ["in_hum", 0], uv_index: ["uv"], iaq: ["iaq"],
  indoor_absolute_humidity: ["in_abs", 1], co2: ["co2", 0], voc: ["voc", 2], pressure: ["pressure", 1],
  illuminance: ["lux", 0], solar_radiation: ["solar", 0], rain_24h: ["rain24", 1], rain_rate: ["rate", 1], rain_week: ["week", 1], rain_month: ["month", 1],
  rain_year: ["year", 1], rain_total: ["total", 1], battery: ["battery", 2, "battery"], solar_storage: ["storage", 1],
  signal: ["signal", 0, "signal"], last_packet: ["last", 0], reception_rate: ["reception", 0], packets: ["packets", 0],
  crc_errors: ["crc", 0], receiver_battery: ["esp", 2, "battery"], humidity_with_absolute: ["hum_both", 0], indoor_humidity_with_absolute: ["in_both", 0],
  wind_with_gusts: ["wind_both", 1], pressure_with_trend: ["pressure_both"], airing: ["airing"], pollen: ["pollen"],
};
const DEFAULT_FIELDS = Object.keys(FIELDS).slice(0, 12), MAX_FIELDS = 12;
/** The standard fields; a sensor for the rain of the last 24 hours takes the place of the rain today. */
const standardFields = (config) => DEFAULT_FIELDS.map((key) => (key === "rain" && ((config && config.entities) || {}).rain_24h ? "rain_24h" : key));
/** An official weather warning at the top of the Weather page and of the small card. */
const ALERT_SIGN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500L22 20.500H2zM12 10v5M12 17.800v.2"/></svg>`;
const ALERT_LINE = `<div class="alert" role="button" hidden>${ALERT_SIGN}<div><b></b><span></span></div><i></i></div>`, ALERT_LIST = `<div class="alerts" hidden></div>`;
const ALERT = ALERT_LINE + ALERT_LIST;
// Calendar: days in the list, and how often the events are fetched anew
const EVENT_DAYS = 14, EVENTS_FRESH = 15 * 60000;
// Waste collection is recognised by the title of the event, and its bin has a colour. The last one is for all other waste
const WASTE = [
  ["paper", /papier(?!e|kram)|altpapier|kartonage|blaue[rn]? tonne|(paper|cardboard)( |-)?(waste|bin|collection|recycling|pick)|^(paper|cardboard)$/i],
  ["organic", /(^|[^\p{L}])bio([^\p{L}]|$|m(ü|ue)ll|abf|tonne|gut)|gr(ü|ue)n(gut|schnitt|abf)|gartenabf|kompost|braune[rn]? tonne|(organic|food|garden|green)( |-)?(waste|bin|collection)|compost/iu],
  ["packaging", /gelbe[rn]? (sack|s(ä|ae)cke|tonne)|wertstoff|verpackung|leichtstoff|(^|[^\p{L}])lvp([^\p{L}]|$)|packaging|(plastic|plastics) ?(waste|bin|collection|recycling)|recycling (bin|collection)|^recycling$/iu],
  ["glass", /altglas|glas(tonne|container|m(ü|ue)ll)|glass ?(waste|bin|collection|recycling)/i],
  ["residual", /restm(ü|ue)ll|rest(abf|tonne)|hausm(ü|ue)ll|m(ü|ue)ll(abfuhr|tonne|$|[^\p{L}])|schwarze[rn]? tonne|(residual|general|household) waste|(waste|garbage|trash|rubbish|refuse) ?(bin|collection|pick|day)|^(garbage|trash|rubbish|refuse|waste)$/iu],
];
const BIN_COLORS = { blue: ["#338ced", "Blue", "Blau"], brown: ["#a8713d", "Brown", "Braun"], grey: ["#8d959c", "Grey", "Grau"], black: ["#23282d", "Black", "Schwarz"], yellow: ["#f5c518", "Yellow", "Gelb"],
  green: ["#3fa34d", "Green", "Grün"], orange: ["#f07f1e", "Orange", "Orange"], red: ["#e53935", "Red", "Rot"] };
const EVENT_SIGN = `<svg class="diary" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.500h16v15H4zM4 10h16M8 3v4M16 3v4"/></svg>`;
const binSign = (color) => `<svg class="bin" viewBox="0 0 24 24" aria-hidden="true"${color === "black" ? ` style="stroke:var(--label)"` : ""}><path fill="${(BIN_COLORS[color] || BIN_COLORS.grey)[0]}" d="M9 2.500h6v2h5v3H4v-3h5zM5.500 9h13l-1.200 12.500H6.700z"/></svg>`;
const isEntity = (key) => /^[a-z_]+\.[a-z0-9_]+$/.test(key);
const BESIDE = (key) => `<div class="beside" data-beside="${key}" hidden><b></b><small></small></div>`; // a second value, smaller beside the first, see _updatePairs()
const PRESSURE_STEADY = 0.5, PRESSURE_DROP = 3; // hPa in 3 hours: less is steady; falling by this much is fast, the trend is orange
const SPECIAL_FIELDS = {
  pressure_with_trend: `<div class="cell" data-more="pressure"><div class="label" data-t="pressure"></div><div class="value"><span id="hpa"></span><span class="unit"></span>${BESIDE("trend")}</div></div>`,
  airing: `<div class="cell" data-goto="air"><div class="label" data-t="airing"></div><div class="value iaq airtip"><svg viewBox="0 0 24 27" aria-hidden="true"><path/></svg><span class="quality"><b></b><small></small></span></div></div>`,
  pollen: `<div class="cell" data-pollen="line" role="button"><div class="label" data-t="pollen"></div><div class="value"><div class="topplants"></div></div></div>`,
  wind_direction: `<div class="cell" data-more="wind_direction">
      <svg class="compass" viewBox="-54 -54 108 108"><circle r="40"/><text y="-34">N</text><text y="46">S</text><text x="40" y="6" data-t="east"></text>
        <text x="-40" y="6">W</text><path id="needle" d="M0,-26 L-9,-46 L0,-41 L9,-46 Z"/><text class="name" id="dirname" y="8"></text></svg>
      <div class="label plain" data-t="direction"></div>
      <div class="value dir plain"><span id="dir"></span>
        <svg id="arrow" viewBox="-12 -12 24 24"><path d="M0,-11 L7,9 L0,5 L-7,9 Z"/></svg></div></div>`,
  beaufort: `<div class="cell" data-more="beaufort"><div class="label" data-t="bft"></div>
      <div class="value iaq"><span data-v="beaufort" data-d="0"></span><span class="quality" data-text="beaufort_text"></span></div></div>`,
  uv_index: `<div class="cell" data-more="uv_index"><div class="label" data-t="uv"></div>
      <div class="value iaq"><span data-v="uv_index" data-d="0"></span><span class="quality"><b class="dot" id="uvdot"></b><span id="uvtext"></span></span></div>
      ${scale("uvmark", [[2.5, UV_COLORS[0]], [3, UV_COLORS[1]], [2, UV_COLORS[2]], [3, UV_COLORS[3]], [1.5, UV_COLORS[4]]])}</div>`,
  iaq: `<div class="cell" data-goto="air"><div class="label" data-t="iaq"></div>
      <div class="value iaq"><span data-v="iaq" data-d="0"></span><span class="quality"><b class="dot iaqdot"></b><span data-text="air_quality"></span></span></div>
      ${scale("iaqmark", [[100, "#0aac23"], [50, "#fbb315"], [50, "#f18a59"], [150, "#dc3c3d"]])}</div>`,
};
// Weather page: symbols beside the value that follow it, see _updateValueSymbols()
const DROP_SHAPE = "M17 2C24 13 31 20 31 28a14 14 0 0 1-28 0C3 20 10 13 17 2z";
const VALUE_SYMBOLS = {
  // The blades are an image of their own, so that turning them costs the tablet as little as possible
  mill: () => `<svg viewBox="0 0 40 44"><path class="line" d="M20 18v24"/></svg><svg class="blades" viewBox="3 0 34 34">${[0, 120, 240].map((a) => `<path d="M20 17c-3-4-2-10 0-15 2 5 3 11 0 15z" transform="rotate(${a} 20 17)"/>`).join("")}<circle cx="20" cy="17" r="2.5"/></svg>`,
  sock: () => `<svg viewBox="0 0 42 44"><path class="line" d="M5 4v38"/><g class="cloth" stroke="#929ba6" stroke-width=".8"><path d="M7 3l9 1.200v11L7 16.500z" fill="#e76624"/><path d="M16 4.200l8 1.100v8.800l-8 1.100z" fill="#e4e7eb"/><path d="M24 5.300l8 1.100v6.600l-8 1.100z" fill="#e76624"/><path d="M32 6.400l7 1v4.600l-7 1z" fill="#e4e7eb"/></g></svg>`,
  gauge: () => `<svg viewBox="2 0 20 44"><rect class="water" x="6" y="5" width="12" height="34" rx="1.5"/><path class="line" d="M4 3v34a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V3M20 10h-4M20 18h-4M20 26h-4M20 34h-4"/></svg>`,
  drop: (key) => `<svg viewBox="0 0 34 44"><clipPath id="drop_${key}"><path d="${DROP_SHAPE}"/></clipPath><g clip-path="url(#drop_${key})"><rect class="water" y="2" width="34" height="40"/></g><path class="line" d="${DROP_SHAPE}"/></svg>`,
  thermometer: () => `<svg viewBox="0 0 22 44"><circle class="warmth" cx="11" cy="34" r="5"/><rect class="warmth column" x="9.5" y="7" width="3" height="26"/><path class="line" d="M7 28V8a4 4 0 0 1 8 0v20a8 8 0 1 1-8 0z"/></svg>`,
};
const SYMBOL_OF = { wind: "mill", gust: "sock", rain: "gauge", rain_24h: "gauge", humidity: "drop", indoor_humidity: "drop", indoor_temperature: "thermometer" };
const RAIN_FULL = 30, GUST_FULL = 40; // mm and km/h: the rain gauge is full, the windsock is horizontal
const fieldCell = (key) => {
  const [, relative] = /^((?:indoor_)?humidity)_with_absolute$/.exec(key) || [];
  if (relative) return fieldCell(relative).split(`drop_${relative}`).join(`drop_${key}`).replace(/<\/div><\/div>$/, `${BESIDE(relative.replace("humidity", "absolute_humidity"))}</div></div>`);
  if (key === "wind_with_gusts") return fieldCell("wind").replace(/<\/div><\/div>$/, `${BESIDE("gust")}</div></div>`);
  if (SPECIAL_FIELDS[key]) return SPECIAL_FIELDS[key];
  if (!FIELDS[key]) return `<div class="cell own" data-more="${key}" data-own="${key}"><div class="label"></div><div class="value"><span></span><span class="unit"></span></div></div>`;
  const [label, digits, symbol] = FIELDS[key];
  if (SYMBOL_OF[key]) return cell(key, label, digits, "with_moving").replace(`<div class="value">`, `<div class="value"><span class="moving ${SYMBOL_OF[key]}" data-moving="${key}" aria-hidden="true">${VALUE_SYMBOLS[SYMBOL_OF[key]](key)}</span>`);
  return symbol ? symbolCell(key, label, digits, symbol) : cell(key, label, digits);
};
/** Rows with up to four fields, filled evenly: 9 fields are 3 + 3 + 3. */
const fieldRows = (fields) => {
  const n = Math.ceil(fields.length / 4), rows = [];
  for (let i = 0, from = 0; i < n; i++) {
    const count = Math.ceil((fields.length - from) / (n - i));
    rows.push(`<div class="row" style="grid-template-columns:repeat(${count},1fr)">${fields.slice(from, from + count).map(fieldCell).join("")}</div>`);
    from += count;
  }
  return rows.join("");
};

/*
 * Images of the animated background. Each layer is one image that is only shifted by CSS,
 * so the graphics chip does the work and no script runs per frame.
 */
const tile = (w, h, count, draw) => {
  let seed = 7; // fixed pseudo-random numbers: the same picture every time
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const body = Array.from({ length: count }, () => draw(rnd() * w, rnd() * h, rnd())).join("");
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`)}")`;
};
// Night sky: small stars, and a few bright ones with a halo and four rays
const sky = (seed, small, bright) => {
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const color = () => ["#fff", "#fff", "#cfe0ff", "#ffe9cf"][Math.floor(rnd() * 4)];
  const dots = Array.from({ length: small }, () => `<circle cx="${(rnd() * 960).toFixed(0)}" cy="${(rnd() * 540).toFixed(0)}" r="${(0.5 + 0.9 * rnd() ** 2).toFixed(2)}" fill="${color()}" opacity="${(0.35 + 0.6 * rnd()).toFixed(2)}"/>`);
  const big = Array.from({ length: bright }, () => `<g transform="translate(${(rnd() * 960).toFixed(0)} ${(rnd() * 540).toFixed(0)}) scale(${(0.7 + 0.6 * rnd()).toFixed(2)})" fill="${color()}"><circle r="7" opacity=".1"/><circle r="3.500" opacity=".22"/><path d="M0,-9L.8,-.8 9,0 .8,.8 0,9 -.8,.8 -9,0 -.8,-.8Z" opacity=".75"/><circle r="1.700"/></g>`);
  return svgUrl(960, 540, dots.join("") + big.join(""));
};
// Falling rain; a drop near the lower edge continues at the top of the next tile
const drop = (len, width, opacity, color = "#a9c6de") => (x, y, r) => [0, -400].map((dy) =>
  `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${(y + dy).toFixed(1)}" y2="${(y + dy + len * (0.7 + 0.6 * r)).toFixed(1)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`).join("");
/*
 * Raindrops on a window pane. A drop shows the view behind it upside down: dark at the top, bright at the bottom,
 * with a small reflection at the upper left.
 */
const DROP_DEFS = `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#071019" stop-opacity=".95"/><stop offset=".45" stop-color="#2c455c" stop-opacity=".7"/><stop offset="1" stop-color="#c6deef" stop-opacity=".9"/></linearGradient>` +
  `<g id="s"><circle r="10" fill="#a1c0d8" fill-opacity=".55"/><path d="M-9,-3A10,10 0 0 1 9,-3A12,9 0 0 0 -9,-3Z" fill="#071019" fill-opacity=".7"/></g>` +
  ["M0,-11C6,-11 10,-6 10,1C10,7 6,11 0,11C-6,11 -10,7 -10,1C-10,-6 -6,-11 0,-11Z", "M0,-15C4,-14 9,-4 9,4C9,10 5,13 0,13C-5,13 -9,10 -9,4C-9,-4 -4,-14 0,-15Z",
    "M-3,-9C4,-11 12,-7 12,0C12,6 5,8 -1,9C-8,10 -12,5 -11,0C-10,-5 -8,-8 -3,-9Z"].map((d, i) =>
    `<g id="d${i}"><path d="${d}" fill="url(#g)" stroke="#afcce2" stroke-opacity=".35" stroke-width=".9"/><ellipse cx="-3.6" cy="-4.2" rx="1.7" ry="2.8" transform="rotate(20 -3.6 -4.2)" fill="#fff" fill-opacity=".9"/></g>`).join("") + "</defs>";
const svgUrl = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${body}</svg>`)}")`;
const pane = (seed, small, medium, large, trails) => {
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const put = (id, x, y, size) => `<use href="#${id}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${size.toFixed(2)})"/>`;
  const some = (n, id, min, max) => Array.from({ length: n }, () => put(id(), rnd() * 960, rnd() * 540, min + (max - min) * rnd() ** 2)).join("");
  const any = () => `d${Math.floor(rnd() * 3)}`;
  // Tracks that earlier drops have left behind
  const track = () => {
    let x = rnd() * 960, y = 0, d = `M${x.toFixed(0)},0`, beads = "";
    const end = 150 + rnd() * 330;
    while (y < end) { x += (rnd() - 0.5) * 5; y += 14 + rnd() * 16; d += `L${x.toFixed(0)},${y.toFixed(0)}`; if (rnd() > 0.45) beads += put("s", x, y, 0.12 + rnd() * 0.2); }
    return `<path d="${d}" fill="none" stroke="#94b4ce" stroke-opacity=".16" stroke-width="4" stroke-linejoin="round"/>${beads}${put("d1", x, y + 6, 0.65)}`;
  };
  return svgUrl(960, 540, DROP_DEFS + some(small, () => "s", 0.08, 0.28) + Array.from({ length: trails }, track).join("") + some(medium, any, 0.25, 0.5) + some(large, any, 0.55, 0.9));
};
// A drop that runs down, with its wet track above it
const RUNNER = svgUrl(30, 260, DROP_DEFS + `<linearGradient id="t" x2="0" y2="1"><stop stop-color="#94b4ce" stop-opacity="0"/><stop offset="1" stop-color="#94b4ce" stop-opacity=".3"/></linearGradient>` +
  `<path d="M13.5,0L12.5,236H17.5L16.5,0Z" fill="url(#t)"/><use href="#d1" transform="translate(15 242)"/>`);
const flake = (size, opacity, color = "#fff") => (x, y, r) =>
  `<circle cx="${Math.min(394, Math.max(6, x)).toFixed(1)}" cy="${Math.min(394, Math.max(6, y)).toFixed(1)}" r="${(size * (0.6 + 0.8 * r)).toFixed(1)}" fill="${color}" opacity="${opacity}"/>`;
const streak = (color) => (x, y, r) => `<line x1="${(x * 0.6).toFixed(0)}" x2="${(x * 0.6 + 90 + 150 * r).toFixed(0)}" y1="${y.toFixed(0)}" y2="${y.toFixed(0)}" stroke="${color}" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>`;
// Sunbeams of different width, fading out towards the edge
const beams = Array.from({ length: 14 }, (_, i) => {
  const a = (i * Math.PI) / 7, w = [0.05, 0.09, 0.035, 0.07][i % 4], r = 400;
  const p = (angle) => `${(400 + r * Math.cos(angle)).toFixed(0)},${(400 + r * Math.sin(angle)).toFixed(0)}`;
  return `<path d="M400,400L${p(a - w)}L${p(a + w)}Z"/>`;
}).join("");
const BEAMS = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="400" cy="400" r="400"><stop offset=".15" stop-color="#ffc04a" stop-opacity=".26"/><stop offset=".55" stop-color="#ffc04a" stop-opacity=".09"/><stop offset=".95" stop-color="#ffc04a" stop-opacity="0"/></radialGradient><g fill="url(#g)">${beams}</g></svg>`)}")`;
// One band of sunlight, soft at its sides and fading out downwards
const shaft = (color, opacity) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 820" preserveAspectRatio="none"><linearGradient id="a"><stop stop-color="${color}" stop-opacity="0"/><stop offset=".3" stop-color="${color}"/><stop offset=".7" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop offset=".15" stop-color="#fff"/><stop offset=".92"/></linearGradient><mask id="m"><path d="M0,0H100V820H0Z" fill="url(#b)"/></mask><path d="M0,0H100V820H0Z" fill="url(#a)" opacity="${opacity}" mask="url(#m)"/></svg>`)}")`;
const TILES = {
  sky1: sky(5, 130, 0), sky2: sky(17, 50, 5), sky3: sky(29, 40, 5), sky4: sky(41, 30, 4),
  fall1: tile(400, 400, 16, drop(34, 1.8, 0.5)), fall2: tile(400, 400, 26, drop(24, 1.4, 0.42)), fall3: tile(400, 400, 38, drop(16, 1.1, 0.34)),
  glass1: pane(11, 70, 16, 5, 0), glass2: pane(23, 560, 110, 16, 5), glass3: pane(37, 560, 140, 20, 5),
  snow1: tile(400, 400, 14, flake(4, 0.7)), snow2: tile(400, 400, 26, flake(2.5, 0.5)),
  wind: tile(600, 400, 9, streak("#cfe0f0")),
  // The same for the light design
  fall1l: tile(400, 400, 16, drop(34, 1.8, 0.6, "#4f7ea3")), fall2l: tile(400, 400, 26, drop(24, 1.4, 0.5, "#4f7ea3")), fall3l: tile(400, 400, 38, drop(16, 1.1, 0.42, "#4f7ea3")),
  snow1l: tile(400, 400, 14, flake(4, 0.75, "#9db3c6")), snow2l: tile(400, 400, 26, flake(2.5, 0.6, "#9db3c6")),
  windl: tile(600, 400, 9, streak("#6f8ca5")),
};

// Soft clouds that drift by: [top, width, height in em, seconds for one passage, opacity, start of the passage, only with an overcast sky]
const CLOUDS = (() => {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, n = (v) => v.toFixed(1);
  const puff = (rx, ry, x, y, a) => `radial-gradient(ellipse ${n(rx)}% ${n(ry)}% at ${n(x)}% ${n(y)}%,rgba(var(--puff),${a.toFixed(3)}),rgba(var(--puff),${(a * 0.66).toFixed(3)}) 48%,rgba(var(--puff),0))`;
  return [[3, 60, 26, 150, 0.1, 0.5], [-4, 46, 22, 110, 0.17, 0.1], [12, 52, 22, 120, 0.13, 0.62], [24, 58, 24, 140, 0.09, 0.3, 1], [-6, 58, 26, 130, 0.15, 0.8, 1], [6, 40, 18, 95, 0.18, 0.42, 1], [30, 50, 20, 125, 0.08, 0.9, 1]]
    .map(([top, w, h, s, a, start, more]) => {
      const puffs = Array.from({ length: 13 }, (_, i) => {
        const x = 21 + (58 * (i + 0.5)) / 13 + (rnd() - 0.5) * 6, up = Math.sin((Math.PI * x) / 100) * (0.55 + rnd() * 0.6);
        return puff(9 + rnd() * 8, 14 + up * 22, x, 72 - up * 30, a);
      });
      return `<i${more ? ` class="more"` : ""} style="top:${top}em;width:${w}em;height:${h}em;animation-duration:${s}s;animation-delay:-${n(start * s)}s;background:${puffs.join(",")},${puff(44, 16, 50, 76, a * 1.2)}"></i>`;
    }).join("");
})();

const STRIKE_LINE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 1.500L4.500 13.500h6L8.500 22.500L19.500 9.500h-6.500z"/></svg><span></span>`;
const FROST_LINE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500"/></svg><span></span>`;
const POLLEN_LINE_HTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.600"/><circle cx="12" cy="5.500" r="3"/><circle cx="12" cy="18.500" r="3"/><circle cx="5.500" cy="12" r="3"/><circle cx="18.500" cy="12" r="3"/></svg><span></span>`;
const BACKGROUND = `    <div class="bg" id="bg" aria-hidden="true">
      <div class="sunshine"><i></i></div>
      <div class="shafts">${
        // x position in %, width in em, seconds from faint to bright, start
        [[6, 7, 11, 0], [21, 13, 14, 5], [43, 6, 10, 9], [57, 16, 17, 3], [83, 9, 13, 7], [102, 12, 15, 12]]
          .map(([x, w, s, t]) => `<i style="left:${x}%;width:${w}em;animation-duration:${s}s;animation-delay:-${t}s"></i>`).join("")}</div>
      <div class="stars"><b></b><i class="k2"></i><i class="k3"></i><i class="k4"></i><i class="meteor"></i></div>
      <div class="twilight"></div>
      <div class="moonlight"></div>
      <div class="clouds">${CLOUDS}</div>
      <div class="slant fall"><i class="r1"></i><i class="r2"></i><i class="r3"></i></div>
      <div class="rain"><b class="g1"></b><b class="g2"></b><b class="g3"></b>${
        // x position and size in em, seconds for one run, start of the run
        [[14, 2.4, 13, 2], [71, 2.8, 17, 11], [35, 2.1, 9, 5], [55, 2.6, 11, 8], [90, 2.2, 10, 1], [4, 2.7, 12, 7],
          [25, 2.3, 7, 3], [46, 2.7, 8, 6], [64, 2.2, 6, 2], [81, 2.5, 7, 5]]
          .map(([x, w, s, t]) => `<i style="left:${x}em;width:${w}em;height:${(w * 26) / 3}em;animation-duration:${s}s;animation-delay:-${t}s"></i>`).join("")}</div>
      <div class="slant snow"><i class="s1"></i><i class="s2"></i></div>
      <div class="gusts"><i></i></div>
      <div class="mist"><i></i><i></i></div>
      <svg class="bolt" id="bolt" viewBox="0 0 960 540" preserveAspectRatio="none"><path/></svg>
      <div class="flash" id="flash"></div>
    </div>`;
const TEMPLATE = `
<div class="root">
  <section data-page="main">
${BACKGROUND}
    <div class="notices" hidden>${ALERT_LINE}<div class="alert event" role="button" hidden><div class="signs2"></div><div><b></b><span></span></div><i></i></div></div>
    ${ALERT_LIST}
    <div class="top">
      <svg class="curve" id="curve" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
      <div class="big" data-more="temperature"><span data-v="temperature" data-d="1"></span><span class="aside"><span class="unit" data-u="temperature"></span><span class="feels" data-more="temperature" hidden><i></i><b></b></span></span></div>
      <div class="minmax">
        <b class="mscale" id="mscale"><b id="mknob"></b></b>
        <div data-more="temperature_max"><i class="max">▲</i><span data-v="temperature_max" data-d="1"></span><span class="deg">°</span></div>
        <div data-more="temperature_min"><i class="min">▼</i><span data-v="temperature_min" data-d="1"></span><span class="deg">°</span></div>
        <p class="strike_line" data-more="" hidden>${STRIKE_LINE}</p>
        <p class="frost" data-more="weather" hidden>${FROST_LINE}</p>
        <p class="pollen_line" data-pollen="line" role="button" hidden>${POLLEN_LINE_HTML}</p>
      </div>
      <div class="weather" id="weather"></div>
      <div class="daylight" id="daylight"><svg class="moonsign" viewBox="-11 -11 22 22" aria-hidden="true" hidden></svg><span></span><i><b></b></i><span></span><em></em></div>
    </div>
  </section>

  <section data-page="forecast" hidden>
    <div class="days" id="days" data-more="weather"></div>
    <div class="hours" id="hours" data-more="weather"><div class="chead"></div><div class="hplot"></div></div>
  </section>

  <section data-page="rooms" hidden></section>

  <section data-page="air" hidden>
    <div class="airtop" data-more="iaq">
      <div class="label" data-t="iaq"></div>
      <div class="airline"><span class="airnum" data-v="iaq" data-d="0"></span>
        <span class="airtext"><b class="dot iaqdot"></b><span data-text="air_quality"></span></span></div>
      <div class="scale"><div style="flex:100;background:#0aac23"></div><div style="flex:50;background:#fbb315"></div>
        <div style="flex:50;background:#f18a59"></div><div style="flex:150;background:#dc3c3d"></div><em id="marker"></em></div>
      <div class="ticks"><span style="left:0">0</span><span style="left:28.57%">100</span><span style="left:42.86%">150</span>
        <span style="left:57.14%">200</span><span style="left:100%">350</span></div>
    </div>
    <div class="pollen" data-pollen="open" role="button" hidden></div>
    <div class="row two">${cell("co2", "co2", 0)}${cell("voc", "voc", 2)}${cell("indoor_humidity", "in_hum", 0, "instead")}</div>
    <div class="row three">${cell("indoor_temperature", "in_temp", 1)}${cell("indoor_humidity", "in_hum", 0)}${cell("indoor_absolute_humidity", "in_abs", 1)}</div>
    <div class="pollens" hidden></div>
  </section>

  <section data-page="history" hidden>
    <div class="hhead"><div class="topics"></div><div class="range">${Object.entries(RANGES).map(([range, text]) => `<b data-range="${range}" data-t="${text}"></b>`).join("")}</div></div>
    <div class="charts">
      <div class="chart rose" id="rose" role="button" hidden></div>
      ${CHARTS.filter((c) => !c.inside).map((c) => `<div class="chart" data-chart="${c.id}"><div class="chead"></div><div class="plot"></div></div>`).join("")}
      <div class="chart forecast" id="forecast"><div class="outlook"></div><div class="chart" data-chart="barometer" hidden><div class="chead"></div><div class="plot"></div></div></div>
    </div>
  </section>

  <section data-page="station" hidden>
    <div class="site"><div class="sitepic"></div><div class="siteinfo"><div data-more="last_packet"></div><div class="block57" data-more="lightning_status"></div><div data-more="receiver_battery"></div></div></div>
    <div class="row">${symbolCell("battery", "battery", 2, "battery")}${cell("solar_storage", "storage", 1)}${symbolCell("signal", "signal", 0, "signal")}${cell("last_packet", "last", 0)}</div>
    <div class="row">${cell("reception_rate", "reception", 0)}${cell("packets", "packets", 0)}${cell("crc_errors", "crc", 0)}${symbolCell("receiver_battery", "esp", 2, "battery")}</div>
  </section>

  <footer>
    <div class="status"><div class="warning" id="warning" data-goto="station" hidden></div><div class="updated" id="updated"></div></div>
    <nav><button data-goto="main" data-t="main"></button><button data-goto="forecast" data-t="forecast"></button><button data-goto="rooms" data-t="rooms"></button><button data-goto="air" data-t="air"></button><button data-goto="history" data-t="history"></button><button data-goto="station" data-t="station"></button></nav>
    <div class="clockbox"><svg class="theme" id="theme" viewBox="0 0 24 24" role="button" hidden><path/></svg><span class="clock" id="clock"></span></div>
  </footer>
  <div class="idleview" hidden>
    <div class="idletime"></div>
    <div class="idledate"></div>
    <div class="idlenow"><div class="idleimage"></div><div class="idletemp"><span data-v="temperature" data-d="1"></span><span class="unit" data-u="temperature"></span></div>
      <div class="idlerange"><div><i class="max">▲</i><span data-v="temperature_max" data-d="1"></span>°</div><div><i class="min">▼</i><span data-v="temperature_min" data-d="1"></span>°</div></div></div>
    <div class="idlealert"></div>
  </div>
  <div class="night"></div>
</div>`;

// 1em of .root = 1/60 of the design height (10 px on a Fire HD 8)
const PICTURE_STYLE = `
  img.missing, image.missing, img:not(.missing) + .drawn, image:not(.missing) + .drawn { display: none !important; }`;
const FHD8_STYLE = `<style>
  :host { display: block; box-sizing: border-box; background: #000; overflow: hidden; }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  .root { height: 100%; display: flex; flex-direction: column; background: var(--bg); color: var(--fg); overflow: hidden;
    font-family: "Trebuchet MS", Roboto, "Noto Sans", sans-serif; line-height: 1; user-select: none; -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent; }
  .root { --bg: #000; --fg: #fff; --label: #b4b4b4; --unit: #d0d0d0; --na: #777; --line: #303030; --line2: #242424; --dim: #474747; --icon: #8fa3b5;
    --low: #86bdf5; --mark: #6aabf1; --active: #24507f; --blue: #338ced; --orange: #e76624; --sun: #f2a600; --warn: #ffb02e;
    --moon1: #fbfbf4; --moon2: #cfd3d8; --moon3: #8d949e; --pale: #e6f1fb; --mist: #b4c1ce; } /* drawn weather images */
  .root.light { --bg: #f3f5f7; --fg: #14202b; --label: #52606d; --unit: #3b4854; --na: #9aa5b0; --line: #d3dae1; --line2: #e0e5ea; --dim: #b9c3cc; --icon: #6b7c8c;
    --low: #17528f; --mark: #1f6fc4; --active: #1f6fc4; --blue: #1f6fc4; --orange: #cf4f0c; --sun: #e89300; --warn: #a84f00;
    --moon1: #a9b5c4; --moon2: #7d8b9d; --moon3: #566476; --pale: #4a90d6; --mist: #8395a7; }
  /* theme "ha": together with "light" if the theme is a light one. Blue and orange stay, they stand for cold and warm */
  .root.ha { --bg: var(--ha-card-background, var(--card-background-color, #1c1c1c)); --embed: transparent; --fg: var(--primary-text-color, #e1e1e1); --label: var(--secondary-text-color, #9b9b9b); --unit: var(--label);
    --na: var(--disabled-text-color, #777); --line: var(--divider-color, #303030); --line2: var(--line); --icon: var(--label);
    --mark: var(--primary-color, #6aabf1); --active: var(--primary-color, #24507f); --on-active: var(--text-primary-color, #fff);
    /* Frame of a card in Home Assistant. A panel view takes the frame away from its card and keeps the values of the theme as "restore" */
    border: var(--restore-card-border-width, var(--ha-card-border-width, 1px)) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
    border-radius: var(--restore-card-border-radius, var(--ha-card-border-radius, var(--ha-border-radius-lg, 12px)));
    box-shadow: var(--restore-card-box-shadow, var(--ha-card-box-shadow, none)); -webkit-backdrop-filter: var(--ha-card-backdrop-filter, none); backdrop-filter: var(--ha-card-backdrop-filter, none); }
  .light .holder { color-scheme: light !important; }
  /* white clouds need an edge on a light ground */
  .root.light { --edge: drop-shadow(0 .1em .35em rgba(50,70,90,.55)); } .light .weather { filter: var(--edge); }
  section { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: .8em 1.6em 0; }
  [data-more], [data-goto] { cursor: pointer; }
  .label { font-size: 1.7em; color: var(--label); white-space: nowrap; }
  .value { font-size: 5.2em; margin-top: .12em; white-space: nowrap; }
  .beside { display: inline-block; vertical-align: middle; margin: -.5em 0 -.5em .25em; padding-left: .25em; border-left: 1px solid var(--dim); text-align: left; line-height: 1.1; } .beside[hidden] { display: none; }
  .value.paired { font-size: calc(5.2em * var(--fit, 1)); line-height: calc(1 / var(--fit, 1)); } .narrow .value.paired { font-size: calc(3.7em * var(--fit, 1)); }
  .beside i { font-style: normal; font-size: .8em; color: var(--label); } .beside .moves { color: var(--blue); } .beside.fast b, .beside.fast i { color: var(--orange); }
  .airtip::before { content: "\\200b"; } /* as high as a number, so that the label is level with the others */
  .airtip svg { height: .62em; width: auto; flex: none; fill: none; stroke: var(--label); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; } .airtip.helps svg { stroke: var(--blue); } .airtip.closed svg { stroke: var(--orange); }
  .airtip .quality { white-space: nowrap; margin-left: .5em; } .airtip b { display: block; font-weight: normal; font-size: 1.1em; } .airtip small { display: block; font-size: .67em; color: var(--label); margin-top: .15em; } .airtip small:empty, .narrow .airtip small { display: none; }
  .beside b { display: block; font-size: .46em; font-weight: normal; } .beside small { display: block; font-size: .31em; color: var(--unit); }
  .unit { font-size: .46em; margin-left: .15em; color: var(--unit); }
  .na { color: var(--na); }

  .top { flex: 1.75; min-height: 0; display: grid; grid-template-columns: 47em 17em 1fr; align-items: center; }
  .big { white-space: nowrap; text-align: center; }
  .big > [data-v] { font-size: 15em; font-weight: bold; letter-spacing: -.03em; }
  .big .unit { font-size: 5.5em; vertical-align: 1.15em; margin-left: .1em; color: var(--fg); }
  /* graphics: hidden unless the root element has the class of the option */
  .top, .root { position: relative; }
  /* weather warning: a line with a coloured symbol, from level 3 on a strip. The time is left out if it does not fit beside the name */
  .alert { position: relative; flex: none; display: flex; align-items: center; gap: .5em; font-size: 2em; line-height: 1.3; margin-bottom: .2em; } .alert[hidden] { display: none; }
  .alert svg { flex: none; width: 1.3em; height: 1.3em; fill: none; stroke: var(--level); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .alert div { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; column-gap: .5em; height: 1.3em; overflow: hidden; white-space: nowrap; }
  .alert b { font-weight: 500; max-width: 100%; overflow: hidden; text-overflow: ellipsis; } .alert span, .alert i { color: var(--label); font-style: normal; }
  .alert[data-level="1"] { --level: #f5c518; } .alert[data-level="2"] { --level: #fb8c00; } .alert[data-level="3"] { --level: #e53935; } .alert[data-level="4"] { --level: #b54ae0; }
  .light .alert[data-level="1"] { --level: #c79a00; } .light .alert[data-level="2"] { --level: #d96f00; }
  .alert.severe { padding: .35em .7em; border-radius: .4em; background: color-mix(in srgb, var(--level) 18%, transparent); box-shadow: inset .25em 0 0 var(--level); }
  .alert { cursor: pointer; }
  /* an event of the calendar: alone, or on the right of a weather warning */
  .notices { flex: none; display: flex; align-items: center; gap: 3em; } .notices[hidden] { display: none; } .notices > .alert { flex: 1; min-width: 0; } .notices > .alert:not([hidden]) ~ .event { flex: 0 1 auto; max-width: 46%; }
  .alert.event .signs2 { flex: none; display: flex; gap: .15em; } .event svg, .agenda svg { stroke: none; } .event svg.diary, .agenda svg.diary { stroke: var(--blue); } .event svg, .agenda svg { stroke-width: 1.5; } .event svg.diary, .agenda svg.diary { stroke-width: 2; }
  .agenda { padding: 1.2em 0 1em; } .agenda + .agenda { border-top: 1px solid var(--line); } .agenda h4 { margin: 0 0 .4em; font-size: 1.7em; font-weight: normal; color: var(--label); }
  .agenda > div { display: flex; align-items: center; gap: 1.6em; padding: .7em 0 .7em 1.6em; cursor: pointer; } .agenda em { flex: none; display: flex; width: 3.2em; } .agenda svg { flex: none; width: 2.8em; height: 2.8em; fill: none; stroke-linejoin: round; stroke-linecap: round; } .agenda em svg + svg { margin-left: -.9em; }
  .agenda b { flex: 1; min-width: 0; font-weight: normal; font-size: 2.3em; line-height: 1.25; overflow-wrap: anywhere; } .agenda span { flex: none; font-size: 1.9em; color: var(--label); }
  /* all warnings with their text, in place of the values */
  .alerts_open [data-page="main"] { display: flex !important; } .alerts_open [data-page="main"] > :not(.alerts) { display: none !important; }
  .alerts { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .alerts header { flex: none; display: flex; align-items: center; justify-content: space-between; height: 4.8em; border-bottom: 1px solid var(--line); } .alerts header span { font-size: 1.8em; color: var(--label); }
  .alerts .close { flex: none; width: 6.4em; height: 4.8em; margin-right: -1.6em; padding: 1.3em 2.1em; cursor: pointer; fill: none; stroke: var(--label); stroke-width: 2; stroke-linecap: round; }
  .alerts .texts { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior-y: contain; scrollbar-width: thin; scrollbar-color: var(--dim) transparent; padding-bottom: 1em; }
  .alerts article { padding: 1.4em 0; } .alerts article + article { border-top: 1px solid var(--line); }
  .alerts .alert { display: flex; margin: 0; } .alerts .alert div { height: auto; white-space: normal; overflow: visible; } .alerts .alert b { overflow: visible; } .alerts .alert span { display: block; }
  .alerts p { margin: .55em 0 0; font-size: 1.8em; line-height: 1.4; white-space: pre-line; overflow-wrap: anywhere; } .alerts p + p, .alerts .source { color: var(--label); } .alerts .source { font-size: 1.4em; margin: 0; }
  .curve, .mscale, .daylight, .compass, .cscale, .symbol, .night { display: none; }
  .temperature_curve .curve, .compass_on .compass, .night_mode.dark .night { display: block; }
  .curve { position: absolute; left: 0; bottom: 1.4em; width: 46.4em; height: 8em; pointer-events: none; }
  .curve .area { fill: ${BLUE}; opacity: .22; } .curve .line { fill: none; stroke: ${BLUE}; stroke-width: 2; vector-effect: non-scaling-stroke; }
  .big { position: relative; }
  .night_mode.dark .big { color: inherit !important; }
  .aside { position: relative; } .feels { position: absolute; left: .6em; bottom: -.5em; text-align: left; line-height: 1.1; color: var(--fg); } .feels[hidden], .frost[hidden] { display: none; }
  .feels i { display: block; font-style: normal; font-size: 1.6em; color: var(--label); } .feels b { display: block; font-weight: normal; font-size: 3.400em; }
  .frost svg { height: 1em; width: 1em; margin-right: .4em; vertical-align: -.12em; fill: none; stroke: #6db3e8; stroke-width: 2; stroke-linecap: round; } .light .frost svg { stroke: ${BLUE}; }
  /* Room for one line only: lightning, then frost, then pollen */
  .minmax .pollen_line { max-width: 12.5em; cursor: pointer; overflow: hidden; text-overflow: ellipsis; } .pollen_line[hidden], .minmax .strike_line:not([hidden]) ~ .pollen_line, .minmax .frost:not([hidden]) ~ .pollen_line { display: none; }
  .pollen_line svg { height: 1.1em; width: 1.1em; margin-right: .4em; vertical-align: -.16em; fill: none; stroke: var(--level); stroke-width: 2; } .pollen_line { --level: #fb8c00; } .pollen_line[data-level="3"] { --level: #e53935; }
  .minmax .frost, .minmax .strike_line, .minmax .pollen_line { position: absolute; left: .2em; top: 100%; margin: 0; font-size: 1.8em; line-height: 1.2; white-space: nowrap; } .minmax .frost span, .minmax .strike_line span, .minmax .pollen_line span { font-size: 1em; }
  .strike_line[hidden], .minmax .strike_line:not([hidden]) ~ .frost { display: none; } .minmax .strike_line svg { height: 1em; width: 1em; margin-right: .4em; vertical-align: -.12em; } .root .strike_line svg { fill: var(--sun); }
  .minmax { position: relative; }
  .minmax_scale .minmax { padding-left: 2.6em; }
  .minmax_scale .mscale { display: block; position: absolute; left: .4em; top: .6em; bottom: .6em; width: .8em; border-radius: .4em;
    background: linear-gradient(${ORANGE}, var(--dim) 50%, ${BLUE}); }
  .mscale b { position: absolute; left: -.6em; width: 2em; height: 2em; margin-top: -1em; border-radius: 50%; background: var(--fg); border: .25em solid var(--bg); }
  .daylight { position: absolute; left: 0; right: 0; bottom: 0; transform: translateY(50%); align-items: center; }
  .daylight_on .daylight { display: flex; }
  .daylight span { font-size: 1.6em; color: var(--label); } .daylight i { flex: 1; height: .3em; margin: 0 1em; background: var(--dim); position: relative; border-radius: .15em; }
  .daylight b { position: absolute; left: 0; top: 0; bottom: 0; background: var(--sun); border-radius: .15em; }
  .daylight_on .top + .row { border-top-color: transparent; }
  .daylight em { font-style: normal; font-size: 1.6em; margin-left: .8em; white-space: nowrap; } .daylight em:empty, .moonsign[hidden] { display: none; }
  .moonsign { --lit: #dfe6f2; --shade: #2b3340; flex: none; width: 2.4em; height: 2.4em; } .light .moonsign { --lit: #fff; --shade: #7f8fa9; } .daylight .moonsign { margin-right: .6em; }
  .daylight.by_moon b, .daylight.by_night b { background: #a9b8d3; } .light .daylight.by_moon b, .light .daylight.by_night b { background: #6f82a3; }
  .daylight.opens { cursor: pointer; } .daylight.opens::before { content: ""; position: absolute; inset: -1.2em 0; }
  .compass { height: 9.8em; margin: 0 auto; } .compass_on .plain { display: none; }
  .compass circle { fill: none; stroke: var(--dim); stroke-width: 3; stroke-dasharray: 38.83 24; stroke-dashoffset: -12; } .compass path { fill: var(--mark); }
  .compass text { fill: var(--label); font-size: 17px; text-anchor: middle; }
  .compass .name { fill: var(--fg); font-size: 24px; } .compass .name.long { font-size: 19px; }
  .color_scales .cscale { display: flex; gap: 2px; width: 17em; height: .7em; margin: .8em auto 0; position: relative; }
  .cscale i:first-child { border-radius: .35em 0 0 .35em; } .cscale i:nth-last-child(2) { border-radius: 0 .35em .35em 0; }
  .cscale b { position: absolute; top: -.45em; width: .7em; height: 1.6em; margin-left: -.35em; background: var(--fg); border: 2px solid var(--bg); border-radius: .35em; box-sizing: content-box; }
  .label svg { display: none; height: 1.2em; width: 1.2em; margin-right: .4em; vertical-align: -.24em; fill: none; stroke: var(--icon); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  .label_icons .label svg { display: inline-block; }
  .label_icons.station_symbols .with_symbol .label svg { display: none; } /* has a symbol already */
  .station_symbols .symbol { display: inline-block; height: .62em; width: 1.05em; margin-right: .3em; }
  .value_symbols.label_icons .with_moving .label svg { display: none; }
  .moving { display: none; } .value_symbols .moving { display: inline-block; position: relative; height: .95em; margin-right: .2em; vertical-align: -.14em; } .moving.drop { height: .58em; vertical-align: .02em; } .moving.mill, .moving.sock { margin-right: .08em; }
  .value_symbols .moving.crowds { display: none; } .moving.unknown { opacity: .35; }
  .moving svg { display: block; height: 100%; width: auto; } .moving .line { fill: none; stroke: var(--label); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; } .moving.drop .line { stroke-width: 2.5; opacity: .75; }
  .moving .blades { position: absolute; left: 7.5%; top: 0; height: 77.3%; fill: var(--blue); will-change: transform; } .moving .blades circle { fill: var(--label); }
  .moving .cloth { transform-origin: 7px 8px; } .moving .water { fill: var(--blue); transform-origin: 0 39px; } .moving.drop .water { fill-opacity: .5; transform-origin: 0 42px; } .moving .warmth { fill: var(--orange); } .moving .column { transform-origin: 0 33px; }
  .night { position: absolute; inset: 0; background: #c98a5a; mix-blend-mode: multiply; pointer-events: none; z-index: 10; }

  /* idle view: covers everything; at night always dark, below the warm colour of the night mode */
  .idleview { position: absolute; inset: 0; z-index: 9; display: flex; flex-direction: column; align-items: center; justify-content: center; background: var(--bg); color: var(--fg); cursor: pointer; animation: fhd8-appear .8s ease-out; white-space: nowrap; }
  .root.ha .idleview { background: var(--ha-card-background, var(--card-background-color, #1c1c1c)); }
  .idletime { font-size: 21em; font-weight: bold; letter-spacing: -.03em; line-height: .95; font-variant-numeric: tabular-nums; } .idletime small { font-size: .3em; font-weight: normal; letter-spacing: 0; margin-left: .25em; }
  .idledate { font-size: 3.6em; color: var(--label); margin-top: .3em; }
  .idlenow { display: flex; align-items: center; gap: 3em; margin-top: 3.5em; } .idleimage { width: 19em; height: 13em; filter: var(--edge, none); } .idleimage:empty { display: none; } .idleimage > * { display: block; height: 100%; }
  .idletemp { font-size: 9em; } .idletemp .unit { font-size: .45em; vertical-align: .8em; color: var(--fg); } .idlerange { font-size: 3.4em; line-height: 1.5; } .idlerange i { font-style: normal; font-size: .6em; margin-right: .5em; vertical-align: .2em; }
  .idlealert { max-width: 92%; margin-top: 2em; } .idlealert:empty { display: none; } .idlealert .alert { margin: 0; font-size: 2.4em; justify-content: center; } .idlealert .alert > div { flex: 0 1 auto; } .idlealert .alert + .alert { margin-top: .4em; }
  .narrow .idletime { font-size: 14em; } .narrow .idledate { font-size: 2.8em; } .narrow .idlenow { gap: 1.5em; } .narrow .idleimage { width: 14em; height: 10em; } .narrow .idletemp { font-size: 6.4em; } .narrow .idlerange { font-size: 2.6em; } .narrow .idlealert .alert { font-size: 2em; }
  .idle_night .idleview { background: #000; --fg: #fff; --label: #b4b4b4; --moon1: #fbfbf4; --moon2: #cfd3d8; --moon3: #8d949e; --pale: #e6f1fb; --mist: #b4c1ce; --edge: none; }
  .idle_night .idleview > * { opacity: .6; } .idle_night .idlerange i { color: inherit; } .idle_night .night { display: block; }
  .idle_on > section, .idle_on > footer { visibility: hidden; } .idle_on .bg { display: none !important; } /* nothing moves below it */
  @keyframes fhd8-appear { from { opacity: 0; } }
  /* a swiped page comes in from its side */
  .from_right, .from_left { --side: 30%; animation: fhd8-slide .25s ease-out; } .from_left { --side: -30%; }
  @keyframes fhd8-slide { from { transform: translate3d(var(--side), 0, 0); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .idleview, .from_right, .from_left { animation: none; } }

  /* animated background; hidden pages do not animate */
  [data-page="main"] { position: relative; isolation: isolate; }
  .bg, .bg > * { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
  .bg { z-index: -1; display: none; } .animated_background .bg { display: block; }
  .bg > .twilight, .bg > .moonlight, .bg > .sunshine, .bg > .shafts, .bg > .stars, .bg > .clouds, .bg > .fall, .bg > .rain, .bg > .snow, .bg > .gusts, .bg > .mist { display: none; }
  .bg.sun_on > .sunshine, .bg.shafts_on > .shafts, .bg.stars_on > .stars, .bg.low_on > .twilight, .bg.moon_on > .moonlight, .bg.clouds_on > .clouds, .bg.rain_on:not(.drops) > .fall, .bg.rain_on > .rain, .bg.snow_on > .snow, .bg.wind_on > .gusts, .bg.fog_on > .mist { display: block; }
  .bg > .slant { inset: -34% -14%; transform: rotate(var(--slant, 0deg)); }
  .bg i { position: absolute; will-change: transform; }
  .slant i { inset: -40em 0 0 0; background-size: 40em 40em; animation: fhd8-fall 1s linear infinite; }
  @keyframes fhd8-fall { to { transform: translate3d(0, 40em, 0); } }
  .stars { background: linear-gradient(rgba(28,48,96,.55), rgba(16,28,60,.3) 55%, transparent); }
  .stars b, .stars i { position: absolute; inset: 0; background-size: 100% 100%; } .stars b { background-image: ${TILES.sky1}; opacity: .8; }
  .stars i { will-change: opacity; animation: fhd8-twinkle 5s ease-in-out infinite alternate; }
  .k2 { background-image: ${TILES.sky2}; } .k3 { background-image: ${TILES.sky3}; animation-duration: 3.400s !important; animation-delay: -2s !important; }
  .k4 { background-image: ${TILES.sky4}; animation-duration: 7s !important; animation-delay: -4s !important; }
  .bg.few .k2, .bg.few .k3 { display: none; } .bg.few .stars b { opacity: .45; }
  @keyframes fhd8-twinkle { from { opacity: 1; } to { opacity: .3; } }
  .stars .meteor { inset: 3em auto auto 62em; width: 13em; height: .22em; border-radius: 1em; background: linear-gradient(90deg, #fff, rgba(190,215,255,.5) 25%, transparent);
    opacity: 0; animation: fhd8-meteor 40s linear infinite 6s; }
  @keyframes fhd8-meteor { 0% { transform: rotate(-24deg) translate3d(0, 0, 0); opacity: 0; } .4% { opacity: .9; } 1.600% { opacity: .7; }
    2.200%, 100% { transform: rotate(-24deg) translate3d(-48em, 0, 0); opacity: 0; } }
  /* --low is 1 at sunrise and sunset and 0 half an hour before and after: the clouds change to the same warm colour by day and by night */
  .clouds { --puff: calc(196 + 32 * var(--low, 0)),calc(210 - 34 * var(--low, 0)),calc(226 - 66 * var(--low, 0)); background: linear-gradient(rgba(76,98,122,calc(.52 - .52 * var(--low, 0))), rgba(62,80,102,calc(.34 - .34 * var(--low, 0))) 45%, transparent 90%); }
  .bg.dark > .clouds { --puff: calc(122 + 106 * var(--low, 0)),calc(136 + 40 * var(--low, 0)),calc(158 + 2 * var(--low, 0)); background: linear-gradient(rgba(44,56,82,calc(.38 - .38 * var(--low, 0))), rgba(36,46,68,calc(.22 - .22 * var(--low, 0))) 45%, transparent 90%); }
  /* from the end of the daylight line; the moon stands behind the weather image */
  .twilight { opacity: var(--low, 0); background: radial-gradient(ellipse 72em 32em at 2em 20em, rgba(255,176,116,.5), rgba(222,120,122,.22) 42%, transparent); }
  .bg.dusk > .twilight { background: radial-gradient(ellipse 74em 33em at calc(100% - 2em) 20em, rgba(255,140,56,.52), rgba(196,74,66,.24) 42%, transparent); }
  .moonlight { opacity: var(--moon, 0); background: radial-gradient(circle at calc(100% - 15em) 10.500em, rgba(226,234,250,.5), rgba(190,204,230,.26) 12em, rgba(160,176,206,.1) 24em, transparent 40em); } .bg.stars_on > .clouds { background: none; }
  .clouds i { left: 0; animation: fhd8-pass 120s linear infinite; } .bg:not(.overcast) .more { display: none; }
  @keyframes fhd8-pass { from { transform: translate3d(-62em, 0, 0); } to { transform: translate3d(100em, 0, 0); } }
  /* rain outside, behind the window */
  .r1 { background-image: ${TILES.fall1}; animation-duration: .7s !important; } .bg:not(.heavy) .r1 { display: none; }
  .r2 { background-image: ${TILES.fall2}; animation-duration: .95s !important; background-position: 17em 9em; }
  .r3 { background-image: ${TILES.fall3}; animation-duration: 1.3s !important; background-position: 5em 23em; }
  /* a wet window: misty blue-grey light, drops that stay and drops that run down */
  .rain { background: radial-gradient(circle at 20% 25%, rgba(98,143,182,.42), transparent 48em), radial-gradient(circle at 78% 65%, rgba(88,130,168,.39), transparent 54em); }
  .bg.drops > .rain { background: none; }
  .rain b { position: absolute; inset: 0; background-size: 100% 100%; opacity: .8; }
  .g1 { background-image: ${TILES.glass1}; } .g2 { background-image: ${TILES.glass2}; } .g3 { background-image: ${TILES.glass3}; }
  .bg.drops .g2, .bg:not(.heavy) .g3 { display: none; }
  .rain i { top: 0; background: ${RUNNER} 0 0 / 100% 100% no-repeat; opacity: .9; animation: fhd8-run 10s ease-in-out infinite; }
  .bg.drops .rain i:nth-of-type(n+3), .bg:not(.heavy) .rain i:nth-of-type(n+7) { display: none; }
  @keyframes fhd8-run { 0% { transform: translate3d(0, -26em, 0); } 18% { transform: translate3d(0, -12em, 0); } 30% { transform: translate3d(0, -10em, 0); }
    48% { transform: translate3d(0, 9em, 0); } 62% { transform: translate3d(0, 12em, 0); } 100% { transform: translate3d(0, 56em, 0); } }
  .s1 { background-image: ${TILES.snow1}; animation-duration: 9s !important; }
  .s2 { background-image: ${TILES.snow2}; animation-duration: 14s !important; background-position: 13em 7em; }
  .snow i { opacity: .7; }
  .gusts i { inset: 0 0 0 -60em; background-image: ${TILES.wind}; background-size: 60em 40em; opacity: .4; animation: fhd8-blow 1.6s linear infinite; }
  .bg.west > .gusts { transform: scaleX(-1); }
  @keyframes fhd8-blow { to { transform: translate3d(60em, 0, 0); } }
  .mist i { left: -50%; width: 200%; height: 60%; opacity: .5; animation: fhd8-drift 45s ease-in-out infinite alternate;
    background: radial-gradient(closest-side at 30% 50%, rgba(190,200,210,.42), transparent), radial-gradient(closest-side at 72% 55%, rgba(190,200,210,.36), transparent); }
  .mist i:first-child { top: 0; } .mist i:last-child { bottom: 0; animation-duration: 65s; animation-direction: alternate-reverse; }
  /* centred on the weather image */
  .sunshine { background: radial-gradient(circle at 82em 11em, rgba(255,170,40,.34), rgba(255,150,30,.12) 30em, transparent 62em); }
  .sunshine i { left: 32em; top: -39em; width: 100em; height: 100em; background: ${BEAMS} center / 100% 100% no-repeat; animation: fhd8-turn 240s linear infinite; }
  /* in place of the beams if the weather image shows no sun: they come from nowhere in particular */
  .shafts { background: linear-gradient(165deg, rgba(255,178,64,.2), transparent 62%); }
  .shafts i { top: -14em; height: 82em; transform-origin: 50% 0; background: ${shaft("#ffb240", 0.34)} 0 0 / 100% 100% no-repeat; will-change: transform, opacity; animation: fhd8-shaft 11s ease-in-out infinite alternate; }
  @keyframes fhd8-shaft { from { opacity: .25; transform: translate3d(-2em, 0, 0) rotate(24deg); } to { opacity: 1; transform: translate3d(3em, 0, 0) rotate(24deg); } }
  @keyframes fhd8-turn { to { transform: rotate(360deg); } }
  @keyframes fhd8-drift { from { transform: translate3d(-20%, 0, 0); } to { transform: translate3d(20%, 0, 0); } }
  .bg > .bolt, .bg > .flash { opacity: 0; } .bg > .flash { background: #b9ccff; }
  .bolt path { fill: none; stroke: #e6eeff; stroke-width: 4; stroke-linejoin: round; }
  .bg.strike > .flash { animation: fhd8-flash .7s ease-out; } .bg.strike > .bolt { animation: fhd8-bolt .7s ease-out; }
  @keyframes fhd8-flash { 0% { opacity: .32; } 25% { opacity: .06; } 40% { opacity: .2; } 100% { opacity: 0; } }
  @keyframes fhd8-bolt { 0%, 45% { opacity: .85; } 100% { opacity: 0; } }
  .light .bg > .stars { display: none !important; }
  .light .bg > .clouds { --puff: calc(112 + 104 * var(--low, 0)),calc(130 + 10 * var(--low, 0)),calc(150 - 40 * var(--low, 0)); background: linear-gradient(rgba(150,168,188,calc(.4 - .4 * var(--low, 0))), transparent 90%); }
  .light .bg > .moonlight { display: none; }
  .light .r1 { background-image: ${TILES.fall1l}; } .light .r2 { background-image: ${TILES.fall2l}; } .light .r3 { background-image: ${TILES.fall3l}; }
  .light .s1 { background-image: ${TILES.snow1l}; } .light .s2 { background-image: ${TILES.snow2l}; }
  .light .gusts i { background-image: ${TILES.windl}; opacity: .6; }
  .light .mist i { opacity: .7; background: radial-gradient(closest-side at 30% 50%, rgba(120,138,155,.5), transparent), radial-gradient(closest-side at 72% 55%, rgba(120,138,155,.42), transparent); }
  .light .rain b { opacity: .55; } .light .rain i { opacity: .7; }
  .light .sunshine { background: radial-gradient(circle at 82em 11em, rgba(255,190,60,.5), rgba(255,200,90,.2) 30em, transparent 62em); }
  .light .shafts { background: linear-gradient(165deg, rgba(255,176,40,.34), transparent 62%); } .light .shafts i { background-image: ${shaft("#ffb028", 0.58)}; }
  .light .bg > .flash { background: #fff; } .light .bolt path { stroke: #5a55c8; }
  @media (prefers-reduced-motion: reduce) { .animated_background .bg { display: none; } }

  .minmax > div { padding: .7em 0; white-space: nowrap; }
  .minmax span { font-size: 4em; }
  .minmax i { font-style: normal; font-size: 2em; margin-right: .5em; vertical-align: .35em; }
  .max { color: ${ORANGE}; } .min { color: ${BLUE}; }
  .weather { height: 100%; min-height: 0; overflow: hidden; }
  .weather .msg, .forecast .msg { font-size: 1.6em; color: var(--label); padding: 1em; line-height: 1.3; }

  .row { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(4, 1fr); align-items: center; border-top: 1px solid var(--line); }
  .row.two { grid-template-columns: 1fr 1fr; } .row.three { grid-template-columns: repeat(3, 1fr); }
  .cell { min-width: 0; text-align: center; }
  .site { flex: 2.2; min-height: 0; display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 2em; padding: 0 0 .8em; } .site.bare { grid-template-columns: 1fr; }
  .sitepic { min-height: 0; } .sitepic img, .sitepic .drawn { display: block; width: 100%; height: 100%; object-fit: contain; }
  .siteinfo { min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: 1.4em; }
  .siteinfo h3 { margin: 0 0 .35em; font-size: 2em; font-weight: 400; display: flex; justify-content: space-between; align-items: baseline; gap: .5em; } .siteinfo h3 small { font-size: .85em; color: var(--label); white-space: nowrap; } .siteinfo h3 .bad { color: var(--warn); }
  .siteinfo p { margin: 0; padding: .5em 0; border-top: 1px solid var(--line); font-size: 1.7em; line-height: 1.2; color: var(--label); display: flex; justify-content: space-between; gap: 1em; white-space: nowrap; }
  .siteinfo p b { font-weight: 400; color: var(--fg); min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .siteinfo p .bad { color: var(--warn); } .siteinfo p span { flex: none; } .siteinfo p svg { display: none; height: 1.1em; width: 1.1em; margin-right: .5em; vertical-align: -.2em; fill: none; stroke: var(--icon); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; } .label_icons .siteinfo p svg { display: inline-block; }
  .siteinfo h3 small { overflow: hidden; text-overflow: ellipsis; } .wh57 { display: none; } .has57 .wh57 { display: inline; } .waves57 { stroke: var(--blue); } .lost57 .waves57 { stroke: var(--warn); } .site.off .waves57, .none57 .waves57 { opacity: .2; }
  .site.has57 { flex: 2.75; } .has57 .siteinfo { gap: .7em; } .has57 .siteinfo h3 { margin-bottom: .1em; line-height: 1.2; } .has57 .siteinfo p { padding: .06em 0; }
  .waves { stroke: var(--blue); } .site.lost .waves { stroke: var(--warn); } .site[data-waves="2"] .waves :nth-child(3), .site[data-waves="1"] .waves :nth-child(n+2), .site.off .waves { opacity: .2; }
  .site .led { fill: var(--blue); } .site.off .led { fill: #dc3c3d; } .site.off .bars { opacity: .25; } .low1, .low2 { display: none; } .site.weak1 .low1, .site.weak2 .low2 { display: inline; }
  [data-page="station"] .value { font-size: 4.6em; }
  .own .label { overflow: hidden; text-overflow: ellipsis; padding: .1em .4em; margin: -.1em 0; }
  .own .text { font-size: .5em; line-height: 2; display: block; overflow: hidden; text-overflow: ellipsis; }
  .label ha-icon { display: none; --mdc-icon-size: 1.2em; color: var(--icon); margin-right: .4em; } .label_icons .label ha-icon { display: inline-block; vertical-align: -.15em; }
  .dir { display: flex; align-items: center; justify-content: center; }
  .dir svg { width: 1.05em; height: 1.05em; margin-left: .45em; fill: var(--mark); }
  .iaq { display: flex; align-items: center; justify-content: center; }
  .quality { font-size: .36em; line-height: 1.15; white-space: normal; margin-left: .6em; text-align: left; }
  .dot { display: inline-block; width: .75em; height: .75em; border-radius: 50%; margin-right: .35em; background: #777; }

  .airtop { flex: 1.6; text-align: center; display: flex; flex-direction: column; justify-content: center; }
  .airline { display: flex; align-items: center; justify-content: center; margin: .6em 0 1.4em; }
  .airnum { font-size: 11em; font-weight: bold; } .airtext { font-size: 4em; margin-left: .7em; }
  .scale { display: flex; height: 1.6em; gap: 2px; position: relative; }
  .scale > div:first-child { border-radius: .4em 0 0 .4em; } .scale > div:nth-child(4) { border-radius: 0 .4em .4em 0; }
  .scale em { position: absolute; top: -.6em; width: .8em; height: 2.8em; margin-left: -.4em; background: var(--fg); border: 2px solid var(--bg); border-radius: .4em; }
  .ticks { position: relative; height: 2.4em; color: var(--label); }
  .ticks span { position: absolute; top: .5em; font-size: 1.6em; transform: translateX(-50%); }
  .ticks span:first-child { transform: none; } .ticks span:last-child { transform: translateX(-100%); }

  /* pollen: a row on the Air page, and all plants with the next days in place of the page */
  .pollen { flex: 1.35; min-height: 0; display: flex; flex-direction: column; justify-content: center; border-top: 1px solid var(--line); cursor: pointer; }
  .pollen header { display: flex; justify-content: space-between; font-size: 1.7em; color: var(--label); margin-bottom: .5em; } .pollen > div { display: flex; }
  .plant { flex: 1; min-width: 0; text-align: center; } .plant b, .plant span:not(.bars3), .plant small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.2; } .plant b { font-weight: normal; font-size: 2.4em; } .plant span:not(.bars3) { font-size: 1.8em; } .plant small { font-size: 1.5em; color: var(--label); }
  .topplants { display: inline-grid; grid-template-columns: auto auto; gap: .1em .6em; align-items: center; text-align: left; font-size: .42em; line-height: 1.2; vertical-align: middle; margin: -.25em 0; } .topplants.one { font-size: .54em; } .narrow .topplants { font-size: .48em; }
  .topplants b { font-weight: normal; max-width: 6.5em; overflow: hidden; text-overflow: ellipsis; } .topplants .bars3 { align-items: flex-end; gap: .14em; margin: 0; } .topplants .bars3 i { width: .36em; height: .76em; border-radius: .1em; } .topplants .bars3 i:first-child { height: .36em; } .topplants .bars3 i:nth-child(2) { height: .56em; }
  .topplants em { font-style: normal; color: var(--label); grid-column: 1 / 3; }
  .bars3 { display: inline-flex; gap: .35em; vertical-align: middle; margin: .5em 0 .4em; } .bars3 i { width: 2.6em; height: 1em; border-radius: .3em; background: linear-gradient(90deg, var(--level) var(--part, 0%), var(--dim) 0); }
  .bars3[data-level="1"] { --level: #f5c518; } .bars3[data-level="2"] { --level: #fb8c00; } .bars3[data-level="3"] { --level: #e53935; } .light .bars3[data-level="1"] { --level: #d9a800; }
  .cell.instead, .with_pollen .row.three { display: none; } .with_pollen .cell.instead { display: block; } .with_pollen .row.two { grid-template-columns: repeat(3, 1fr); }
  .pollen_open > :not(.pollens) { display: none !important; }
  .pollens { flex: 1; min-height: 0; display: flex; flex-direction: column; } .pollens header { flex: none; display: flex; align-items: center; justify-content: space-between; height: 4.8em; } .pollens header span { font-size: 2.2em; }
  .pollens .close { flex: none; width: 6.4em; height: 4.8em; margin-right: -1.6em; padding: 1.3em 2.1em; cursor: pointer; fill: none; stroke: var(--label); stroke-width: 2; stroke-linecap: round; }
  .plants { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior-y: contain; scrollbar-width: none; display: flex; flex-direction: column; } .plants::-webkit-scrollbar { display: none; }
  .plants > div { flex: 1 0 4.6em; max-height: 6.5em; display: grid; align-items: center; border-top: 1px solid var(--line); } .plants > div > * { text-align: center; } .plants > div > :first-child { text-align: left; }
  .plants > .days3 { flex: none; height: 3.2em; } .plants > .days3 span { font-size: 1.7em; color: var(--label); } .plants b { font-weight: normal; font-size: 2.3em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.3; } .plants .quiet b { color: var(--label); } .plants .bars3 { justify-content: center; margin: 0; }

  .charts { flex: 1; min-height: 0; display: grid; grid-template: 1fr 1fr / 1fr 1fr; gap: 1.4em 2.4em; }
  .chart { min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
  .chead { display: flex; align-items: baseline; height: 2.8em; white-space: nowrap; }
  .chead .t { font-size: 1.8em; color: var(--label); margin-right: auto; }
  .chead .s { font-size: 2em; margin-left: .55em; } .chead .s small { font-size: .75em; color: var(--label); }
  .chead .s b { display: inline-block; width: .9em; height: .2em; border-radius: .1em; vertical-align: .28em; margin-right: .3em; }
  .hhead { flex: none; display: flex; align-items: center; justify-content: space-between; margin: -.6em 0 .3em; }
  .range { display: flex; justify-content: center; gap: .6em; white-space: nowrap; } .hhead .range { flex: none; }
  .topics { display: flex; margin: 0 .8em 0 -1em; flex: 0 1 auto; min-width: 0; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; overscroll-behavior-x: contain; } .topics::-webkit-scrollbar { display: none; } .topics b { flex: none; font-weight: normal; cursor: pointer; padding: .5em 1em; color: var(--label); white-space: nowrap; } .topics b span { display: block; font-size: 1.7em; line-height: 1.5; border-bottom: 2px solid transparent; }
  .topics.tight { margin-left: -.55em; } .topics.tight b { padding: .5em .55em; }
  /* more names than room: the row scrolls, and fades out where it goes on */
  .topics.more { --l: 0px; --r: 0px; cursor: grab; margin-right: 1.2em; -webkit-mask-image: linear-gradient(90deg, transparent, #000 var(--l), #000 calc(100% - var(--r)), transparent); mask-image: linear-gradient(90deg, transparent, #000 var(--l), #000 calc(100% - var(--r)), transparent); }
  .topics.more.before { --l: 5em; } .topics.more.after { --r: 5em; }
  .topics b.active { color: var(--fg); } .topics b.active span { border-bottom-color: ${BLUE}; } .ha .topics b.active span { border-bottom-color: var(--active); }
  .facts { flex: none; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); align-items: center; height: 11em; border: solid var(--line); border-width: 1px 0; margin-bottom: 1em; } .facts .value { font-size: 4.2em; } .facts .text { font-size: .42em; margin-left: .5em; }
  .facts [data-sunshine] { cursor: pointer; } .facts [data-sunshine] svg { width: .62em; height: .62em; margin-left: .3em; vertical-align: -.02em; fill: none; stroke: var(--label); stroke-width: 3; stroke-linecap: round; } .facts [data-sunshine].active svg { stroke: var(--sun); } .plot .v { fill: var(--fg); }
  /* subpage Review: a year with its months, or a month with its days */
  .reviewbox { flex: 1; min-height: 0; display: flex; flex-direction: column; } .reviewbox[hidden] { display: none; } .reviewbox .yearline:last-child { margin-bottom: .8em; } .reviewbox > p { margin: 0; padding-top: 2em; font-size: 1.8em; color: var(--label); text-align: center; }
  .reviewhead { flex: none; display: flex; align-items: center; height: 4.4em; margin-left: -1.2em; } .reviewhead.top { margin-left: 0; } .reviewhead.top .turn { display: none; } .reviewhead strong { font-weight: 400; font-size: 2.3em; white-space: nowrap; } .reviewhead .note { margin-left: auto; padding-left: 1em; font-size: 1.6em; color: var(--label); text-align: right; min-width: 0; }
  .turn { font-weight: 400; font-size: 2.8em; line-height: 1.5; padding: 0 .5em; cursor: pointer; color: var(--label); } .turn.off { visibility: hidden; }
  .pill { font-weight: 400; cursor: pointer; padding: .6em .4em; } .pill span { display: block; font-size: 1.5em; line-height: 1.5; padding: 0 .7em; border-radius: .75em; color: var(--label); border: 1px solid var(--dim); }
  .yearline { flex: 1; min-height: 0; display: grid; align-items: center; column-gap: 1.2em; border-top: 1px solid var(--line); } .yearline[data-review] { cursor: pointer; } .yearline > span { font-size: 1.8em; white-space: nowrap; } .yearline .num { text-align: right; } .yearline small { font-size: .7em; color: var(--unit); margin-left: .25em; } .yearline .none { color: var(--dim); }
  .yearlist { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow-y: auto; scrollbar-width: none; } .yearlist .yearline { min-height: 3.6em; max-height: 7em; } .yearline.average { color: var(--label); } .average .span { filter: grayscale(1); }
  .yearline.yearhead { flex: none; height: 2.8em; } .yearhead > span { font-size: 1.4em; color: var(--label); overflow: hidden; text-overflow: ellipsis; }
  .yearline .span { position: relative; height: .62em; } .span i { position: absolute; top: 0; bottom: 0; border-radius: .31em; } .span b { position: absolute; top: -.16em; bottom: -.16em; width: .15em; margin-left: -.07em; border-radius: 1px; background: var(--fg); }
  .rained { position: relative; } .rained i { position: absolute; right: 0; bottom: -.2em; height: .16em; border-radius: .08em; background: var(--blue); opacity: .85; }
  .reviewfacts { flex: none; display: grid; gap: .7em 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: .8em 0 .5em; text-align: center; }
  .reviewfacts div { min-width: 0; } .reviewfacts span { display: block; font-size: 1.5em; line-height: 1.2; color: var(--label); white-space: nowrap; } .reviewfacts b { font-weight: 400; font-size: 2.9em; line-height: 1.2; } .reviewfacts i { font-style: normal; font-size: 1.5em; color: var(--unit); margin-left: .25em; } .reviewfacts small { display: block; font-size: 1.35em; line-height: 1.2; color: var(--label); white-space: nowrap; } .reviewfacts div[data-review] { cursor: pointer; }
  .reviewfacts em { font-style: normal; color: var(--on-active, #fff); background: var(--active); border-radius: .7em; padding: 0 .5em; margin-left: .5em; } .reviewfacts.best6 { border-bottom: 0; }
  .reviewplot { flex: 1; min-height: 0; } .reviewplot svg { display: block; width: 100%; height: 100%; } .reviewplot text { fill: var(--label); }
  /* subpage Thunderstorm: distance of the strikes, and how many */
  .stormbox { flex: 1; min-height: 0; display: flex; flex-direction: column; } .stormbox[hidden] { display: none; }
  .stormfacts { flex: none; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); padding: 1.6em 0 1.4em; border-bottom: 1px solid var(--line); text-align: center; }
  .stormfacts span { display: block; font-size: 1.7em; color: var(--label); white-space: nowrap; } .stormfacts b { font-weight: 400; font-size: 4.2em; line-height: 1.2; white-space: nowrap; } .stormfacts b.words { font-size: 3.4em; line-height: 1.482; } .stormfacts i { font-style: normal; font-size: 1.9em; color: var(--unit); margin-left: .25em; }
  .stormhead { flex: none; display: flex; justify-content: space-between; font-size: 1.8em; padding: .7em 0 .3em; color: var(--label); } .stormhead span + span { color: var(--fg); }
  .stormplot { flex: 1; min-height: 0; } .stormplot svg { display: block; width: 100%; height: 100%; } .stormplot text { fill: var(--label); } .stormplot .most { fill: var(--fg); }
  /* subpage Sky: paths of sun and moon, and their times */
  .skybox { flex: 1; min-height: 0; display: flex; flex-direction: column; } .skybox[hidden] { display: none; } .skybox > p { margin: 0; padding-top: 2em; font-size: 1.8em; color: var(--label); text-align: center; }
  .skyplot { flex: 1; min-height: 0; margin-top: 1em; } .skyplot svg { display: block; width: 100%; height: 100%; } .skyplot text { fill: var(--label); }
  .skycols { flex: none; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 4em; padding: .6em 0 .4em; }
  .skybody { display: flex; align-items: center; gap: 1.2em; height: 7em; } .skybody > svg { flex: none; width: 5em; height: 5em; } .skybody b { display: block; font-weight: 400; font-size: 2.3em; line-height: 1.2; } .skybody small { display: block; font-size: 1.5em; line-height: 1.2; color: var(--label); }
  .skyrow { display: flex; align-items: baseline; border-top: 1px solid var(--line); height: 4.3em; line-height: 4.3em; } .skyrow span { flex: 1; min-width: 0; font-size: 1.7em; color: var(--label); white-space: nowrap; } .skyrow small { font-size: 1.5em; color: var(--label); margin-right: .7em; } .skyrow b { font-weight: 400; font-size: 2.3em; white-space: nowrap; }
  .range.off { visibility: hidden; } .best { flex: 1; min-height: 0; display: flex; flex-direction: column; } .best > p { margin: 0; padding-top: 2em; font-size: 1.8em; color: var(--label); text-align: center; }
  .best > div { flex: 1; min-height: 0; display: flex; align-items: center; border-top: 1px solid var(--line); } .best > div:first-child { flex: none; height: 3.6em; color: var(--label); font-size: 1em; }
  .best strong { flex: 1.3; min-width: 0; font-size: 2em; font-weight: 400; } .best span { flex: 1; min-width: 0; } .best strong + span:last-child { flex: 2; } .best > div:first-child span { font-size: 1.6em; }
  .best b { font-size: 2.9em; font-weight: 400; } .best i { font-size: 1.7em; font-style: normal; color: var(--unit); } .best small { display: block; font-size: 1.5em; color: var(--label); } .best em { font-style: normal; color: var(--on-active, #fff); background: var(--active); border-radius: .7em; padding: 0 .6em; margin-left: .6em; }
  .charts.one { display: flex; } .charts.one .chart { flex: 1; }
  .charts.one .rose { flex: 0 0 37em; cursor: pointer; } .rose .plot text { stroke: var(--bg); stroke-width: 5; paint-order: stroke; } .rose .plot .way { fill: var(--fg); stroke: none; }
  .rose .chead .t { position: relative; top: .1em; } .rose .chead svg { flex: none; width: 2em; height: 2em; align-self: center; fill: none; stroke: var(--label); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .rkey { display: flex; justify-content: center; gap: 1.2em; font-size: 1.45em; line-height: 1.6; color: var(--label); white-space: nowrap; } .rose i { display: inline-block; width: .8em; height: .8em; border-radius: .15em; margin-right: .4em; }
  .charts.one .rose.large { flex: 1; flex-direction: row; gap: 4em; padding-top: 1em; } .rose.large .plot { flex: 1.25; } .rinfo { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; }
  .rinfo p { margin: 0; padding: .9em 0; border-bottom: 1px solid var(--line); } .rinfo small { display: block; font-size: 1.6em; color: var(--label); } .rinfo p b { font-size: 3.6em; font-weight: 400; } .rinfo p span { font-size: 1.8em; margin-left: .5em; }
  .rinfo > small { margin: 1.2em 0 .3em; } .rinfo div:not(.chead) { display: flex; align-items: baseline; font-size: 1.7em; line-height: 1.75; } .rinfo div:not(.chead) b { font-weight: 400; margin-left: auto; }
  .range b { font-weight: normal; cursor: pointer; padding: .5em .3em; }
  .range b::before { content: attr(data-label); display: block; font-size: 1.6em; line-height: 1.5; padding: 0 .7em; border-radius: .75em; color: var(--label); border: 1px solid var(--dim); }
  .range b.active::before { color: var(--on-active, #fff); background: var(--active); border-color: var(--active); }
  .plot { flex: 1; min-height: 0; position: relative; touch-action: pan-y; }
  .plot svg { width: 100%; height: 100%; display: block; overflow: visible; }
  .plot .msg { font-size: 1.8em; color: var(--label); padding-top: 2em; text-align: center; }
  .plot text { fill: var(--label); }
  .forecast .outlook { flex: none; font-size: 1.7em; padding-bottom: .55em; } .forecast .chart { flex: 1; border-top: 1px solid var(--line); padding-top: .5em; } .chead .s svg { width: .95em; height: .95em; vertical-align: -.12em; margin-right: .15em; }

  .days { flex: 1.15; min-height: 0; display: flex; align-items: center; }
  .day { flex: 1; min-width: 0; text-align: center; white-space: nowrap; } .day + .day { border-left: 1px solid var(--line); }
  .day .name { font-size: 2.2em; } .day .date { font-size: 1.5em; color: var(--label); margin-top: .3em; }
  .day img, .day .drawn { display: block; height: 8.4em; width: 100%; object-fit: contain; margin: .5em 0; filter: var(--edge, none); }
  .day .hi { font-size: 3.2em; } .day .lo { font-size: 2.2em; color: var(--low); margin-left: .25em; }
  .day .wet { font-size: 1.5em; color: var(--label); margin-top: .7em; height: 1.2em; }
  .day svg { height: 1.1em; width: 1.1em; fill: ${BLUE}; vertical-align: -.15em; margin-right: .25em; }
  /* rain of the day: a bar behind the image and the temperatures, standing on the amount */
  .day { position: relative; isolation: isolate; }
  .day .bar { position: absolute; z-index: -1; left: 14%; right: 14%; bottom: 2.2em; height: calc(var(--rain) * 12.4em); min-height: .3em; background: ${BLUE}; opacity: .38; border-radius: .4em .4em 0 0; }
  .days > .msg { flex: 1; font-size: 2em; line-height: 1.4; color: var(--label); text-align: center; }
  .hours { flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: 1px solid var(--line); padding-top: .6em; }
  .hplot { flex: 1; min-height: 0; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; overscroll-behavior-x: contain; } .hplot::-webkit-scrollbar { display: none; }
  .hplot svg { height: 100%; display: block; } .hplot.more { cursor: grab; }
  .hplot text { fill: var(--label); text-anchor: middle; } .hplot .t, .hplot .d { fill: var(--fg); } .hplot .d { font-weight: bold; } .hplot image { filter: var(--edge, none); }

  .area { flex: 1; min-height: 0; position: relative; overflow: hidden; }
  .holder { position: absolute; left: 0; top: 0; transform-origin: 0 0; line-height: normal; }
  .holder > * { display: block; }
  .holder .msg { font-size: 20px; color: var(--label); padding: 2em; text-align: center; }

  footer { height: 5.6em; flex: none; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: 0 1.6em; }
  .updated, .clock { font-size: 1.6em; color: var(--label); } .clock { white-space: nowrap; }
  .clockbox { display: flex; align-items: center; justify-content: flex-end; }
  .theme { height: 4.8em; width: 4.4em; padding: 1.3em 1.1em; margin-right: .2em; cursor: pointer; fill: none; stroke: var(--label); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  .warning { font-size: 1.6em; color: var(--warn); margin-bottom: .35em; white-space: nowrap; }
  nav { display: flex; height: 100%; }
  button { font: inherit; font-size: 1.9em; color: var(--label); background: none; border: 0; border-top: 2px solid transparent;
    padding: 0 1em; height: 100%; min-width: 5.6em; cursor: pointer; }
  nav.many button { padding: 0 .6em; min-width: 4.4em; }
  /* more than seven pages: the buttons share the room that date and time leave */
  .crowded footer { grid-template-columns: minmax(min-content, 1fr) minmax(0, auto) minmax(max-content, 1fr); column-gap: .8em; } .crowded nav { min-width: 0; }
  .crowded nav.many button { flex: 0 1 auto; min-width: 0; padding: 0 .5em; font-size: 1.6em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .crowded nav.many .with_icon { font-size: 1.9em; padding: 0 .35em; } .crowded nav.many .with_icon span { font-size: .7em; }
  .crowded.icons_only:not(.narrow) nav.many .with_icon { width: 3em; padding: 0; } /* more apart, as far as there is room */
  .crowded .updated, .crowded .warning { line-height: 1.1; white-space: normal; }
  .with_icon { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .1em; --mdc-icon-size: 1.45em; }
  .with_icon svg { height: 1.45em; width: 1.45em; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
  .with_icon span { font-size: .8em; line-height: 1.15; }
  .with_icon > :only-child { height: 1.8em; width: 1.8em; --mdc-icon-size: 1.8em; }
  button.active { color: var(--fg); border-top-color: ${BLUE}; } .ha button.active { border-top-color: var(--active); }

  /* narrow card: three values side by side, see _fit(). 48em wide */
  .narrow section { padding: .8em 1.2em 0; }
  .narrow [data-page="main"], .narrow [data-page="station"] { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-auto-rows: minmax(0, 1fr); }
  .narrow [data-page="main"] { grid-template-rows: 23em; }
  .narrow [data-page="main"] .row, .narrow [data-page="station"] .row { display: contents; }
  .narrow [data-page="main"] .cell, .narrow [data-page="station"] .cell { grid-column: span var(--span, 2); display: flex; flex-direction: column; justify-content: center; border-top: 1px solid var(--line); }
  .narrow.daylight_on [data-page="main"] .cell.first { border-top-color: transparent; }
  .narrow [data-page="station"] { grid-template-rows: 30em; } .narrow .site { grid-column: 1 / -1; grid-template: minmax(0, 1fr) auto / minmax(0, 1fr); gap: 1em; padding-bottom: 1.2em; }
  .narrow .siteinfo { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 2em; } .narrow .siteinfo h3 { font-size: 1.7em; } .narrow .siteinfo p { font-size: 1.45em; gap: .6em; }
  .narrow [data-page="station"].with57 { grid-template-rows: 38em; } .narrow .block57 h3 { flex-wrap: wrap; gap: 0 .5em; }
  .narrow .has57 .siteinfo { gap: .8em 2em; } .narrow .block57 { grid-area: 1 / 2 / 3 / 3; } .narrow .has57 .siteinfo p { padding: .3em 0; }
  .narrow .label { font-size: 1.55em; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; }
  .narrow .value, .narrow [data-page="station"] .value { font-size: 3.7em; margin-top: 0; } .narrow.value_symbols .moving:not(.drop) { height: .75em; margin-right: .08em; vertical-align: -.06em; }
  .narrow .quality { font-size: .38em; margin-left: .4em; } .narrow .compass { height: 8em; } .narrow .cscale { width: 12em; margin-top: .6em; }
  .narrow.alerted [data-page="main"] { grid-template-rows: auto 23em; } .narrow .alert, .narrow .notices { grid-column: 1 / -1; } .narrow .notices { flex-direction: column; align-items: stretch; gap: 0; } .narrow .notices > .alert:not([hidden]) ~ .event { max-width: none; }
  .narrow .top { grid-column: 1 / -1; height: 21.5em; grid-template: 1fr 5em / minmax(29em, auto) minmax(0, 1fr); }
  .narrow .big > [data-v] { font-size: 11.5em; } .narrow .big .unit { font-size: 4em; } .narrow .feels { font-size: .8em; } .narrow .minmax .frost, .narrow .minmax .strike_line, .narrow .minmax .pollen_line { position: static; font-size: 1.6em; align-self: center; }
  .narrow .curve { width: 29em; height: 7em; bottom: 5.6em; } .narrow .weather { grid-row: 1; grid-column: 2; }
  .narrow .minmax { grid-row: 2; grid-column: 1 / -1; display: flex; justify-content: center; gap: 3em; padding: 0; } .narrow .minmax > div { font-size: .82em; white-space: nowrap; }
  .narrow .minmax.with_strike, .narrow .minmax.with_pollen_line { gap: 1.4em; } .narrow .mscale { display: none; }
  .narrow .sunshine { background-position: -44em -2em; background-repeat: no-repeat; background-size: 200em 200em; } .narrow .sunshine i { left: -12em; top: -41em; }
  .narrow .stars .meteor { left: 28em; }
  .narrow .pollen { flex: 2.6; } .narrow .pollen > div { flex-wrap: wrap; gap: .9em 0; } .narrow .plant { flex: 1 0 50%; } .narrow .plants .bars3 i { width: 2.1em; }
  .narrow .airtop { flex: 2.2; } .narrow .airnum { font-size: 9em; } .narrow .airtext { font-size: 3em; }
  .narrow .charts { display: flex; flex-direction: column; gap: .7em; } .narrow .chart { flex: 1; } .narrow .chart.forecast { flex: 1.75; }
  .narrow .charts.one .rose { flex: 1.5; } .narrow .charts.one .rose.large { flex: 1; flex-direction: column; gap: 1em; } .narrow .rose.large .plot { flex: 1; } .narrow .rinfo { flex: none; } .narrow .rinfo p { padding: .5em 0; } .narrow .rinfo p b { font-size: 2.6em; }
  .narrow .reviewhead { height: auto; min-height: 4.4em; flex-wrap: wrap; } .narrow .reviewhead .note { flex-basis: 100%; margin: 0; padding: 0 0 .5em .75em; text-align: left; font-size: 1.5em; } .narrow .reviewhead.top strong { line-height: 1.83; } .narrow .reviewhead.top .note { padding-left: 0; } .narrow .yearline { column-gap: .8em; } .narrow .reviewfacts b { font-size: 2.4em; } .narrow .reviewfacts span { font-size: 1.35em; } .narrow .reviewfacts small { font-size: 1.25em; }
  .narrow .stormfacts { padding: 1em 0; } .narrow .stormfacts span { font-size: 1.35em; } .narrow .stormfacts b { font-size: 2.7em; } .narrow .stormfacts b.words { font-size: 1.6em; line-height: 2.025; } .narrow .stormfacts i { font-size: 1.4em; } .narrow .stormhead { font-size: 1.6em; }
  .narrow .skycols { gap: 0 2em; } .narrow .skybody { align-items: center; gap: .8em; height: 8em; } .narrow .skybody > svg { width: 4em; height: 4em; } .narrow .skybody b { font-size: 1.9em; } .narrow .skyrow span { font-size: 1.45em; } .narrow .skyrow small { display: none; } .narrow .skyrow b { font-size: 2em; }
  .narrow .range.off { display: none; } .narrow .best strong { font-size: 1.6em; } .narrow .best b { font-size: 2.3em; } .narrow .best i { font-size: 1.4em; }
  .narrow .range b::before { font-size: 1.7em; }
  .narrow .hhead { flex-direction: column; align-items: stretch; } .narrow .topics { justify-content: space-between; margin: 0 -.5em; } .narrow .topics b { padding: .5em; } .narrow .topics b span { font-size: 1.55em; } .narrow .topics.tight b { padding: .5em .4em; } .narrow .topics.more { justify-content: flex-start; margin-right: -.5em; } .narrow .topics.more b { padding: .5em .8em; }
  .narrow .facts { height: auto; grid-auto-flow: row; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 1.2em 0; padding: 1.2em 0; } .narrow .facts .cell { grid-column: span var(--span, 2); } .narrow .facts .value { font-size: 3.2em; white-space: normal; }
  .narrow .days { flex: 1.9; flex-direction: column; align-items: stretch; justify-content: center; }
  .narrow .day { flex: 1; max-height: 8.5em; min-height: 0; display: grid; grid-template: 1fr 1fr / 8.5em 7.5em minmax(0, 1fr) auto; column-gap: 1em; text-align: left; } .narrow .day + .day { border-left: 0; border-top: 1px solid var(--line); }
  .narrow .day .name { align-self: end; } .narrow .day .date { grid-area: 2 / 1; }
  .narrow .day img, .narrow .day .drawn { grid-area: 1 / 2 / 3 / 3; height: 5.4em; margin: 0; align-self: center; }
  .narrow .day .temps { grid-area: 1 / 4 / 3 / 5; align-self: center; text-align: right; } .narrow .day .lo { display: inline-block; min-width: 2.6em; }
  .narrow .day .wet { grid-area: 1 / 3 / 3 / 4; align-self: center; margin: 0; }
  .narrow .day .bar { grid-area: 1 / 3 / 3 / 4; position: static; align-self: center; height: 3em; min-height: 0; width: calc(var(--rain) * 100%); min-width: .3em; border-radius: 0 .4em .4em 0; }
  .narrow .day .wet { padding-left: .5em; color: var(--unit); }
  .narrow .days > .msg { flex: none; }
  .narrow footer { height: 9.4em; grid-template: 5.8em 1fr / auto 1fr; padding: 0 1.2em .4em; }
  .narrow nav { grid-area: 1 / 1 / 2 / 3; } .narrow nav button { flex: 1 1 auto; min-width: 0; padding: 0 .3em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .narrow nav.many button { font-size: 1.6em; }
  .narrow.crowded nav.many button { flex: 1 1 auto; } .narrow.crowded nav.many .with_icon { padding: 0 .1em; } .narrow.crowded nav.many .with_icon span { font-size: .65em; }
  .narrow.crowded.words footer { height: 13.6em; grid-template-rows: 10em 1fr; } .narrow.crowded.words nav { display: grid; grid-template-columns: repeat(var(--columns), minmax(0, 1fr)); } .narrow.crowded.words nav button { height: 3.333em; padding: 0; font-size: 1.5em; } /* names in two rows */
  .narrow .status, .narrow .clockbox { grid-row: 2; } .narrow .updated, .narrow .clock, .narrow .warning { font-size: 1.4em; } .narrow .warning { margin: 0; } .narrow .warning:not([hidden]) + .updated { display: none; }
  .narrow .theme { height: 3.6em; width: 3.6em; padding: .7em; }
${PICTURE_STYLE}
</style>`;

/* State of a room and the tip for airing: if both do not fit in one line, the state drops into a second one that is hidden */
const TIPPED = "display: flex; flex-flow: row-reverse wrap; justify-content: flex-end; height: 1.25em; overflow: hidden";

/* Rooms page of the large card: a list that can be scrolled, and one room large */
const ROOMS_PAGE_STYLE = `<style>
  .rlist { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow-y: auto; overscroll-behavior-y: contain; scrollbar-width: none; } .rlist::-webkit-scrollbar { display: none; }
  .rlist.more .rm { flex: 0 0 15.4%; } /* six and a half rooms: the cut one shows that there are more */
  .rm { flex: 1 1 0; min-height: 0; max-height: 12em; display: flex; align-items: center; gap: 1.4em; cursor: pointer; } .rm + .rm { border-top: 1px solid var(--line); }
  .led { flex: none; width: 1.2em; height: 1.2em; border-radius: 50%; }
  .rm .who { flex: 1 1 19em; min-width: 0; } .rm .who > * { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.25; }
  .rm .who span { font-size: 2.4em; } .rm small { font-size: 1.5em; color: var(--label); } .rm .who small { margin-top: .15em; }
  .rm small i, .rm small em, .comfort i, .comfort em { font-style: normal; } .tipped em { color: ${BLUE}; } .rm .who small.tipped { ${TIPPED} } .rm .tipped em { order: -1; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
  [data-page="rooms"] .signs { display: flex; gap: .5em; flex: none; } .rm .signs { width: 8.2em; justify-content: flex-end; }
  [data-page="rooms"] .signs svg, .heating { flex: none; width: 2.4em; height: 2.4em; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; color: var(--label); }
  [data-page="rooms"] .signs .sign_presence { color: ${BLUE}; fill: currentColor; } [data-page="rooms"] .signs .low { color: var(--warn); }
  .rlist.areas .rm .signs { width: 12.4em; flex-wrap: wrap; gap: .3em .45em; } .rlist.areas .mini { width: 9.8em; } /* room for more symbols, if need be in two rows */
  ${SIGN_STYLE}
  .chips { flex: none; display: flex; flex-wrap: wrap; gap: .9em; padding: 1.1em 0; border-bottom: 1px solid var(--line); } .chips > b { display: flex; align-items: center; gap: .8em; font-weight: normal; border: 1px solid var(--dim); border-radius: 3em; padding: .75em 1.4em; min-width: 0; max-width: 34em; cursor: pointer; } .chips > .rest { cursor: default; }
  .chips svg { flex: none; width: 2.2em; height: 2.2em; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; color: var(--label); } .chips .sign_presence { color: ${BLUE}; fill: currentColor; } .chips .low { color: var(--warn); }
  .chips span { font-size: 1.7em; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mini { flex: none; width: 14em; height: 5.4em; } .mini svg, .past svg { display: block; width: 100%; height: 100%; }
  .mini .area, .past .area { fill: ${ORANGE}; opacity: .16; } .mini .line, .past .line { fill: none; stroke: ${ORANGE}; stroke-width: 2; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
  .rm .hu { flex: none; width: 6.5em; text-align: right; white-space: nowrap; color: var(--label); } .rm .hu span { font-size: 2em; } .rm .hu .unit { font-size: 1.7em; }
  .rm .no { flex: none; width: 11.5em; text-align: right; white-space: nowrap; font-weight: bold; } .rm .no > * { font-size: 4.2em; font-style: normal; }
  .rm .tg { flex: none; width: 26em; display: flex; align-items: center; gap: 1em; border-left: 1px solid var(--line); padding-left: 1.6em; min-height: 4.6em; }
  .rm .tg > div { min-width: 0; } .rm .tg span { display: block; font-size: 2.5em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.2; } .rm .tg small { display: block; white-space: nowrap; } .tg.off span, .set.off div > span { color: var(--label); }
  .rlist.cold .tg { display: none; }

  .rone { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .rone .hd { flex: none; height: 5em; display: flex; align-items: center; gap: 1em; border-bottom: 1px solid var(--line); white-space: nowrap; }
  .rone .hd .nm { font-size: 2.4em; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; } .rone .hd small { font-size: 1.7em; color: var(--label); }
  .rone .close { flex: none; margin: 0 -1.6em 0 auto; width: 6.4em; height: 5em; padding: 1.4em 2.1em; cursor: pointer; fill: none; stroke: var(--label); stroke-width: 2; stroke-linecap: round; }
  .rone .two { flex: none; height: 22em; display: flex; border-bottom: 1px solid var(--line); }
  .rone .lf { flex: 0 0 41em; display: flex; flex-direction: column; justify-content: center; } .rone.cold .lf { flex: 1; }
  .rone .now { white-space: nowrap; line-height: 1; } .rone .now [data-v] { font-size: 12em; font-weight: bold; letter-spacing: -.03em; } .rone .now .unit { font-size: 4.4em; vertical-align: 1.05em; color: var(--fg); }
  .rone p { margin: 0; font-size: 1.8em; line-height: 1.3; color: var(--label); } .rone .lf p { margin-top: .5em; } .rone p .unit { font-size: 1em; color: inherit; }
  .rone .rt { flex: 1; min-width: 0; border-left: 1px solid var(--line); padding-left: 3em; display: flex; flex-direction: column; justify-content: center; gap: 1.5em; }
  .set { display: flex; align-items: center; justify-content: space-between; padding: 0 1em; } .set > div { display: flex; align-items: center; gap: 1.2em; min-width: 0; } .set > div > span { font-size: 5.4em; font-weight: bold; white-space: nowrap; }
  .set > b { flex: none; width: 7em; height: 7em; border-radius: 50%; background: var(--line2); cursor: pointer; display: flex; align-items: center; justify-content: center; } .set > b:active { background: var(--dim); } .set.fixed > b { visibility: hidden; }
  .set > b svg { width: 2.4em; height: 2.4em; fill: none; stroke: var(--fg); stroke-width: 2.4; stroke-linecap: round; }
  .modes { display: flex; gap: .9em; } .modes b { flex: 1 1 0; min-width: 0; font-weight: normal; cursor: pointer; text-align: center; border: 1px solid var(--dim); border-radius: 3em; padding: 1.25em .4em; }
  .modes span { display: block; font-size: 1.7em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.25; } .modes .active { background: var(--active); border-color: var(--active); color: var(--on-active, #fff); }
  .rone .next { text-align: center; min-height: 1.3em; }
  .past { flex: 1; min-height: 0; margin: 0 -1.6em; position: relative; display: flex; flex-direction: column; justify-content: space-between; } .past svg { position: absolute; left: 0; top: 4.4em; height: calc(100% - 4.4em); }
  .past p { position: relative; display: flex; justify-content: space-between; padding: .8em .9em .6em; } .past .span { color: var(--fg); } .past.reading .span { white-space: pre; }
  .past { touch-action: pan-y; } .past path { vector-effect: non-scaling-stroke; } .past .cursor { stroke: var(--label); stroke-width: 1px; } .past .knob { fill: none; stroke: var(--fg); stroke-width: 10px; stroke-linecap: round; }

  .narrow .rm { gap: 0 1em; display: grid; align-content: center; align-items: center; grid-template: auto auto / auto minmax(0, 1fr) auto auto 14.6em; grid-template-areas: "led who signs no tg" "led who signs hu tg"; max-height: 10.5em; }
  .narrow .rlist.cold .rm { grid-template-columns: auto minmax(0, 1fr) auto auto 0; }
  .narrow .mini { display: none; } .narrow .led { grid-area: led; } .narrow .rm .who { grid-area: who; } .narrow .rm .signs { grid-area: signs; width: auto; } .narrow .rm .hu { grid-area: hu; width: auto; } .narrow .rm .no { grid-area: no; width: auto; } .narrow .rm .tg { grid-area: tg; width: auto; padding-left: 1em; gap: .8em; }
  .narrow .rm .who span { font-size: 2.1em; } .narrow .rm .no > * { font-size: 3.2em; } .narrow .rm .hu span { font-size: 1.6em; } .narrow .rm .hu .unit { font-size: 1.4em; } .narrow .rm .tg span { font-size: 2.2em; } .narrow .rm .tg .heating { display: none; } .narrow .rm .tg small { white-space: normal; line-height: 1.25; font-size: 1.35em; }
  .narrow .rone .two { height: auto; flex-direction: column; } .narrow .rone .lf { flex: none; padding: 1.6em 0; } .narrow .rone .rt { flex: none; border-left: 0; border-top: 1px solid var(--line); padding: 1.8em 0; }
  .narrow .rm .signs { display: grid; grid-template-rows: repeat(2, auto); grid-auto-flow: column; gap: .2em; } .narrow .rm .signs svg { width: 2.1em; height: 2.1em; } .narrow .rlist.areas .rm .signs { width: auto; gap: .2em; } .narrow .rlist.areas .rm { column-gap: .8em; } .narrow .rlist.areas .who span { font-size: 1.95em; } .narrow .chips { flex-wrap: nowrap; gap: .6em; padding: .9em 0; } .narrow .chips > b { padding: .6em 1.1em; gap: .5em; } .narrow .chips > .rest { flex: none; } /* one above the other, to leave room for the name */
  .narrow .past { margin: 0 -1.2em; } .narrow .rone .close { margin-right: -1.2em; } .narrow .rone .hd small.open { display: none; }
</style>`;
/** The symbols of a room, hidden until something is on or open. With an area there are more of them. */
const roomSigns = (keys, more = () => "") => `<div class="signs">${keys.map((key) => `<svg viewBox="0 0 24 24" class="sign_${key}" data-sign="${key}"${more(key)} role="img" hidden><title></title><path d="${SIGN_PATHS[key]}"/><text x="21" y="24"></text></svg>`).join("")}</div>`;
const signsOf = (room) => [...(room.area ? ["smoke", "water", "light", "tv", "music"] : []), "presence", "window", "battery"];
const CURVE = `<svg viewBox="0 0 ${BUCKETS - 1} 100" preserveAspectRatio="none" aria-hidden="true"><path class="area"/><path class="line"/><path class="cursor"/><path class="knob"/></svg>`;
const RADIATOR = () => `<svg viewBox="0 0 24 24" class="heating" aria-hidden="true"><path d="${HEATING}"/></svg>`;


const NARROW = 600; // px: a card less wide than this gets the narrow layout
/** The values of a page three in a row; the last rows have two if there is no third one. */
const spanCells = (cells) => cells.forEach((el, i) => {
  const n = cells.length, wide = n === 1 ? 1 : [0, 4, 2][n % 3]; // this many at the end are wider
  el.style.setProperty("--span", n === 1 ? 6 : i >= n - wide ? 3 : 2);
  el.classList.toggle("first", i < (n === 4 || n === 2 ? 2 : 3));
});

// Theme of the cards on extra pages: black, like the rest of the display
const EMBED_THEME = "--ha-card-background:var(--embed,var(--bg));--card-background-color:var(--bg);--ha-card-border-width:0;--ha-card-box-shadow:none;--ha-card-backdrop-filter:none;" +
  "--restore-card-border-width:0;--restore-card-border-radius:0;--restore-card-box-shadow:none;" + // stacks give these to their cards
  "--primary-text-color:var(--fg);--secondary-text-color:var(--label);--ha-card-header-color:var(--label);";
/** Theme "ha": the frame is around the whole card, so the cards in it have none, not even one set by their own or the theme's styles. */
const NO_FRAME = `ha-card, ha-card::before, ha-card::after { border: 0 !important; border-radius: 0 !important; outline: 0 !important; box-shadow: none !important;
  -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }`;
function removeFrame(el) {
  if (!el.shadowRoot) return;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(NO_FRAME);
  el.shadowRoot.adoptedStyleSheets = [...el.shadowRoot.adoptedStyleSheets, sheet];
}
const EXTRA_WIDTH = 928; // px an extra card is laid out with before it is scaled to the page

/* ---------- weather images ---------- */

const missingPictures = new Set(); // so that a missing image does not flicker with each update
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pictureUrl = (folder, name) => (folder ? `${String(folder).replace(/\/?$/, "/")}${name}.png` : "");

/* Drawn weather images, in place of images that are missing in the folder; 175 x 120 like those */
const DRAWN = (() => {
  const CLOUD = "M52 92a24 24 0 0 1-3-47.8a34 34 0 0 1 64-10a29 29 0 0 1 22 57.8z", UP = "translate(6 -12) scale(.93)", FRONT = "translate(22 22) scale(.86)", SMALL = "translate(72 50) scale(.5)";
  // "#name" becomes a fill that only this image uses, see drawPicture()
  const sun = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 1.75}" fill="#glow"/><g stroke="#ffc02e" stroke-width="${r * 0.2}" stroke-linecap="round">${
    [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M${r * 1.32} 0h${r * 0.3}" transform="translate(${x} ${y}) rotate(${a})"/>`).join("")}</g><circle cx="${x}" cy="${y}" r="${r}" fill="#sun"/>`;
  const moon = (x, y, r) => `<path d="M${x + r * 0.25} ${y - r}a${r} ${r} 0 1 0 ${r * 0.72} ${r * 1.32}a${r * 0.82} ${r * 0.82} 0 0 1 ${-r * 0.72} ${-r * 1.32}z" fill="#moon"/>`;
  const star = (x, y, r) => `<path transform="translate(${x} ${y}) scale(${r})" d="M0-1Q.15-.15 1 0Q.15.15 0 1Q-.15.15-1 0Q-.15-.15 0-1z" style="fill:var(--pale)"/>`;
  const cloud = (place, fill = "cloud") => `<g transform="${place}"><path d="${CLOUD}" fill="#${fill}" filter="#shadow"/><path d="M55 49a27 27 0 0 1 50-9" fill="none" stroke="#fff" stroke-opacity="${fill === "dark" ? 0.35 : 0.8}" stroke-width="3.5" stroke-linecap="round"/></g>`;
  const drop = (x, y) => `<path transform="translate(${x} ${y})" d="M0 0c5 7 7 10.500 7 14a7 7 0 0 1-14 0c0-3.500 2-7 7-14z" fill="#drop"/>`;
  const flake = (x, y) => `<path transform="translate(${x} ${y})" d="M-7 0H7M-3.500-6.100L3.500 6.100M3.500-6.100L-3.500 6.100" style="fill:none;stroke:var(--pale)" stroke-width="2.6" stroke-linecap="round"/>`;
  const icicle = (x, length, r = 5) => `<path transform="translate(${x} 70)" d="M${-r} 0H${r}Q${r * 0.4} ${length * 0.5} 0 ${length}Q${-r * 0.4} ${length * 0.5} ${-r} 0z" fill="#ice"/>`; // hangs below a cloud at UP
  const lines = (d) => `<path d="${d}" style="fill:none;stroke:var(--mist)" stroke-width="7" stroke-linecap="round"/>`;
  const bolt = `<path d="M96 64l-19 27h13l-7 24 25-32h-14l10-19z" fill="#bolt" filter="#shadow"/>`, mist = lines("M46 80h84M58 94h84M42 108h70");
  const dark = cloud(UP, "dark"), storm = drop(64, 84) + drop(126, 84) + dark + bolt, cloudy = cloud("translate(74.700 9.500) scale(.62)", "dark") + cloud("translate(-8 8)");
  return {
    sunny: sun(88, 60, 30), "clear-night": moon(84, 60, 34) + star(124, 34, 9) + star(138, 62, 6) + star(118, 82, 5),
    fair: sun(80, 54, 29) + cloud(SMALL), "fair-night": moon(80, 54, 32) + cloud(SMALL),
    "partly-cloudy": sun(66, 44, 24) + cloud(FRONT), "partly-cloudy-night": moon(64, 42, 28) + cloud(FRONT), cloudy, "cloudy-night": cloudy,
    rain: drop(66, 82) + drop(92, 90) + drop(118, 82) + dark, sleet: drop(66, 84) + flake(93, 100) + drop(119, 84) + dark,
    snow: flake(66, 92) + flake(93, 103) + flake(120, 92) + cloud(UP), snowstorm: flake(60, 92) + flake(124, 92) + dark + bolt,
    "freezing-rain": icicle(53, 26) + drop(72, 84) + icicle(92, 34, 6) + drop(112, 84) + icicle(131, 24) + dark,
    frost: icicle(50, 20) + icicle(63, 34, 6) + icicle(77, 24) + icicle(94, 42, 6.5) + icicle(111, 26) + icicle(123, 35, 6) + icicle(135, 18) + cloud(UP),
    thunderstorm: storm, "thunderstorm-day": sun(58, 34, 20) + storm, "thunderstorm-night": moon(56, 32, 22) + storm,
    fog: cloud(UP) + mist, haze: sun(88, 46, 22) + mist,
    windy: lines("M36 48h66a14 14 0 1 0-14-14M36 66h92a15 15 0 1 1-15 15M36 84h50a11 11 0 1 1-11 11"),
  };
})();
const DRAWN_FILLS = (() => {
  const stops = (list) => list.map(([at, color, opacity = 1]) => `<stop offset="${at}" style="stop-color:${color};stop-opacity:${opacity}"/>`).join("");
  const down = (...list) => ["linearGradient", `x1="0" y1="0" x2="0" y2="1"`, stops(list)], round = (place, ...list) => ["radialGradient", place, stops(list)];
  return {
    sun: round(`cx=".38" cy=".34" r=".75"`, [0, "#fff6c2"], [0.45, "#ffd23e"], [1, "#f28c0f"]), glow: round("", [0.5, "#ffc933", 0.55], [1, "#ffb300", 0]),
    moon: round(`cx=".36" cy=".34" r=".8"`, [0, "var(--moon1)"], [0.6, "var(--moon2)"], [1, "var(--moon3)"]),
    cloud: down([0, "#fff"], [0.55, "#d3dae2"], [1, "#93a0ae"]), dark: down([0, "#c3ccd6"], [0.55, "#8593a2"], [1, "#53606e"]),
    drop: down([0, "#8ecbff"], [1, "#1f78d8"]), bolt: down([0, "#fff2a0"], [1, "#ffae00"]), ice: down([0, "#f2faff"], [0.5, "#b5dcf8"], [1, "#6db3e8"]),
    shadow: ["filter", `x="-20%" y="-20%" width="140%" height="150%"`, `<feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".35"/>`],
  };
})();
let drawn = 0;
function drawPicture(name, cls = "", place = "") {
  // Each image has fills of its own: those of a hidden image can't be used by another one
  const id = `drawn${drawn++}`, used = new Set();
  const body = (DRAWN[name] || DRAWN.cloudy).replace(/(fill|filter)="#([a-z]+)"/g, (_, attribute, fill) => { used.add(fill); return `${attribute}="url(#${id}${fill})"`; });
  const fills = [...used].map((fill) => { const [tag, attributes, content] = DRAWN_FILLS[fill]; return `<${tag} id="${id}${fill}" ${attributes}>${content}</${tag}>`; }).join("");
  return `<svg class="drawn ${cls}" viewBox="0 0 175 120" aria-hidden="true" ${place}><defs>${fills}</defs>${body}</svg>`;
}
/** Class and address of an image; the drawn one has to follow right after it. */
const pictureAttributes = (name, src, cls = "", attribute = "src") =>
  `data-picture="${name}" class="${cls}${!src || missingPictures.has(src) ? " missing" : ""}"${src ? ` ${attribute}="${esc(src)}"` : ""}`;
/** Show the drawn image if an image in here can't be loaded, and the image again as soon as it is there. */
function watchPictures(root) {
  const seen = (e) => {
    const img = e.target;
    if (!img.dataset || !img.dataset.picture) return;
    const src = img.getAttribute("src") || img.getAttribute("href"), missing = e.type === "error";
    missingPictures[missing ? "add" : "delete"](src);
    img.classList.toggle("missing", missing);
  };
  root.addEventListener("error", seen, true);
  root.addEventListener("load", seen, true);
}

/* ---------- forecast from the air pressure ---------- */

/*
 * Zambretti forecaster (Negretti & Zambra, 1915): sea-level pressure + 3 h trend + season -> one of 26 forecasts (A..Z),
 * valid for roughly the next 12 hours. The pressure history comes from the recorder of Home Assistant.
 */
const ZAMBRETTI_TEXT = {
  en: {
    A: "Settled fine", B: "Fine weather", C: "Becoming fine",
    D: "Fine, becoming less settled", E: "Fine, possible showers",
    F: "Fairly fine, improving", G: "Fairly fine, possible showers early",
    H: "Fairly fine, showery later", I: "Showery early, improving",
    J: "Changeable, mending", K: "Fairly fine, showers likely",
    L: "Rather unsettled, clearing later", M: "Unsettled, probably improving",
    N: "Showery, bright intervals", O: "Showery, becoming less settled",
    P: "Changeable, some rain", Q: "Unsettled, short fine intervals",
    R: "Unsettled, rain later", S: "Unsettled, some rain",
    T: "Mostly very unsettled", U: "Occasional rain, worsening",
    V: "Rain at times, very unsettled", W: "Rain at frequent intervals",
    X: "Rain, very unsettled", Y: "Stormy, may improve", Z: "Stormy, much rain",
    rising_fast: "Rising rapidly", rising: "Rising", steady: "Steady", falling: "Falling", falling_fast: "Falling rapidly",
    collecting: "Collecting pressure history…", noweather: "Weather entity unavailable", unavailable: "Pressure sensor unavailable", unknown: "Entity not found:",
    same: "Little change", trend_sun: "Sunny", trend_fair: "Sun and clouds", trend_clouds: "Cloudy", trend_rain: "Rain", trend_storm: "Stormy",
    extended: "Extended", trend: "pressure trend over", wind: "wind", clouds: "clouds", rain_now: "rain now",
    next: "next ~12 h", sealevel: "sea level", fog: "Fog", now: "now", last: "Last",
  },
  de: {
    A: "Beständig schön", B: "Schönes Wetter", C: "Wird schön",
    D: "Schön, wird unbeständiger", E: "Schön, vereinzelt Schauer",
    F: "Ziemlich schön, Besserung", G: "Ziemlich schön, anfangs Schauer möglich",
    H: "Ziemlich schön, später Schauer", I: "Anfangs Schauer, Besserung",
    J: "Wechselhaft, Besserung", K: "Ziemlich schön, Schauer wahrscheinlich",
    L: "Eher unbeständig, später aufklarend", M: "Unbeständig, wahrscheinlich Besserung",
    N: "Schauer, mit Aufheiterungen", O: "Schauer, wird unbeständiger",
    P: "Wechselhaft, etwas Regen", Q: "Unbeständig, kurze schöne Abschnitte",
    R: "Unbeständig, später Regen", S: "Unbeständig, etwas Regen",
    T: "Überwiegend sehr unbeständig", U: "Zeitweise Regen, Verschlechterung",
    V: "Zeitweise Regen, sehr unbeständig", W: "Häufig Regen",
    X: "Regen, sehr unbeständig", Y: "Stürmisch, evtl. Besserung", Z: "Stürmisch, viel Regen",
    rising_fast: "Stark steigend", rising: "Steigend", steady: "Gleichbleibend", falling: "Fallend", falling_fast: "Stark fallend",
    collecting: "Sammle Luftdruckverlauf…", noweather: "Wetter-Entität nicht verfügbar", unavailable: "Luftdrucksensor nicht verfügbar", unknown: "Entität nicht gefunden:",
    same: "Wenig Änderung", trend_sun: "Sonnig", trend_fair: "Sonne und Wolken", trend_clouds: "Bewölkt", trend_rain: "Regen", trend_storm: "Stürmisch",
    extended: "Erweitert", trend: "Tendenz der letzten", wind: "Wind", clouds: "Wolken", rain_now: "Regen",
    next: "nächste ~12 h", sealevel: "Meereshöhe", fog: "Nebel", now: "jetzt", last: "Letzte",
  },
};
// Forecast letters from high to low pressure
const ZAMBRETTI = { falling: "ABDHORUXZ", steady: "ABEKNPSWXZ", rising: "ABCFGIJLMQTYZ" };
// Letters -> image by day and by night
const LETTER_IMAGES = {
  AB: ["sunny", "clear-night"], C: ["fair", "fair-night"], DEFGH: ["partly-cloudy", "partly-cloudy-night"], JLMQ: ["cloudy", "cloudy-night"],
  IKNOPRSTUVWX: ["rain", "rain"], Y: ["thunderstorm-day", "thunderstorm-night"], Z: ["thunderstorm", "thunderstorm"],
};
const byLetter = (table, letter) => table[Object.keys(table).find((key) => key.includes(letter))];

/** p: sea-level pressure in hPa; trend: "rising", "steady" or "falling"; month: 1 to 12. */
function zambretti(p, trend, month, south, seasonAdjust) {
  const summer = south ? month <= 3 || month >= 10 : month >= 4 && month <= 9, letters = ZAMBRETTI[trend];
  let i;
  if (trend === "falling") i = Math.round(127 - 0.12 * p) - 1 - (seasonAdjust && summer ? 1 : 0); // falling in summer: less bad
  else if (trend === "rising") i = Math.round(185 - 0.16 * p) - 20 + (seasonAdjust && !summer ? 1 : 0); // rising in winter: less good
  else i = Math.round(144 - 0.13 * p) - 10;
  return letters[Math.min(letters.length - 1, Math.max(0, i))];
}

/**
 * Forecast method "extended": own corrections of the pressure, in hPa, before the forecaster looks up its letter. Each one is left out without a value.
 * angle: wind from, in degrees; turn: change of the wind direction in 6 h, clockwise positive; clouds: 0 (clear) to 3 (overcast); wet: it is raining.
 */
function extended(p, trend, month, south, seasonAdjust, { angle, turn, clouds, wet }) {
  const from = angle == null ? null : south ? 180 - angle : angle, right = (south ? -1 : 1) * (turn || 0);
  const wind = (from == null ? 0 : 8 * Math.cos(((from - 20) * Math.PI) / 180)) // northerly wind is better than the pressure says, southerly wind worse
    + (right >= 45 ? 4 : right <= -45 ? -4 : 0); // turning to the right: the low has passed, to the left: the next one comes
  const sky = clouds == null ? 0 : [3, 0, -2, -4][clouds], letter = zambretti(p + Math.min(12, Math.max(-12, wind + sky)), trend, month, south, seasonAdjust);
  const least = { rising: "I", steady: "P", falling: "U" }[trend]; // while it rains, the forecast has to know about it
  return { letter: wet && letter < least ? least : letter, wind, sky };
}
// Forecast method "trend": the images
const TREND_IMAGES = { sun: "sunny", fair: "partly-cloudy", clouds: "cloudy", rain: "rain", storm: "windy" };
/** Forecast from the change of the pressure (delta) and the forecast before (last). Sun stays until the pressure falls, storm until it rises, and any other until the next change. */
function trendForecast(delta, last, { slow, rain, fast }) {
  if (delta <= -fast) return "storm";
  if (delta >= fast) return "sun";
  if (delta >= slow) return last === "sun" ? last : "fair";
  if (delta <= -slow) return last === "storm" ? last : delta <= -rain ? "rain" : "clouds";
  return last;
}
const CLOUD_IMAGES = ["sunny", "partly-cloudy", "cloudy", "cloudy"];
const dayAndNight = (name) => [name, { sunny: "clear-night", fair: "fair-night", "partly-cloudy": "partly-cloudy-night", cloudy: "cloudy-night" }[name] || name];
// Clouds from the condition of a weather entity
const CONDITION_CLOUDS = { sunny: 0, "clear-night": 0, partlycloudy: 1, "windy-variant": 2, cloudy: 3, fog: 3, rainy: 3, pouring: 3, snowy: 3, "snowy-rainy": 3, hail: 3, lightning: 3, "lightning-rainy": 3 };
/** Radiation of a clear sky in W/m² at a height of the sun in degrees (Haurwitz formula). */
function clearSky(height) {
  const sin = Math.sin((height * Math.PI) / 180);
  return sin > 0 ? 1098 * sin * Math.exp(-0.057 / sin) : 0;
}
const LUX = 126.7; // lx per W/m² of sunlight
/** Height of the sun in degrees, to about 0.1. */
function sunHeight(ms, latitude, longitude) {
  const rad = Math.PI / 180, d = ms / DAY - 10957.5, g = (357.529 + 0.98560028 * d) * rad;
  const l = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, tilt = 23.439 * rad;
  const declination = Math.asin(Math.sin(tilt) * Math.sin(l)), hour = (280.46062 + 360.98564737 * d + longitude) * rad - Math.atan2(Math.cos(tilt) * Math.sin(l), Math.cos(l));
  return Math.asin(Math.sin(latitude * rad) * Math.sin(declination) + Math.cos(latitude * rad) * Math.cos(declination) * Math.cos(hour)) / rad;
}

const HPA = { pa: 0.01, kpa: 10, inhg: 33.8639, mmhg: 1.33322, psi: 68.9476 };
/** Reading of the sensor -> hPa at sea level (barometric formula at 15 °C). */
function seaLevel(raw, unit, altitude) {
  const v = parseFloat(raw);
  if (!isFinite(v)) return null;
  const p = v * (HPA[(unit || "").toLowerCase()] || 1);
  return altitude ? p * Math.pow(1 - (0.0065 * altitude) / (15 + 0.0065 * altitude + 273.15), -5.257) : p;
}

/** State of the barometer. If it is missing or has no value: the air pressure that the weather entity reports, in the same form. */
function pressureState(hass, barometer, weather) {
  const s = hass.states[barometer], w = hass.states[weather], a = (w && w.attributes) || {};
  if ((s && isFinite(parseFloat(s.state))) || !isFinite(parseFloat(a.pressure))) return s;
  return { entity_id: weather, state: String(a.pressure), last_updated: w.last_updated, attributes: { unit_of_measurement: a.pressure_unit } };
}

/** Least-squares slope of [{ t: ms, v }] per hour. */
function slopePerHour(points) {
  const n = points.length;
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const p of points) {
    const x = (p.t - points[0].t) / HOUR;
    sx += x; sy += p.v; sxx += x * x; sxy += x * p.v;
  }
  const den = n * sxx - sx * sx;
  return den ? (n * sxy - sx * sy) / den : null;
}

const trendArrow = (label) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7" transform="rotate(${{ rising_fast: -90, rising: -45, steady: 0, falling: 45, falling_fast: 90 }[label]} 12 12)" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const DIAL = [950, 1050]; // hPa: the scale of the barometer

/** View "icon": only the weather image (Weather page); "text": the forecast (History page, which draws the chart); "dial" and "wide": the pressure card. */
class FireHd8PressureForecast extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    watchPictures(this.shadowRoot);
  }

  /** card: the weather card, for its language and number format. */
  setup(card, config) {
    this._card = card;
    this._config = { altitude: 0, hemisphere: "north", trend_hours: 3, history_hours: 24, show_graph: true, season_adjust: true, fog_humidity: 95, image_version: 1, ...config };
    this._history = null;
    if (this._config.view !== "icon") {
      this.addEventListener("click", () => {
        const e = new Event("hass-more-info", { bubbles: true, composed: true });
        const s = this._pressure;
        e.detail = { entityId: s ? s.entity_id : this._config.weather || this._config.entity };
        this.dispatchEvent(e);
      });
    }
  }

  set hass(hass) { this._hass = hass; this._update(false); }

  connectedCallback() {
    // Also without new values the trend has to go on
    this._timer = setInterval(() => this._fetchHistory(), 5 * 60000);
    this._update(true);
  }

  disconnectedCallback() { clearInterval(this._timer); }

  /** Image in use, e.g. "partly-cloudy-night"; "" without one. */
  get picture() {
    const img = this.shadowRoot.querySelector("[data-picture]");
    if (!img) return "";
    return (/([^/]+)\.png/.exec(img.getAttribute("src") || "") || [])[1] || img.dataset.picture;
  }

  /* ----- data ----- */

  _hours(key, standard) { return Number(this._config[key]) || standard; }
  get _pressure() { return pressureState(this._hass, this._config.entity, this._config.weather); }
  /** The altitude belongs to the barometer; weather entities report the pressure at sea level. */
  _reading(state, unit, id) { return seaLevel(state, unit, id === this._config.entity ? Number(this._config.altitude) || 0 : 0); }
  get _window() { return Math.max(this._hours("history_hours", 24), this._hours("trend_hours", 3)) * HOUR; }

  async _fetchHistory() {
    const source = this._hass && this._config && this._pressure;
    if (!source || this._fetching) return;
    this._fetching = true;
    if (this._more) this._card._fetchSurroundings();
    const id = source.entity_id, unit = source.attributes.unit_of_measurement, end = Date.now(), attribute = id !== this._config.entity;
    let history = this._history || [];
    try {
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(end - this._window).toISOString(), end_time: new Date(end).toISOString(),
        entity_ids: [id], minimal_response: !attribute, no_attributes: !attribute, significant_changes_only: false,
      });
      const value = (r) => (attribute ? (r.a || r.attributes || {}).pressure : r.s != null ? r.s : r.state);
      history = ((res && res[id]) || [])
        .map((r) => ({ t: r.lu != null ? r.lu * 1000 : Date.parse(r.last_updated || r.last_changed), v: this._reading(value(r), unit, id) }))
        .filter((p) => p.v != null && isFinite(p.t)).sort((a, b) => a.t - b.t);
    } catch (e) {
      console.warn("firehd8-weather-card: pressure history", e);
    } finally {
      this._fetching = false;
    }
    if (id === this._historyOf) this._history = history; // else the source has changed in the meantime
    this._update(true);
  }

  /** Add the present value to the history, so that the trend follows at once. */
  _addLive(state) {
    const v = this._reading(state.state, state.attributes.unit_of_measurement, state.entity_id), t = Date.parse(state.last_updated), log = this._history;
    if (v == null || !isFinite(t)) return;
    if (!log.length || t > log[log.length - 1].t) log.push({ t, v });
    while (log.length > 2 && log[0].t < Date.now() - this._window) log.shift();
  }

  /** Change in the last hours as shown beside the forecast, or null. */
  change(hours) {
    const s = this._hass && this._pressure, now = s ? this._reading(s.state, s.attributes.unit_of_measurement, s.entity_id) : null;
    const trend = now != null && this._history && hours === this._hours("trend_hours", 3) ? this._trend(now) : null;
    return trend ? trend.delta : null;
  }

  /** The present pressure at sea level: { v, trend, hours: period of the trend }; null without one. */
  get now() {
    const s = this._hass && this._pressure, v = s ? this._reading(s.state, s.attributes.unit_of_measurement, s.entity_id) : null;
    return v == null ? null : { v, trend: this._history && this._trend(v), hours: this._hours("trend_hours", 3) };
  }

  /** The curve for a chart; null while it is loading. */
  series() {
    if (!this._history) return null;
    const end = Date.now(), start = end - this._hours("history_hours", 24) * HOUR;
    return { start, end, n: BUCKETS, sealevel: this._card._bucket(this._history.map((p) => ({ s: String(p.v), lu: p.t / 1000 })), start, end) };
  }

  /** From which change in hPa the pressure rises or falls (slow), and does so rapidly (fast; WMO: 3.6 hPa in 3 h). The method "trend" reacts earlier. */
  get _limits() {
    const only = this._config.method === "trend", slow = this._hours("trend_threshold", only ? 0.8 * this._hours("trend_hours", 3) / 3 : 1.6);
    return { slow, rain: slow * 1.5, fast: slow * (only ? 3.75 : 3.6 / 1.6) };
  }

  /** Method "trend": the forecast now. The one before is found anew from the history, so that it is the same on every device. null: steady all the time. */
  _trendState(delta) {
    const log = this._history, step = HOUR / 12, limits = this._limits; // short steps: no forecast in between may be missed, or the next look back would change it
    if (!this._past || this._past.log !== log) this._past = { log, last: null, at: Math.ceil((log.length ? log[0].t + this._hours("trend_hours", 3) * HOUR : Date.now()) / step) * step };
    const past = this._past; // up to where it is known already
    for (; past.at < Date.now(); past.at += step) {
      const known = log.filter((p) => p.t <= past.at), trend = known.length ? this._trend(known[known.length - 1].v, past.at, known) : null;
      if (trend) past.last = trendForecast(trend.delta, past.last, limits);
    }
    return trendForecast(delta, past.last, limits);
  }

  /** { trend, label, delta: hPa in the window }; null as long as there is not enough history. */
  _trend(current, at = Date.now(), log = this._history) {
    const hours = this._hours("trend_hours", 3), from = at - hours * HOUR;
    const points = log.filter((p) => p.t >= from);
    // The recorder only stores changes: take the last value before the window into it
    const before = log.filter((p) => p.t < from).pop();
    if (before) points.unshift({ t: from, v: before.v });
    if (!points.length || points[points.length - 1].v !== current) points.push({ t: at, v: current });
    if ((points[points.length - 1].t - points[0].t) / HOUR < Math.min(1, hours / 2)) return null;
    const slope = slopePerHour(points);
    if (slope == null) return null;
    const delta = slope * hours, { slow, fast } = this._limits;
    const trend = delta >= slow ? "rising" : delta <= -slow ? "falling" : "steady";
    return { trend, delta, label: trend !== "steady" && Math.abs(delta) >= fast ? `${trend}_fast` : trend };
  }

  _night() {
    const sun = this._hass.states["sun.sun"], h = new Date().getHours();
    return sun ? sun.state === "below_horizon" : h < 6 || h >= 20;
  }

  /** The chosen sensor; the small card also has the value of the weather entity. */
  _value(key) {
    const s = this._hass.states[this._config[key]] || this._card._state({ temperature_entity: "temperature", humidity_entity: "humidity" }[key]), v = s ? parseFloat(s.state) : NaN;
    if (!isFinite(v)) return null;
    return key === "temperature_entity" && (s.attributes.unit_of_measurement || "").includes("F") ? (v - 32) * 5 / 9 : v;
  }

  /** What the weather entity reports now: { name, text }; null without a known condition. */
  _condition() {
    const s = this._hass.states[this._config.weather], images = s && CONDITION_IMAGES[s.state], night = this._night();
    if (!images) return null;
    const key = ["sunny", "clear-night"].includes(s.state) ? (night ? "clear-night" : "sunny") : s.state;
    return { name: images[night ? 1 : 0], text: CONDITION_TEXT[key][this._card._lang === "de" ? 1 : 0], source: s.attributes.friendly_name || this._config.weather };
  }

  /** Does the method need more than the pressure? */
  get _more() { return ["extended", "trend"].includes(this._config.method); }

  /** Forecast by the chosen method: { text, source, images: [day, night], why }; null without a trend. */
  _outlook(current, trend, t, fmt) {
    if (!trend) return null;
    const c = this._config, now = this._more ? this._card._surroundings() : null;
    if (c.method === "trend") {
      const state = this._trendState(trend.delta), name = TREND_IMAGES[state], condition = this._hass.states[c.weather];
      const images = name ? dayAndNight(name) : now.wet && !(condition && /snowy|hail|lightning/.test(condition.state)) ? ["rain", "rain"] : (condition && CONDITION_IMAGES[condition.state]) || dayAndNight(CLOUD_IMAGES[now.clouds != null ? now.clouds : 1]);
      return { text: state ? t[`trend_${state}`] : t.same, source: `${t.trend} ${this._hours("trend_hours", 3)} h`, images, why: "", storm: state === "storm", cold: true };
    }
    const input = [current, trend.trend, new Date().getMonth() + 1, c.hemisphere === "south", c.season_adjust];
    const x = c.method === "extended" ? extended(...input, now) : null, letter = x ? x.letter : zambretti(...input), signed = (v) => (v > 0 ? "+" : "") + fmt(v, 0);
    const parts = !x ? [] : [["wind", now.angle, x.wind], ["clouds", now.clouds, x.sky]].filter(([, known]) => known != null).map(([key, , v]) => `${t[key]} ${signed(v)}`);
    const why = [parts.length ? `${parts.join(" · ")} hPa` : "", x && now.wet ? t.rain_now : ""].filter(Boolean).join(" · ");
    return { text: t[letter], source: `${t.next} · ${x ? t.extended : "Zambretti"} ${letter}`, images: x && now.wet && "JLMQ".includes(letter) ? ["rain", "rain"] : byLetter(LETTER_IMAGES, letter), why }; // no clouds alone while it rains
  }

  /** Image for a forecast: by day or night, snow or sleet when it is cold, fog when it is humid. */
  _image(outlook) {
    if (!outlook) return { name: "haze", fog: "" }; // dimmed, while the history is collected
    let name = outlook.images[this._night() ? 1 : 0];
    const t = this._value("temperature_entity"), humidity = this._value("humidity_entity"), storm = name.startsWith("thunderstorm");
    const snow = outlook.cold ? 1 : 0; // °C; with the method "trend" winter begins a little earlier
    if (t != null && name === "rain" && t <= 3.5) name = t <= snow ? "snow" : t <= 2 ? "sleet" : "freezing-rain";
    else if (t != null && name.startsWith("cloudy") && t <= snow) name = "frost";
    else if (t != null && (storm || outlook.storm) && t <= snow) name = "snowstorm";
    else if (!["rain", "sleet", "snow", "windy"].includes(name) && !storm && humidity != null && humidity >= Number(this._config.fog_humidity)) {
      return { name: "fog", fog: ` · ${ZAMBRETTI_TEXT[this._card._lang].fog} (${this._card._fmt(humidity, 0)} %)` };
    }
    return { name, fog: "" };
  }

  /* ----- display ----- */

  _update(force) {
    if (!this._config || !this._hass) return;
    const s = this._pressure, weather = this._hass.states[this._config.weather];
    if (s && s.entity_id !== this._historyOf) { this._historyOf = s.entity_id; this._history = null; }
    if (s && !this._history) this._fetchHistory();
    else if (s) this._addLive(s);
    const key = [s ? [s.entity_id, s.state, s.last_updated] : "", weather ? weather.state : "", this._night(), this._value("temperature_entity"), this._value("humidity_entity"), this._more ? Object.values(this._card._surroundings()) : ""].join("|");
    if (!force && key === this._key) return;
    this._key = key;
    this._render(s);
  }

  _render(s) {
    const t = ZAMBRETTI_TEXT[this._card._lang], c = this._config, fmt = (v, digits) => this._card._fmt(v, digits), icon = c.view === "icon";
    const style = `<style>${icon ? PRESSURE_ICON_STYLE : PRESSURE_STYLE}${PICTURE_STYLE}</style>`;
    const current = s ? this._reading(s.state, s.attributes.unit_of_measurement, s.entity_id) : null, condition = this._condition();
    if (current == null && !condition) {
      const id = c.entity || c.weather;
      this.title = "";
      this.outlook = null;
      this.shadowRoot.innerHTML = `${style}<div class="warn">${!this._hass.states[id] ? `${t.unknown} ${esc(id)}` : c.entity ? t.unavailable : t.noweather}</div>`;
      return;
    }
    const trend = current != null && this._history && this._trend(current);
    const outlook = this._outlook(current, trend, t, fmt);
    // The weather entity is chosen for the image, or it takes the place of a barometer without a value or without enough history
    const barometer = current != null && s.entity_id === c.entity;
    const reported = condition && (current == null || (icon && (c.image_source === "weather" || !barometer || (this._history && !outlook))));
    const { name, fog } = reported ? { name: condition.name, fog: "" } : this._image(outlook), url = pictureUrl(c.weather_icons, name);
    const text = reported ? condition.text : outlook ? outlook.text : t.collecting;
    const image = (cls) => {
      if (!outlook && !reported) cls += " nodata";
      // Browsers keep files from /local/ for weeks: with another version they load replaced images
      return `<img alt="" ${pictureAttributes(name, url && `${url}?v=${encodeURIComponent(c.image_version)}`, cls)}>${drawPicture(name, cls)}`;
    };
    this.outlook = !reported && outlook ? { text, title: `${outlook.source}${outlook.why ? ` · ${outlook.why}` : ""}${fog}` } : null; // the forecast in use
    if (icon) {
      this.shadowRoot.innerHTML = `${style}${image(c.image_fit === "width" ? "fit-width" : "")}`;
      this.title = reported ? `${text} · ${condition.source}` : trend ? `${text} · ${fmt(current, 1)} hPa · ${t[trend.label]}${outlook.why ? ` · ${outlook.why}` : ""}${fog}` : text;
      this._card._iconShown();
      if (this._card._icon === this) {
        this._card._updateBackground(); // the kind of sunshine depends on the image
        this._card._updateTrend();
      }
      return;
    }
    const from = current != null && !barometer ? ` · ${esc(this._hass.states[c.weather].attributes.friendly_name || c.weather)}` : ""; // not measured here
    this.title = current != null && barometer && Number(c.altitude) ? `${fmt(current, 1)} hPa (${t.sealevel})` : "";
    const main = `${style}
      <div class="main">
        ${image("weather-img")}
        <div>
          <div class="forecast">${text}</div>
          <div class="sub">${reported ? `${t.now} · ${esc(condition.source)}` : outlook ? `${outlook.source}${fog}${from}` : from.slice(3)}</div>${!reported && outlook && outlook.why ? `
          <div class="sub">${outlook.why}</div>` : ""}
        </div>
      </div>`;
    const view = current == null ? null : { dial: "_dial", wide: "_wide" }[c.view];
    this.shadowRoot.innerHTML = view ? this[view](main, current, trend, t, fmt) : main;
    if (c.view === "text") this._card._drawBarometer();
  }

  /** A round barometer with the range of the last hours, beside it the forecast and the changes. */
  _dial(main, current, trend, t, fmt) {
    const [min, max] = DIAL, hours = this._hours("history_hours", 24), start = Date.now() - hours * HOUR, history = this._history || [];
    const at = (v, r) => { const a = ((-210 + ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * 240) * Math.PI) / 180; return `${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`; };
    const arc = (a, b, cls) => `<path d="M${at(a, 90)}A90 90 0 ${((b - a) / (max - min)) * 240 > 180 ? 1 : 0} 1 ${at(b, 90)}" class="${cls}"/>`;
    const values = [...history.filter((p) => p.t >= start).map((p) => p.v), current], low = Math.min(...values), high = Math.max(...values);
    let scale = "";
    for (let v = min; v <= max; v += 10) scale += `<path d="M${at(v, 82)}L${at(v, v % 20 ? 79 : 76)}" class="tick"/>${v % 20 ? "" : `<text x="${at(v, 62).split(" ")[0]}" y="${Number(at(v, 62).split(" ")[1]) + 4}" class="small">${fmt(v, 0)}</text>`}`;
    // The recorder also sends the value at the start; a sensor that is newer has none
    const first = history.length && history[0].t <= start + HOUR ? current - history[0].v : null, limit = this._limits.slow;
    const row = (h, delta, label) => `<div class="row"><span>${t.last} ${h} h</span><b>${delta == null ? "–" : `${trendArrow(label)}${delta > 0 ? "+" : ""}${fmt(delta, 1)} hPa`}</b></div>`;
    return `${main.replace(`<div class="main">`, `<div class="side"><svg class="dial" viewBox="0 0 200 172" role="img" aria-label="${fmt(current, 1)} hPa">${arc(min, max, "track")}${arc(low, Math.max(high, low + 0.8), "span")}${scale}
        <path d="M${at(current, 80)}L${at(current, 98)}" class="needle"/><text x="100" y="134" class="big">${fmt(current, 1)}</text><text x="100" y="149" class="small">hPa</text><text x="100" y="168" class="small">${fmt(low, 0)} – ${fmt(high, 0)}</text></svg>
      <div class="info"><div class="main">`).replace(/ ([A-Z])<\/div>/, "&nbsp;$1</div>")}
      ${row(this._hours("trend_hours", 3), trend ? trend.delta : null, trend && trend.label)}${row(hours, first, first >= limit ? "rising" : first <= -limit ? "falling" : "steady")}</div></div>`;
  }

  /** The forecast large, the pressure below it in front of its curve. */
  _wide(main, current, trend, t, fmt) {
    const data = this.series(), list = data ? [...data.sealevel] : [], known = list.filter((v) => v != null);
    let curve = { line: "", area: "" };
    if (known.length) {
      list[list.length - 1] = current;
      const low = Math.min(...known, current), high = Math.max(...known, current), pad = Math.max(0, 8 - (high - low)) / 2; // as in the charts: noise must not look like a change
      curve = smoothCurve(list, (v) => (94 - ((v - low + pad) / (high - low + 2 * pad)) * 88).toFixed(1), 4);
    }
    return `${main}
      <div class="field"><svg viewBox="0 0 ${BUCKETS - 1} 100" preserveAspectRatio="none" aria-hidden="true"><path d="${curve.area}" class="area"/><path d="${curve.line}" class="line"/></svg>
        <div class="right"><span class="value">${fmt(current, 1)}</span><span class="unit">hPa</span><div class="sub">${trend ? `${trendArrow(trend.label)}${t[trend.label]} · ${trend.delta > 0 ? "+" : ""}${fmt(trend.delta, 1)} hPa in ${this._hours("trend_hours", 3)} h` : ""}</div></div>
        <div class="axis"><span>−${this._hours("history_hours", 24)} h</span><span>${t.now}</span></div></div>`;
  }
}

const PRESSURE_ICON_STYLE = `
  :host { display: flex; align-items: center; justify-content: center; height: 100%; box-sizing: border-box; padding: 8px; overflow: hidden; cursor: pointer; }
  img, .drawn { display: block; width: 100%; height: 100%; min-height: 0; object-fit: contain; }
  .fit-width { flex: none; height: auto; }
  .nodata { opacity: .35; }
  .warn { font-size: 1.6em; line-height: 1.3; color: var(--warn); overflow-wrap: anywhere; }
`;
const PRESSURE_STYLE = `
  :host { display: block; line-height: 1.2; cursor: pointer; }
  .main { display: flex; align-items: center; gap: .8em; } .main > div { min-width: 0; }
  .weather-img { flex: none; width: 6em; height: 4.1em; object-fit: contain; filter: var(--edge, none); }
  .nodata { opacity: .35; }
  .forecast { font-size: 1.35em; }
  .sub { font-size: .9em; color: var(--label); margin-top: .3em; }
  .warn { color: var(--warn); padding: 1em 0; overflow-wrap: anywhere; }
  svg:not(.dial):not(.drawn) { width: .95em; height: .95em; vertical-align: -.12em; margin-right: .3em; }
  /* the pressure card */
  :host([card]) .weather-img { width: 8.6em; height: 5.9em; } :host([card]) .forecast { font-size: 2em; } :host([card]) .sub { font-size: 1.4em; } :host([card]) .warn { font-size: 1.6em; }
  .side { display: flex; align-items: center; gap: 2.4em; } .info { flex: 1; min-width: 0; } .dial { flex: none; width: 19em; display: block; }
  .dial path { fill: none; } .dial .track { stroke: var(--line2); stroke-width: 8; } .dial .span { stroke: ${BLUE}; stroke-width: 8; } .dial .tick { stroke: var(--label); stroke-width: 1; opacity: .6; } .dial .needle { stroke: var(--fg); stroke-width: 4; stroke-linecap: round; }
  .dial text { text-anchor: middle; fill: var(--fg); } .dial .small { font-size: 11px; fill: var(--label); } .dial .big { font-size: 27px; font-weight: bold; }
  .side .weather-img { width: 5.6em !important; height: 3.9em !important; } .side .main { margin-bottom: 1em; border-bottom: 1px solid var(--line); padding-bottom: 1em; } .side .forecast { font-size: 1.8em !important; } .side .sub { font-size: 1.3em !important; }
  .row { display: flex; justify-content: space-between; align-items: baseline; gap: 1em; padding: .35em 0; white-space: nowrap; } .row span { font-size: 1.4em; color: var(--label); } .row b { font-size: 1.6em; font-weight: normal; }
  .field { position: relative; margin: .6em -1.5em -1.2em; padding: 0 1.5em .9em; height: 13em; display: flex; flex-direction: column; justify-content: space-between; } .field > svg:not(.dial):not(.drawn) { position: absolute; left: 0; bottom: 0; width: 100%; height: 58%; margin: 0; }
  .field .area { fill: ${BLUE}; opacity: .16; } .field .line { fill: none; stroke: ${BLUE}; stroke-width: 2.5px; vector-effect: non-scaling-stroke; }
  .right { position: relative; text-align: right; } .right .sub { margin-top: .15em; } .value { font-size: 3em; font-weight: bold; } .unit { font-size: 1.5em; color: var(--label); margin-left: .3em; }
  .axis { position: relative; display: flex; justify-content: space-between; font-size: 1.3em; color: var(--label); }
  :host([tight]) .side { flex-direction: column; align-items: stretch; gap: 1em; } :host([tight]) .dial { align-self: center; } :host([tight]) .info { flex: none; }
  :host([tight]) .forecast { font-size: 1.7em !important; } :host([tight]) .weather-img { width: 6.4em; height: 4.4em; } :host([tight]) .sub { font-size: 1.25em !important; }
`;

/* ---------- visual editor ---------- */

// [English, German]; entity groups in the order of the form
const FORM_GROUPS = [
  { title: ["Official weather warnings", "Amtliche Wetterwarnungen"], icon: "mdi:alert-outline", keys: {
    warning: ["Weather warnings, such as the current warning level of DWD", "Wetterwarnungen, z. B. aktuelle Warnstufe des DWD"],
    warning_advance: ["Early warnings, such as the advance warning level of DWD (optional)", "Vorwarnungen, z. B. Vorwarnstufe des DWD (optional)"],
  } },
  { title: ["Outdoor", "Außen"], icon: "mdi:thermometer", keys: {
    temperature: ["Temperature", "Temperatur"],
    temperature_min: ["Minimum today (calculated if missing)", "Minimum heute (berechnet, falls nicht vorhanden)"],
    temperature_max: ["Maximum today (calculated if missing)", "Maximum heute (berechnet, falls nicht vorhanden)"],
    humidity: ["Humidity", "Luftfeuchte"],
    dew_point: ["Dew point", "Taupunkt"],
    apparent_temperature: ["Feels like (calculated if missing)", "Gefühlte Temperatur (berechnet, falls nicht vorhanden)"],
    absolute_humidity: ["Absolute humidity", "Absolute Feuchte"],
  } },
  { title: ["Rain", "Regen"], icon: "mdi:weather-rainy", keys: {
    rain: ["Rain today", "Regen heute"],
    rain_24h: ["Rain in the last 24 hours (optional helper)", "Regen der letzten 24 Stunden (optionaler Helfer)"],
    rain_rate: ["Rain per hour", "Regen pro Stunde"],
    rain_week: ["Rain this week (optional helper)", "Regen Woche (optionaler Helfer)"],
    rain_month: ["Rain this month (optional helper)", "Regen Monat (optionaler Helfer)"],
    rain_year: ["Rain this year (optional helper)", "Regen Jahr (optionaler Helfer)"],
    rain_total: ["Total rain", "Regen gesamt"],
    raining: ["Rain sensor for the animated background (on while it rains)", "Regensensor für den animierten Hintergrund (an, solange es regnet)"],
  } },
  { title: ["Lightning sensor, such as Ecowitt WH57", "Blitzsensor, z. B. Ecowitt WH57"], icon: "mdi:weather-lightning", switches: ["lightning_line", "lightning_page", "lightning_flash"], keys: {
    lightning_count: ["Strikes today", "Blitze heute"],
    lightning_distance: ["Distance of the last strike", "Entfernung des letzten Blitzes"],
    lightning_time: ["Time of the last strike (optional)", "Zeit des letzten Blitzes (optional)"],
  } },
  { title: ["Wind", "Wind"], icon: "mdi:weather-windy", keys: {
    wind: ["Wind speed", "Windgeschwindigkeit"],
    gust: ["Gusts", "Böen"],
    wind_direction: ["Wind direction (degrees or text)", "Windrichtung (Grad oder Text)"],
    beaufort: ["Wind force (Bft)", "Windstärke (Bft)"],
    beaufort_text: ["Wind force (text)", "Windstärke (Text)"],
  } },
  { title: ["Sun and UV", "Sonne und UV"], icon: "mdi:white-balance-sunny", keys: {
    uv_index: ["UV index", "UV-Index"],
    illuminance: ["Brightness", "Helligkeit"],
    solar_radiation: ["Solar radiation", "Sonnenstrahlung"],
    sunshine: ["Hours of sunshine today (optional helper)", "Sonnenstunden heute (optionaler Helfer)"],
  } },
  { title: ["Indoor and air quality", "Innen und Luftqualität"], icon: "mdi:home-thermometer", keys: {
    indoor_temperature: ["Temperature", "Temperatur"],
    indoor_humidity: ["Humidity", "Luftfeuchte"],
    indoor_absolute_humidity: ["Absolute humidity", "Absolute Feuchte"],
    iaq: ["IAQ index", "IAQ-Index"],
    air_quality: ["Air quality (text)", "Luftqualität (Text)"],
    co2: ["CO₂ equivalent", "CO₂-Äquivalent"],
    voc: ["VOC equivalent", "VOC-Äquivalent"],
  } },
  { title: ["Station page", "Seite Station"], icon: "mdi:radio-tower", keys: {
    battery: ["Station battery", "Batterie der Station"],
    solar_storage: ["Solar storage", "Solarspeicher"],
    signal: ["Signal strength", "Signalstärke"],
    last_packet: ["Time since last packet", "Letztes Paket vor"],
    reception_rate: ["Reception rate", "Empfangsrate"],
    packets: ["Packets per hour", "Pakete pro Stunde"],
    crc_errors: ["Checksum errors per hour", "Prüffehler pro Stunde"],
    receiver_battery: ["Receiver battery", "Batterie des Empfängers"],
    station_firmware: ["Station firmware", "Firmware der Station"],
    lightning_status: ["Lightning sensor: status", "Blitzsensor: Status"],
    lightning_battery: ["Lightning sensor: battery", "Blitzsensor: Batterie"],
    lightning_packet: ["Lightning sensor: last packet", "Blitzsensor: letztes Paket vor"],
  } },
  { title: ["Forecast page: weather entity", "Seite Vorhersage: Wetter-Entität"], icon: "mdi:calendar-week", keys: {
    weather: ["Weather entity (also for the animated background and in place of a missing barometer)", "Wetter-Entität (auch für den animierten Hintergrund und als Ersatz für ein fehlendes Barometer)"],
  } },
];
const FORM_LABELS = {
  tap_history: ["Tap temperature, wind, rain, sun or pressure to open its History subpage", "Antippen von Temperatur, Wind, Regen, Sonne oder Luftdruck öffnet die Unterseite im Verlauf"],
  calendars: ["Calendars. The next event stands at the top of the Weather page, a tap shows all", "Kalender. Der nächste Termin steht oben auf der Wetterseite, Antippen zeigt alle"],
  calendar_from: ["Show from this time on the day before", "Anzeigen ab dieser Uhrzeit am Vortag"],
  calendar_until: ["All-day events: until this time of the day", "Ganztägige Termine: bis zu dieser Uhrzeit am Tag"],
  paper: ["Paper", "Papier"], organic: ["Organic waste", "Biomüll"], residual: ["Residual waste", "Restmüll"], packaging: ["Packaging", "Verpackungen, Gelber Sack"], glass: ["Glass", "Glas"],
  pollen_line: ["Show on the Weather page when a plant has a medium or high level", "Auf der Wetterseite anzeigen, wenn eine Pflanze mittel oder hoch belastet"],
  lightning_line: ["Show the last strike for 30 minutes", "Den letzten Blitz 30 Minuten lang anzeigen"],
  lightning_page: ["Thunderstorm subpage of the History page", "Unterseite Gewitter im Verlauf"],
  lightning_flash: ["Lightning in the animated background only when there really was a strike", "Blitze im animierten Hintergrund nur bei einem echten Blitz"],
  frost_warning: ["Show when frost comes in the next 24 hours", "Anzeigen, wann in den nächsten 24 Stunden Frost kommt"],
  feels_like: ["Feels like, if it differs by 3 degrees or more", "Gefühlte Temperatur, ab 3 Grad Unterschied"],
  rain_soon: ["Show when it will rain", "Anzeigen, wann es regnet"],
  forecast_48h: ["48 hours instead of 24 (if the weather entity has them)", "48 Stunden statt 24 (falls die Wetter-Entität sie liefert)"],
  language: ["Language", "Sprache"],
  idle_return: ["Return to main page after (0 = never)", "Zurück zur Hauptseite nach (0 = nie)"],
  pressure: ["Pressure sensor", "Luftdrucksensor"],
  weather_icons: ["Weather image folder (empty = drawn images)", "Ordner der Wetterbilder (leer = gezeichnete Bilder)"],
  altitude: ["Sensor altitude (0 = already sea-level pressure)", "Höhe des Sensors (0 = bereits Meereshöhe)"],
  navigation: ["Navigation", "Navigation"],
  fields: ["Fields in this order, at most 12 (empty = standard). Any entity: type its ID", "Felder in dieser Reihenfolge, höchstens 12 (leer = Standard). Beliebige Entität: ID eintippen"],
  forecast_method: ["Forecast from the pressure by", "Vorhersage aus dem Luftdruck nach"],
  image_source: ["Image on the Weather page from", "Bild auf der Wetterseite aus"],
  station_image: ["Own picture, e.g. /local/station.jpg (empty = drawing)", "Eigenes Bild, z. B. /local/station.jpg (leer = Zeichnung)"],
  station_name: ["Model of the station (empty = from Home Assistant)", "Modell der Station (leer = aus Home Assistant)"],
  lightning_name: ["Model of the lightning sensor (empty = Ecowitt WH57)", "Modell des Blitzsensors (leer = Ecowitt WH57)"],
  receiver_name: ["Model of the receiver (empty = from Home Assistant)", "Modell des Empfängers (leer = aus Home Assistant)"],
  image_fit: ["Image scaling", "Skalierung des Bildes"],
  battery_low: ["Battery warning below (0 = off)", "Batteriewarnung unter (0 = aus)"],
  data_timeout: ["Warning without data after (0 = off)", "Warnung ohne Daten nach (0 = aus)"],
  temperature_curve: ["Temperature curve behind the value", "Temperaturkurve hinter dem Wert"],
  minmax_scale: ["Min/max scale", "Min/Max-Skala"],
  compass: ["Compass for the wind direction", "Kompass für die Windrichtung"],
  daylight: ["Daylight line with sunrise and sunset", "Tageslichtlinie mit Sonnenauf- und -untergang"],
  rain_bars: ["Rain as bars (per hour, and per day in the forecast)", "Regen als Balken (pro Stunde, und pro Tag in der Vorhersage)"],
  moon_phase: ["Real moon phase in the night image", "Echte Mondphase im Nachtbild"],
  station_symbols: ["Battery and signal symbols", "Symbole für Batterie und Signal"],
  color_scales: ["Colour scales for UV and air quality", "Farbskalen für UV und Luftqualität"],
  colored_temperature: ["Coloured temperature", "Farbige Temperatur"],
  title: ["Text on the button", "Text auf dem Knopf"],
  icon: ["Icon for the navigation", "Symbol für die Navigation"],
  width: ["Width of the card (empty = 928; smaller = shown larger)", "Breite der Karte (leer = 928; kleiner = größer dargestellt)"],
  card: ["Card (YAML)", "Karte (YAML)"],
  version: ["Fire HD 8 Weather Card, version", "Fire HD 8 Weather Card, Version"],
  theme: ["Design", "Design"],
  theme_button: ["Button beside the clock to switch light and dark (designs Light and Automatic)", "Knopf neben der Uhr zum Umschalten von hell und dunkel (Design Hell und Automatisch)"],
  night_mode: ["Night mode: dimmed at night", "Nachtmodus: nachts gedimmt"],
  night_from: ["Night from (empty: sunset)", "Nacht von (leer: Sonnenuntergang)"],
  night_to: ["Night until (empty: sunrise)", "Nacht bis (leer: Sonnenaufgang)"],
  animated_background: ["Animated background on", "Animierter Hintergrund an"],
  value_symbols: ["Moving symbols beside wind, gusts, rain, humidity and indoor temperature", "Bewegte Symbole neben Wind, Böen, Regen, Luftfeuchte und Innentemperatur"],
  review_page: ["Review subpage of the History page: each month and the whole year", "Unterseite Rückblick im Verlauf: jeder Monat und das ganze Jahr"],
  sky_page: ["Sky subpage of the History page: sun and moon today", "Unterseite Himmel im Verlauf: Sonne und Mond heute"],
  night_line: ["Daylight line: at night from sunset to sunrise", "Tageslichtlinie: nachts von Sonnenunter- bis -aufgang"],
  sky_line: ["Daylight line: length of the day, and the moon at night", "Tageslichtlinie: Tageslänge, und nachts der Mond"],
  gust_band: ["Wind chart: band from wind to gusts, gusty hours in orange", "Winddiagramm: Band vom Wind bis zu den Böen, böige Stunden in Orange"],
  pollen: ["Pollen sensors. The first four stand on the Air page, a tap shows all", "Pollensensoren. Die ersten vier stehen auf der Seite Luft, Antippen zeigt alle"],
  sunshine_hours: ["Hours of sunshine on the Sun subpage of the History page", "Sonnenstunden auf der Unterseite Sonne im Verlauf"],
  records: ["Records as a subpage of the History page", "Rekorde als Unterseite im Verlauf"],
  wind_rose: ["Wind rose on the Wind subpage of the History page", "Windrose auf der Unterseite Wind im Verlauf"],
  label_icons: ["Symbols beside the labels", "Symbole neben den Beschriftungen"],
  idle_view: ["Idle view: large clock and weather", "Ruheansicht: große Uhr und Wetter"],
  idle_view_after: ["Idle view after this time without a touch", "Ruheansicht nach dieser Zeit ohne Berührung"],
  background_sunny: ["Sunshine (day)", "Sonnenschein (Tag)"],
  background_stars: ["Stars (clear night)", "Sterne (klare Nacht)"],
  background_clouds: ["Clouds (dry, without sunshine or a clear night)", "Wolken (trocken, ohne Sonnenschein oder klare Nacht)"],
  background_glow: ["Glow at dawn and dusk, moonlight behind clouds", "Morgen- und Abendrot, Mondlicht hinter Wolken"],
  background_raindrops: ["A few raindrops (sensor only wet)", "Einzelne Regentropfen (Sensor nur nass)"],
  background_rain: ["Rain and heavy rain", "Regen und Starkregen"],
  background_snow: ["Snow", "Schnee"],
  background_thunderstorm: ["Thunderstorm", "Gewitter"],
  background_fog: ["Fog", "Nebel"],
  background_wind: ["Storm", "Sturm"],
  background_effect: ["Effect (automatic, or one to try out)", "Effekt (automatisch oder einer zum Ausprobieren)"],
  fog_humidity: ["Fog image from humidity of", "Nebelbild ab Luftfeuchte"],
};
for (const g of FORM_GROUPS) Object.assign(FORM_LABELS, g.keys);

function buildConfigForm(barometer = true, calendar = true) {
  const ha = document.querySelector("home-assistant");
  const l = ((ha && ha.hass && ha.hass.language) || navigator.language || "en").startsWith("de") ? 1 : 0;
  const domains = { raining: "binary_sensor", weather: "weather", warning: ["sensor", "binary_sensor"], warning_advance: ["sensor", "binary_sensor"] };
  const sensor = (name) => ({ name, selector: { entity: { filter: [{ domain: domains[name] || "sensor" }] } } });
  const options = (list) => ({ select: { mode: "dropdown", options: list.map(([value, en, de]) => ({ value, label: l ? de : en })) } });
  const number = (min, max, unit, step = 1) => ({ number: { min, max, step, mode: "box", unit_of_measurement: unit } });
  const group = (g) => {
    const sensors = { name: "entities", type: "expandable", title: g.title[l], icon: g.icon, schema: Object.keys(g.keys).map(sensor) };
    return !g.switches ? sensors : { name: "", type: "expandable", title: g.title[l], icon: g.icon, flatten: true,
      schema: [{ ...sensors, expanded: true, title: l ? "Sensoren" : "Sensors", icon: "mdi:access-point" }, ...g.switches.map((name) => ({ name, selector: { boolean: {} } }))] };
  };
  // A named "expandable" edits config[name]; several may share the name "entities"
  const tabs = [
    { title: l ? "Anzeige" : "Display", schema: [
      { name: "", type: "grid", schema: [
        { name: "language", selector: options([["auto", "Auto", "Automatisch"], ["de", "Deutsch", "Deutsch"], ["en", "English", "English"]]) },
        { name: "idle_return", selector: number(0, 3600, "s") },
        { name: "theme", selector: options([["dark", "Dark", "Dunkel"], ["light", "Light", "Hell"], ["auto", "Automatic (light by day)", "Automatisch (tagsüber hell)"],
          ["ha", "Home Assistant theme", "Wie das Home-Assistant-Design"]]) },
        { name: "navigation", selector: options([["text", "Text", "Text"], ["icons_text", "Icons and text", "Symbole und Text"], ["icons", "Icons only", "Nur Symbole"]]) },
      ] },
      { name: "", type: "expandable", title: l ? "Wetterseite: Felder und Antippen" : "Weather page: fields and tapping", icon: "mdi:view-grid-outline", flatten: true,
        schema: [{ name: "fields", selector: { select: { multiple: true, custom_value: true, reorder: true, mode: "dropdown",
          options: Object.entries(FIELDS).map(([value, [text]]) => ({ value, label: TEXT[l ? "de" : "en"][text] })) } } }, { name: "tap_history", selector: { boolean: {} } }] },
      { name: "", type: "expandable", title: l ? "Stationsseite: Bild und Modelle" : "Station page: picture and models", icon: "mdi:image-outline", flatten: true,
        schema: ["station_image", "station_name", "lightning_name", "receiver_name"].map((name) => ({ name, selector: { text: {} } })) },
      { name: "", type: "expandable", title: l ? "Grafik" : "Graphics", icon: "mdi:palette-outline", flatten: true,
        schema: ["theme_button", ...GRAPHICS.filter((name) => !["animated_background", "night_mode"].includes(name))].map((name) => ({ name, selector: { boolean: {} } })) },
      { name: "", type: "expandable", title: l ? "Ruheansicht und Nachtmodus" : "Idle view and night mode", icon: "mdi:weather-night", flatten: true,
        schema: [
          { name: "idle_view", selector: options([["off", "Off", "Aus"], ["night", "Only at night", "Nur nachts"], ["always", "By day and at night", "Tagsüber und nachts"]]) },
          { name: "idle_view_after", selector: number(1, 240, "min") },
          { name: "night_mode", selector: { boolean: {} } },
          ...["night_from", "night_to"].map((name) => ({ name, selector: { time: { no_second: true } } })), // for both
        ] },
      { name: "", type: "expandable", title: l ? "Animierter Hintergrund" : "Animated background", icon: "mdi:weather-partly-rainy", flatten: true,
        schema: [...["animated_background", ...CONDITIONS].map((name) => ({ name, selector: { boolean: {} } })),
          { name: "background_effect", selector: options([["auto", "Automatic", "Automatisch"], ["sunny", "Sunshine", "Sonnenschein"], ["light_shafts", "Sunshine, light shafts", "Sonnenschein, Lichtstrahlen"], ["stars", "Stars", "Sterne"], ["clouds", "Clouds", "Wolken"], ["dawn", "Dawn", "Morgenrot"], ["dusk", "Dusk", "Abendrot"], ["moonlight", "Moonlight", "Mondlicht"], ["raindrops", "A few raindrops", "Einzelne Regentropfen"], ["rain", "Rain", "Regen"],
            ["heavy_rain", "Heavy rain", "Starkregen"], ["snow", "Snow", "Schnee"], ["thunderstorm", "Thunderstorm", "Gewitter"],
            ["fog", "Fog", "Nebel"], ["wind", "Storm", "Sturm"]]) }] },
    ] },
    { title: l ? "Sensoren" : "Sensors", schema: FORM_GROUPS.filter((g) => !g.keys.weather && !g.keys.warning).flatMap((g) => [group(g),
      ...(g.keys.wind ? [{ name: "entities", type: "expandable", title: l ? "Luftdruck" : "Pressure", icon: "mdi:gauge", schema: [sensor("pressure")] }] : []),
      ...(g.keys.iaq ? [{ name: "", type: "expandable", title: "Pollen", icon: "mdi:flower-pollen", flatten: true, schema: [{ name: "pollen", selector: { entity: { multiple: true, reorder: true, filter: [{ domain: "sensor" }] } } }, { name: "pollen_line", selector: { boolean: {} } }] }] : [])]) },
    { title: l ? "Vorhersage & Warnungen" : "Forecast & warnings", schema: [
      ...FORM_GROUPS.filter((g) => g.keys.weather).map(group),
      { name: "", type: "expandable", title: l ? "Vorhersageseite: Stunden" : "Forecast page: hours", icon: "mdi:clock-outline", flatten: true,
        schema: ["rain_soon", "forecast_48h"].map((name) => ({ name, selector: { boolean: {} } })) },
      ...FORM_GROUPS.filter((g) => g.keys.warning).map(group),
      { name: "", type: "expandable", title: l ? "Kalender, z. B. Müllabfuhr" : "Calendar, such as waste collection", icon: "mdi:calendar", flatten: true,
        schema: [{ name: "calendars", selector: { entity: { multiple: true, filter: [{ domain: "calendar" }] } } },
          ...(calendar ? [...["calendar_from", "calendar_until"].map((name) => ({ name, selector: { time: { no_second: true } } })),
            { name: "waste_colors", type: "expandable", title: l ? "Farben der Mülltonnen" : "Colours of the waste bins", icon: "mdi:trash-can-outline",
              schema: Object.keys(DEFAULT_OPTIONS.waste_colors).map((name) => ({ name, selector: options(Object.entries(BIN_COLORS).map(([id, [, ...names]]) => [id, ...names])) })) }] : [])] },
      { name: "", type: "expandable", title: l ? `${barometer ? "Vorhersageart, " : ""}Wetterbilder und Höhe` : barometer ? "Forecast method, weather images and altitude" : "Weather images and altitude", icon: "mdi:weather-partly-cloudy", flatten: true,
        schema: [
          { name: "image_source", selector: options([["pressure", "Barometer: forecast for the next 12 hours", "Barometer: Vorhersage für die nächsten 12 Stunden"], ["weather", "Weather entity: weather now", "Wetter-Entität: Wetter jetzt"]]) },
          ...(barometer ? [{ name: "forecast_method", selector: options([["trend", "Trend only: from sun to storm", "Nur Tendenz: von Sonne bis Sturm"], ["zambretti", "Zambretti: pressure, trend and season", "Zambretti: Luftdruck, Tendenz und Jahreszeit"], ["extended", "Extended: also wind, clouds and rain", "Erweitert: auch Wind, Wolken und Regen"]]) }] : []),
          { name: "weather_icons", selector: { text: {} } },
          { name: "altitude", selector: number(0, 5000, "m") },
          { name: "image_fit", selector: options([["contain", "Whole image", "Ganzes Bild"], ["width", "Fill width (may crop)", "Volle Breite (evtl. beschnitten)"]]) },
        ] },
      { name: "forecast", type: "expandable", title: l ? "Nebelerkennung" : "Fog detection", icon: "mdi:weather-fog",
        schema: [{ name: "fog_humidity", selector: number(80, 100, "%") }] },
      { name: "", type: "expandable", title: l ? "Warnungen" : "Warnings", icon: "mdi:alert-outline", flatten: true,
        schema: [{ name: "frost_warning", selector: { boolean: {} } }, { name: "battery_low", selector: number(0, 5, "V", 0.1) }, { name: "data_timeout", selector: number(0, 1440, "min") }] },
    ] },
  ];
  const text = Object.fromEntries(Object.entries({
    pages: ["Extra pages", "Eigene Seiten"], rooms: ["Rooms", "Räume"], add: ["Add page", "Seite hinzufügen"], choose: ["Choose the card for the new page", "Karte für die neue Seite auswählen"],
    card: ["Card on this page", "Karte auf dieser Seite"], code: ["Code editor", "Code-Editor"], visual: ["Visual editor", "Visueller Editor"],
    left: ["Move page to the left", "Seite nach links"], right: ["Move page to the right", "Seite nach rechts"], remove: ["Delete page", "Seite löschen"],
  }).map(([key, value]) => [key, value[l]]));
  return {
    tabs, text, german: !!l,
    pageSchema: [{ name: "", type: "grid", schema: [{ name: "title", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] },
      { name: "width", selector: number(200, 3000, "px") }],
    // All on one page, in case the editor with tabs cannot be used; "constant" is text only and not saved
    schema: [...tabs.flatMap((tab) => tab.schema), { name: "version", type: "constant", value: FHD8_VERSION }],
    computeLabel: (s) => (FORM_LABELS[s.name] ? FORM_LABELS[s.name][l] : undefined),
  };
}

/* ----- moon ----- */

/** Angle between moon and sun as seen from the earth: 0 new, 90 first quarter, 180 full, 270 last quarter. */
function moonAngle(ms) {
  const T = (ms / 86400000 + 2440587.5 - 2451545) / 36525, sin = (deg) => Math.sin((deg * Math.PI) / 180);
  const D = 297.8502 + 445267.1114 * T, M = 357.5291 + 35999.0503 * T, N = 134.9634 + 477198.8675 * T; // Meeus, main terms
  const angle = D + 6.289 * sin(N) - 2.1 * sin(M) + 1.274 * sin(2 * D - N) + 0.658 * sin(2 * D) + 0.214 * sin(2 * N) + 0.11 * sin(D);
  return ((angle % 360) + 360) % 360;
}

/** Height of the moon above the horizon in degrees, as seen from this place on the surface of the earth (Meeus, main terms). */
function moonHeight(ms, latitude, longitude) {
  const { lon, lat } = moonPlace(ms), rad = Math.PI / 180, d = ms / DAY - 10957.5, tilt = 23.439 * rad, l = lon * rad, b = lat * rad, y = latitude * rad;
  const declination = Math.asin(Math.sin(b) * Math.cos(tilt) + Math.cos(b) * Math.sin(tilt) * Math.sin(l));
  const hour = (280.46062 + 360.98564737 * d + longitude) * rad - Math.atan2(Math.sin(l) * Math.cos(tilt) - Math.tan(b) * Math.sin(tilt), Math.cos(l));
  const height = Math.asin(Math.sin(y) * Math.sin(declination) + Math.cos(y) * Math.cos(declination) * Math.cos(hour));
  return height / rad - 0.95 * Math.cos(height); // it is so near that the place on the earth matters
}
/** Ecliptic longitude and latitude of the moon in degrees. */
function moonPlace(ms) {
  const T = (ms / DAY - 10957.5) / 36525, sin = (deg) => Math.sin((deg * Math.PI) / 180);
  const L = 218.3165 + 481267.8813 * T, D = 297.8502 + 445267.1114 * T, M = 357.5291 + 35999.0503 * T, N = 134.9634 + 477198.8675 * T, F = 93.2721 + 483202.0175 * T;
  return {
    lon: L + 6.289 * sin(N) + 1.274 * sin(2 * D - N) + 0.658 * sin(2 * D) + 0.214 * sin(2 * N) - 0.185 * sin(M) - 0.114 * sin(2 * F) + 0.059 * sin(2 * D - 2 * N) + 0.057 * sin(2 * D - M - N) + 0.053 * sin(2 * D + N) + 0.046 * sin(2 * D - M) - 0.041 * sin(M - N) - 0.035 * sin(D) - 0.03 * sin(M + N),
    lat: 5.128 * sin(F) + 0.281 * sin(N + F) + 0.278 * sin(N - F) + 0.173 * sin(2 * D - F) + 0.055 * sin(2 * D - N + F) + 0.046 * sin(2 * D - N - F) + 0.033 * sin(2 * D + F),
  };
}

/** When a body passes the limit in this time: [{ t, up }]. */
function crossings(height, from, to, limit) {
  const list = [], step = 10 * 60000;
  for (let t = from, before = height(from) >= limit; t < to; t += step) {
    const end = Math.min(to, t + step), after = height(end) >= limit;
    if (after !== before) {
      let a = t, b = end;
      while (b - a > 1000) { const middle = (a + b) / 2; if (height(middle) >= limit === before) a = middle; else b = middle; }
      list.push({ t: b, up: after });
    }
    before = after;
  }
  return list;
}

/** Next time the moon has this angle to the sun: 0 new, 180 full. */
function nextMoon(from, angle) {
  let t = from + (((angle - moonAngle(from) + 360) % 360) / 12.19) * DAY;
  for (let i = 0; i < 6; i++) t += ((((angle - moonAngle(t) + 540) % 360) - 180) / 12.19) * DAY;
  return t < from ? nextMoon(from + DAY, angle) : t;
}

/** The moon with its lit part, as SVG. In the south it stands upside down. */
function moonShape(r, angle, south) {
  const k = Math.cos((angle * Math.PI) / 180), right = angle < 180;
  return `<g${south ? ` transform="rotate(180)"` : ""}><circle r="${r}" style="fill:var(--shade);stroke:var(--shade)" stroke-width="${r / 12}"/><path d="M0,${-r}A${r},${r} 0 0 ${right ? 1 : 0} 0,${r}A${(Math.abs(k) * r).toFixed(2)},${r} 0 0 ${k > 0 === right ? 0 : 1} 0,${-r}Z" style="fill:var(--lit)"/></g>`;
}

// Night images with the moon at the same place; position for a width of 175
const MOON_IMAGES = ["clear-night", "fair-night", "partly-cloudy-night", "cloudy-night"];
const MOON = { width: 175, height: 120, x: 103.8, y: 61.5, r: 39.8 };
const phaseImages = new Map();

function phaseImage(key, folder, src, angle, south) {
  if (!phaseImages.has(key)) {
    if (phaseImages.size > 8) phaseImages.clear();
    phaseImages.set(key, drawPhase(folder, src, angle, south).catch((e) => {
      console.warn("firehd8-weather-card: moon phase not possible", e);
      return null;
    }));
  }
  return phaseImages.get(key);
}

/**
 * Darken the part of the moon the sun does not reach. Clouds in front of it stay as they are: how much cloud covers
 * a spot follows from the difference to the image with the clear moon.
 */
async function drawPhase(folder, src, angle, south) {
  const load = (url) => new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img); img.onerror = () => fail(new Error(`no image ${url}`));
    img.src = url;
  });
  const [image, clear] = await Promise.all([load(src), load(`${folder}clear-night.png`)]);
  const W = image.naturalWidth, H = image.naturalHeight, k = W / MOON.width;
  if (Math.abs(H / k - MOON.height) > 1) return null; // other images
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const read = (img) => { ctx.clearRect(0, 0, W, H); ctx.drawImage(img, 0, 0, W, H); return ctx.getImageData(0, 0, W, H); };
  const moon = read(clear).data, out = read(image), p = out.data;
  const cx = MOON.x * k, cy = MOON.y * k, r = MOON.r * k;
  // Is there really a moon at this place?
  const alpha = (dx, dy) => moon[4 * (Math.round(cy + dy * r) * W + Math.round(cx + dx * r)) + 3];
  if ([[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]].some(([x, y]) => alpha(x, y) < 200) || alpha(-1.1, 0) > 100) return null;

  const light = (data, i) => (data[i] + data[i + 1] + data[i + 2]) / 3;
  // Cloud in front weakens the pattern of the moon: the slope between both images is the part of the moon still visible
  const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && Math.hypot(x - cx, y - cy) < r * 0.96;
  const around = (x0, y0, reach, add) => {
    for (let y = y0 - reach; y <= y0 + reach; y++) for (let x = x0 - reach; x <= x0 + reach; x++) if (inside(x, y)) add(x, y);
  };
  const original = p.slice(), same = image.src === clear.src, raw = new Float32Array(W * H);
  const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1), y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
  const pattern = Math.round(4 * k), smooth = Math.max(1, Math.round(2 * k));
  for (let y = y0; y <= y1 && !same; y++) {
    for (let x = x0; x <= x1; x++) {
      if (!inside(x, y)) continue;
      let n = 0, sm = 0, sp = 0, mm = 0, mp = 0, diff = 0;
      around(x, y, pattern, (X, Y) => {
        const i = 4 * (Y * W + X), m = light(moon, i), q = light(original, i);
        n++; sm += m; sp += q; mm += m * m; mp += m * q; diff += Math.abs(m - q);
      });
      const slope = (mp - (sm * sp) / n) / Math.max(1, mm - (sm * sm) / n);
      raw[y * W + x] = diff / n < 1.5 ? 0 : 1 - Math.min(1, Math.max(0, slope));
    }
  }
  const cover = (x, y) => {
    if (same) return 0;
    let n = 0, sum = 0;
    around(x, y, smooth, (X, Y) => { n++; sum += raw[Y * W + X]; });
    return n ? sum / n : 0;
  };
  const waxing = angle < 180, edge = Math.cos((angle * Math.PI) / 180), side = waxing !== south ? 1 : -1; // north: waxing moon lit on the right
  for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
    for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const u = ((x - cx) / r) * side, v = (y - cy) / r;
      if (u * u + v * v > 1.04) continue;
      const shadow = Math.min(1, Math.max(0, (edge * Math.sqrt(Math.max(0, 1 - v * v)) - u) / 0.14 + (1 + edge) / 2));
      if (!shadow) continue;
      const i = 4 * (y * W + x), dark = shadow * 0.9 * (1 - cover(x, y));
      for (let c = 0; c < 3; c++) p[i + c] = Math.max(0, p[i + c] - moon[i + c] * dark);
    }
  }
  ctx.putImageData(out, 0, 0);
  return canvas.toDataURL();
}

async function newEditor(name) {
  if (!customElements.get("ha-form")) {
    try { await customElements.get("hui-button-card").getConfigElement(); } catch (e) { /* see below */ }
  }
  // undefined: Home Assistant takes getConfigForm(), the same form without tabs
  return customElements.get("ha-form") ? document.createElement(name) : undefined;
}

class FireHd8WeatherCard extends HTMLElement {
  /** Editor with tabs. Its form element belongs to Home Assistant and is loaded with the editor of a built-in card. */
  static getConfigElement() { return newEditor("firehd8-weather-card-editor"); }

  static getConfigForm() {
    const { schema, computeLabel } = buildConfigForm();
    return { schema, computeLabel };
  }

  static getStubConfig() {
    return {
      ...DEFAULT_OPTIONS,
      entities: {}, forecast: { fog_humidity: 95 },
    };
  }

  /** Set by HA in the card editor and while the dashboard is being edited. */
  set preview(v) { this._preview = v; this._fit(); }
  get preview() { return this._preview; }

  setConfig(config) {
    const pages = (config && config.pages) || [];
    if (!Array.isArray(pages) || pages.some((p) => !p || !p.card || !p.card.type)) {
      throw new Error("pages: must be a list, and every page needs a card with a type");
    }
    const fields = (config && config.fields) || [];
    if (!Array.isArray(fields)) throw new Error("fields: must be a list");
    const unknown = fields.find((key) => !FIELDS[key] && !isEntity(String(key)));
    if (unknown !== undefined) throw new Error(`fields: "${unknown}" is neither a known field nor an entity`);
    if (config && config.pollen != null && !Array.isArray(config.pollen)) throw new Error("pollen: must be a list of sensors");
    if (config && config.calendars != null && !Array.isArray(config.calendars)) throw new Error("calendars: must be a list of calendars");
    const rooms = roomList(config, true), given = config && config.rooms;
    if (given != null && (!Array.isArray(given) || rooms.length < given.length)) throw new Error("rooms: must be a list, and every room needs a temperature sensor or a thermostat (climate)");
    for (const key of ["night_from", "night_to", "calendar_from", "calendar_until"]) {
      if (Number.isNaN(minuteOfDay(config && config[key]))) throw new Error(`${key}: "${config[key]}" is not a time like "22:00"`);
    }
    this._config = {
      ...DEFAULT_OPTIONS,
      ...config,
      fields: fields.length ? [...new Set(fields)].slice(0, MAX_FIELDS) : standardFields(config),
      // Fields cleared in the editor count as not set
      entities: Object.fromEntries(Object.entries((config && config.entities) || {}).filter(([, id]) => id)),
      rooms,
    };
    // The sensors of the rooms are called "temperature:0", "temperature:1" and so on
    rooms.forEach((room, i) => ["climate", ...ROOM_SENSORS].forEach((key) => { this._config.entities[`${key}:${i}`] = room[key] || (key === "temperature" ? room.climate : undefined); }));
    this._roomPast = null;
    this._room = null;
    this._page = "main";
    this._dropForecast();
    this._data = null;
    this._week = null;
    this._rain24 = null;
    this._long = {}; // 30 days and 1 year
    this._around = null; // for the forecast: wind direction and brightness of the last 24 hours
    this._roses = {}; // hourly wind for the wind rose: 7 days, 30 days and 1 year
    this._suns = {}; // hours of sunshine for each range
    this._records = null;
    this._events = { asked: 0, lists: {} }; // of the calendars
    this._review = null; // daily statistics
    this._reviewed = null; // what is open: { year, month }, month null = the whole year, year null = all years, or this month in all years (from: the year it was opened in)
    this._bolts = { rows: {}, seen: 0, asked: 0 }; // states of the lightning sensor
    this._storms = {}; // strikes of the longer ranges
    this._range = "day";
    this._topic = "overview";
    this._today = null;
    this._builtLang = null;
    this._embedded = [];
    this._dropExtras();
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    if (this._hass) this.hass = this._hass;
  }

  getCardSize() { return this._h ? Math.ceil(this._h / 50) : 12; }
  getGridOptions() { return { columns: "full", rows: "auto", min_columns: 6 }; } // the card sets its own height

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    if (this._builtLang !== this._buildKey) this._build();
    if (this._page === "forecast" || this._config.frost_warning === true) this._subscribeForecast();
    this._updateToday();
    this._updateValues();
    for (const el of this._embedded) el.hass = hass;
    // Extra cards are only updated while visible, to keep slow tablets responsive
    const extra = this._extras[this._page];
    if (extra && extra.el) extra.el.hass = hass;
  }

  /** Texts and numbers are written anew when one of these changes. */
  get _buildKey() {
    const user = this._locale;
    return [this._lang, this._userLang, this._numberFormat, user.date_format, user.time_format].join("|");
  }

  /** Settings of the Home Assistant user profile: number_format, date_format, time_format, language. */
  get _locale() { return (this._hass && this._hass.locale) || {}; }
  /** Language that decides on a format: that of the user, unless the card has a language of its own. */
  get _userLang() { return (this._config.language === "auto" && this._locale.language) || this._lang; }

  /** [locales, grouping] as set in the user profile of Home Assistant; undefined = format of the device. */
  get _numberFormat() {
    const format = this._locale.number_format;
    if (format === "system") return [undefined, true];
    if (NUMBER_LOCALES[format]) return [NUMBER_LOCALES[format], format !== "none"];
    return [this._userLang, true];
  }

  /** Date in the format of the user profile; the weekday in the language of the card. */
  _date(time, { year = false, weekday = false } = {}) {
    const d = new Date(time), format = this._locale.date_format;
    const parts = new Intl.DateTimeFormat(format === "system" ? undefined : this._userLang,
      { day: "numeric", month: "numeric", ...(year ? { year: "numeric" } : {}) }).formatToParts(d);
    let text = parts.map((p) => p.value).join("");
    if (["DMY", "MDY", "YMD"].includes(format)) {
      const value = (type) => (parts.find((p) => p.type === type) || {}).value;
      const order = [...format].map((c) => value({ D: "day", M: "month", Y: "year" }[c])).filter(Boolean);
      const last = parts[parts.length - 1];
      text = order.join(value("literal") || "/") + (format === "DMY" && last.type === "literal" ? last.value : ""); // "23.12."
    }
    return weekday ? `${d.toLocaleDateString(this._lang, { weekday: "short" })}, ${text}` : text;
  }

  /** Time in the format of the user profile, with 24 hours or AM/PM. */
  _time(time, seconds = false) {
    const format = this._locale.time_format, locale = format === "system" ? undefined : this._userLang;
    const h12 = format === "12" || (format !== "24" && new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12);
    return new Date(time).toLocaleTimeString(locale,
      { hour: h12 ? "numeric" : "2-digit", minute: "2-digit", ...(seconds ? { second: "2-digit" } : {}), hourCycle: h12 ? "h12" : "h23" });
  }

  get _lang() {
    const l = this._config.language !== "auto" ? this._config.language : (this._hass && this._hass.language) || "en";
    return l.startsWith("de") ? "de" : "en";
  }

  connectedCallback() {
    this._onResize = () => this._fit();
    window.addEventListener("resize", this._onResize);
    this._ro = new ResizeObserver(this._onResize);
    this._ro.observe(this);
    // The HA header may be hidden only after the card is shown: measure again
    this._fitTimers = [0, 300, 1500, 4000].map((ms) => setTimeout(this._onResize, ms));
    if (this._config) this._restartIdle();
    this._touched = Date.now();
    this._themes = null; // the colours can be read from now on
    this._clockTimer = setInterval(() => this._tick(), 5000);
    this._histTimer = setInterval(() => { if (this._needsHistory()) this._fetchHistory(); }, 5 * 60000);
  }

  disconnectedCallback() {
    window.removeEventListener("resize", this._onResize);
    this._ro.disconnect();
    this._fitTimers.forEach(clearTimeout);
    this._dropForecast();
    clearInterval(this._clockTimer);
    clearInterval(this._histTimer);
    clearTimeout(this._strikeTimer);
    this._strikeTimer = null;
    clearTimeout(this._idleTimer);
    if (this._alertsShown != null) this._openAlerts(false);
  }

  /** Fill the space below the HA header (if any) and scale the design to it. */
  _fit() {
    const root = this._$(".root");
    if (!root) return;
    const top = Math.max(0, this.getBoundingClientRect().top + window.scrollY);
    const w = this.clientWidth;
    if (!w) return;
    // With the frame of a Home Assistant card: space around it in a panel view, other views have their own
    const ha = root.classList.contains("ha"), panel = !!getComputedStyle(this).getPropertyValue("--restore-card-border-width").trim(), gap = ha && panel ? 8 : 0;
    const edge = 2 * gap + (ha ? root.offsetWidth - root.clientWidth : 0);
    const narrow = w < NARROW, screen = Math.max(240, window.innerHeight - top);
    let h = Number(this._config.height), size;
    if (narrow) {
      // As high as the page needs; all pages alike, but the main page is lower with few values. A panel view is filled
      const rows = Math.ceil(this._config.fields.length / 3), alert = (Number(this._alert) || 0) * 4.5, need = (this._page === "main" && rows < 4 ? 33.2 + rows * 8.8 : 72) + alert;
      size = Math.min(10.5, (w - edge) / 48);
      h = Math.round((!this._preview && h) || Math.max(need * size + edge, panel && !this._preview ? screen : 0));
      size = Math.min(size, (h - edge) / need);
    } else {
      // A panel view is filled. In other views the card has its own shape (8:5), but is not higher than the window
      const own = Math.round((w - edge) * 0.625 + edge), most = top < window.innerHeight / 4 ? screen : window.innerHeight;
      h = this._preview ? own : h || (panel ? screen : Math.min(own, most));
      size = Math.min((w - edge) / 96, (h - edge) / 60);
    }
    if (h === this._h && size === this._size && gap === this._gap && narrow === this._narrow) return;
    this._h = h; this._size = size; this._gap = gap; this._narrow = narrow;
    root.classList.toggle("narrow", narrow);
    for (const { page, holder } of Object.values(this._extras)) {
      const width = Number(page.width) || EXTRA_WIDTH;
      holder.style.width = `${narrow ? Math.min(width, 480) : width}px`;
    }
    this.style.padding = gap ? `${gap}px` : "";
    this.style.height = `${h}px`;
    root.style.fontSize = `${size}px`;
    this._drawCharts();
    this._drawForecast();
    this._fitExtra();
    if (this._hass) this._updateValueSymbols(); // whether there is room for them
  }

  _$(sel) { return this.shadowRoot && this.shadowRoot.querySelector(sel); }
  _$$(sel) { return this.shadowRoot.querySelectorAll(sel); }

  _build() {
    this._builtLang = this._buildKey;
    const t = TEXT[this._lang];
    this._text = INDOOR_TEXT[this._lang];
    this.shadowRoot.innerHTML = FHD8_STYLE + ROOMS_PAGE_STYLE + TEMPLATE;
    // The forecast comes from a weather entity: no page without one
    if (!this._config.entities.weather) this._$$(`[data-page="forecast"], [data-goto="forecast"]`).forEach((el) => el.remove());
    if (this._config.rooms.length) this._buildRooms();
    else this._$$(`[data-page="rooms"], [data-goto="rooms"]`).forEach((el) => el.remove());
    this._addExtraPages();
    this._$(".top").insertAdjacentHTML("afterend", fieldRows(this._config.fields));
    this._buildTopics();
    this._$(".sitepic").innerHTML = `<img alt="" ${pictureAttributes("station", this._config.station_image)}>${STATION_PICTURE}`;
    for (const page of ["main", "station"]) spanCells([...this._$$(`[data-page="${page}"] .cell`)]);
    this._$$("[data-t]").forEach((el) => {
      if (el.dataset.range) el.dataset.label = t[el.dataset.t]; // drawn by CSS, inside a larger touch area
      else el.textContent = t[el.dataset.t];
      if (el.classList.contains("label") && LABEL_ICONS[el.dataset.t]) {
        el.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${LABEL_ICONS[el.dataset.t]}"/></svg>`);
      }
    });
    this._$$("nav [data-t]").forEach((b) => this._navIcon(b, t[b.dataset.t],
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${NAV_ICONS[b.dataset.t]}"/></svg>`));
    this._size = null;

    const root = this._$(".root");
    // Class names that also style an element of the same name get the suffix _on
    for (const g of GRAPHICS) root.classList.toggle(["compass", "daylight"].includes(g) ? `${g}_on` : g, this._config[g] === true);
    root.addEventListener("click", (e) => {
      const go = e.target.closest("[data-goto]");
      const more = e.target.closest("[data-more]");
      const range = e.target.closest("[data-range]"), topic = e.target.closest("[data-topic]");
      const room = e.target.closest("[data-room]"), heat = e.target.closest("[data-heat]"), mode = e.target.closest("[data-mode]");
      if (range) this._setRange(range.dataset.range);
      else if (topic && this._scrolled) this._scrolled = false; // dragged with the mouse, not clicked
      else if (topic) this._setTopic(topic.dataset.topic);
      else if (e.target.closest(".strike_line") && this._$(`[data-topic="lightning"]`)) this._show("history", "lightning");
      else if (e.target.closest("[data-review]")) this._openReview(e.target.closest("[data-review]").dataset.review);
      else if (e.target.closest("#daylight.opens")) this._show("history", "sky");
      else if (e.target.closest("[data-pollen]")) {
        const { pollen } = e.target.closest("[data-pollen]").dataset;
        if (pollen === "line") this._show("air");
        this._openPollen(!!pollen);
      }
      else if (e.target.closest("#rose")) this._openRose(!this._roseLarge);
      else if (e.target.closest("[data-sunshine]")) this._openSunshine();
      else if (heat) this._changeTarget(Number(heat.dataset.heat));
      else if (mode) this._changeMode(mode.dataset.mode);
      else if (room) this._openRoom(room.dataset.room === "" ? null : Number(room.dataset.room));
      else if (go) this._show(go.dataset.goto);
      else if (more && more.classList.contains("past") && this._dragged) this._dragged = false; // values were read, not tapped
      else if (more && more.id === "hours" && this._scrolled) this._scrolled = false; // dragged with the mouse, not clicked
      else if (more && this._config.tap_history === true && this._page === "main" && this._$(`[data-topic="${TOPIC_OF[more.dataset.more]}"]`)) this._show("history", TOPIC_OF[more.dataset.more]);
      else if (more) this._moreInfo(this._entityFor(more.dataset.more));
    });
    this._bindAlert();
    watchPictures(root);
    this._$("#theme").addEventListener("click", () => this._switchTheme());
    root.addEventListener("pointerdown", () => this._restartIdle(), true);
    this._bindIdleView(root);
    this._bindSwipe(root);
    if (this._$(".hplot")) this._bindScroll(this._$(".hplot")); // no Forecast page without a weather entity
    this._bindScroll(this._$(".topics"));
    this._$(".topics").addEventListener("scroll", () => this._fadeTopics(), { passive: true });
    this._$$(".chart[data-chart]").forEach((el) => this._bindChart(el));

    this._embedded = [];
    this._embedForecast();
    this._setRange(this._range);
    this._show(this._page, this._topic);
    this._tick();
    this._fit();
  }

  /* ----- pages ----- */

  _show(page, topic = "overview") {
    this._openAlerts(false);
    this._openPollen(false);
    this._page = page;
    this._topic = this._$(`[data-topic="${topic}"]`) ? topic : "overview";
    this._reviewed = null;
    this._roseLarge = this._sunBars = false;
    this._layoutCharts();
    this._$$("section").forEach((s) => { s.hidden = s.dataset.page !== page; });
    this._$$("button").forEach((b) => b.classList.toggle("active", b.dataset.goto === page));
    if (this._narrow) this._fit(); // its height depends on the page
    if (page === "history") this._drawCharts();
    if (page === "main") this._drawCurve();
    this._updateValueSymbols();
    if (page === "rooms") {
      this._openRoom(null);
      this._$(".rlist").scrollTop = 0;
    }
    if (page === "forecast") {
      if (this._fc && this._fc.failed) this._dropForecast(); // try again
      this._subscribeForecast();
      this._drawForecast();
      this._$(".hplot").scrollLeft = 0;
    }
    if (this._needsRainSums()) this._fetchRainSums();
    if (this._needsRain24()) this._fetchRain24();
    if (this._needsHistory()) this._fetchHistory();
    if (this._extras[page]) this._showExtra(this._extras[page]);
    this._restartIdle();
  }

  _restartIdle() {
    clearTimeout(this._idleTimer);
    const s = Number(this._config.idle_return);
    if (s > 0 && this._page !== "main") this._idleTimer = setTimeout(() => this._show("main"), s * 1000);
  }

  /* ----- calendar ----- */

  /** Events of the next days from Home Assistant. Anew after 15 minutes, on a new day, and when a calendar reports another event. */
  async _fetchEvents() {
    const ids = this._config.calendars || [], box = this._events, hass = this._hass;
    if (!ids.length || !hass || !hass.callApi || box.loading) return;
    const midnight = new Date().setHours(0, 0, 0, 0), key = [midnight, ...ids.map((id) => (hass.states[id] || {}).last_updated)].join();
    if (box.key === key && Date.now() - box.asked < EVENTS_FRESH) return;
    Object.assign(box, { key, asked: Date.now(), loading: true });
    const range = `?start=${encodeURIComponent(new Date(midnight).toISOString())}&end=${encodeURIComponent(new Date(midnight + (EVENT_DAYS + 1) * DAY).toISOString())}`;
    await Promise.all(ids.map(async (id) => {
      try { box.lists[id] = ((await hass.callApi("GET", `calendars/${id}${range}`)) || []).map((e) => this._event(id, e)).filter(Boolean); }
      catch (e) { box.asked = Date.now() - EVENTS_FRESH + 60000; } // keep the old ones, and try again after a minute
    }));
    box.loading = false;
    if (this._events === box && this._builtLang) { this._updateEvents(); this._updateIdleView(); }
  }

  /** { id, name, start, end, day: without a time, bins: colours of the waste bins }. The end of an event without a time is the last moment of its last day. */
  _event(id, e) {
    const read = (v) => {
      const text = (v && typeof v === "object" ? v.dateTime || v.date : v) || "", day = /^(\d{4})-(\d\d)-(\d\d)$/.exec(text);
      return { day: !!day, t: day ? new Date(+day[1], day[2] - 1, +day[3]).getTime() : Date.parse(text) };
    };
    const { day, t: start } = read(e.start), end = read(e.end).t;
    if (Number.isNaN(start)) return null;
    const name = String(e.summary || "").trim() || TEXT[this._lang].event, kinds = WASTE.filter(([, words]) => words.test(name)).map(([kind]) => kind), colors = { ...DEFAULT_OPTIONS.waste_colors, ...this._config.waste_colors };
    return { id, name, day, start, end: day ? Math.max(new Date(start).setHours(23, 59, 59, 999), (end || 0) - 1) : Math.max(start, end || 0),
      bins: kinds.filter((kind) => kind !== "residual" || kinds.length === 1 || /rest|residual/i.test(name)).map((kind) => colors[kind]) };
  }

  /** All events that are not over, the next one first. One that is in two calendars counts once. */
  get _allEvents() {
    const all = (this._config.calendars || []).flatMap((id) => this._events.lists[id] || []);
    return all.filter((e, i) => e.end >= Date.now() && all.findIndex((o) => o.name === e.name && o.start === e.start && o.end === e.end) === i).sort((a, b) => a.start - b.start || b.day - a.day || a.name.localeCompare(b.name));
  }

  /** From a time on the day before. An event without a time only until a time of its last day: then the bin is empty. */
  _eventSoon(e) {
    const c = this._config, at = (t, days, key) => { const d = new Date(t), minute = minuteOfDay(c[key] == null || c[key] === "" ? DEFAULT_OPTIONS[key] : c[key]); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, 0, minute).getTime(); };
    return Date.now() >= at(e.start, -1, "calendar_from") && Date.now() < (e.day ? at(e.end, 0, "calendar_until") : e.end);
  }

  _eventSigns(e) { return e.bins.length ? e.bins.map(binSign).join("") : EVENT_SIGN; }

  /** The next event as a line on the Weather page, and the open list. */
  _updateEvents() {
    const el = this._$(".event"), t = TEXT[this._lang];
    if (!el) return;
    this._fetchEvents();
    const all = this._allEvents, soon = all.filter((e) => this._eventSoon(e)), e = soon[0], midnight = new Date().setHours(0, 0, 0, 0), days = (ms) => Math.round((new Date(ms).setHours(0, 0, 0, 0) - midnight) / DAY);
    const weekday = (ms) => new Date(ms).toLocaleDateString(this._lang, { weekday: "long" });
    el.hidden = !e;
    if (e) {
      const [signs, text, more] = el.children, html = this._eventSigns(e), last = days(e.end);
      const when = e.start <= Date.now() && !(e.day && !last) ? `${t.rain_until} ${!e.day ? this._dayTime(e.end) : last === 1 ? t.tomorrow : weekday(e.end)}` : `${days(e.start) > 0 ? t.tomorrow : t.event_today}${e.day ? "" : ` ${this._time(e.start)}`}`;
      if (signs._html !== html) { signs._html = html; signs.innerHTML = html; }
      text.children[0].textContent = e.name;
      text.children[1].textContent = when;
      el.title = `${e.name} ${when}`;
      more.textContent = soon.length > 1 ? `+${soon.length - 1}` : "";
    }
    this._countNotices();
    if (this._alertsShown == null || !this._agenda) return;
    if (!all.length) { this._openAlerts(false); return; }
    const groups = new Map(), time = (e, day) => {
      const more = days(e.end) > day, before = days(e.start) < day;
      if (e.day) return more ? `${t.rain_until} ${this._date(e.end, { weekday: true })}` : t.all_day;
      return before ? `${t.rain_until} ${this._dayTime(e.end)}` : e.end > e.start ? `${this._time(e.start)} – ${more ? this._dayTime(e.end) : this._time(e.end)}` : this._time(e.start);
    };
    for (const event of all) { const day = Math.max(0, days(event.start)); groups.set(day, [...(groups.get(day) || []), event]); }
    this._writeList(t.events, [...groups].map(([day, list]) => {
      const date = new Date(new Date(midnight).setDate(new Date(midnight).getDate() + day));
      return `<div class="agenda"><h4>${day > 1 ? "" : `${day ? t.day_tomorrow : t.today}, `}${day > 1 ? `${weekday(date)}, ${this._date(date)}` : this._date(date, { weekday: true })}</h4>${list.map((e) =>
        `<div data-more="${esc(e.id)}"><em>${this._eventSigns(e)}</em><b>${esc(e.name)}</b><span>${time(e, day)}</span></div>`).join("")}</div>`;
    }).join(""));
  }

  /* ----- pollen ----- */

  /** { id, name, days: [today, tomorrow, the day after], null = not known }. Levels from 0 to 3, as the DWD reports them: its sensors have the next days as attributes. */
  _plant(id) {
    const s = this._hass.states[id], a = (s && s.attributes) || {}, full = (this._config.field_names || {})[id] || a.friendly_name || id;
    const level = (v) => {
      if (v == null || v === "") return null;
      const n = Number(v), word = POLLEN_WORDS[String(v).toLowerCase().replace(/[_-]/g, " ")];
      return isNaN(n) ? (word == null ? null : word) : n >= 0 && n <= 3 ? n : null; // more than 3: another scale, such as grains per cubic metre
    };
    const known = PLANTS.find((names) => names.some((name) => new RegExp(`(^|[^\\p{L}])${name.replace("ß", "(ß|ss)")}($|[^\\p{L}])`, "iu").test(full)));
    const name = (this._config.field_names || {})[id] || (known ? known[this._lang === "de" ? 0 : 1] : full.replace(/^(pollenflug|pollen)\s+/i, "").replace(/\s+(pollen|level|\d+)(?=\s|$)/gi, "")) || full;
    return { id, name, days: [s && s.state, a.state_tomorrow, a.state_in_2_days].map(level) };
  }

  _pollenBars(v) {
    const text = v == null ? "–" : TEXT[this._lang].pollen_level[Math.round(v * 2)];
    return `<span class="bars3" data-level="${Math.max(1, Math.ceil(v || 0))}" title="${text}" aria-label="${text}">${[0, 1, 2].map((i) => `<i style="--part:${Math.round(Math.min(1, Math.max(0, (v || 0) - i)) * 100)}%"></i>`).join("")}</span>`;
  }

  _updatePollen() {
    this._updatePollenLine();
    this._updatePollenField();
    const row = this._$(".pollen"), box = this._$(".pollens"), ids = this._config.pollen || [], t = TEXT[this._lang];
    if (!row) return;
    row.hidden = !ids.length;
    row.parentElement.classList.toggle("with_pollen", !!ids.length);
    if (!ids.length) return;
    const plants = ids.map((id) => this._plant(id)), write = (el, html) => { if (el._html !== html) { el._html = html; el.innerHTML = html; } };
    const text = (v) => (v == null ? "–" : t.pollen_level[Math.round(v * 2)]), ahead = plants.some((p) => p.days[1] != null);
    write(row, `<header><span>${t.pollen_today}</span>${ids.length > MAX_PLANTS ? `<span>${t.pollen_all} ${ids.length} ›</span>` : ""}</header><div>${plants.slice(0, MAX_PLANTS).map(({ name, days: [now, next] }) =>
      `<div class="plant"><b>${esc(name)}</b>${this._pollenBars(now)}<span>${text(now)}</span>${ahead ? `<small>${t.tomorrow} ${next == null || now == null || next === now ? "" : next > now ? "▲ " : "▼ "}${text(next)}</small>` : ""}</div>`).join("")}</div>`);
    if (box.hidden) return;
    const count = [2, 1, 0].find((i) => !i || plants.some((p) => p.days[i] != null)) + 1, columns = `style="grid-template-columns:minmax(0,1.2fr) repeat(${count},minmax(0,1fr))"`, sum = (p) => Math.max(...p.days.map((v) => v || 0));
    const days = [t.today, t.day_tomorrow, new Date(new Date().setHours(12) + 2 * DAY).toLocaleDateString(this._lang, { weekday: "long" })].slice(0, count), top = box.querySelector(".plants") ? box.querySelector(".plants").scrollTop : 0;
    // What flies most stands first
    write(box, `<header><span>${t.pollen}</span><svg class="close" data-pollen="" role="button" viewBox="0 0 24 24" aria-label="${t.close}"><path d="M3 3l18 18M21 3L3 21"/></svg></header>
      <div class="plants"><div class="days3" ${columns}><span></span>${days.map((day) => `<span>${day}</span>`).join("")}</div>${[...plants].sort((a, b) => sum(b) - sum(a)).map((p) =>
        `<div class="${sum(p) ? "" : "quiet"}" data-more="${esc(p.id)}" ${columns}><b>${esc(p.name)}</b>${p.days.slice(0, count).map((v) => this._pollenBars(v)).join("")}</div>`).join("")}</div>`);
    box.querySelector(".plants").scrollTop = top;
  }

  /** Field "pollen" of the Weather page: the two plants with the most pollen today. */
  _updatePollenField() {
    const el = this._$(".topplants");
    if (!el) return;
    const plants = (this._config.pollen || []).map((id) => this._plant(id)).filter((p) => p.days[0] != null), most = plants.filter((p) => p.days[0] > 0).sort((a, b) => b.days[0] - a.days[0]).slice(0, 2);
    const none = TEXT[this._lang].pollen_level[0], html = most.map((p) => `<b>${esc(p.name)}</b>${this._pollenBars(p.days[0])}`).join("") || `<em>${plants.length ? none.charAt(0).toUpperCase() + none.slice(1) : "–"}</em>`;
    el.classList.toggle("one", most.length < 2);
    if (el._html !== html) { el._html = html; el.innerHTML = html; }
  }

  /** "Birch high" on the Weather page: the plant with the most pollen today, from a medium level on. */
  _updatePollenLine() {
    const el = this._$(".pollen_line");
    if (!el) return;
    const [most] = (this._config.pollen_line === true ? this._config.pollen || [] : []).map((id) => this._plant(id)).filter((p) => p.days[0] >= POLLEN_LINE).sort((a, b) => b.days[0] - a.days[0]);
    el.hidden = !most;
    el.parentElement.classList.toggle("with_pollen_line", !!most);
    if (!most) return;
    el.dataset.level = Math.ceil(most.days[0]);
    el.lastElementChild.textContent = `${most.name} ${TEXT[this._lang].pollen_level[Math.round(most.days[0] * 2)]}`;
  }

  /** All plants in place of the Air page; closed by the cross, or together with the page. */
  _openPollen(open) {
    const box = this._$(".pollens");
    if (!box || box.hidden === !open) return;
    box.hidden = !open;
    box.parentElement.classList.toggle("pollen_open", open);
    if (open) this._updatePollen();
  }

  /* ----- idle view ----- */

  _bindIdleView(root) {
    const view = this._$(".idleview");
    this._idleOpen = false;
    root.classList.remove("idle_on", "idle_night");
    if (!["night", "always"].includes(this._config.idle_view)) return;
    for (const type of ["pointerdown", "pointermove", "wheel", "keydown"]) root.addEventListener(type, () => { this._touched = Date.now(); }, { capture: true, passive: true });
    const wake = (e) => { e.stopPropagation(); this._touched = Date.now(); this._updateIdleView(); };
    view.addEventListener("click", wake);
    view.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true }); // no swipe
    view.addEventListener("touchend", (e) => { if (e.cancelable) e.preventDefault(); wake(e); }); // or the same tap would also hit what is below
  }

  /** Opens it after the set time without a touch, and closes it after a touch, or in the morning if it is only for the night. */
  _updateIdleView() {
    const c = this._config, view = this._$(".idleview"), root = this._$(".root"), night = this._isNight;
    if (!view || !this._hass) return;
    const wanted = c.idle_view === "always" || (c.idle_view === "night" && night);
    const open = wanted && !this._preview && Date.now() - (this._touched || 0) >= Math.max(0, Number(c.idle_view_after) || DEFAULT_OPTIONS.idle_view_after) * 60000;
    if (open !== this._idleOpen) {
      this._idleOpen = open;
      view.hidden = !open;
      root.classList.toggle("idle_on", open);
      // Made only when it is needed: it asks for the history of the air pressure
      const e = c.entities, box = view.querySelector(".idleimage");
      if (open && !box.firstChild && (e.pressure || e.weather)) this._addForecast(box, "icon");
    }
    root.classList.toggle("idle_night", open && night);
    if (!open) return;
    const now = new Date(), [, before, time, after] = /^(\D*?)\s*(\d.*\d)\s*(\D*)$/.exec(this._time(now)) || [0, "", this._time(now), ""], small = (text) => (text ? `<small>${esc(text)}</small>` : "");
    const write = (sel, html) => { const el = view.querySelector(sel); if (el.dataset.html !== html) { el.dataset.html = html; el.innerHTML = html; } };
    write(".idletime", `${small(before)}${esc(time)}${small(after)}`);
    write(".idledate", esc(`${now.toLocaleDateString(this._lang, { weekday: "long" })}, ${this._date(now, { year: true })}`));
    write(".idlealert", [...this._$$(".notices > .alert")].filter((el) => !el.hidden).map((el) => el.outerHTML).join(""));
  }

  _bindSwipe(root) {
    let start = null;
    // Dragging a control of an extra card must not change the page either
    const control = (n) => n.matches && (n.matches("input, select, textarea, [role=slider]") || n.localName.includes("slider"));
    root.addEventListener("touchstart", (e) => {
      // Dragging on a plot reads values, and on the hours scrolls them, so it must not change the page
      start = e.target.closest(".plot, .past, .hplot.more, .topics.more, .stormplot, .reviewplot") || e.composedPath().some(control) ? null : e.touches[0];
    }, { passive: true });
    root.addEventListener("touchend", (e) => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX, dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) < 80 || Math.abs(dx) < 2 * Math.abs(dy)) return;
      const pages = ["main", ...(this._config.entities.weather ? ["forecast"] : []), ...(this._config.rooms.length ? ["rooms"] : []), "air", "history", "station", ...Object.keys(this._extras)];
      const next = pages[pages.indexOf(this._page) + (dx < 0 ? 1 : -1)];
      if (!next) return;
      this._show(next);
      const page = this._$(`section[data-page="${next}"]`), side = dx < 0 ? "from_right" : "from_left";
      page.classList.add(side);
      setTimeout(() => page.classList.remove(side), 300);
    }, { passive: true });
  }

  /** The hours are scrolled by the browser with a finger or a touchpad; with a mouse they can be dragged. */
  _bindScroll(box) {
    let start = null;
    this._scrolled = false;
    box.addEventListener("dragstart", (e) => e.preventDefault()); // the browser would drag the image
    box.addEventListener("pointerdown", (e) => {
      this._scrolled = false;
      start = e.pointerType === "mouse" && e.button === 0 && box.scrollWidth > box.clientWidth ? { x: e.clientX, left: box.scrollLeft } : null;
    });
    box.addEventListener("pointermove", (e) => {
      if (!start) return;
      if (!e.buttons) { start = null; return; } // released outside of the card
      if (!this._scrolled && Math.abs(e.clientX - start.x) > 5) {
        this._scrolled = true;
        try { box.setPointerCapture(e.pointerId); } catch (err) { /* already released */ }
      }
      if (this._scrolled) box.scrollLeft = start.left + start.x - e.clientX;
    });
    box.addEventListener("pointerup", () => { start = null; });
  }

  _moreInfo(entityId) {
    if (!entityId) return;
    const ev = new Event("hass-more-info", { bubbles: true, composed: true });
    ev.detail = { entityId };
    this.dispatchEvent(ev);
  }

  /* ----- forecast page ----- */

  /** Home Assistant sends the forecast at once and again whenever it changes. */
  _subscribeForecast() {
    const id = this._config.entities.weather, state = id && this._hass && this._hass.states[id], connection = this._hass && this._hass.connection;
    if (!state || !connection || !this.isConnected) return;
    const can = state.attributes.supported_features || 0; // 1 = daily, 2 = hourly, 4 = twice daily; 0 while not available
    const key = `${id}|${can}`;
    if (this._fc && this._fc.key === key) return;
    this._dropForecast();
    const fc = (this._fc = { key, stop: [], rows: {}, waiting: 0 });
    for (const type of this._forecastTypes(can)) {
      fc.waiting++;
      const show = (rows) => {
        if (this._fc !== fc) return;
        if (!fc.rows[type]) fc.waiting--;
        fc.rows[type] = rows || [];
        this._drawForecast();
      };
      connection.subscribeMessage((event) => show(event.forecast), { type: "weather/subscribe_forecast", forecast_type: type, entity_id: id })
        .then((stop) => { if (this._fc === fc) fc.stop.push(stop); else stop(); })
        .catch((e) => { console.warn("firehd8-weather-card: forecast", e); fc.failed = true; show([]); });
    }
    this._drawForecast();
  }

  _forecastTypes(can) { return [can & 1 ? "daily" : can & 4 ? "twice_daily" : "", can & 2 ? "hourly" : ""].filter(Boolean); }

  _dropForecast() {
    // The connection may be closed already
    for (const stop of (this._fc && this._fc.stop) || []) Promise.resolve().then(stop).catch(() => {});
    this._fc = null;
  }

  /** One entry per day from today on; without a daily forecast put together from the hours or half days. */
  _forecastDays() {
    const rows = this._fc.rows, daily = rows.daily || [], half = rows.twice_daily || [];
    const list = daily.length ? daily : half.length ? half : rows.hourly || [], hourly = list === rows.hourly;
    const today = new Date().setHours(0, 0, 0, 0), days = new Map();
    for (const r of list) {
      const t = Date.parse(r.datetime), day = new Date(t).setHours(0, 0, 0, 0);
      if (!(day >= today)) continue;
      if (!days.has(day)) days.set(day, { day, hi: null, lo: null, rain: null, chance: null, off: Infinity });
      const d = days.get(day), low = r.templow != null ? r.templow : list === daily ? null : r.temperature;
      if (r.temperature != null) d.hi = d.hi == null ? r.temperature : Math.max(d.hi, r.temperature);
      if (low != null) d.lo = d.lo == null ? low : Math.min(d.lo, low);
      if (r.precipitation != null) d.rain = (d.rain || 0) + r.precipitation;
      if (r.precipitation_probability != null) d.chance = Math.max(d.chance || 0, r.precipitation_probability);
      const off = Math.abs(new Date(t).getHours() - 13); // the weather around noon stands for the day
      if (r.condition && off < d.off) { d.off = off; d.condition = r.condition; }
      d.last = new Date(t).getHours();
    }
    // The last day of an hourly forecast may end in the morning: its highest value would be wrong
    return [...days.values()].filter((d) => !hourly || d.day === today || d.last >= 18).sort((a, b) => a.day - b.day).slice(0, FORECAST_DAYS);
  }

  /** Name of the weather image; "" for an unknown condition. */
  _conditionImage(condition, night) { return (CONDITION_IMAGES[condition] || ["", ""])[night ? 1 : 0]; }

  /** Amount of rain; inches need two decimals. */
  _rainText(v) {
    const unit = this._state("weather").attributes.precipitation_unit || "mm";
    return `${this._fmt(v, unit === "in" ? 2 : 1)} ${unit}`;
  }

  /** Bars for the amount of rain, or for its chance if the weather entity has no amounts: function for one day. full: mm for the whole height, at least. */
  _rainBars(days, full = 5) {
    const amounts = days.some((d) => d.rain != null), inch = this._state("weather").attributes.precipitation_unit === "in";
    const most = amounts ? Math.max(inch ? full / 25 : full, ...days.map((d) => d.rain || 0)) : 100;
    return (d) => {
      const v = (amounts ? d.rain : d.chance) || 0;
      return this._config.rain_bars === true && v >= (amounts ? (inch ? 0.005 : 0.05) : 1) ? `<i class="bar" style="--rain:${(v / most).toFixed(3)}"></i>` : "";
    };
  }

  _drawForecast() {
    const box = this._$("#days"), fc = this._fc, state = this._state("weather");
    this._updateFrost();
    if (this._page !== "forecast" || !box) return;
    const t = TEXT[this._lang], hours = this._$("#hours");
    if (fc) fc.hour = new Date().setMinutes(0, 0, 0);
    const days = fc && state ? this._forecastDays() : [];
    hours.hidden = !fc || !state || !this._drawHours(hours);
    if (!days.length) {
      const msg = document.createElement("div");
      msg.className = "msg";
      msg.textContent = fc && fc.waiting ? t.fc_loading : `${t.fc_none} ${this._config.entities.weather}`;
      box.replaceChildren(msg);
      return;
    }
    const bar = this._rainBars(days);
    const degrees = (v) => `${this._fmt(v, 0)}°`, today = new Date().setHours(0, 0, 0, 0);
    box.innerHTML = days.map((d) => {
      const wet = [d.chance == null ? "" : `${this._fmt(d.chance, 0)} %`, d.rain == null || (d.chance != null && d.rain < 0.05) ? "" : this._rainText(d.rain)].filter(Boolean).join(" · ");
      const image = this._conditionImage(d.condition, false), folder = this._config.weather_icons;
      return `<div class="day"><div class="name">${d.day === today ? t.today : new Date(d.day).toLocaleDateString(this._lang, { weekday: "short" })}</div>
        <div class="date">${this._date(d.day)}</div>${image ? `<img alt="" ${pictureAttributes(image, pictureUrl(folder, image))}>${drawPicture(image)}` : `<img alt="" style="visibility:hidden">`}
        <div class="temps"><span class="hi">${d.hi == null ? "–" : degrees(d.hi)}</span>${d.lo == null ? "" : `<span class="lo">${degrees(d.lo)}</span>`}</div>
        <div class="wet">${wet ? `<svg viewBox="0 0 24 24"><path d="M12 2.5c4.4 5.200 6.800 8.500 6.800 11.900a6.800 6.800 0 0 1-13.600 0c0-3.400 2.400-6.700 6.800-11.900z"/></svg>${wet}` : ""}</div>${bar(d)}</div>`;
    }).join("");
  }

  /** Function that tells if an hour of the forecast { t, condition } is at night. */
  _nightCheck() {
    const sun = this._sunTimes(), clock = (ms) => new Date(ms).getHours() * 60 + new Date(ms).getMinutes();
    return (r) => r.condition === "clear-night" || (!!sun && (clock(r.t) < clock(sun.rise) || clock(r.t) >= clock(sun.set)));
  }

  /** Label of an hour, { text, day }: the first hour of a new day shows the weekday. */
  _hourLabel(t, before) {
    const d = new Date(t), day = before != null && d.toDateString() !== new Date(before).toDateString(), name = day ? d.toLocaleDateString(this._lang, { weekday: "short" }) : "";
    return { day, text: !day ? this._time(t) : d.getHours() ? `${name} ${this._time(t)}` : name };
  }

  /** The hours of the next 24 or 48 h: [{ t, ... }]; empty without an hourly forecast. */
  _hourRows(span = this._config.forecast_48h === true ? 2 * DAY : DAY) {
    const from = new Date().setMinutes(0, 0, 0);
    const rows = ((this._fc && this._fc.rows.hourly) || []).map((r) => ({ ...r, t: Date.parse(r.datetime) }))
      .filter((r) => r.t >= from && r.t < from + span && r.temperature != null).sort((a, b) => a.t - b.t);
    return rows.length > 2 ? rows : [];
  }

  /** "18:00", or "Fri 18:00" on another day. */
  _dayTime(ms) {
    const d = new Date(ms);
    return `${d.toDateString() === new Date().toDateString() ? "" : `${d.toLocaleDateString(this._lang, { weekday: "short" })} `}${this._time(ms)}`;
  }

  /* ----- weather warnings ----- */

  /** Warnings of one sensor: [{ level 1-4, name, start, end, id }]. DWD lists them as warning_1_name and so on; MeteoAlarm reports one, as a binary sensor. */
  _warningsOf(key) {
    const s = this._config.entities[key] && this._state(key), a = (s && s.attributes) || {}, list = [];
    if (!s || ["unknown", "unavailable", "off"].includes(s.state)) return list;
    const add = (level, name, start, end, text, advice) => list.push({ level: Number(level), name: String(name || a.friendly_name || ""), start: Date.parse(start), end: Date.parse(end), id: s.entity_id, advance: key === "warning_advance",
      text: String(text || "").trim(), advice: String(advice || "").trim(), source: a.attribution || "" });
    for (let i = 1; i <= (Number(a.warning_count) || 0); i++) add(a[`warning_${i}_level`], a[`warning_${i}_name`] || a[`warning_${i}_headline`], a[`warning_${i}_start`], a[`warning_${i}_end`], a[`warning_${i}_description`], a[`warning_${i}_instruction`]);
    if (s.state === "on") {
      const awareness = parseInt(a.awareness_level, 10) - 1; // "2; yellow; Moderate"
      add(awareness > 0 ? awareness : { Moderate: 2, Severe: 3, Extreme: 4 }[a.severity] || 1, a.event || a.headline, a.onset || a.effective, a.expires, a.description, a.instruction);
    }
    // Without an end it stays; the sensor may be some minutes behind
    return list.filter((w) => w.level >= 1 && !(w.end <= Date.now())).map((w) => ({ ...w, level: Math.min(4, Math.round(w.level)),
      name: this._plainName(w.name) }));
  }

  /** DWD writes "EXTREM HEFTIGER STARKREGEN": becomes "Extrem heftiger Starkregen", the last word of a group being the noun. */
  _plainName(name) {
    const text = name.replace(/\p{Lu}{3,}(?:[ -]\p{Lu}{3,})*/gu, (group) => group.toLowerCase().replace(/\p{L}+$/u, (word) => word[0].toUpperCase() + word.slice(1)));
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  /** All warnings, the most severe first, then the earlier one. One that both sensors report counts once. */
  _allWarnings() {
    const all = [...this._warningsOf("warning"), ...this._warningsOf("warning_advance")];
    return all.filter((w, i) => all.findIndex((o) => o.name === w.name && (o.start || 0) === (w.start || 0) && (o.end || 0) === (w.end || 0)) === i)
      .sort((a, b) => b.level - a.level || a.advance - b.advance || (a.start || 0) - (b.start || 0));
  }

  _warningName(w) { return w.advance && !/^vor/i.test(w.name) ? `${TEXT[this._lang].advance}: ${w.name}` : w.name; }

  /** A tap on the line shows all warnings with their text. */
  _bindAlert() {
    const box = this._$(".alerts");
    this._alertsShown = null; // null = closed, else what is written there
    this._$(".alert").addEventListener("click", (e) => { e.stopPropagation(); this._openAlerts(true); });
    if (this._$(".event")) this._$(".event").addEventListener("click", (e) => { e.stopPropagation(); this._openAlerts(true, true); });
    box.addEventListener("click", (e) => {
      if (!e.target.closest(".close")) return;
      e.stopPropagation();
      this._openAlerts(false);
    });
    for (const type of ["pointerdown", "wheel", "touchmove"]) box.addEventListener(type, () => this._closeAlertsLater(), { passive: true });
  }

  /** Closes by itself after a minute without a touch (idle_return). */
  _closeAlertsLater() {
    const s = Number(this._config.idle_return);
    clearTimeout(this._alertsTimer);
    if (s > 0) this._alertsTimer = setTimeout(() => this._openAlerts(false), s * 1000);
  }

  /** agenda: the events of the calendar in place of the warnings. */
  _openAlerts(open, agenda = false) {
    clearTimeout(this._alertsTimer);
    if (open === (this._alertsShown != null)) return;
    this._alertsShown = open ? "" : null;
    this._$(".alerts").hidden = !open;
    this._$(".root").classList.toggle("alerts_open", open);
    this._agenda = open && agenda;
    if (open) { this._closeAlertsLater(); if (agenda) this._updateEvents(); else this._updateAlert(); return; }
    this._$(".alerts").innerHTML = "";
    this._drawForecast(); // could not be measured while hidden
  }

  _writeAlerts(list) {
    if (this._alertsShown == null || this._agenda) return;
    if (!list.length) { this._openAlerts(false); return; }
    const t = TEXT[this._lang], html = list.map((w) => {
      const time = w.start && w.end ? `${this._dayTime(w.start)} – ${this._dayTime(w.end)}` : w.end ? `${t.rain_until} ${this._dayTime(w.end)}` : w.start ? `${t.rain_from} ${this._dayTime(w.start)}` : "";
      return `<article><div class="alert" data-level="${w.level}" data-more="${esc(w.id)}">${ALERT_SIGN}<div><b>${esc(this._warningName(w))}</b><span>${[time, `${t.alert_level} ${w.level}/4`].filter(Boolean).join(" · ")}</span></div></div>
        ${[w.text, w.advice].filter(Boolean).map((text) => `<p>${esc(text)}</p>`).join("")}</article>`;
    }).join("") + [...new Set(list.map((w) => w.source).filter(Boolean))].map((source) => `<p class="source">${esc(source)}</p>`).join("");
    this._writeList(t.alerts, html);
  }

  _writeList(title, html) {
    const t = TEXT[this._lang];
    if (html === this._alertsShown) return; // keep the place in a long text
    const box = this._$(".alerts"), old = box.querySelector(".texts"), top = old ? old.scrollTop : 0;
    this._alertsShown = html;
    box.innerHTML = `<header><span>${title}</span><svg class="close" role="button" viewBox="0 0 24 24" aria-label="${t.close}"><path d="M3 3l18 18M21 3L3 21"/></svg></header><div class="texts">${html}</div>`;
    box.querySelector(".texts").scrollTop = top;
  }

  /** The most severe warning and how many more there are. */
  _updateAlert() {
    const el = this._$(".alert"), t = TEXT[this._lang];
    if (!el) return;
    const list = this._allWarnings(), w = list[0], shown = !!w;
    this._writeAlerts(list);
    el.hidden = !shown;
    if (shown) {
      const [name, time] = el.querySelector("div").children, later = w.start > Date.now();
      el.dataset.level = w.level;
      el.classList.toggle("severe", w.level > 2);
      name.textContent = this._warningName(w);
      time.textContent = [later ? (w.end ? "" : `${t.rain_from} `) + this._dayTime(w.start) : "", w.end ? `${t.rain_until} ${this._dayTime(w.end)}` : ""].filter(Boolean).join(" ");
      el.title = `${name.textContent} ${time.textContent}`.trim();
      el.lastElementChild.textContent = list.length > 1 ? `+${list.length - 1}` : "";
    }
    this._countNotices();
  }

  /** How many lines stand at the top: a warning, an event of the calendar, or both. */
  _countNotices() {
    const box = this._$(".notices"), count = [".alert", ".event"].filter((sel) => { const el = this._$(sel); return el && !el.hidden; }).length;
    if (box) box.hidden = !count;
    this._$(".root").classList.toggle("alerted", count > 0);
    if (count === (Number(this._alert) || 0)) return;
    this._alert = count;
    if (this._narrow) this._fit(); // the narrow card becomes higher
  }

  /** "Rain from 18:00, 3.3 mm": the first rain of the next 24 hours. "" if it is not wanted or not known. */
  _rainSoon() {
    const rows = this._config.rain_soon === true && this._state("weather") ? this._hourRows(DAY) : [], t = TEXT[this._lang];
    const amount = rows.some((r) => r.precipitation != null), key = amount ? "precipitation" : "precipitation_probability";
    if (!rows.some((r) => r[key] != null)) return "";
    const least = !amount ? 50 : this._state("weather").attributes.precipitation_unit === "in" ? 0.004 : 0.1, wet = (r) => !!r && (r[key] || 0) >= least;
    const first = rows.findIndex(wet);
    if (first < 0) return t.rain_none;
    let last = first;
    while (wet(rows[last + 1]) || wet(rows[last + 2])) last++; // one dry hour does not end it
    const values = rows.slice(first, last + 1).map((r) => r[key] || 0), kind = ["snowy", "snowy-rainy", "hail"].includes(rows[first].condition) ? CONDITION_TEXT[rows[first].condition][this._lang === "de" ? 1 : 0] : t.rain_sum;
    const time = rows[first].t > Date.now() ? `${t.rain_from} ${this._dayTime(rows[first].t)}` : rows[last + 1] ? `${t.rain_until} ${this._dayTime(rows[last + 1].t)}` : t.rain_all;
    return `${kind} ${time}, ${amount ? this._rainText(values.reduce((a, v) => a + v, 0)) : `${this._fmt(Math.max(...values), 0)} %`}`;
  }

  /** Temperature in °C, or null. */
  _celsius(key) {
    const v = this._num(key);
    return v != null && this._unit(key).includes("F") ? (v - 32) * 5 / 9 : v;
  }

  /** "Frost from 02:00, -3°": the first hour at 0 °C or below in the next 24 hours, and the lowest temperature. "" if there is none, or if it freezes already. */
  _frostSoon() {
    const w = this._config.frost_warning === true && this._state("weather"), rows = w ? this._hourRows(DAY) : [];
    if (!rows.length) return "";
    const zero = (w.attributes.temperature_unit || "").includes("F") ? 32 : 0, now = this._celsius("temperature"), later = rows.filter((r) => r.t > Date.now());
    const first = later.find((r) => r.temperature <= zero);
    if (!first || (now != null ? now <= 0 : rows[0].temperature <= zero)) return "";
    return `${TEXT[this._lang].frost} ${this._time(first.t)}, ${this._fmt(Math.min(...later.map((r) => r.temperature)), 0)}°`;
  }

  _updateFrost() {
    const el = this._$(".frost"), text = el && this._hass ? this._frostSoon() : "";
    if (!el) return;
    el.hidden = !text;
    el.lastElementChild.textContent = text;
  }

  /** What the temperature feels like, in its unit: the sensor for it, else from the wind in the cold and from the humidity in the heat. Null in between. */
  _feelsLike() {
    const own = this._celsius("apparent_temperature"), t = this._celsius("temperature"), humidity = this._num("humidity");
    const speed = this._num("wind"), v = speed == null ? 0 : speed * (KMH[this._unit("wind")] || 1);
    let feels = own;
    if (own == null && t != null && t <= 10 && v > 4.8) feels = 13.12 + 0.6215 * t + (0.3965 * t - 11.37) * v ** 0.16; // wind chill
    if (own == null && t >= 27 && humidity >= 40) { // heat index of the NWS, made for °F
      const f = t * 1.8 + 32, h = Math.min(100, humidity);
      feels = (-42.379 + 2.04901523 * f + 10.14333127 * h - 0.22475541 * f * h - 0.00683783 * f * f - 0.05481717 * h * h + 0.00122874 * f * f * h + 0.00085282 * f * h * h - 0.00000199 * f * f * h * h - 32) / 1.8;
    }
    // Two limits, so that it does not come and go with every gust
    this._feelsShown = feels != null && t != null && Math.abs(feels - t) >= (this._feelsShown ? 2 : 3);
    return this._feelsShown ? (this._unit("temperature").includes("F") ? feels * 1.8 + 32 : feels) : null;
  }

  _updateFeels() {
    const el = this._$(".feels"), v = this._config.feels_like === true ? this._feelsLike() : null;
    el.hidden = v == null;
    if (v == null) return;
    el.dataset.more = this._num("apparent_temperature") != null ? "apparent_temperature" : "temperature";
    el.firstElementChild.textContent = TEXT[this._lang].feels;
    el.lastElementChild.textContent = `${this._fmt(v, 0)}°`;
  }

  /** The next 24 or 48 hours, to be scrolled sideways: temperature as a line, rain as bars, every hour with image and value. False without data. */
  _drawHours(el) {
    const rows = this._hourRows();
    if (!rows.length) return false;
    el.hidden = false; // to measure it
    const t = TEXT[this._lang], em = this._size || 10, plot = el.querySelector(".hplot"), room = plot.clientWidth, H = plot.clientHeight;
    if (!room || !H) return true;
    const least = 6.9 * em, column = rows.length * least > room ? room / (Math.floor(room / least - 0.5) + 0.5) : room / rows.length; // half an hour at the edge shows that there is more
    const W = Math.round(rows.length * column);
    plot.classList.toggle("more", W > room + 1);
    const amount = rows.some((r) => r.precipitation != null), wet = rows.map((r) => (amount ? r.precipitation : r.precipitation_probability) || 0);
    const chance = Math.max(...rows.map((r) => r.precipitation_probability || 0));
    const known = amount || rows.some((r) => r.precipitation_probability != null);
    const rain = amount ? `${t.rain_sum} <b></b>` : `${t.rain_chance} <b></b>`;
    // With 48 hours: as many as there are
    const length = this._config.forecast_48h === true ? Math.round((2 * rows[rows.length - 1].t - rows[rows.length - 2].t - new Date().setMinutes(0, 0, 0)) / HOUR) : 24, soon = this._rainSoon();
    el.querySelector(".chead").innerHTML = `<span class="t">${t.next24.replace("24", length)}</span>${soon ? `<span class="s">${soon}</span>` : known ? `<span class="s"><small>${rain}</small></span>` : ""}`;
    if (known && !soon) {
      const b = el.querySelector(".chead b");
      b.style.cssText = "all:unset;color:var(--fg);font-size:1.33em;margin-left:.2em";
      b.textContent = amount ? this._rainText(wet.reduce((a, v) => a + v, 0)) : `${this._fmt(chance, 0)} %`;
    }

    const gap = rows[1].t - rows[0].t, start = rows[0].t, end = rows[rows.length - 1].t + gap;
    const x = (ms) => ((ms - start) / (end - start)) * W;
    const image = 5.4 * em, top = image + 2.4 * em, bottom = H - 2.6 * em; // images, then line and bars, then the hours
    const temps = rows.map((r) => r.temperature), mid = (Math.max(...temps) + Math.min(...temps)) / 2, span = Math.max(4, Math.max(...temps) - Math.min(...temps));
    const y = (v) => top + (0.5 - (v - mid) / span) * (bottom - top - 1.5 * em);
    const most = amount ? Math.max(this._state("weather").attributes.precipitation_unit === "in" ? 0.1 : 2, ...wet) : 100;
    const isNight = this._nightCheck();
    let svg = `<line x1="0" x2="${W}" y1="${bottom}" y2="${bottom}" style="stroke:var(--line)"/>`, line = "", marks = "";
    rows.forEach((r, i) => {
      const h = (wet[i] / most) * (bottom - top) * 0.8, x0 = x(r.t), middle = x(r.t + gap / 2);
      if (h > 0.5) svg += `<rect x="${x0 + 1.5}" width="${x(r.t + gap) - x0 - 3}" y="${bottom - h}" height="${h}" rx="2" style="fill:${BLUE}" opacity=".6"/>`;
      line += `${i ? "L" : "M"}${middle.toFixed(1)},${y(r.temperature).toFixed(1)}`;
      const label = this._hourLabel(r.t, i ? rows[i - 1].t : null);
      if (label.day) svg += `<line x1="${x0}" x2="${x0}" y1="0" y2="${H}" style="stroke:var(--label)" opacity=".6"/>`;
      const name = this._conditionImage(r.condition, isNight(r)), place = `x="${middle - image / 2}" y="0" width="${image}" height="${image}"`;
      if (name) marks += `<image ${place} ${pictureAttributes(name, pictureUrl(this._config.weather_icons, name), "", "href")}/>${drawPicture(name, "", `${place} style="width:${image}px;height:${image}px"`)}`;
      marks += `<circle cx="${middle}" cy="${y(r.temperature)}" r="${0.35 * em}" style="fill:${ORANGE}"/>
        <text class="t" x="${middle}" y="${y(r.temperature) - 0.9 * em}" font-size="${2 * em}">${this._fmt(r.temperature, 0)}°</text>
        <text x="${middle}" y="${H - 0.7 * em}"${label.day ? ` class="d"` : ""} font-size="${(label.day ? 1.7 : 1.5) * em}">${label.text}</text>`;
    });
    plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:${W}px">${svg}<path d="${line}" fill="none" style="stroke:${ORANGE}" stroke-width="2.5" stroke-linejoin="round"/>${marks}</svg>`;
    return true;
  }

  /* ----- rooms: their values, also used by the indoor cards ----- */

  /* at = ":0" is the first room; in the room card it is empty. */

  /** A limit of this room, else that of the card, else the standard. */
  _limit(key, standard, at = "") {
    const room = at ? this._config.rooms[at.slice(1)] : {};
    const v = [room[key], this._config[key]].find((x) => x != null && x !== "" && isFinite(x));
    return v === undefined ? standard : Number(v);
  }

  /** Battery of the sensor: in %, in volts, or a binary sensor that is on when it is low. */
  _battery(at = "") {
    const s = this._state(`battery${at}`), v = this._num(`battery${at}`), unit = this._unit(`battery${at}`), percent = unit === "%";
    const flag = s && ["on", "off"].includes(s.state) ? s.state : "", limit = this._limit("battery_warning", percent ? BATTERY_WARNING : null, at);
    return { v, unit, percent, flag, low: flag === "on" || (v != null && limit != null && v <= limit) };
  }

  /** { text, color } from the temperature and the humidity; null without a value. */
  _comfort(at = "") {
    const t = this._num(`temperature${at}`), h = this._num(`humidity${at}`), x = this._text, f = this._unit(`temperature${at}`).includes("F");
    if (t == null) return null;
    const found = [];
    if (t < this._limit("temperature_from", f ? 66 : 19, at)) found.push([x.cool, BLUE]);
    if (t > this._limit("temperature_to", f ? 75 : 24, at)) found.push([x.warm, "#f18a59"]);
    if (h != null && h < this._limit("humidity_from", 40, at)) found.push([x.dry, "#fbb315"]);
    if (h != null && h > this._limit("humidity_to", 60, at)) found.push([x.humid, "#fbb315"]);
    if (!found.length) return { text: x.good, color: "#0aac23" };
    return { text: found.map(([text], i) => (i ? text.charAt(0).toLowerCase() + text.slice(1) : text)).join(", "), color: found[0][1] };
  }

  /** Water in the air in g/m³: the sensor first; only without one calculated from the temperature and the humidity. */
  _insideWater() {
    const v = this._num("indoor_absolute_humidity"), t = this._num("indoor_temperature"), humidity = this._num("indoor_humidity");
    return v != null ? v : t == null || humidity == null ? null : waterInAir(toCelsius(t, this._unit("indoor_temperature")), humidity);
  }

  /** Water in the air outside in g/m³: the sensor first, else calculated from the outdoor sensors, else from the weather entity. */
  _outsideWater() {
    const v = this._num("absolute_humidity"), t = this._num("temperature"), h = this._num("humidity");
    if (v != null) return v;
    if (t != null && h != null) return waterInAir(toCelsius(t, this._unit("temperature")), h);
    const a = (this._hass.states[this._config.entities.weather] || { attributes: {} }).attributes;
    return a.temperature == null || a.humidity == null ? null : waterInAir(toCelsius(Number(a.temperature), a.temperature_unit), Number(a.humidity));
  }

  /** Option airing_tip: what to do with the window of a room that is too humid; "" if airing would hardly change anything. */
  _airing(at) {
    const t = this._num(`temperature${at}`), h = this._num(`humidity${at}`), x = this._text;
    if (this._config.airing_tip !== true || t == null || h == null || h <= this._limit("humidity_to", 60, at)) return "";
    const outside = this._outsideWater(), window = this._window(at), open = !!window && window.windows;
    if (outside == null) return "";
    const less = waterInAir(toCelsius(t, this._unit(`temperature${at}`)), h) - outside;
    return less >= AIRING ? (open ? "" : x.air_now) : less <= -AIRING ? (open ? x.close_now : x.keep_closed) : "";
  }

  /** The state of a room in words, with the tip for airing. */
  _writeComfort(el, at) {
    const comfort = this._comfort(at), tip = this._airing(at), text = tip ? this._text.humid : comfort ? comfort.text : TEXT[this._lang].nodata;
    el.innerHTML = `<i>${esc(text)}${tip ? "\u00a0·\u00a0" : ""}</i>${tip ? `<em>${esc(tip)}</em>` : ""}`;
    el.classList.toggle("tipped", !!tip);
  }

  /** An open window: { text, cold }, cold when the room is below its comfortable temperature. Null if it is closed or unknown. */
  _window(at = "") {
    const own = this._state(`window${at}`), found = at ? this._active(at.slice(1)) : {}, h = this._hass.states;
    const windows = [...new Set([...(own && own.state === "on" ? [this._config.entities[`window${at}`]] : []), ...(found.window || [])])], ids = [...new Set([...windows, ...(found.door || [])])];
    const s = h[ids[0]], x = this._text, t = this._num(`temperature${at}`), f = this._unit(`temperature${at}`).includes("F");
    if (!s) return null;
    const cold = windows.length > 0 && t != null && t < this._limit("temperature_from", f ? 66 : 19, at), since = Date.parse(s.last_changed);
    const today = since >= new Date().setHours(0, 0, 0, 0);
    return { cold, ids, windows: windows.length > 0, text: cold ? x.close_window : `${windows.length ? x.window_open : x.door_open}${since ? ` ${x.since} ${today ? this._time(since) : this._date(since)}` : ""}` };
  }

  /* ----- reading a chart of 24 hours, also in the indoor cards ----- */

  /** Show time and value at a point of the chart; null = no longer. _reader is the chart that was drawn: { box, span: element for the text, rest: its text without reading, start, list, at, value }. */
  _read(i) {
    this._readAt = i;
    const r = this._reader;
    if (!r || !r.box.isConnected) return;
    const on = i != null && r.list.length > 0, v = on ? r.list[i] : null, at = on ? r.at[i] : null;
    r.box.classList.toggle("reading", on);
    r.box.querySelector(".cursor").setAttribute("d", on ? `M${i} 0V100` : "");
    r.box.querySelector(".knob").setAttribute("d", at != null ? `M${i} ${at.toFixed(1)}h.001` : ""); // a round line end is a dot that is not stretched
    if (!on) { r.span.textContent = r.rest; return; }
    const time = i === r.list.length - 1 ? Date.now() : r.start + ((i + 0.5) / BUCKETS) * DAY;
    r.span.textContent = `${this._time(time)}   ${v == null ? "–" : r.value(v)}`;
  }

  /** Dragging, or pointing with a mouse, reads values. A short tap does what it does without this option, see _tapChart. */
  _bindReading(el) {
    const svg = el.querySelector("svg");
    let start = null;
    const index = (e) => {
      const r = svg.getBoundingClientRect();
      return Math.max(0, Math.min(BUCKETS - 1, Math.round(((e.clientX - r.left) / r.width) * (BUCKETS - 1))));
    };
    el.addEventListener("pointerdown", (e) => {
      clearTimeout(this._readTimer);
      start = { x: e.clientX, y: e.clientY };
      this._dragged = false;
    });
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" && !start) return;
      if (start && !this._dragged && Math.abs(e.clientX - start.x) > 6) {
        this._dragged = true;
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* the finger has already left */ }
      }
      if (e.pointerType === "mouse" || this._dragged) this._read(index(e));
    });
    el.addEventListener("pointerup", (e) => {
      start = null;
      if (e.pointerType !== "mouse" && this._dragged) this._readTimer = setTimeout(() => this._read(null), 3000); // time to read it without the finger
    });
    el.addEventListener("pointercancel", () => { start = null; this._read(null); }); // the page is scrolled
    el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !start) this._read(null); });
  }

  /** A new chart: nothing is read yet. */
  _stopReading() {
    clearTimeout(this._readTimer);
    this._readAt = null;
    this._reader = null;
    this._dragged = false;
  }

  /* ----- Rooms page ----- */

  _buildRooms() {
    const { rooms } = this._config;
    this._$(`[data-page="rooms"]`).innerHTML = `<div class="rlist${rooms.length > 6 ? " more" : ""}${rooms.some((r) => r.area) ? " areas" : ""}${rooms.some((r) => r.climate) ? "" : " cold"}">${rooms.map((room, i) => `
      <div class="rm" data-room="${i}"><b class="led"></b><div class="who"><span></span><small></small></div>${roomSigns(signsOf(room))}<div class="mini">${CURVE}</div>
        <div class="hu">${room.humidity ? `<span data-v="humidity:${i}" data-d="0"></span><span class="unit" data-u="humidity:${i}"></span>` : ""}</div>
        <div class="no"><span data-v="temperature:${i}" data-d="1"></span><i>°</i></div>
        <div class="tg">${room.climate ? `${RADIATOR()}<div><span></span><small></small></div>` : ""}</div></div>`).join("")}</div><div class="rone" hidden></div>`;
  }

  /** One room large, or null for the list. The list keeps its place. */
  _openRoom(i) {
    this._room = i;
    const list = this._$(".rlist"), one = this._$(".rone"), room = this._config.rooms[i], x = this._text;
    list.hidden = !!room;
    one.hidden = !room;
    one.classList.toggle("cold", !!room && !room.climate);
    one.innerHTML = !room ? "" : `
      <div class="hd"><b class="led"></b><span class="nm"></span><small class="comfort"></small>${roomSigns(room.area ? ["battery"] : signsOf(room), (key) => ` data-more="${key}:${i}"`)}<small class="open"></small>
        <svg class="close" data-room="" role="button" viewBox="0 0 24 24" aria-label="${x.close}"><path d="M3 3l18 18M21 3L3 21"/></svg></div>
      <div class="two"><div class="lf"><div class="now"><span data-more="temperature:${i}"><span data-v="temperature:${i}" data-d="1"></span><span class="unit" data-u="temperature:${i}"></span></span></div>
          ${room.humidity ? `<p><span data-more="humidity:${i}">${x.indoor_humidity} <span data-v="humidity:${i}" data-d="0"></span><span class="unit" data-u="humidity:${i}"></span></span></p>` : ""}</div>
        ${room.climate ? `<div class="rt"><div class="set"><b data-heat="-1" role="button" aria-label="${x.colder}"><svg viewBox="0 0 24 24"><path d="M3 12h18"/></svg></b><div data-more="climate:${i}">${RADIATOR()}<span></span></div>
          <b data-heat="1" role="button" aria-label="${x.warmer}"><svg viewBox="0 0 24 24"><path d="M3 12h18M12 3v18"/></svg></b></div><div class="modes"></div><p class="next"></p></div>` : ""}</div>
      ${room.area ? `<div class="chips" hidden></div>` : ""}
      <div class="past" data-more="temperature:${i}"><p><span>${x.day}</span><span class="span"></span></p>${CURVE}<p><span>−24 h</span><span>−12 h</span><span>${x.now}</span></p></div>`;
    this._modesShown = "";
    this._chipsShown = "";
    this._stopReading();
    if (room) this._bindReading(one.querySelector(".past"));
    if (this._hass) this._updateValues();
    this._drawRooms();
  }

  _presetName(name, s) {
    const known = this._text.presets[name];
    if (known) return known;
    const text = this._hass.formatEntityAttributeValue && s ? this._hass.formatEntityAttributeValue(s, "preset_mode", name) : String(name);
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  /** As mateOf, but remembered: this is asked at every update, and there can be thousands of entities. */
  _mate(id, key) {
    if (!this._mates || this._mates.of !== this._hass.entities) this._mates = { of: this._hass.entities };
    const name = `${id} ${key}`;
    if (!(name in this._mates)) this._mates[name] = mateOf(this._hass, id, key);
    return this._hass.states[this._mates[name]] || {};
  }

  /** The thermostat of a room: what it shows and what can be changed. Null without one. A FRITZ! thermostat has its next change in entities of its own. */
  _heat(i) {
    const id = this._config.rooms[i].climate, s = id && this._hass.states[id], x = this._text;
    if (!id) return null;
    if (!s || ["unavailable", "unknown"].includes(s.state)) return { id, off: true, target: null, text: "–", mode: "", next: "", modes: [] };
    const a = s.attributes, waiting = this._waiting && this._waiting.id === id ? this._waiting : {}, features = Number(a.supported_features) || 0;
    const off = s.state === "off" && waiting.target == null, target = waiting.target != null ? waiting.target : a.temperature != null && isFinite(a.temperature) ? Number(a.temperature) : null;
    const preset = waiting.target != null || a.preset_mode === "none" ? null : a.preset_mode, presets = (a.preset_modes || []).filter((name) => name !== "none").sort((p, q) => (q === "comfort") - (p === "comfort"));
    // During holidays or the summer break FRITZ! offers only this one mode; the lock is a sensor that is off while it is locked
    const fixed = ["holiday", "summer"].includes(a.preset_mode), locked = this._mate(id, "lock").state === "off";
    const at = Date.parse(this._mate(id, "nextchange_time").state), to = parseFloat(this._mate(id, "nextchange_temperature").state);
    const name = preset ? this._presetName(preset, s) : "", hvac = a.hvac_modes || [], other = presets.length ? [] : hvac.filter((m) => m !== "off");
    const active = waiting.mode || (off ? "hvac:off" : preset ? `preset:${preset}` : presets.length ? "" : `hvac:${s.state}`);
    return {
      id, off, target, locked, fixed,
      text: off ? x.heat_off : target != null ? `${this._fmt(target, 1)}°` : name || x.heat_on,
      mode: off && !fixed ? "" : name || (presets.length ? x.manual : ""),
      next: !fixed && at > Date.now() && isFinite(to) ? [this._dayTime(at), `${this._fmt(to, 1)}°`] : null,
      step: Number(a.target_temp_step) || (this._unit(`temperature:${i}`).includes("F") ? 1 : 0.5), min: a.min_temp != null ? a.min_temp : 5, max: a.max_temp != null ? a.max_temp : 30,
      can: !fixed && !locked && !off && target != null && !!(features & 1),
      modes: fixed || locked ? [] : [...presets.slice(0, 4).map((m) => [`preset:${m}`, this._presetName(m, s)]), ...other.slice(0, 3).map((m) => [`hvac:${m}`, m === "heat" ? x.heat_on : this._hass.formatEntityState ? this._hass.formatEntityState(s, m) : m]),
        ...(hvac.includes("off") ? [["hvac:off", x.heat_off]] : [])].map(([key, text]) => ({ key, text, active: key === active })),
    };
  }

  /** Several taps in a row are sent as one change. */
  _changeTarget(by) {
    const h = this._room == null ? null : this._heat(this._room);
    if (!h || !h.can) return;
    if (this._waiting && this._waiting.id === h.id) clearTimeout(this._waiting.timer);
    const target = Math.min(h.max, Math.max(h.min, Math.round((h.target + by * h.step) / h.step) * h.step)), waiting = { id: h.id, target };
    this._waiting = waiting;
    waiting.timer = setTimeout(() => this._sendHeat(waiting, "set_temperature", { temperature: target }), 800);
    this._updateRooms();
  }

  /** mode: "preset:eco" or "hvac:off" */
  _changeMode(mode) {
    const h = this._room == null ? null : this._heat(this._room), [kind, name] = mode.split(/:(.*)/);
    if (!h || !h.modes.some((m) => m.key === mode)) return;
    if (this._waiting && this._waiting.id === h.id) clearTimeout(this._waiting.timer);
    this._waiting = { id: h.id, mode };
    this._sendHeat(this._waiting, kind === "preset" ? "set_preset_mode" : "set_hvac_mode", { [kind === "preset" ? "preset_mode" : "hvac_mode"]: name });
    this._updateRooms();
  }

  /** Until the thermostat has answered, the card shows what was chosen. If it fails, Home Assistant shows a message and the old value returns. */
  async _sendHeat(waiting, service, data) {
    const done = () => {
      if (this._waiting !== waiting) return;
      this._waiting = null;
      if (this._page === "rooms") this._updateRooms();
    };
    try {
      await this._hass.callService("climate", service, { entity_id: waiting.id, ...data });
      waiting.timer = setTimeout(done, 3000); // the new state may arrive a little later
    } catch (e) {
      console.info("firehd8-weather-card: thermostat", e);
      done();
    }
  }

  /** What is on or open in the area of a room: { light: [entities], window: [...], ... }. Without an area nothing. */
  _active(i) {
    const room = this._config.rooms[i], h = this._hass, found = {};
    if (!room || !room.area) return found;
    // The devices of the areas are remembered: this is asked at every update, and there can be thousands of entities
    if (!this._inAreas || this._inAreas.entities !== h.entities || this._inAreas.devices !== h.devices || this._inAreas.areas !== h.areas) this._inAreas = { entities: h.entities, devices: h.devices, areas: h.areas, lists: {} };
    const lists = this._inAreas.lists, hide = [].concat(room.hide || []);
    if (!lists[room.area]) lists[room.area] = areaEntities(h, room.area);
    for (const id of withoutGroups(h, lists[room.area], hide)) {
      const sign = areaSign(id, h.states[id]);
      if (sign && this._config[AREA_SWITCHES[sign]] !== false) (found[sign] = found[sign] || []).push(id);
    }
    return found;
  }

  /** Who is in the room: the sensor that was selected, then those of the area. */
  _present(i) {
    const own = this._state(`presence:${i}`);
    return [...new Set([...(own && own.state === "on" ? [this._config.entities[`presence:${i}`]] : []), ...(this._active(i).presence || [])])];
  }

  /** Name of an entity without the name of its room in front. */
  _nameIn(id, i) {
    const name = String((this._hass.states[id] || { attributes: {} }).attributes.friendly_name || id), room = roomTitle(this._hass, this._config.rooms[i]);
    const rest = name.toLowerCase().startsWith(`${room} `.toLowerCase()) ? name.slice(room.length + 1).replace(/^[\s\-–:]+/, "") : "";
    return rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : name;
  }

  /** The symbols of a room: only what matters now. Returns the open window. */
  _updateSigns(box, i) {
    const x = this._text, at = `:${i}`, open = this._window(at), low = this._battery(at).low;
    const now = { ...this._active(i), presence: this._present(i), window: open ? open.ids : [], battery: low ? [this._config.entities[`battery${at}`]] : [] };
    for (const el of box.querySelectorAll(".signs svg")) {
      const key = el.dataset.sign, ids = now[key] || [], many = ids.length > 1 && ["light", "window"].includes(key);
      el.toggleAttribute("hidden", !ids.length);
      el.classList.toggle("low", ["battery", "smoke", "water"].includes(key) || (key === "window" && !!open && open.cold));
      el.classList.toggle("many", many);
      el.lastElementChild.textContent = many ? ids.length : "";
      el.firstElementChild.textContent = !ids.length ? "" : key === "presence" ? x.occupied : key === "window" ? open.text : key === "battery" ? TEXT[this._lang].warn_battery : `${x.signs[key]}: ${ids.map((id) => this._nameIn(id, i)).join(", ")}`;
      if (el.dataset.more) el.dataset.more = ids.length && ids[0] !== this._config.entities[key + at] ? ids[0] : key + at; // a tap opens it
    }
    return open;
  }

  /** One room large: what is on or open, by name. A tap opens it in Home Assistant. */
  _updateChips(i) {
    const found = this._active(i), open = this._window(`:${i}`), here = this._present(i), max = this._narrow ? 3 : 7, el = this._$(".chips");
    const list = [...["smoke", "water", "light", "tv", "music"].flatMap((key) => (found[key] || []).map((id) => [key, id, this._nameIn(id, i)])),
      ...(open ? open.ids : []).map((id) => ["window", id, this._nameIn(id, i)]), ...here.slice(0, 1).map((id) => ["presence", id, this._text.occupied])];
    const rest = list.length > max ? list.length - max + 1 : 0, low = (key) => ["smoke", "water"].includes(key) || (key === "window" && open.cold);
    const html = (rest ? list.slice(0, max - 1) : list).map(([key, id, name]) => `<b data-more="${esc(id)}" role="button"><svg viewBox="0 0 24 24" class="sign_${key}${low(key) ? " low" : ""}" aria-hidden="true"><path d="${SIGN_PATHS[key]}"/></svg><span>${esc(name)}</span></b>`).join("") +
      (rest ? `<b class="rest"><span>+${rest}</span></b>` : "");
    if (html === this._chipsShown) return; // not anew during a tap
    this._chipsShown = html;
    el.innerHTML = html;
    el.hidden = !html;
  }

  _updateRooms() {
    const { rooms } = this._config, x = this._text;
    const common = (box, i, $ = (sel) => box.querySelector(sel)) => {
      const comfort = this._comfort(`:${i}`), open = this._updateSigns(box, i);
      $(".led").style.background = comfort ? comfort.color : "#777";
      return { name: roomTitle(this._hass, rooms[i]), open };
    };
    if (this._room == null) {
      this._$$(".rm").forEach((row, i) => {
        const { name } = common(row, i), heat = this._heat(i);
        row.querySelector(".who span").textContent = name;
        this._writeComfort(row.querySelector(".who small"), `:${i}`);
        row.querySelector(".no i").hidden = this._num(`temperature:${i}`) == null;
        if (!heat) return;
        const tg = row.querySelector(".tg");
        tg.classList.toggle("off", heat.off);
        tg.querySelector("span").textContent = heat.text;
        tg.querySelector("small").textContent = [heat.mode === heat.text ? "" : heat.mode, heat.next ? heat.next.join(" → ").replace(/ /g, "\u00a0") : ""].filter(Boolean).join(" · ");
      });
      return;
    }
    const one = this._$(".rone"), $ = (sel) => one.querySelector(sel), { name, open } = common(one, this._room), heat = this._heat(this._room);
    $(".nm").textContent = name;
    this._writeComfort($(".comfort"), `:${this._room}`);
    $("small.open").textContent = open ? open.text : "";
    if (rooms[this._room].area) this._updateChips(this._room);
    if (heat) {
      $(".set").classList.toggle("off", heat.off);
      $(".set").classList.toggle("fixed", !heat.can);
      $(".set > div > span").textContent = heat.text;
      const modes = heat.modes.map((m) => `<b data-mode="${esc(m.key)}" role="button" aria-pressed="${m.active}"${m.active ? ` class="active"` : ""}><span>${esc(m.text)}</span></b>`).join("");
      if (modes !== this._modesShown) { this._modesShown = modes; $(".modes").innerHTML = modes; } // not anew during a tap
      $(".modes").hidden = !modes;
      $(".next").textContent = heat.fixed ? `${heat.mode}: ${x.fixed}` : heat.locked ? x.locked : heat.next ? `${x.from} ${heat.next[0]}: ${heat.next[1]}` : "";
    }
    this._drawRoomCurve(one, this._room, true);
  }

  /** The last 24 hours of all rooms at once. A thermostat keeps its temperature in an attribute. */
  async _fetchRooms() {
    const config = this._config, end = Date.now(), start = end - DAY;
    if (!this._hass || this._roomsLoading || (this._roomPast && end - this._roomPast.end < 60000)) return;
    this._roomsLoading = true;
    const ids = [...new Set(config.rooms.map((room) => room.temperature || room.climate))], past = { end, lists: {} };
    const load = async (some, attribute) => {
      if (!some.length) return;
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(), entity_ids: some,
        minimal_response: !attribute, no_attributes: !attribute, significant_changes_only: false,
      });
      for (const id of some) {
        const rows = res[id] || [];
        past.lists[id] = this._bucket(attribute ? rows.map((r) => ({ ...r, s: String((r.a || r.attributes || {}).current_temperature) })) : rows, start, end);
      }
    };
    try {
      await Promise.all([load(ids.filter((id) => !isClimate(id)), false), load(ids.filter(isClimate), true)]);
    } catch (e) {
      console.warn("firehd8-weather-card: history fetch failed", e);
      Object.assign(past, { end: 0, lists: { ...(this._roomPast || {}).lists, ...past.lists } }); // retry next time
    } finally {
      this._roomsLoading = false;
    }
    if (config !== this._config) { if (this._needsHistory()) this._fetchHistory(); return; } // the rooms were changed meanwhile
    this._roomPast = past;
    if (this._page === "rooms") this._drawRooms();
  }

  _drawRooms() {
    if (this._room != null) this._drawRoomCurve(this._$(".rone"), this._room, true);
    this._$$(".rm").forEach((row, i) => this._drawRoomCurve(row, i, false));
  }

  _drawRoomCurve(box, i, large) {
    const room = this._config.rooms[i], past = this._roomPast, now = this._hass ? this._num(`temperature:${i}`) : null;
    const list = [...((past && past.lists[room.temperature || room.climate]) || [])], has = list.some((v) => v != null);
    if (has && now != null) list[list.length - 1] = now;
    const known = list.filter((v) => v != null), low = Math.min(...known), high = Math.max(...known), pad = Math.max(0, 2 - (high - low)) / 2; // at least 2 degrees high, or noise looks like a change
    const bottom = large ? 66 : 88; // below it the hours
    const y = (v) => (bottom - ((v - low + pad) / (high - low + 2 * pad)) * (bottom - 6)).toFixed(1), at = list.map((v) => (v == null ? null : Number(y(v))));
    const curve = smoothCurve(list, y, large ? 3 : 6, at), value = (v) => `${this._fmt(v, 1)}°`;
    box.querySelector(".line").setAttribute("d", curve.line);
    box.querySelector(".area").setAttribute("d", curve.area);
    if (!large) return;
    this._reader = { box: box.querySelector(".past"), span: box.querySelector(".span"), rest: has ? `${value(low)} – ${value(high)}` : TEXT[this._lang][past ? "nodata" : "loading"],
      start: ((past && past.end) || Date.now()) - DAY, list: has ? list : [], at, value };
    this._read(this._readAt);
  }

  /* ----- extra pages (any card) ----- */

  _dropExtras() {
    for (const x of Object.values(this._extras || {})) x.observer.disconnect();
    this._extras = {};
  }

  /** Navigation with icons: above the name, or alone. A page without an icon keeps its name. */
  _navIcon(button, name, icon) {
    const mode = this._config.navigation;
    if (!["icons_text", "icons"].includes(mode)) return;
    button.innerHTML = icon;
    button.classList.add("with_icon");
    if (mode === "icons") { button.setAttribute("aria-label", name); return; }
    const label = document.createElement("span");
    label.textContent = name;
    button.append(label);
  }

  _addExtraPages() {
    this._dropExtras();
    const nav = this._$("nav"), footer = this._$("footer");
    (this._config.pages || []).forEach((page, i) => {
      const id = `extra${i}`;
      const section = document.createElement("section");
      section.dataset.page = id;
      section.className = "extra";
      section.innerHTML = `<div class="area"><div class="holder"></div></div>`;
      footer.before(section);
      const button = document.createElement("button");
      button.dataset.goto = id;
      button.textContent = page.title || `${i + 1}`;
      if (page.icon) {
        const icon = document.createElement("ha-icon");
        icon.setAttribute("icon", page.icon);
        this._navIcon(button, button.textContent, icon.outerHTML);
      }
      nav.append(button);
      const holder = section.querySelector(".holder");
      holder.style.cssText = `width:${Number(page.width) || EXTRA_WIDTH}px;${EMBED_THEME}--divider-color:var(--dim);--ha-card-border-radius:0;color-scheme:dark`;
      const observer = new ResizeObserver(() => this._fitExtra());
      observer.observe(holder);
      this._extras[id] = { page, holder, observer, el: null };
    });
    nav.classList.toggle("many", nav.children.length > 4);
    this._$(".root").classList.toggle("crowded", nav.children.length > 7);
    this._$(".root").classList.toggle("words", !["icons", "icons_text"].includes(this._config.navigation));
    this._$(".root").classList.toggle("icons_only", this._config.navigation === "icons");
    nav.style.setProperty("--columns", Math.ceil(nav.children.length / 2)); // for names in two rows
  }

  /** The card is created when its page is opened for the first time. */
  async _showExtra(x) {
    if (x.el) { x.el.hass = this._hass; this._fitExtra(); return; }
    if (x.loading) return;
    x.loading = true;
    try {
      const el = await this._createCard(x.page.card);
      // HA asks for a new element, e.g. when the resource of a custom card was loaded late
      el.addEventListener("ll-rebuild", (e) => {
        e.stopPropagation();
        x.el = null;
        if (this._extras[this._page] === x) this._showExtra(x);
      }, { once: true });
      x.holder.replaceChildren(el);
      if (this._config.theme === "ha") removeFrame(el);
      el.hass = this._hass;
      x.el = el;
    } catch (e) {
      const msg = document.createElement("div");
      msg.className = "msg";
      msg.textContent = `${x.page.card.type}: ${e.message || e}`;
      x.holder.replaceChildren(msg);
    } finally {
      x.loading = false;
    }
    this._fitExtra();
  }

  async _createCard(config) {
    if (window.loadCardHelpers) return (await window.loadCardHelpers()).createCardElement(config);
    const name = config.type.replace(/^custom:/, ""); // outside Home Assistant (test page)
    if (!customElements.get(name)) throw new Error("not loaded");
    const el = document.createElement(name);
    el.setConfig(config);
    return el;
  }

  /** Scale the visible extra card so that all of it fits on the page, centred. */
  _fitExtra() {
    const x = this._extras[this._page];
    if (!x) return;
    const area = x.holder.parentElement, w = x.holder.offsetWidth, h = x.holder.offsetHeight;
    if (!w || !h || !area.clientHeight) return;
    const k = Math.min(area.clientWidth / w, area.clientHeight / h);
    x.holder.style.transform = `translate(${(area.clientWidth - w * k) / 2}px, ${(area.clientHeight - h * k) / 2}px) scale(${k})`;
  }

  /* ----- weather image and forecast from the air pressure ----- */

  _embedForecast() {
    const weather = this._$("#weather"), forecast = this._$("#forecast .outlook"), e = this._config.entities;
    if (!e.pressure && !e.weather) {
      for (const box of [weather, forecast]) box.innerHTML = `<div class="msg">${TEXT[this._lang].nopressure}</div>`;
      return;
    }
    this._icon = this._addForecast(weather, "icon");
    if (!forecast) return; // small card
    this._addForecast(forecast, "text");
    // Tap on the weather image: go to the page with the forecast text
    weather.addEventListener("click", (ev) => { ev.stopPropagation(); this._show("history"); }, true);
  }

  /** The weather image or the forecast from the air pressure in one of its views. */
  /** The weather image was drawn anew. */
  _iconShown() {}

  _addForecast(box, view) {
    const c = this._config, e = c.entities, el = document.createElement("firehd8-pressure-forecast");
    el.setup(this, { entity: e.pressure, weather: e.weather, image_source: c.image_source, method: ["zambretti", "extended"].includes(c.forecast_method) ? c.forecast_method : "trend", altitude: c.altitude, weather_icons: c.weather_icons, temperature_entity: e.temperature, humidity_entity: e.humidity,
      ...(c.forecast || {}), image_fit: c.image_fit, view });
    box.replaceChildren(el);
    el.hass = this._hass;
    this._embedded.push(el);
    if (c.moon_phase === true) {
      // The image is written anew with each update
      const sheet = new CSSStyleSheet(), update = () => this._updateMoon(el, sheet);
      el.shadowRoot.adoptedStyleSheets = [sheet];
      new MutationObserver(update).observe(el.shadowRoot, { childList: true, subtree: true, attributeFilter: ["src"] });
      update();
    }
    return el;
  }

  /** Replace the full moon in a night image by the present phase. */
  async _updateMoon(el, sheet) {
    const img = el.shadowRoot.querySelector("img"), src = (img && img.getAttribute("src")) || "";
    const [, folder, name] = /^(.*\/)([a-z-]+)\.png/.exec(src) || [];
    if (!MOON_IMAGES.includes(name)) return;
    const south = ((this._hass && this._hass.config) || {}).latitude < 0, angle = moonAngle(Date.now());
    const key = `${src}|${Math.round(angle / 3)}|${south}`;
    if (sheet.moon === key) return;
    sheet.moon = key;
    const url = await phaseImage(key, folder, src, angle, south);
    // Bound to this very image, so any other image stays as it is
    if (sheet.moon === key) sheet.replaceSync(url ? `img[src="${src}"] { content: url("${url}"); }` : "");
  }

  /* ----- values ----- */

  _state(key) {
    const e = this._config.entities;
    return key === "pressure" ? pressureState(this._hass, e.pressure, e.weather) : this._hass.states[e[key] || (isEntity(key) ? key : "")];
  }

  _num(key) {
    const s = this._state(key);
    const v = s ? parseFloat(isClimate(s.entity_id) ? s.attributes.current_temperature : s.state) : NaN;
    if (isFinite(v)) return v;
    if (RAIN_SUMS.includes(key)) return this._rainSum(key);
    if (key === "rain_24h") return this._rain24 && this._rain24.v != null ? this._rain24.v : null;
    if (this._calculated(key) && this._today) return this._today[key === "temperature_min" ? "min" : "max"];
    return null;
  }

  /** Min/max helpers win; only if one is missing or has no value, use the temperature history. */
  _calculated(key) {
    if (key !== "temperature_min" && key !== "temperature_max") return false;
    const s = this._state(key);
    return !s || !isFinite(parseFloat(s.state));
  }

  /** Wind direction from a sensor in degrees or with text: { angle, text }, null if unknown. */
  _direction() {
    const s = this._state("wind_direction"), known = s && !["unknown", "unavailable", ""].includes(s.state), angle = known ? bearing(s.state) : null;
    return { angle, text: !known ? null : isNaN(s.state) ? s.state : this._compass(angle) };
  }

  /** 16-point compass text in the language of the card. */
  _compass(angle) { return COMPASS[Math.round(angle / 22.5) % 16].replace(/E/g, TEXT[this._lang].east); }

  _entityFor(key) {
    if (isEntity(key)) return key;
    if (key === "pressure") return (this._state(key) || {}).entity_id || this._config.entities.pressure;
    if ([...RAIN_SUMS, "rain_24h"].includes(key) && !this._state(key)) key = this._config.entities.rain_total ? "rain_total" : "rain";
    return this._config.entities[this._calculated(key) ? "temperature" : key];
  }

  _needsHistory() { return this._page === "history" || this._page === "rooms" || (this._page === "main" && this._config.temperature_curve === true); }

  /* ----- graphics ----- */

  /** Temperature of the last 24 h behind the large value. */
  _drawCurve() {
    const svg = this._$("#curve"), data = (this._data && this._data.temperature) || [];
    if (!svg || this._config.temperature_curve !== true) return;
    const ok = data.filter((v) => v != null);
    if (ok.length < 2) { svg.innerHTML = ""; return; }
    let lo = Math.min(...ok), hi = Math.max(...ok);
    if (hi - lo < 4) { const m = (hi + lo) / 2; lo = m - 2; hi = m + 2; } // do not exaggerate noise
    const runs = [];
    let run = null;
    data.forEach((v, i) => {
      if (v == null) { run = null; return; }
      if (!run) runs.push(run = []);
      run.push([(i / (data.length - 1)) * 100, 4 + (1 - (v - lo) / (hi - lo)) * 82]);
    });
    const line = (r) => "M" + r.map((p) => p.map((n) => n.toFixed(2)).join(",")).join("L");
    svg.innerHTML = runs.filter((r) => r.length > 1).map((r) =>
      `<path class="area" d="${line(r)}V100H${r[0][0].toFixed(2)}Z"/><path class="line" d="${line(r)}"/>`).join("");
  }

  /** Sunrise and sunset of today from sun.sun, which only knows the next ones. */
  _sunTimes() {
    const s = this._hass.states["sun.sun"], midnight = new Date().setHours(0, 0, 0, 0), day = 86400000;
    if (!s) return null;
    const today = (iso) => {
      let t = Date.parse(iso);
      if (t >= new Date(midnight + 1.5 * day).setHours(0, 0, 0, 0)) t -= day; // already over today: tomorrow minus 24 h
      return t >= midnight && t < midnight + day ? t : null;
    };
    const rise = today(s.attributes.next_rising), set = today(s.attributes.next_setting);
    return rise != null && set != null && set > rise ? { rise, set } : null;
  }

  /** The present night: { rise: last sunset, set: next sunrise }, so that the line fills up like by day. Null by day, and without a sunrise or sunset near the poles. */
  _nightTimes() {
    const p = this._place, now = Date.now(), old = this._nightPass;
    if (!p) { // sun.sun knows the next sunset: the last one was about 24 h before
      const s = this._hass.states["sun.sun"], rise = s && Date.parse(s.attributes.next_rising), set = s && Date.parse(s.attributes.next_setting) - 24 * HOUR;
      return s && s.state === "below_horizon" && set <= now && rise > now ? { rise: set, set: rise } : null;
    }
    const key = [p.latitude, p.longitude, p.limit].join();
    if (old && old.key === key && now >= old.from && now < old.until) return old.rise ? old : null;
    const list = crossings((t) => sunHeight(t, p.latitude, p.longitude), now - 24 * HOUR, now + 24 * HOUR, p.limit), next = list.find((x) => x.t > now), last = list.filter((x) => x.t <= now).pop();
    this._nightPass = { key, from: now, until: next ? next.t : now + HOUR, ...(next && last && next.up && !last.up ? { rise: last.t, set: next.t } : {}) };
    return this._nightPass.rise ? this._nightPass : null;
  }

  /** Location of Home Assistant, and the height at which sun and moon rise there: with refraction, and as in Home Assistant with its altitude. */
  get _place() {
    const { latitude, longitude, elevation } = (this._hass && this._hass.config) || {}, R = 6371000;
    return latitude == null || longitude == null ? null : { latitude, longitude, limit: -0.833 - (elevation > 0 ? (Math.acos(R / (R + elevation)) * 180) / Math.PI : 0) };
  }

  /** Sun and moon of today: { from, to, rise, set, length, change (to yesterday), top, moonRise, moonSet }; null for what does not happen today. Null without a location. */
  _skyDay() {
    const place = this._place, from = new Date().setHours(0, 0, 0, 0), day = (n) => { const d = new Date(from); d.setDate(d.getDate() + n); return d.getTime(); };
    if (!place) return null;
    const { latitude, longitude, limit } = place, key = [from, latitude, longitude, limit].join();
    if (this._sky && this._sky.key === key) return this._sky;
    const sun = (t) => sunHeight(t, latitude, longitude), first = (list, up) => (list.find((x) => x.up === up) || { t: null }).t;
    const bright = (a, b) => { // time with the sun above the horizon
      let sum = 0, last = a, up = sun(a) >= limit;
      for (const x of [...crossings(sun, a, b, limit), { t: b, up: false }]) { if (up) sum += x.t - last; last = x.t; up = x.up; }
      return sum;
    };
    const to = day(1), suns = crossings(sun, from, to, limit), moons = crossings((t) => moonHeight(t, latitude, longitude), from, to, limit), length = bright(from, to);
    let top = from;
    for (let t = from; t < to; t += 60000) if (sun(t) > sun(top)) top = t;
    const rise = first(suns, true), set = first(suns, false), minute = (x) => Math.floor(x / 60000) * 60000;
    // The length as the difference of the two times that are shown
    return (this._sky = { key, from, to, rise, set, length: rise && set > rise ? minute(set) - minute(rise) : length, change: Math.round((length - bright(day(-1), from)) / 60000), top, height: sun(top), moonRise: first(moons, true), moonSet: first(moons, false) });
  }

  get _moonUp() { const p = this._place; return !p || moonHeight(Date.now(), p.latitude, p.longitude) >= p.limit; }

  /** The moon is in the sky: { rise, set }, which may be yesterday and tomorrow. Null if not. */
  _moonPass() {
    const p = this._place, now = Date.now(), key = p && [p.latitude, p.longitude, p.limit].join(), old = this._pass;
    if (!p) return null;
    if (old && old.key === key && now >= old.from && now < old.until) return old.rise ? old : null;
    const list = crossings((t) => moonHeight(t, p.latitude, p.longitude), now - 26 * HOUR, now + 26 * HOUR, p.limit), next = list.find((x) => x.t > now), last = list.filter((x) => x.t <= now).pop();
    const pass = next && last && last.up && !next.up ? { rise: last.t, set: next.t } : {};
    this._pass = { key, from: now, until: next ? next.t : now + HOUR, ...pass };
    return pass.rise ? this._pass : null;
  }

  _duration(ms) { const minutes = Math.round(ms / 60000); return `${Math.floor(minutes / 60)} h ${minutes % 60} min`; }

  /** Subpage Sky: the paths of sun and moon today, and their times. */
  _drawSky() {
    const el = this._$(".skybox");
    if (!el || el.hidden || this._page !== "history" || !this._hass) return;
    const t = TEXT[this._lang], day = this._skyDay();
    if (!day) { el.innerHTML = `<p>${t.sky_place}</p>`; return; }
    const { latitude, longitude, limit } = this._place, now = Date.now(), south = latitude < 0, angle = moonAngle(now), em = this._size || 10;
    const time = (ms) => (ms == null ? "–" : this._time(ms)), row = (label, value, more = "") => `<div class="skyrow"><span>${label}</span>${more ? `<small>${more}</small>` : ""}<b>${value}</b></div>`;
    const ahead = [["sky_new", nextMoon(now, 0)], ["sky_full", nextMoon(now, 180)]].sort((a, b) => a[1] - b[1])[0], quarter = Math.round(angle / 90) * 90;
    const name = t.moon_names[Math.abs(angle - quarter) <= 6 ? (quarter / 45) % 8 : Math.floor(angle / 90) * 2 + 1];
    el.innerHTML = `<div class="skyplot"></div><div class="skycols"><div><div class="skybody"><svg viewBox="-22 -22 44 44" aria-hidden="true"><g style="fill:var(--sun);stroke:var(--sun)" stroke-width="3.500" stroke-linecap="round"><circle r="9" stroke="none"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((g) => `<path d="M0,-15V-19" transform="rotate(${g})"/>`).join("")}</g></svg>
        <div><b>${this._duration(day.length)}</b><small>${t.sky_length}, ${day.change ? `${Math.abs(day.change)} min ${t[day.change > 0 ? "sky_longer" : "sky_shorter"]}` : t.sky_same}</small></div></div>
        ${row(t.sky_rise, time(day.rise))}${row(t.sky_set, time(day.set))}${row(t.sky_top, time(day.top), `${this._fmt(day.height, 0)}°`)}</div>
      <div><div class="skybody"><svg class="moonsign" viewBox="-22 -22 44 44" aria-hidden="true">${moonShape(20, angle, south)}</svg><div><b>${name}</b><small>${this._fmt((1 - Math.cos((angle * Math.PI) / 180)) * 50, 0)} % ${t.sky_lit}</small></div></div>
        ${row(t.sky_rise, time(day.moonRise))}${row(t.sky_set, time(day.moonSet))}${row(t[ahead[0]], this._date(ahead[1]))}</div></div>`;
    const plot = el.firstElementChild, W = plot.clientWidth, H = plot.clientHeight;
    if (!W || H < 40) return;
    const paths = [[(ms) => moonHeight(ms, latitude, longitude), "#a9b8d3", 0.12], [(ms) => sunHeight(ms, latitude, longitude), "var(--sun)", 0.14]].map(([height, color, fill]) => {
      const points = [];
      for (let ms = day.from; ms <= day.to; ms += 5 * 60000) points.push([ms, height(ms)]);
      return { height, color, fill, points };
    });
    const most = Math.max(45, ...paths.flatMap((p) => p.points.map((x) => x[1]))), base = H - 2.6 * em, x = (ms) => ((ms - day.from) / (day.to - day.from)) * W, y = (v) => base - (Math.max(0, v) / most) * (base - 1.4 * em);
    const lines = paths.map(({ color, fill, points }) => {
      const runs = [];
      points.forEach(([ms, v], i) => { if (v < limit) return; if (!i || points[i - 1][1] < limit) runs.push([]); runs[runs.length - 1].push(`${x(ms).toFixed(1)},${y(v).toFixed(1)}`); });
      return runs.map((run) => `<path d="M${run.join("L")}V${base}H${run[0].split(",")[0]}Z" style="fill:${color}" opacity="${fill}"/><path d="M${run.join("L")}" fill="none" style="stroke:${color}" stroke-width="2.5" stroke-linejoin="round"/>`).join("");
    }).join("");
    const [moon, sun] = paths.map((p) => p.height(now)), at = x(now).toFixed(1), hours = [0, 6, 12, 18, 24];
    plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${lines}<line x1="0" x2="${W}" y1="${base}" y2="${base}" style="stroke:var(--dim)"/><line x1="${at}" x2="${at}" y1="0" y2="${base}" style="stroke:var(--label)" stroke-dasharray="3 4" opacity=".6"/>
      ${moon >= limit ? `<g class="moonsign" transform="translate(${at} ${y(moon).toFixed(1)})">${moonShape(em, angle, south)}</g>` : ""}${sun >= limit ? `<circle cx="${at}" cy="${y(sun).toFixed(1)}" r="${0.9 * em}" style="fill:var(--sun)"/>` : ""}
      ${hours.map((h, i) => { const ms = h === 24 ? day.to : new Date(day.from).setHours(h); return `<text x="${x(ms)}" y="${H - 0.7 * em}" font-size="${1.5 * em}" text-anchor="${i ? (h === 24 ? "end" : "middle") : "start"}">${this._time(ms)}</text>`; }).join("")}</svg>`;
  }

  /** What the background shows: { sun, stars, few, rain, drops, heavy, snow, thunder, fog, wind }. */
  /** Is it wet, only with single drops, and how much rain falls? */
  _rainNow(sky) {
    // The station decides if it rains. Without contact its last report may be hours old: then ask the weather entity
    const flag = this._stationSilent() ? null : this._state("raining");
    const known = flag && ["on", "off"].includes(flag.state);
    const rate = this._stationSilent() ? null : this._rainRate();
    const wet = known ? flag.state === "on" : rate > 0 || /rain|pouring|snowy|hail/.test(sky);
    // The sensor is wet but the counter does not rise: drizzle or single drops, too little to measure
    return { wet, drops: known && wet && rate === 0, rate };
  }

  /** Mean wind direction and radiation of the last 24 hours in steps of 5 minutes, for the forecast methods that need more than the pressure. */
  async _fetchSurroundings() {
    const old = this._around, e = this._config.entities, dir = this._state("wind_direction"), sun = e[this._sunKey];
    if (!this._hass || (old && Date.now() - old.fetched < 4 * 60000)) return;
    const around = (this._around = { rows: {}, ...old, fetched: Date.now() });
    const ids = { angle: dir && dir.attributes.state_class === "measurement_angle" ? e.wind_direction : null, sun }, wanted = Object.values(ids).filter(Boolean); // only then its mean is right
    if (!wanted.length) return;
    try {
      const res = await this._hass.callWS({ type: "recorder/statistics_during_period", period: "5minute", start_time: new Date(Date.now() - DAY).toISOString(), end_time: new Date().toISOString(), statistic_ids: wanted, types: ["mean"] });
      for (const [key, id] of Object.entries(ids)) around.rows[key] = ((id && res[id]) || []).filter((r) => r.mean != null).map((r) => ({ t: typeof r.start === "number" ? r.start : Date.parse(r.start), v: r.mean }));
    } catch (err) {
      console.warn("firehd8-weather-card: statistics fetch failed", err);
    }
    for (const el of this._embedded) if (el._update) el._update(true);
  }

  /** Wind direction, its change in 6 hours, clouds and rain; null where unknown. */
  _surroundings() {
    const now = Date.now(), silent = this._stationSilent(), rows = (this._around || { rows: {} }).rows, unit = this._unit("wind"), speed = this._num("wind");
    const entity = this._state("weather"), sky = entity ? entity.state : "", between = (from, to) => (rows.angle || []).filter((r) => r.t >= now - from * HOUR && r.t < now - to * HOUR).map((r) => r.v);
    const calm = speed != null && speed * (KMH[unit] || 1) < 2, recent = between(1, 0), before = between(6.5, 5.5);
    const angle = silent || calm ? null : recent.length ? meanBearing(recent) : this._direction().angle;
    const turn = angle == null || !recent.length || !before.length ? null : ((angle - meanBearing(before) + 540) % 360) - 180;
    const { wet, drops } = this._rainNow(sky);
    return { angle: angle == null ? null : Math.round(angle), turn: turn == null ? null : Math.round(turn), clouds: this._clouds(sky, silent, rows.sun || []), wet: wet && !drops };
  }

  /** Clouds from 0 (clear) to 3 (overcast): the measured brightness compared with a clear sky. In the dark the weather entity, else the last hour with enough light. */
  _clouds(sky, silent, rows) {
    const { latitude, longitude } = this._hass.config || {}, key = this._sunKey, now = Date.now(), unit = this._unit(key).toLowerCase(), s = this._hass.states["sun.sun"];
    const factor = key === "solar_radiation" ? 1 : (unit === "klx" ? 1000 : 1) / LUX, placed = latitude != null && longitude != null, enough = 10; // degrees
    const level = (list) => { const share = list.reduce((a, r) => a + r.v * factor, 0) / list.reduce((a, r) => a + clearSky(r.h), 0); return [0.7, 0.45, 0.25].filter((limit) => share < limit).length; };
    const height = placed ? sunHeight(now, latitude, longitude) : s ? parseFloat(s.attributes.elevation) : NaN, live = silent ? null : this._num(key);
    const light = !placed ? [] : rows.filter((r) => r.t > now - 14 * HOUR).map((r) => ({ ...r, h: sunHeight(r.t + 150000, latitude, longitude) })).filter((r) => r.h >= enough);
    if (height >= enough) {
      const recent = light.filter((r) => r.t >= now - HOUR);
      if (recent.length && !silent) return level(recent);
      if (live != null) return level([{ v: live, h: height }]);
    }
    if (sky in CONDITION_CLOUDS) return CONDITION_CLOUDS[sky];
    return light.length ? level(light.filter((r) => r.t > light[light.length - 1].t - HOUR)) : null;
  }

  /** How near sunrise or sunset is: { low: 1 at that moment, 0 from half an hour before and after, dusk }. */
  _twilight() {
    const sun = this._sunTimes(), near = (t) => Math.max(0, 1 - Math.abs(Date.now() - t) / (HOUR / 2));
    if (!sun) return { low: 0, dusk: false };
    const rise = near(sun.rise), set = near(sun.set);
    return { low: Math.round(Math.max(rise, set) * 20) / 20, dusk: set > rise };
  }

  _weatherNow() {
    const c = this._config, demo = c.background_effect;
    if (["dawn", "dusk", "moonlight"].includes(demo)) return { clouds: 1, low: demo === "moonlight" ? 0 : 1, dusk: demo === "dusk", moon: demo === "moonlight" ? 1 : 0, night: demo === "moonlight" };
    if (EFFECTS.includes(demo)) {
      return { sun: ["sunny", "light_shafts"].includes(demo), shafts: demo === "light_shafts", stars: demo === "stars", rain: ["raindrops", "rain", "heavy_rain", "thunderstorm"].includes(demo), drops: demo === "raindrops", heavy: ["heavy_rain", "thunderstorm"].includes(demo),
        snow: demo === "snow", thunder: demo === "thunderstorm", fog: demo === "fog", wind: demo === "wind",
        clouds: demo === "clouds" ? 2 : 0, night: (this._hass.states["sun.sun"] || {}).state === "below_horizon" };
    }
    const entity = this._state("weather"), sky = entity ? entity.state : "";
    const { wet, drops, rate } = this._rainNow(sky);
    const t = this._num("temperature"), celsius = t != null && this._unit("temperature").includes("F") ? (t - 32) * 5 / 9 : t;
    // The rain sensor of the station hardly notices dry snow, so the weather entity may report that alone
    const snow = /snowy/.test(sky) || (wet && celsius != null && celsius <= 1);
    const rain = wet && (celsius == null || celsius > 0) && sky !== "snowy";
    const picture = this._icon ? this._icon.picture : "", stormForecast = /thunderstorm|snowstorm/.test(picture) && ["zambretti", "extended"].includes(this._config.forecast_method); // storm by the trend is only wind
    const sun = this._sunshine(sky);
    const humidity = this._num("humidity"), beaufort = this._num("beaufort");
    const fog = !wet && !snow && !sun && (sky === "fog" || (humidity != null && humidity >= (Number((c.forecast || {}).fog_humidity) || 95)));
    // Stars at night instead of the sun. The brightness sensor sees no clouds in the dark: ask the weather entity,
    // without one take the image of the pressure forecast
    const s = this._hass.states["sun.sun"], height = s ? parseFloat(s.attributes.elevation) : NaN;
    const dark = !!s && s.state === "below_horizon" && !(height > -4); // not yet in bright twilight
    const reported = !!sky && !["unknown", "unavailable"].includes(sky);
    const few = reported ? sky === "partlycloudy" : picture.startsWith("partly-cloudy-night");
    const stars = dark && !wet && !snow && !fog && (few || (reported ? /^(clear-night|sunny)$/.test(sky) : /^(clear|fair)-night/.test(picture)));
    const on = (condition) => c[`background_${condition}`] !== false;
    const night = !!s && s.state === "below_horizon", cover = wet || snow || fog || sun ? 0 : this._cloudCover(sky, reported, picture);
    const { low, dusk } = on("glow") && !wet && !snow && !fog ? this._twilight() : { low: 0, dusk: false };
    return {
      low, dusk, moon: on("glow") && night && cover && this._moonUp ? Math.round((1 - Math.cos((moonAngle(Date.now()) * Math.PI) / 180)) * (1 - low) * 10) / 20 : 0, // the lit part of the moon
      sun: sun && on("sunny"), shafts: !SUN_IMAGES.includes(picture), stars: stars && on("stars"), few, rain: rain && on(drops ? "raindrops" : "rain"), snow: snow && on("snow"), drops: rain && drops,
      heavy: rain && (rate == null ? sky === "pouring" : rate >= 4),
      thunder: on("thunderstorm") && !this._ownStrikes && (entity ? sky.startsWith("lightning") : wet && !drops && stormForecast),
      fog: fog && on("fog"),
      wind: on("wind") && beaufort != null && beaufort >= 6,
      clouds: on("clouds") ? cover : 0, night,
    };
  }

  /** Clouds of the background in dry weather without sunshine: 0 none, 1 a few, 2 overcast. The weather entity decides, without one the brightness by day and the forecast image. */
  _cloudCover(sky, reported, picture) {
    const s = this._hass.states["sun.sun"], height = s ? parseFloat(s.attributes.elevation) : NaN, day = !s || s.state !== "below_horizon";
    const measured = day && !this._stationSilent() && this._num("illuminance") != null && !(height < 10); // the sun is high enough, but does not come through
    if (reported) return /^(clear-night|sunny)$/.test(sky) ? (measured ? 1 : 0) : ["partlycloudy", "windy"].includes(sky) ? 1 : sky === "exceptional" ? 0 : 2;
    if (measured) return this._clouds("", false, (this._around || { rows: {} }).rows.sun || []) >= 2 ? 2 : 1;
    if (!picture || /^(sunny|clear|haze)/.test(picture)) return 0;
    return /^(fair|partly)/.test(picture) ? 1 : 2;
  }

  /**
   * Direct sunshine: the measured brightness compared with a clear sky at the present height of the sun
   * so a low winter sun counts as well.
   */
  _sunshine(sky) {
    const s = this._hass.states["sun.sun"], lux = this._stationSilent() ? null : this._num("illuminance");
    if (s && s.state === "below_horizon") return (this._sunny = false);
    if (lux == null) return (this._sunny = sky === "sunny");
    const height = s ? parseFloat(s.attributes.elevation) : NaN;
    let clear = 40000; // height of the sun unknown
    if (!isNaN(height)) {
      if (height < 3) return (this._sunny = false); // too low for a reliable comparison
      clear = clearSky(height) * LUX;
    }
    const measured = lux * (this._unit("illuminance").toLowerCase() === "klx" ? 1000 : 1);
    // Two limits, so that it does not flicker when small clouds pass
    return (this._sunny = measured >= clear * (this._sunny ? 0.45 : 0.6));
  }

  /** Rain in mm/h from the rise of the total counter in the last 10 minutes; null without the counter. */
  _rainRate() {
    const total = this._num("rain_total"), now = Date.now(), from = now - RAIN_WINDOW;
    if (total == null) return null;
    // First call, or the tablet was asleep: the recorder knows what happened before
    if (now - (this._rainSeen || 0) > RAIN_WINDOW / 2) { this._rainLog = []; this._fetchRain(from); }
    this._rainSeen = now;
    let log = this._rainLog;
    if (log.length && total < log[log.length - 1].v) log = []; // the counter started again
    if (!log.length || total > log[log.length - 1].v) log.push({ t: now, v: total });
    // Keep one older value: it is the level at the start of the window
    while (log.length > 1 && log[1].t <= from) log.shift();
    this._rainLog = log;
    const rise = total - log[0].v;
    return rise < 0.01 ? 0 : rise / (Math.min(RAIN_WINDOW, Math.max(RAIN_WINDOW / 2, now - log[0].t)) / HOUR);
  }

  async _fetchRain(from) {
    const id = this._config.entities.rain_total;
    try {
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(from).toISOString(), end_time: new Date().toISOString(),
        entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false,
      });
      const live = this._rainLog, log = [];
      const rows = (res[id] || []).map((r) => ({ t: Math.max(from, r.lu != null ? r.lu * 1000 : Date.parse(r.last_changed)), v: parseFloat(r.s != null ? r.s : r.state) }));
      for (const p of [...rows.filter((r) => !live.length || r.t < live[0].t), ...live]) {
        if (!isFinite(p.v)) continue;
        if (log.length && p.v < log[log.length - 1].v) log.length = 0;
        if (!log.length || p.v > log[log.length - 1].v) log.push(p);
      }
      this._rainLog = log;
      this._updateBackground();
    } catch (e) {
      console.warn("firehd8-weather-card: rain fetch failed", e);
    }
  }

  _updateBackground() {
    if (this._config.animated_background !== true) return;
    const bg = this._$("#bg"), w = this._weatherNow();
    for (const [name, on] of [["sun_on", w.sun && !w.shafts], ["shafts_on", w.sun && w.shafts], ["stars_on", w.stars], ["few", w.few], ["clouds_on", w.clouds], ["overcast", w.clouds > 1], ["dark", w.night], ["low_on", w.low], ["dusk", w.dusk], ["moon_on", w.moon], ["rain_on", w.rain], ["drops", w.drops], ["heavy", w.heavy], ["snow_on", w.snow], ["fog_on", w.fog], ["wind_on", w.wind]]) {
      bg.classList.toggle(name, !!on);
    }
    for (const name of ["low", "moon"]) {
      const v = String(w[name] || 0);
      if (bg.style.getPropertyValue(`--${name}`) !== v) bg.style.setProperty(`--${name}`, v);
    }
    // Rain and snow fall slanted, away from the side the wind comes from
    const { angle } = this._direction(), east = angle == null ? 0 : Math.sin((angle * Math.PI) / 180);
    const slant = `${Math.round(Math.min(20, (this._num("wind") || 0) * 0.6) * east)}deg`;
    if (slant !== this._slant) { this._slant = slant; bg.style.setProperty("--slant", slant); }
    bg.classList.toggle("west", east > 0.1); // wind from the east blows to the left
    // The clouds follow the wind. A new speed or direction does not make them jump, unlike a new duration
    if (Math.abs(east) > 0.3) this._leftwards = east > 0;
    if (w.clouds) {
      const speed = (this._num("wind") || 0) * (KMH[this._unit("wind")] || 1), rate = Math.round(Math.min(3, 0.6 + speed / 20) * 5) / 5 * (this._leftwards ? -1 : 1);
      for (const cloud of bg.querySelectorAll(".clouds i")) for (const move of cloud.getAnimations ? cloud.getAnimations() : []) {
        // Backwards it would stop at its start: move the clock ahead by whole passages, which changes nothing else
        const passage = move.effect.getTiming().duration, time = move.currentTime || 0;
        if (rate < 0 && time < 100 * passage) move.currentTime = time + 10000 * passage;
        if (move.playbackRate !== rate) move.updatePlaybackRate(rate);
      }
    }
    if (w.thunder && !this._strikeTimer) this._nextStrike(2000);
    if (!w.thunder) { clearTimeout(this._strikeTimer); this._strikeTimer = null; }
  }

  /** One flash every 8 to 25 seconds. */
  _nextStrike(ms) {
    this._strikeTimer = setTimeout(() => { this._flash(); this._nextStrike(8000 + Math.random() * 17000); }, ms);
  }

  /** A flash as a dim double flicker. */
  _flash() {
    const bg = this._$("#bg");
    if (!bg || this._page !== "main" || document.hidden) return;
    let x = 120 + Math.random() * 720, d = `M${x.toFixed(0)},0`;
    for (let y = 45; y <= 300 + Math.random() * 160; y += 30 + Math.random() * 30) d += `L${(x += (Math.random() - 0.5) * 80).toFixed(0)},${y.toFixed(0)}`;
    bg.querySelector("#bolt path").setAttribute("d", d);
    bg.classList.add("strike");
    setTimeout(() => bg.classList.remove("strike"), 750);
  }

  /* ----- lightning sensor ----- */

  /** The sensor that tells when there was a strike: the number, else the time, else the distance. */
  get _strikeKey() { return LIGHTNING.find((key) => this._config.entities[key]); }
  /** Flashes come from the lightning sensor. While it has no value, the weather decides as without one. */
  get _ownStrikes() { const key = this._config.lightning_flash === true && this._strikeKey; return !!key && this._strikeValue(key, (this._state(key) || {}).state) != null; }

  /** Number, or for the time milliseconds; null = no value. */
  _strikeValue(key, state) {
    const v = state == null || state === "" ? NaN : Number(state);
    if (key !== "lightning_time") return isFinite(v) ? v : null;
    const t = isFinite(v) ? v * (v < 1e11 ? 1000 : 1) : Date.parse(state);
    return t > 0 ? t : null;
  }

  /** Strikes between two states: the number goes up, or starts again at midnight. */
  _strikesBetween(key, before, v) { return key === "lightning_count" ? Math.round(v > before ? v - before : v < before ? v : 0) : v !== before && (key !== "lightning_time" || v > before) ? 1 : 0; }

  /** Notes each new state of the lightning sensor. When it was changed last does not tell when a strike was: that is new after each start of Home Assistant. */
  _updateStrikes() {
    const c = this._config, main = this._strikeKey, log = this._bolts, now = Date.now();
    if (!main || !this._hass || ![c.lightning_line, c.lightning_page, c.lightning_flash].includes(true)) return;
    const asleep = now - log.seen > RAIN_WINDOW; // or the first call
    if ((asleep || !log.loaded) && now - log.asked > 5 * 60000) this._fetchStrikes();
    log.seen = now;
    let changed = false;
    for (const key of LIGHTNING) {
      const s = this._state(key), v = s ? this._strikeValue(key, s.state) : null, rows = log.rows[key] || (log.rows[key] = []), last = rows[rows.length - 1];
      if (v == null || (last && last.v === v)) continue;
      const t = Date.parse(s.last_changed);
      rows.push({ t: Math.max(last ? last.t : 0, isFinite(t) ? Math.min(t, now) : now), v });
      changed = true;
      const n = last && !asleep && key === main && this._ownStrikes && c.background_effect !== "thunderstorm" && c.background_thunderstorm !== false ? this._strikesBetween(key, last.v, v) : 0;
      for (let i = 0; i < Math.min(3, n); i++) setTimeout(() => this._flash(), i * 1500);
    }
    if (changed) { log.list = null; this._drawStorm(); }
    this._updateStrikeLine();
  }

  async _fetchStrikes() {
    const log = this._bolts, e = this._config.entities, keys = LIGHTNING.filter((key) => e[key]), now = Date.now();
    log.asked = now;
    try {
      const res = (await this._hass.callWS({
        type: "history/history_during_period", start_time: new Date(now - DAY).toISOString(), end_time: new Date(now).toISOString(),
        entity_ids: keys.map((key) => e[key]), minimal_response: true, no_attributes: true, significant_changes_only: false,
      })) || {};
      for (const key of keys) {
        const rows = (res[e[key]] || []).map((r) => ({ t: r.lu != null ? r.lu * 1000 : Date.parse(r.last_changed), v: this._strikeValue(key, r.s != null ? r.s : r.state) })).filter((r) => r.v != null);
        const end = rows.length ? rows[rows.length - 1].t : 0;
        log.rows[key] = [...rows, ...(log.rows[key] || []).filter((r) => r.t > end)].filter((r, i, all) => !i || r.v !== all[i - 1].v);
      }
      log.loaded = true;
    } catch (err) {
      console.warn("firehd8-weather-card: lightning fetch failed", err);
    }
    if (log !== this._bolts) return; // other settings meanwhile
    log.list = null;
    this._updateStrikeLine();
    this._drawStorm();
  }

  /** Strikes since yesterday: [{ t, n: how many, d: distance }]. */
  get _strikes() {
    const log = this._bolts, key = this._strikeKey, rows = log.rows[key] || [], distances = log.rows.lightning_distance || [];
    if (log.list) return log.list;
    const list = [];
    for (let i = 1; i < rows.length; i++) {
      const n = this._strikesBetween(key, rows[i - 1].v, rows[i].v);
      if (!n) continue;
      const at = distances.filter((r) => r.t <= rows[i].t + 60000).pop(); // both arrive together; the same distance again is no new state
      list.push({ t: key === "lightning_time" ? rows[i].v : rows[i].t, n, d: at ? at.v : null });
    }
    return (log.list = list);
  }

  /** Time of the last strike; null if it is not known. */
  get _lastStrike() {
    const s = this._state("lightning_time"), t = s ? this._strikeValue("lightning_time", s.state) : null, list = this._strikes;
    return t != null && t <= Date.now() + 60000 ? t : list.length ? list[list.length - 1].t : null;
  }

  _strikeAgo(t) { const minutes = Math.floor((Date.now() - t) / 60000), text = TEXT[this._lang]; return minutes < 1 ? text.just_now : text.ago.replace("#", minutes); }

  _updateStrikeLine() {
    const el = this._$(".strike_line");
    if (!el) return;
    const at = this._config.lightning_line === true ? this._lastStrike : null, shown = at != null && Date.now() - at < STRIKE_SHOWN, d = this._num("lightning_distance");
    el.hidden = !shown;
    el.parentElement.classList.toggle("with_strike", shown);
    if (!shown) return;
    el.dataset.more = this._config.entities.lightning_distance ? "lightning_distance" : this._strikeKey;
    el.lastElementChild.textContent = `${TEXT[this._lang].lightning}${d == null ? "" : ` ${this._fmt(d, 0)} ${this._unit("lightning_distance") || "km"},`} ${this._strikeAgo(at)}`;
  }

  /** Strikes for each day, or for each month of a year, from the statistics of Home Assistant. */
  async _fetchStorm(range) {
    const id = this._config.entities.lightning_count, storms = this._storms, old = storms[range], midnight = new Date().setHours(0, 0, 0, 0), first = new Date(midnight);
    if (!id || !this._hass || (old && (old.loading || (old.midnight === midnight && Date.now() - old.fetched < HOUR)))) return;
    if (range === "year") first.setMonth(first.getMonth() - 11, 1); else first.setDate(first.getDate() - (range === "week" ? 6 : 29));
    storms[range] = { ...old, loading: true };
    try {
      const res = (await this._hass.callWS({ type: "recorder/statistics_during_period", period: "day", start_time: first.toISOString(), end_time: new Date().toISOString(), statistic_ids: [id], types: ["change", "max"] })) || {};
      const bars = [];
      for (const d = new Date(first); d <= new Date(midnight); range === "year" ? d.setMonth(d.getMonth() + 1) : d.setDate(d.getDate() + 1)) bars.push({ t: d.getTime(), n: 0 });
      for (const r of res[id] || []) {
        const t = typeof r.start === "number" ? r.start : Date.parse(r.start), bar = bars.filter((b) => b.t <= t).pop();
        if (bar && t < midnight) bar.n += Math.max(0, Math.round((r.change != null ? r.change : r.max) || 0)); // today is counted live
      }
      storms[range] = { midnight, fetched: Date.now(), bars };
    } catch (err) {
      console.warn("firehd8-weather-card: statistics fetch failed", err);
      storms[range] = { ...old, loading: false, failed: true, fetched: 0 };
    }
    this._drawStorm();
  }

  /** Strikes since midnight: { count, near: distance of the nearest one or null }. */
  _stormToday() {
    const midnight = new Date().setHours(0, 0, 0, 0), today = this._strikes.filter((s) => s.t >= midnight), near = today.map((s) => s.d).filter((d) => d != null), count = today.reduce((sum, s) => sum + s.n, 0);
    return { count: this._bolts.loaded || count ? count : this._num("lightning_count"), near: near.length ? Math.min(...near) : null };
  }

  get _strikeUnit() { return this._unit("lightning_distance") || "km"; }

  /** 1 = comes closer, -1 = moves away, 0 = neither or not known: mean distance of the last 15 minutes compared with the half hour before. */
  _stormTrend() {
    const now = Date.now(), mean = (a, b) => { const list = this._strikes.filter((s) => s.d != null && s.t > now - a * 60000 && s.t <= now - b * 60000); return list.length ? list.reduce((sum, s) => sum + s.d, 0) / list.length : null; };
    const fresh = mean(15, 0), before = mean(45, 15), moved = fresh == null || before == null ? 0 : (before - fresh) * (this._strikeUnit.startsWith("mi") ? 1.609 : 1);
    return moved >= 2 ? 1 : moved <= -2 ? -1 : 0;
  }
  _trendText() { return { 1: TEXT[this._lang].storm_closer, 0: "", "-1": TEXT[this._lang].storm_away }[this._stormTrend()]; }

  /** Subpage Thunderstorm: the last strike, and the distance and number of the strikes. */
  _drawStorm() {
    const el = this._$(".stormbox");
    if (!el || el.hidden || this._page !== "history" || !this._hass) return;
    const t = TEXT[this._lang], e = this._config.entities, now = Date.now(), midnight = new Date().setHours(0, 0, 0, 0), last = this._lastStrike, d = this._num("lightning_distance"), unit = esc(this._strikeUnit), { count, near } = this._stormToday();
    const fact = (label, value, more = "", words = false) => `<div><span>${label}</span><b${words ? ` class="words"` : ""}>${value}</b>${more ? `<i>${more}</i>` : ""}</div>`, distance = (label, v) => fact(label, v == null ? "–" : this._fmt(v, 0), v == null ? "" : unit);
    const when = last == null ? "–" : now - last < HOUR ? this._strikeAgo(last) : last >= midnight ? this._time(last) : this._date(last);
    el.innerHTML = `<div class="stormfacts">${e.lightning_distance ? distance(t.storm_last, d) : ""}${fact(e.lightning_distance ? t.storm_time : t.storm_last, when, "", true)}${e.lightning_count ? fact(t.storm_today, count == null ? "–" : this._fmt(count, 0)) : ""}${e.lightning_distance ? distance(t.storm_near, near) : ""}</div>
      <div class="stormhead"><span></span><span></span></div><div class="stormplot"></div>`;
    const [title, note] = el.querySelectorAll(".stormhead span");
    this._drawStrikes(title, note, el.lastElementChild);
  }

  /** Chart of the strikes. alone: only their distance, without the number per hour. */
  _drawStrikes(title, note, plot, alone = false) {
    const t = TEXT[this._lang], e = this._config.entities, now = Date.now(), em = this._size || 10, day = this._range === "day", all = this._strikes, W = plot.clientWidth, H = plot.clientHeight;
    const unit = esc(this._strikeUnit), miles = unit.startsWith("mi"), count = this._stormToday().count || 0;
    const storm = this._storms[this._range], far = day && !!e.lightning_distance, from = new Date().setMinutes(0, 0, 0) - 23 * HOUR;
    title.textContent = far ? `${t.storm_distance} (${unit}) · ${t.last24}` : day ? t.storm_hours : this._range === "year" ? t.storm_months : t.storm_days;
    const bars = day ? Array.from({ length: 24 }, (_, i) => ({ t: from + i * HOUR, n: all.filter((s) => s.t >= from + i * HOUR && s.t < from + (i + 1) * HOUR).reduce((sum, s) => sum + s.n, 0) }))
      : storm && storm.bars ? storm.bars.map((b, i, list) => (i === list.length - 1 ? { ...b, n: b.n + count } : b)) : null;
    if (!bars || !bars.some((b) => b.n)) {
      const waiting = day ? !this._bolts.loaded && now - this._bolts.asked < 20000 : !storm || storm.loading;
      note.textContent = "";
      plot.innerHTML = `<p class="msg" style="margin:0;padding-top:2em;font-size:1.8em;text-align:center;color:var(--label)">${waiting ? t.loading : !day && storm.failed ? t.nodata : t.storm_none}</p>`;
      return;
    }
    if (!W || H < 40) return;
    const small = 1.4 * em, left = far ? 3.2 * em : 0, base = H - 2.6 * em, top = far ? (alone ? base + 2.6 * em : 0.62 * base) : 0, slot = (W - left) / bars.length, most = Math.max(...bars.map((b) => b.n));
    const x = (ms) => left + ((ms - from) / DAY) * (W - left), limit = miles ? 25 : 40, y = (v) => 0.6 * em + (Math.min(v, limit) / limit) * (top - 2.6 * em), dots = far ? all.filter((s) => s.t >= from && s.d != null) : [];
    const lines = far ? (miles ? [0, 5, 10, 15, 20, 25] : [0, 10, 20, 30, 40]).map((v) => `<line x1="${left}" x2="${W}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/><text x="${left - 0.8 * em}" y="${y(v) + 0.5 * em}" font-size="${small}" text-anchor="end">${v}</text>`).join("") : "";
    const high = base - top - (far ? 2.4 * em : 0) - 2 * em, name = (b, i) => {
      if (day) return new Date(b.t).getHours() % (this._time(b.t).length * 0.6 * small > 5.6 * slot ? 12 : 6) ? "" : this._time(b.t);
      if (this._range === "year") return new Date(b.t).toLocaleDateString(this._lang, { month: "short" });
      return this._range === "week" ? new Date(b.t).toLocaleDateString(this._lang, { weekday: "short" }) : (bars.length - 1 - i) % 5 ? "" : this._date(b.t);
    };
    const columns = bars.map((b, i) => {
      const h = b.n && !(alone && far) ? Math.max(0.3 * em, (b.n / most) * high) : 0, mid = left + (i + 0.5) * slot, value = this._fmt(b.n, 0), fits = value.length * 0.62 * small <= slot, at = day ? left + i * slot : mid;
      return `${h ? `<rect x="${mid - 0.4 * slot}" width="${0.8 * slot}" y="${base - h}" height="${h}" rx="${Math.min(0.3 * em, h / 2)}" style="fill:var(--blue)" opacity=".8"/>` : ""}${h && (fits || b.n === most) ? `<text class="most" x="${Math.min(mid, W - 0.31 * value.length * small)}" y="${base - h - 0.5 * em}" font-size="${small}" text-anchor="middle">${value}</text>` : ""}
        ${name(b, i) ? `<text x="${day ? Math.min(W - 0.3 * small * name(b, i).length, Math.max(left + 2 * em, at)) : Math.min(at, W - (this._range === "month" ? 1.6 * em : 0))}" y="${H - 0.7 * em}" font-size="${small}" text-anchor="middle">${name(b, i)}</text>` : ""}`;
    }).join("");
    plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${far ? `<rect x="${left}" width="${W - left}" y="${y(0)}" height="${y(miles ? 5 : 10) - y(0)}" style="fill:var(--sun)" opacity=".1"/>` : ""}${lines}
      ${dots.map((s) => `<circle cx="${x(s.t).toFixed(1)}" cy="${y(s.d).toFixed(1)}" r="${0.42 * em}" style="fill:var(--sun)" opacity="${now - s.t < HOUR ? 1 : 0.6}"/>`).join("")}<circle class="picked" r="${0.8 * em}" fill="none" style="stroke:var(--fg)" stroke-width="1.5" visibility="hidden"/>
      ${far && !alone ? `<text x="${left}" y="${top + 0.6 * em}" font-size="${1.5 * em}">${t.storm_hours}</text>` : ""}${columns}${alone && far ? "" : `<line x1="${left}" x2="${W}" y1="${base}" y2="${base}" style="stroke:var(--dim)"/>`}</svg>`;
    const trend = this._trendText();
    note.textContent = trend;
    if (!dots.length) return;
    const picked = plot.querySelector(".picked"), pick = (ev) => {
      const box = plot.getBoundingClientRect(), at = ((ev.clientX - box.left) / box.width) * W, s = dots.reduce((a, b) => (Math.abs(x(b.t) - at) < Math.abs(x(a.t) - at) ? b : a)), on = Math.abs(x(s.t) - at) < 3 * em;
      picked.setAttribute("visibility", on ? "visible" : "hidden");
      picked.setAttribute("cx", x(s.t)); picked.setAttribute("cy", y(s.d));
      note.textContent = on ? `${this._time(s.t)}  ${this._fmt(s.d, 0)} ${unit}` : trend;
    };
    plot.onpointermove = plot.onpointerdown = pick;
    plot.onpointerleave = () => { picked.setAttribute("visibility", "hidden"); note.textContent = trend; };
  }

  get _sunState() { return (this._hass.states["sun.sun"] || {}).state || ""; }

  /** Night mode is on now. */
  get _dimmed() { return this._config.night_mode === true && this._isNight; }

  /** From night_from to night_to, by default from sunset to sunrise. */
  get _isNight() {
    const c = this._config;
    let from = minuteOfDay(c.night_from), to = minuteOfDay(c.night_to);
    const minute = (t) => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); };
    if (from == null || to == null) {
      const sun = this._sunTimes();
      if ((from == null && to == null) || !sun) return this._sunState === "below_horizon";
      if (from == null) from = minute(sun.set);
      if (to == null) to = minute(sun.rise);
    }
    const now = minute(Date.now());
    return from < to ? now >= from && now < to : now >= from || now < to; // the second: over midnight
  }

  /** A choice by hand counts until the next sunrise or sunset with theme "auto", else until the option is changed. */
  get _themeKey() { return this._config.theme === "auto" ? `auto ${this._sunState}` : this._config.theme; }

  /** Is the theme of Home Assistant a light one? Told by its text colour: "darkMode" is false for dark themes without modes. */
  _readTheme() {
    const rgb = (getComputedStyle(this).getPropertyValue("color").match(/^rgba?\((\d+), (\d+), (\d+)/) || []).slice(1).map(Number);
    const themes = (this._hass && this._hass.themes) || {};
    this._themeLight = rgb.length ? rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 < 128 : themes.darkMode === false;
  }

  get _light() {
    const c = this._config;
    if (c.theme === "ha") return !!this._themeLight && !this._dimmed;
    if (!["light", "auto"].includes(c.theme)) return false;
    let saved = this._byHand;
    try { saved = JSON.parse(localStorage.getItem("firehd8-weather-card:theme")) || saved; } catch (e) { /* no storage: only until the page is loaded again */ }
    // 18 h: the tablet may have been off over a sunrise or sunset
    const valid = saved && saved.key === this._themeKey && (c.theme !== "auto" || Date.now() - saved.at < 18 * 3600e3);
    if (c.theme_button !== false && valid) return saved.light;
    if (this._dimmed) return false; // the night mode dims the dark design
    return c.theme === "light" || this._sunState === "above_horizon";
  }

  _switchTheme() {
    this._byHand = { key: this._themeKey, light: !this._light, at: Date.now() };
    try { localStorage.setItem("firehd8-weather-card:theme", JSON.stringify(this._byHand)); } catch (e) { /* as above */ }
    this._updateTheme();
  }

  _updateTheme() {
    // The sun has risen or set since the choice by hand: forget it, or it would count again tomorrow
    if (this._config.theme === "auto" && this._sunState && this._themeWas !== this._themeKey) {
      try {
        const saved = JSON.parse(localStorage.getItem("firehd8-weather-card:theme"));
        if (saved && saved.key !== this._themeKey) localStorage.removeItem("firehd8-weather-card:theme");
      } catch (e) { /* no storage */ }
      if (this._byHand && this._byHand.key !== this._themeKey) this._byHand = null;
      this._themeWas = this._themeKey;
    }
    const c = this._config, button = this._$("#theme"), root = this._$(".root");
    this.style.color = c.theme === "ha" ? "var(--primary-text-color)" : "";
    const themes = (this._hass && this._hass.themes) || true;
    if (c.theme === "ha" && this.isConnected && this._themes !== themes) {
      this._themes = themes;
      this._readTheme();
      // Home Assistant may announce a theme just before it sets the colours
      clearTimeout(this._themeTimer);
      this._themeTimer = setTimeout(() => { this._readTheme(); this._updateTheme(); this._fit(); }, 200);
    }
    const light = this._light, ha = c.theme === "ha" && !(this._dimmed && this._themeLight); // the night mode dims a dark design
    // The dashboard with the background of the theme is seen around the card
    this.style.background = ha ? "transparent" : light ? "#f3f5f7" : "";
    this.style.overflow = ha ? "visible" : ""; // for the shadow of the card
    if (root.classList.contains("ha") !== ha) { root.classList.toggle("ha", ha); this._fit(); }
    button.toggleAttribute("hidden", c.theme_button === false || !["light", "auto"].includes(c.theme));
    if (this._drawnTheme === light && root.classList.contains("light") === light && button.dataset.shown) return;
    this._drawnTheme = light;
    root.classList.toggle("light", light);
    // The button shows what it switches to
    button.dataset.shown = "1";
    button.setAttribute("aria-label", TEXT[this._lang][light ? "to_dark" : "to_light"]);
    button.querySelector("path").setAttribute("d", light ? "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" : LABEL_ICONS.uv);
    this._updateGraphics();
  }

  _updateSun() {
    const c = this._config;
    this._$(".root").classList.toggle("dark", this._dimmed);
    this._updateTheme();
    if (c.daylight !== true) return;
    const el = this._$("#daylight"), today = c.sky_line === true ? this._skyDay() : null, place = this._place, now = Date.now();
    const night = c.night_line === true ? this._nightTimes() : null;
    const pass = !night && today && sunHeight(now, place.latitude, place.longitude) < place.limit ? this._moonPass() : null; // at night the moon, if it is up
    const times = night || pass || (today && today.rise && today.set > today.rise ? today : this._sunTimes());
    this._$(".root").classList.toggle("daylight_on", !!times);
    if (!times) return;
    const moon = el.querySelector(".moonsign"), angle = pass ? String(Math.round(moonAngle(now))) : "";
    el.classList.toggle("by_moon", !!pass);
    el.classList.toggle("by_night", !!night);
    el.classList.toggle("opens", !!this._$(`[data-topic="sky"]`));
    if (moon.dataset.angle !== angle) { moon.dataset.angle = angle; moon.toggleAttribute("hidden", !pass); moon.innerHTML = pass ? moonShape(10, Number(angle), place.latitude < 0) : ""; }
    el.querySelector("em").textContent = today && !pass ? this._duration(night ? night.set - night.rise : today.length) : "";
    const f = (Date.now() - times.rise) / (times.set - times.rise);
    const hm = (t) => this._time(t);
    const [from, to] = el.querySelectorAll("span");
    from.textContent = hm(times.rise); to.textContent = hm(times.set);
    el.querySelector("b").style.width = f > 0 && f < 1 ? `${f * 100}%` : 0; // the part of the day that has passed
  }

  _updateGraphics() {
    const c = this._config, t = this._num("temperature");
    const lo = this._num("temperature_min"), hi = this._num("temperature_max");
    const known = t != null && lo != null && hi != null;
    this._$("#mscale").style.visibility = known ? "visible" : "hidden";
    if (known) this._$("#mknob").style.top = `${hi > lo ? Math.min(1, Math.max(0, (hi - t) / (hi - lo))) * 100 : 50}%`;

    const celsius = t != null && this._unit("temperature").includes("F") ? (t - 32) * 5 / 9 : t;
    this._$(".big").style.color = c.colored_temperature === true && t != null ? tempColor(celsius, this._light) : "";

    const mark = (id, v, max) => {
      const el = this._$(id);
      if (!el) return; // field not chosen
      el.hidden = v == null;
      if (v != null) el.style.left = `${Math.min(1, Math.max(0, v / max)) * 100}%`;
    };
    mark("#uvmark", this._num("uv_index"), UV_MAX);
    mark("#iaqmark", this._num("iaq"), IAQ_MAX);

    this._updateValueSymbols();
    this._$$(".symbol").forEach((el) => {
      const v = this._num(el.dataset.key);
      if (el.dataset.symbol === "signal") {
        const bars = this._signalBars(v);
        el.innerHTML = [0, 1, 2, 3, 4].map((i) =>
          `<rect x="${3 + i * 8}" y="${19 - i * 4.5}" width="6" height="${6 + i * 4.5}" rx="1.5" style="fill:var(--${i < bars ? "mark" : "dim"})"/>`).join("");
        return;
      }
      const { level, low } = this._voltage(el.dataset.key);
      el.innerHTML = `<rect x="1.5" y="3.5" width="36" height="19" rx="3" fill="none" style="stroke:var(--label)" stroke-width="2"/>
        <rect x="39.5" y="9" width="3.5" height="8" rx="1" style="fill:var(--label)"/>
        <rect x="4.5" y="6.5" width="${(30 * level).toFixed(1)}" height="13" rx="1.5" fill="${low ? "#dc3c3d" : level < 0.35 ? "#fbb315" : "#0aac23"}"/>`;
    });
  }

  /** Minutes since the last packet of the station; null without that sensor. */
  _silentMinutes() {
    const s = this._state("last_packet");
    if (!s) return null;
    // No number (no packet since the receiver started, or receiver offline): count from that change
    return this._num("last_packet") == null ? (Date.now() - Date.parse(s.last_changed || s.last_updated)) / 60000 : this._packetAge();
  }
  /** Reported age of the last packet in minutes. */
  _packetAge(key = "last_packet") { return this._num(key) * ({ min: 1, h: 60, d: 1440 }[this._unit(key)] || 1 / 60); }

  _stationSilent() { return this._silentMinutes() >= (Number(this._config.data_timeout) || 10); }

  /** Battery and reception problems of the station, shown in the footer. */
  /** Weather page: windmill, windsock, rain gauge, drops and thermometer follow their values. */
  _updateValueSymbols() {
    this._$$(".paired").forEach((el) => el.style.removeProperty("--fit"));
    if (this._config.value_symbols !== true) { this._fitPairs(); return; }
    const part = (v) => Math.min(1, Math.max(0, v)), scale = (el, cls, v) => { el.querySelector(cls).style.transform = `scaleY(${part(v).toFixed(3)})`; };
    this._$$(".moving").forEach((el) => {
      const key = el.dataset.moving, v = this._num(key), kind = SYMBOL_OF[key], unit = this._unit(key), n = v == null ? 0 : v, speed = n * (KMH[unit] || 1);
      el.classList.toggle("unknown", v == null);
      if (kind === "mill") this._turnMill(el.querySelector(".blades"), speed);
      else if (kind === "sock") el.querySelector(".cloth").style.transform = `rotate(${Math.round(78 * (1 - part(speed / GUST_FULL)))}deg)`;
      else if (kind === "gauge") scale(el, ".water", (n * (unit.startsWith("in") ? 25.4 : 1)) / RAIN_FULL);
      else if (kind === "drop") scale(el, ".water", n / 100);
      else scale(el, ".column", 0.1 + (0.9 * ((unit.includes("F") ? (n - 32) * 5 / 9 : n) - 10)) / 20); // 10 to 30 °C
      // No room beside a long value: the value counts
      const value = el.parentNode;
      if (!value.clientWidth) return; // another page is open
      el.classList.remove("crowds");
      el.classList.toggle("crowds", value.scrollWidth > value.clientWidth + 1);
    });
    this._fitPairs();
  }
  /** The windmill turns with the wind, and only while it can be seen. */
  _turnMill(el, speed) {
    if (!el.animate) return;
    const still = speed <= 0 || this._page !== "main" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el._turning) {
      if (still) return;
      el._turning = el.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: 4000, iterations: Infinity });
    }
    const turning = el._turning;
    if (still) { if (turning.playState !== "paused") turning.pause(); return; }
    turning.playbackRate = Math.min(4, Math.max(0.3, speed / 10)); // goes on from where the blades are
    if (turning.playState !== "running") turning.play();
  }

  /** How full a battery is. Voltage range from empty to full: two AA cells (station) or one LiPo cell (receiver). */
  _voltage(key) {
    const v = this._num(key), station = key === "battery", [empty, full] = station ? [2.2, 3.0] : [3.3, 4.15];
    const level = v == null ? 0 : Math.min(1, Math.max(0.06, (v - empty) / (full - empty)));
    return { level, low: v != null && (station ? v < Number(this._config.battery_low) : level < 0.15) };
  }
  _signalBars(v) { return v == null ? 0 : 1 + [-100, -90, -80, -70].filter((min) => v >= min).length; }

  /** Device in Home Assistant of the first of these sensors that has one. */
  _deviceOf(keys) {
    const { entities = {}, devices = {} } = this._hass, ids = keys.map((key) => (entities[this._config.entities[key]] || {}).device_id);
    return devices[ids.find((id) => devices[id])];
  }

  /** Battery of the lightning sensor: a word such as "gut", per cent, a level from 0 to 5, or on and off as in Home Assistant. Volts are not judged. */
  _boltBattery() {
    const s = this._state("lightning_battery");
    if (!s || NO_VALUE.includes(s.state)) return { text: "", low: false };
    const t = TEXT[this._lang], v = this._num("lightning_battery"), unit = this._unit("lightning_battery");
    if (s.state === "on" || s.state === "off") return { text: s.state === "on" ? t.level_low : t.level_ok, low: s.state === "on" };
    if (v == null) return { text: s.state.charAt(0).toUpperCase() + s.state.slice(1), low: BATTERY_IS_LOW.test(s.state) };
    return { text: `${this._fmt(v, unit === "V" ? 2 : 0)}${unit ? ` ${unit}` : ""}`, low: unit === "%" ? v < 20 : !unit && v <= 1 };
  }

  /** Station page: picture and what Home Assistant knows about the station and its receiver. */
  _updateStation() {
    const box = this._$(".site"), t = TEXT[this._lang], c = this._config;
    if (!box) return;
    const receiver = this._deviceOf(RECEIVER_SENSORS), device = this._deviceOf(STATION_SENSORS), station = device === receiver ? undefined : device; // one device for both: it is the receiver
    const states = RECEIVER_SENSORS.map((key) => this._state(key)).filter(Boolean), offline = states.length > 0 && states.every((s) => s.state === "unavailable");
    const packet = this._state("last_packet"), silent = packet && !offline && this._stationSilent(), bars = this._signalBars(this._num("signal"));
    box.classList.toggle("off", offline);
    box.classList.toggle("lost", !!silent);
    box.classList.toggle("weak1", this._voltage("battery").low);
    box.classList.toggle("weak2", this._voltage("receiver_battery").low);
    box.dataset.waves = !bars || bars > 3 ? 3 : bars > 1 ? 2 : 1;

    // The time of the last packet, not of the last look at it
    const timeOf = (key) => {
      const s = this._state(key), at = s && this._num(key) != null ? Date.parse(s.last_updated || s.last_changed) - this._packetAge(key) * 60000 : NaN;
      return isNaN(at) ? "" : new Date(at).toDateString() === new Date().toDateString() ? this._time(at, true) : `${this._date(at)} ${this._time(at)}`;
    };
    const time = timeOf("last_packet");
    const block = (title, status, bad, lines) => {
      const rows = lines.filter(([, value]) => value);
      return status || rows.length ? `<h3>${title}<small${bad ? ` class="bad"` : ""}>${esc(status)}</small></h3>${rows.map(([name, value, low]) => `<p><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SITE_ICONS[name]}"/></svg>${t[name]}</span><b${low ? ` class="bad"` : ""}>${esc(value)}</b></p>`).join("")}` : "";
    };
    const version = (device) => String((device && device.sw_version) || "").replace(/\s*\(.*$/, ""); // without the date it was compiled
    const own = this._state("station_firmware"), firmware = own && !["unknown", "unavailable", ""].includes(own.state) ? own.state : version(station);
    const html = [
      block(t.station, !packet || offline ? "" : silent ? t.no_data : t.connected, silent, [["model", c.station_name || (station && station.model)], ["firmware", firmware], ["received", time]]),
      "",
      block(t.receiver, !states.length ? "" : offline ? t.offline : t.online, offline, [["model", c.receiver_name || (receiver && receiver.model)], ["firmware", version(receiver)]]),
    ];
    // Lightning sensor: whether it is connected is told by its last packet, its own status stands beside it
    const keys = BOLT_SENSORS.filter((key) => this._state(key)), age = this._num("lightning_packet") == null ? null : this._packetAge("lightning_packet"), gone = age != null && age >= (Number(c.data_timeout) || 10);
    if (keys.length) {
      const other = this._deviceOf(BOLT_SENSORS), own = other && other !== receiver && other !== station ? other.model : "", s = this._state("lightning_status"), says = s && !NO_VALUE.includes(s.state) ? s.state : "", link = age == null ? "" : gone ? t.no_data : t.connected;
      const count = this._num("lightning_count"), battery = this._boltBattery();
      html[1] = block(t.bolt_sensor, [link, says.toLowerCase() === link.toLowerCase() ? "" : says].filter(Boolean).join(" · "), gone, [["model", c.lightning_name || own || "Ecowitt WH57"], ["bolt_battery", battery.text, battery.low], ["received", timeOf("lightning_packet")], ["bolt_count", count == null ? "" : this._fmt(count, 0)]]);
      this._$(".block57").dataset.more = keys[0];
    }
    box.classList.toggle("has57", keys.length > 0);
    box.parentNode.classList.toggle("with57", keys.length > 0);
    box.classList.toggle("lost57", gone);
    box.classList.toggle("none57", !!this._state("lightning_packet") && age == null);
    if (html.join("|") === this._siteShown && box.dataset.shown) return;
    this._siteShown = html.join("|");
    box.dataset.shown = "1";
    [...this._$(".siteinfo").children].forEach((el, i) => { el.innerHTML = html[i]; el.hidden = !html[i]; });
    box.classList.toggle("bare", !html.some(Boolean));
    this._$(".siteinfo").hidden = !html.some(Boolean);
  }

  _updateWarning() {
    this._updateStation();
    const t = TEXT[this._lang], c = this._config, el = this._$("#warning");
    let text = "";
    const volts = this._num("battery");
    if (volts != null && volts < Number(c.battery_low)) text = `${t.warn_battery} (${this._fmt(volts, 2)} ${this._unit("battery")})`;
    const min = this._silentMinutes(), limit = Number(c.data_timeout);
    if (min != null && limit > 0) {
      if (min >= limit) text = `${t.warn_data} ${min < 120 ? `${Math.floor(min)} min` : `${Math.floor(min / 60)} h`}`;
    }
    el.hidden = !text;
    el.textContent = text && `⚠ ${text}`;
  }

  /** Keep the min/max of today: recorder history since midnight plus the live value. */
  _updateToday() {
    if (!this._calculated("temperature_min") && !this._calculated("temperature_max")) return;
    const midnight = new Date().setHours(0, 0, 0, 0);
    if (!this._today || this._today.midnight !== midnight) this._today = { midnight, min: null, max: null, fetched: 0 };
    const today = this._today;
    const s = this._state("temperature");
    // After midnight an old reading may still be the current state: not a value of today
    if (s && Date.parse(s.last_updated) >= midnight) this._addToday(today, parseFloat(s.state));
    if (Date.now() - today.fetched < 10 * 60000) return;
    today.fetched = Date.now();
    this._fetchToday(today);
  }

  _addToday(today, v) {
    if (!isFinite(v)) return;
    today.min = today.min == null ? v : Math.min(today.min, v);
    today.max = today.max == null ? v : Math.max(today.max, v);
  }

  async _fetchToday(today) {
    const id = this._config.entities.temperature;
    if (!id) return;
    try {
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(today.midnight).toISOString(), end_time: new Date().toISOString(),
        entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false,
      });
      for (const r of res[id] || []) this._addToday(today, parseFloat(r.s != null ? r.s : r.state));
    } catch (e) {
      console.warn("firehd8-weather-card: min/max fetch failed", e);
      return;
    }
    if (today === this._today) this._updateValues();
  }

  _fmt(v, digits) {
    // Round first so -0.04 becomes "0.0", not "-0.0"
    const r = Number(v.toFixed(digits)) || 0;
    const [locales, useGrouping] = this._numberFormat;
    return r.toLocaleString(locales, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping })
      .replace("-", "−");
  }

  _unit(key) {
    if (key === "sunshine") return "h";
    const s = this._state(key) || ([...RAIN_SUMS, "rain_24h"].includes(key) ? this._state("rain_total") || this._state("rain") : null);
    if (s && isClimate(s.entity_id)) return (((this._hass.config || {}).unit_system) || {}).temperature || "°C";
    const unit = (s && s.attributes.unit_of_measurement) || "";
    if (key !== "packets" && key !== "crc_errors") return unit;
    const [word] = unit.split("/"), both = UNIT_WORDS.find((words) => words.some((w) => w.toLowerCase() === word.trim().toLowerCase()));
    return both ? both[this._lang === "de" ? 0 : 1] + unit.slice(word.length) : unit; // in the language of the card
  }

  _needsRainSums() { return (this._page === "history" && this._topic === "rain") || (this._page === "main" && this._config.fields.some((key) => RAIN_SUMS.includes(key))); }

  /** Rain of the last 24 hours without a helper: how much the counter has risen in that time. */
  _needsRain24() { return this._page === "main" && this._config.fields.includes("rain_24h") && !this._state("rain_24h"); }

  async _fetchRain24() {
    const id = this._config.entities.rain_total || this._config.entities.rain, now = Date.now();
    if (!this._hass || !id || (this._rain24 && now - this._rain24.fetched < 5 * 60000)) return;
    const rain = (this._rain24 = { ...this._rain24, fetched: now });
    try {
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(now - DAY).toISOString(), end_time: new Date(now).toISOString(),
        entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false,
      });
      const rows = res[id] || [];
      rain.v = rows.length ? this._rainHours(rows, now - DAY, now).reduce((sum, hour) => sum + hour.v, 0) : null;
    } catch (e) {
      console.warn("firehd8-weather-card: rain fetch failed", e);
      rain.fetched = now - 4 * 60000; // again in a minute
    }
    this._updateValues();
  }

  /** Value of any entity as Home Assistant shows it. */
  _ownValue(id) {
    const s = this._hass.states[id];
    const known = !!s && !["unknown", "unavailable", ""].includes(s.state), number = known && /^-?\d+(\.\d+)?$/.test(s.state);
    const entry = (this._hass.entities || {})[id] || {};
    const digits = entry.display_precision != null ? entry.display_precision : number ? Math.min(2, (s.state.split(".")[1] || "").length) : 0;
    return { known, number, text: !known ? "–" : number ? this._fmt(Number(s.state), digits) : this._hass.formatEntityState ? this._hass.formatEntityState(s) : s.state };
  }

  /** Field with any entity of Home Assistant: name, value and unit come from there. */
  _updateOwn(el) {
    const id = el.dataset.own, s = this._hass.states[id], a = (s && s.attributes) || {};
    const [value, unit] = el.querySelectorAll(".value span"), label = el.querySelector(".label");
    const name = (this._config.field_names || {})[id] || a.friendly_name || id;
    if (label.dataset.name !== `${name}|${a.icon}`) {
      label.dataset.name = `${name}|${a.icon}`;
      label.textContent = name;
      if (a.icon) {
        const icon = document.createElement("ha-icon");
        icon.setAttribute("icon", a.icon);
        label.prepend(icon);
      }
    }
    const { known, number, text } = this._ownValue(id);
    value.textContent = text;
    value.classList.toggle("text", known && !number);
    value.classList.toggle("na", !known);
    unit.textContent = number ? a.unit_of_measurement || "" : "";
    unit.hidden = !unit.textContent;
  }

  /** Fields with a second value beside the first: humidity with the absolute one, wind with gusts, pressure with its trend; and the field "airing". */
  _updatePairs() {
    const write = (el, v, unit, more) => {
      el.hidden = v == null;
      if (more) el.dataset.more = more; else delete el.dataset.more;
      el.firstElementChild.textContent = v == null ? "" : this._fmt(v, 1);
      el.lastElementChild.textContent = unit;
    };
    this._$$(".beside").forEach((el) => {
      const key = el.dataset.beside, own = this._num(key) != null;
      el.parentNode.classList.add("paired");
      if (key === "trend") return;
      if (key === "gust") {
        const factor = (name) => KMH[this._unit(name)] || 1, wind = this._num("wind"), gust = this._num("gust"), v = gust == null ? null : this._unit("gust") === this._unit("wind") || wind == null ? gust : (gust * factor("gust")) / factor("wind");
        el.classList.toggle("fast", gust != null && wind != null && gust * factor("gust") - wind * factor("wind") >= GUSTY);
        write(el, v, TEXT[this._lang].gust, "gust");
        return;
      }
      // Without a sensor the grams are calculated
      const inside = key.startsWith("indoor"), v = own || this._num(inside ? "indoor_humidity" : "humidity") != null ? (inside ? this._insideWater() : this._outsideWater()) : null;
      write(el, v, (own && this._unit(key)) || "g/m³", own ? key : "");
    });
    this._updateTrend(false);

    const tip = this._$(".airtip");
    if (!tip) return;
    const t = TEXT[this._lang], inside = this._insideWater(), outside = this._outsideWater(), known = inside != null && outside != null, less = known ? inside - outside : 0;
    const helps = known && less >= AIRING, closed = known && less <= -AIRING, [word, numbers] = tip.querySelector(".quality").children;
    tip.classList.toggle("helps", helps);
    tip.classList.toggle("closed", closed);
    tip.querySelector("path").setAttribute("d", closed ? "M4 3h16v18H4zM12 3v18M14.500 11v2.500" : LABEL_ICONS.airing);
    word.textContent = !known ? "–" : helps ? t.air_helps : closed ? t.air_closed : t.air_little;
    numbers.textContent = known ? `${t.air_in} ${this._fmt(inside, 1)}, ${t.air_out} ${this._fmt(outside, 1)} g/m³` : "";
  }

  /** Field "pressure_with_trend": the barometer, or without one the weather entity, and the change that the weather image also knows. */
  _updateTrend(alone = true) {
    const value = this._$("#hpa"), now = this._icon && this._icon.now;
    if (!value) return;
    const v = this._num("pressure"), unit = this._unit("pressure") || "hPa", size = HPA[unit.toLowerCase()] || 1;
    const el = value.parentNode.querySelector(".beside"), trend = v != null && now && now.trend, per3 = trend ? (trend.delta * 3) / now.hours : 0, steady = Math.abs(per3) < PRESSURE_STEADY;
    value.textContent = v == null ? "–" : this._fmt(v, { inhg: 2, kpa: 1, psi: 1 }[unit.toLowerCase()] || 0);
    value.classList.toggle("na", v == null);
    value.nextElementSibling.textContent = v == null ? "" : unit;
    el.hidden = !trend;
    el.classList.toggle("fast", per3 <= -PRESSURE_DROP);
    el.firstElementChild.innerHTML = trend ? `<i class="${steady ? "" : "moves"}">${steady ? "►" : per3 > 0 ? "▲" : "▼"}</i> ${this._fmt(Math.abs(trend.delta) / size, size > 5 ? 2 : 1)}` : "";
    el.lastElementChild.textContent = trend ? `in ${now.hours} h` : "";
    if (alone) this._updateValueSymbols(); // whether there is room
  }

  /** Two values that do not fit side by side become smaller. */
  _fitPairs() {
    this._$$(".paired").forEach((el) => {
      if (!el.clientWidth) return; // another page is open
      el.style.removeProperty("--fit");
      for (let fit = 0.95; el.scrollWidth > el.clientWidth + 1 && fit > 0.5; fit -= 0.05) el.style.setProperty("--fit", fit.toFixed(2));
    });
  }

  _updateValues() {
    this._$$("[data-v]").forEach((el) => {
      const v = this._num(el.dataset.v);
      el.textContent = v == null ? "–" : this._fmt(v, Number(el.dataset.d));
      el.classList.toggle("na", v == null);
    });
    this._$$("[data-u]").forEach((el) => {
      el.textContent = this._num(el.dataset.u) == null ? "" : this._unit(el.dataset.u);
    });
    const text = (key) => {
      if (key === "wind_direction") return this._direction().text;
      const s = this._state(key);
      return !s || ["unknown", "unavailable", ""].includes(s.state) ? null : s.state;
    };
    this._$$("[data-text]").forEach((el) => { el.textContent = text(el.dataset.text) || "–"; });
    this._$$("[data-own]").forEach((el) => this._updateOwn(el));
    this._updatePairs();
    this._updateAlert();
    this._updateEvents();
    this._updateFrost();
    this._updateStrikes();
    this._updateFeels();

    // The arrow points where the wind blows to (NW wind -> arrow to SE)
    const { angle, text: dir } = this._direction();
    if (this._$("#dir")) {
      this._$("#dir").textContent = dir || "–";
      this._$("#arrow").style.visibility = angle == null ? "hidden" : "visible";
      this._$("#arrow").style.transform = `rotate(${angle + 180}deg)`;
      // The compass needle sits where the wind comes from
      this._$("#dirname").textContent = dir || "–";
      this._$("#dirname").classList.toggle("long", !!dir && dir.trim().length > 2);
      this._$("#needle").style.visibility = angle == null ? "hidden" : "visible";
      this._$("#needle").setAttribute("transform", `rotate(${angle || 0})`);
    }
    this._updateGraphics();
    this._updateBackground();
    this._updateSun();

    const iaq = this._num("iaq");
    this._$$(".iaqdot").forEach((d) => { d.style.background = iaq == null ? "#777" : iaqColor(iaq); });
    const marker = this._$("#marker");
    marker.hidden = iaq == null;
    if (iaq != null) marker.style.left = `${(Math.min(iaq, IAQ_MAX) / IAQ_MAX) * 100}%`;

    const uv = this._num("uv_index");
    if (this._$("#uvdot")) {
      this._$("#uvdot").style.background = uv == null ? "#777" : UV_COLORS[uvLevel(uv)];
      this._$("#uvtext").textContent = uv == null ? "–" : TEXT[this._lang].uv_level[uvLevel(uv)];
    }
    this._updatePollen();
    this._updateWarning();
    if (this._needsRainSums()) this._fetchRainSums();
    if (this._needsRain24()) this._fetchRain24();

    // Newest change of any live outdoor value
    const times = ["temperature", "humidity", "wind", "gust"]
      .filter((k) => this._num(k) != null).map((k) => Date.parse(this._state(k).last_updated)).filter(isFinite);
    let when = "–";
    if (times.length) {
      const d = new Date(Math.max(...times));
      const today = d.toDateString() === new Date().toDateString();
      when = (today ? "" : `${this._date(d)} `) + this._time(d, true);
    }
    this._$("#updated").textContent = `${TEXT[this._lang].updated} ${when}`;
    if (this._page === "history") {
      this._updateFacts();
      this._$$(".charts > .chart[data-chart]:not([hidden])").forEach((el) => this._chartHead(el)); // that of the barometer: when its value changes
    }
    if (this._page === "rooms") this._updateRooms();
  }

  _tick() {
    const el = this._$("#clock");
    if (!el) return;
    // New day without new sensor data: do not keep showing the values of yesterday
    if (this._today && this._today.midnight !== new Date().setHours(0, 0, 0, 0)) { this._updateToday(); this._updateValues(); }
    if (this._hass) { this._updateWarning(); this._updateSun(); this._updateFrost(); this._updateStrikes(); this._updateEvents(); }
    if (this._skyMinute !== Math.floor(Date.now() / 60000)) { this._skyMinute = Math.floor(Date.now() / 60000); this._drawSky(); this._drawStorm(); this._drawReview(); }
    // Without the Forecast page nobody else asks again: after 5 minutes
    this._failed = this._config.frost_warning === true && this._fc && this._fc.failed ? (this._failed || 0) + 1 : 0;
    if (this._failed >= 60) { this._dropForecast(); this._subscribeForecast(); }
    if (this._fc && this._fc.hour !== new Date().setMinutes(0, 0, 0)) this._drawForecast(); // the next hour has begun
    const d = new Date();
    el.textContent = `${this._date(d, { year: true, weekday: true })}  ${this._time(d)}`;
    this._updateIdleView();
  }

  /* ----- history charts ----- */

  /** Data of the selected range: { start, end, n: number of points, <series>: [...], bars: [{ t, end, v }] } */
  get _shown() { return this._range === "day" ? this._data : this._range === "week" ? this._week : this._long[this._range]; }
  get _isLong() { return this._range === "month" || this._range === "year"; }
  _seriesOf(c) { return c.id === "sun" ? [{ key: this._sunKey, color: "var(--sun)", agg: "max" }] : (this._isLong && c.long) || (this._banded(c) ? [c.series[0], { ...c.series[1], color: "rgba(51,140,237,.45)", dot: BLUE }] : c.series); }
  /** The wind chart as a band from the wind to the gusts. */
  _banded(c) { const e = this._config.entities; return (c.id || c.chart) === "wind" && this._config.gust_band === true && !!e.wind && !!e.gust; }
  /** Gusty: for each point of the 24-hour chart. Means of longer times say nothing about it. */
  _gusty(data) {
    const limit = GUSTY / (KMH[this._unit("gust")] || 1);
    return (data.gust || []).map((v, i) => this._range === "day" && v != null && (data.wind || [])[i] != null && v - data.wind[i] >= limit);
  }

  _setRange(range) {
    this._range = range;
    this._$$("[data-range]").forEach((b) => b.classList.toggle("active", b.dataset.range === range));
    this._layoutCharts();
    this._drawCharts();
    if (this._page === "history") this._fetchHistory();
  }

  /** Buttons and values of the subpages for which there is a sensor. */
  _buildTopics() {
    const e = this._config.entities, topics = Object.entries(TOPICS).filter(([, topic]) => (!topic.needs || topic.needs.some((key) => e[key])) && (!topic.option || this._config[topic.option] === true));
    const button = (id, label) => `<b data-topic="${id}" role="button"><span data-t="${label}"></span></b>`;
    this._$(".topics").innerHTML = topics.length ? button("overview", "overview") + topics.map(([id, topic]) => button(id, topic.label)).join("") : "";
    const known = (key) => e[key] || !(key in FIELDS) || RAIN_SUMS.includes(key); // the others are calculated
    const special = { wind_direction: cell("wind_direction", "direction", 0).replace(`data-v="wind_direction" data-d="0"`, `data-text="wind_direction"`).replace(/<span class="unit".*?<\/span>/, ""),
      beaufort: cell("beaufort", "bft", 0).replace(/<span class="unit".*?<\/span>/, "").replace("</div></div>", `<span class="text" data-text="beaufort_text"></span></div></div>`) };
    this._$(".charts").insertAdjacentHTML("beforebegin", topics.map(([id, topic]) => id === "records" ? `<div class="best" data-facts="records" hidden></div>` : id === "review" ? `<div class="reviewbox" data-facts="review" hidden></div>` : id === "lightning" ? `<div class="stormbox" data-facts="lightning" hidden></div>` : id === "sky" ? `<div class="skybox" data-facts="sky" hidden></div>` : `<div class="facts" data-facts="${id}" hidden>${topic.values
      .map((value) => (value[0] === "sun_max" && this._hasSunshine ? ["sunshine", "sunshine", 1] : value)).filter(([key]) => (key === "gust_max" ? this._banded(TOPICS.wind) : known(key)))
      .map(([key, label, digits]) => special[key] || (key in FIELDS || key.startsWith("temperature") ? cell(key, label, digits).replace(/data-u="temperature_\w+"/, `data-u="temperature"`)
        : cell(key === "sun_max" ? this._sunKey : key === "sunshine" ? key : key === "gust_max" ? "gust" : "pressure", label, digits).replace(`data-more="sunshine"`, `data-sunshine role="button"`).replace(/data-v="\w+"/, `data-fact="${key}"`).replace(/data-u=/, "data-fact-unit="))).join("")}</div>`).join(""));
    const sunshine = this._$("[data-sunshine] .value"); // a tap shows the bars
    if (sunshine) sunshine.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-7M12 20V4M19 20v-11"/></svg>`);
    this._$$(".facts").forEach((el) => spanCells([...el.children]));
  }

  _setTopic(topic) {
    this._topic = topic;
    this._reviewed = null;
    this._roseLarge = this._sunBars = false;
    this._layoutCharts();
    this._drawCharts();
    if (this._needsRainSums()) this._fetchRainSums();
    this._fetchHistory();
  }

  /** What is shown for the subpage and the range. */
  _layoutCharts() {
    const topic = TOPICS[this._topic], day = this._range === "day";
    this._$$("[data-topic]").forEach((b) => b.classList.toggle("active", b.dataset.topic === this._topic));
    const rose = this._topic === "wind" && this._hasRose, large = rose && this._roseLarge;
    this._$("#rose").hidden = !rose;
    this._$("#rose").classList.toggle("large", !!large);
    this._$$("[data-facts]").forEach((el) => { el.hidden = el.dataset.facts !== this._topic || large; });
    const sunshine = this._topic === "sun" && this._hasSunshine && this._sunBars && !day, chart = sunshine ? "sunshine" : topic && topic.chart;
    if (this._$("[data-sunshine]")) this._$("[data-sunshine]").classList.toggle("active", sunshine);
    this._$(".range").classList.toggle("off", !!topic && !topic.chart && !(this._topic === "lightning" && this._config.entities.lightning_count));
    this._$(".charts").hidden = !!topic && !chart;
    this._$(".charts").classList.toggle("one", !!topic);
    this._$$(".chart[data-chart]").forEach((el) => {
      const c = CHARTS.find((x) => x.id === el.dataset.chart);
      el._pick = null;
      if (c.inside) return; // shown and hidden with the forecast
      el.hidden = topic ? c.id !== chart || large : !!c.own || (!!c.week && day);
    });
    this._$("#forecast").hidden = !!topic || !day;
  }

  get _hasRose() { const e = this._config.entities; return this._config.wind_rose === true && !!e.wind_direction && !!(e.wind || e.gust); }

  _openRose(large) {
    this._roseLarge = large;
    this._layoutCharts();
    this._drawCharts();
  }

  /** Hourly mean values for the wind rose. The mean of a direction is only right for sensors with an angle. */
  async _fetchRose(range) {
    const old = this._roses[range], state = this._state("wind_direction"), e = this._config.entities, roses = this._roses;
    if (!this._hass) return;
    if (!state || ["unknown", "unavailable"].includes(state.state)) { if (!old) { roses[range] = { failed: true }; this._drawRose(); } return; } // its attributes are missing then
    if (state.attributes.state_class !== "measurement_angle") { roses[range] = { angle: false }; this._drawRose(); return; }
    if (old && (old.loading || (old.points && Date.now() - old.fetched < { week: 10, month: 60, year: 360 }[range] * 60000))) return;
    const rose = (roses[range] = { ...old, angle: true, loading: true }), d = new Date(new Date().setHours(0, 0, 0, 0)), y = d.getFullYear(), m = d.getMonth();
    const start = range === "year" ? new Date(y, m - 11, 1) : new Date(y, m, d.getDate() + 1 - (range === "week" ? WEEK_DAYS : 30));
    try {
      const res = await this._hass.callWS({
        type: "recorder/statistics_during_period", period: "hour", start_time: start.toISOString(), end_time: new Date().toISOString(),
        statistic_ids: [e.wind_direction, e.wind, e.gust].filter(Boolean), types: ["mean", "max"],
      });
      const hours = new Map();
      for (const [key, id, type] of [["dir", e.wind_direction, "mean"], ["speed", e.wind || e.gust, "mean"], ["gust", e.gust, "max"]]) {
        for (const r of res[id] || []) if (r[type] != null) hours.set(r.start, { ...hours.get(r.start), [key]: r[type] });
      }
      Object.assign(rose, { points: [...hours.values()], fetched: Date.now() });
    } catch (err) {
      console.warn("firehd8-weather-card: statistics fetch failed", err);
      if (!rose.points) rose.failed = true;
    } finally {
      rose.loading = false;
    }
    this._drawRose();
  }

  /** How often the wind comes from each of 16 directions, and how strong; null while loading. */
  _roseData() {
    let points = (this._roses[this._range] || {}).points;
    if (this._range === "day") {
      const data = this._data || {}, dir = data.wind_direction, speed = data[this._config.entities.wind ? "wind" : "gust"] || [];
      points = dir && dir.map((v, i) => ({ dir: v, speed: speed[i], gust: (data.gust || [])[i] }));
    }
    if (!points) return null;
    const unit = this._unit(this._config.entities.wind ? "wind" : "gust"), speeds = points.map((p) => p.speed).filter((v) => v != null);
    const base = ROSE_STEPS[unit] || [5, 10], factor = [1, 2, 4].find((f) => f === 4 || speeds.filter((v) => v >= base[1] * f).length <= speeds.length / 3), steps = base.map((s) => s * factor), rose = { unit, steps, calm: 0, n: 0, ways: COMPASS.map(() => [0, 0, 0]), gust: null };
    for (const { dir, speed, gust } of points) {
      if (gust != null && dir != null && (!rose.gust || gust > rose.gust.v)) rose.gust = { v: gust, dir };
      if (speed == null) continue;
      const calm = speed * (KMH[unit] || 1) < 1; // wind force 0
      if (!calm && dir == null) continue;
      rose.n++;
      if (calm) rose.calm++;
      else rose.ways[Math.round(dir / 22.5) % 16][steps.filter((s) => speed >= s).length]++;
    }
    return rose;
  }

  _drawRose() {
    const el = this._$("#rose");
    if (!el || el.hidden || this._page !== "history") return;
    const t = TEXT[this._lang], large = this._roseLarge, state = this._roses[this._range] || {}, rose = this._roseData(), day = this._range === "day";
    const head = `<div class="chead"><span class="t">${t.rose} · ${t[RANGES[this._range]]}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${large ? "M4 4l16 16M20 4L4 20" : "M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"}"/></svg></div>`;
    const message = !day && state.angle === false ? t.rose_angle : !rose ? (state.failed ? t.nodata : t.loading) : !rose.n ? t.nodata : "";
    if (message) { el.innerHTML = `${large ? "" : head}<div class="plot"><div class="msg">${message}</div></div>${large ? `<div class="rinfo">${head}</div>` : ""}`; return; }
    const share = (n) => (100 * n) / rose.n, percent = (n) => `${this._fmt(share(n), 0)} %`, sums = rose.ways.map((way) => share(way[0] + way[1] + way[2])), most = Math.max(...sums);
    const step = [5, 10, 20, 25].find((s) => most <= 4 * s), rings = Math.max(2, Math.ceil(most / step - 1e-9)), full = rings * step;
    const R = large ? 212 : 133, fs = this._narrow ? (large ? 27 : 20) : large ? 20 : 17, box = R + fs * 1.75;
    const at = (r, a) => `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
    let svg = "";
    for (let k = 0; k < 8; k++) svg += `<path d="M0 0L${at(R, (k * Math.PI) / 4)}" style="stroke:var(--line)"/>`;
    for (let k = 1; k <= rings; k++) svg += `<circle r="${(R * k) / rings}" fill="none" style="stroke:var(--${k === rings ? "dim" : "line"})"/>`;
    rose.ways.forEach((way, i) => {
      const a = (i * Math.PI) / 8 - 0.17, b = a + 0.34;
      let sum = 0, parts = "";
      way.forEach((n, k) => {
        const from = (share(sum) / full) * R, to = (share(sum += n) / full) * R;
        if (n) parts += `<path d="M${at(from, a)}L${at(to, a)}A${to.toFixed(1)} ${to.toFixed(1)} 0 0 1 ${at(to, b)}L${at(from, b)}A${from.toFixed(1)} ${from.toFixed(1)} 0 0 0 ${at(from, a)}Z" style="fill:${ROSE_COLORS[k]};stroke:var(--bg)" stroke-width="1.5"/>`;
      });
      if (sum) svg += `<g><title>${this._compass(i * 22.5)}: ${percent(sum)}</title>${parts}</g>`;
    });
    for (let k = rings; k > 0; k -= 2) { // where the wind is rare
      const free = [0.98, 2.16, 4.12, 5.3].map((a) => [sums[Math.floor(a / (Math.PI / 8))] + sums[Math.ceil(a / (Math.PI / 8)) % 16], a]).sort((a, b) => a[0] - b[0])[0][1], [x, y] = at((R * k) / rings, free).split(" ");
      svg += `<text x="${x}" y="${Number(y) + fs * 0.3}" font-size="${fs - 3}" text-anchor="middle">${k * step} %</text>`;
    }
    svg += [["N", 0, -R - fs * 0.5, "middle"], ["S", 0, R + fs * 1.15, "middle"], [t.east, R + fs * 0.5, fs * 0.36, "start"], ["W", -R - fs * 0.5, fs * 0.36, "end"]]
      .map(([name, x, y, anchor]) => `<text class="way" x="${x}" y="${y}" text-anchor="${anchor}">${name}</text>`).join("");
    const plot = `<div class="plot"><svg viewBox="${-box} ${-box} ${2 * box} ${2 * box}" font-size="${fs}">${svg}</svg></div>`;
    const speeds = [`0–${this._fmt(rose.steps[0], rose.steps[0] % 1 ? 1 : 0)}`, rose.steps.map((s) => this._fmt(s, s % 1 ? 1 : 0)).join("–"), `${t.over} ${this._fmt(rose.steps[1], 0)}`], dot = (k) => `<i style="background:${ROSE_COLORS[k]}"></i>`, unit = esc(rose.unit);
    if (!large) { el.innerHTML = `${head}${plot}<div class="rkey">${speeds.map((s, k) => `<span>${dot(k)}${s}${k === 2 ? ` ${unit}` : ""}</span>`).join("")}</div>`; return; }
    const fact = (label, value, more) => `<p><small>${label}</small><b>${value}</b><span>${more}</span></p>`;
    el.innerHTML = `${plot}<div class="rinfo">${head}${fact(t.rose_dir, most ? this._compass(sums.indexOf(most) * 22.5) : "–", most ? `${this._fmt(most, 0)} %` : "")}
      ${rose.gust ? fact(t.rose_gust, this._compass(rose.gust.dir), `${this._fmt(rose.gust.v, 1)} ${esc(this._unit("gust"))}`) : ""}${fact(t.rose_calm, this._fmt(share(rose.calm), 0), "%")}
      <small>${t.rose_speed}</small>${speeds.map((s, k) => `<div>${dot(k)}${s} ${unit}<b>${percent(rose.ways.reduce((a, way) => a + way[k], 0))}</b></div>`).join("")}</div>`;
  }

  get _sunKey() { return this._config.entities.solar_radiation ? "solar_radiation" : "illuminance"; }

  /** Values of today, from the last 24 hours and the sensor. */
  _sinceMidnight(key) {
    const data = this._data || {}, midnight = new Date().setHours(0, 0, 0, 0), live = this._num(key);
    const list = (data[key] || []).filter((v, i) => v != null && data.start + ((i + 1) / BUCKETS) * DAY > midnight);
    return live != null && list.length ? [...list, live] : list;
  }

  /* ----- hours of sunshine ----- */

  get _hasSunshine() { return this._config.sunshine_hours === true && !!this._config.entities[this._sunKey]; }

  /** Hours of today: the helper, else calculated; null if unknown. */
  get _sunToday() {
    const v = this._num("sunshine"), day = this._suns.day;
    if (v != null) return v * this._sunFactor;
    return day && day.midnight === new Date().setHours(0, 0, 0, 0) && day.today != null ? day.today : null;
  }
  get _sunFactor() { const s = this._state("sunshine"); return { min: 1 / 60, s: 1 / 3600 }[s && s.attributes.unit_of_measurement] || 1; }

  /** Tap on the sunshine today: bars, and with another tap the solar radiation again. */
  _openSunshine() {
    if (this._range === "day") { this._sunBars = true; this._setRange("week"); return; }
    this._sunBars = !this._sunBars;
    this._layoutCharts();
    this._drawCharts();
    this._fetchHistory();
  }

  /** The bars, that of today with the present value. */
  get _sunData() {
    const data = this._suns[this._range];
    if (!data || !data.bars) return data && data.failed ? { n: 1, sunshine: [] } : null;
    if (this._range !== "year" && this._sunToday != null && Date.now() < data.end) data.bars[data.bars.length - 1].v = this._sunToday;
    return { ...data, sunshine: data.bars.map((b) => b.v) };
  }

  /**
   * Sunshine is light clearly above that of a cloudy sky at this height of the sun, as for the background. Home Assistant keeps
   * values of 5 minutes for some days; for older hours it is estimated from the hourly mean.
   */
  async _fetchSun(range) {
    const old = this._suns[range], suns = this._suns, e = this._config.entities, now = Date.now(), { latitude, longitude } = (this._hass && this._hass.config) || {};
    const wait = { day: 4, week: 10, month: 30, year: 60 }[range] * 60000 || HOUR, d = new Date(new Date().setHours(0, 0, 0, 0)), midnight = d.getTime(), y = d.getFullYear(), m = d.getMonth();
    if (!this._hass || (old && (old.loading || (old.midnight === midnight && now - old.fetched < wait)))) return;
    const [own, ofMonth] = /^\d{4}-\d\d?$/.test(range) ? range.split("-").map(Number) : []; // such as "2026-11", for the review
    const placed = latitude != null && longitude != null, days = own ? new Date(own, ofMonth, 0).getDate() : range === "week" ? WEEK_DAYS : 30, day = range === "day", source = e[this._sunKey], unit = this._unit(this._sunKey).toLowerCase();
    const factor = this._sunKey === "solar_radiation" ? 1 : (unit === "klx" ? 1000 : 1) / LUX, at = (r) => (typeof r.start === "number" ? r.start : Date.parse(r.start));
    const start = day ? now - DAY : (own ? new Date(own, ofMonth - 1, 1) : range === "year" ? new Date(y, m - 11, 1) : new Date(y, m, d.getDate() + 1 - days)).getTime();
    const end = day ? now : (own ? new Date(own, ofMonth, 1) : range === "year" ? new Date(y, m + 1, 1) : new Date(y, m, d.getDate() + 1)).getTime();
    suns[range] = { ...old, loading: true };
    const ask = async (period, from, id, types) => ((await this._hass.callWS({ type: "recorder/statistics_during_period", period,
      start_time: new Date(from).toISOString(), end_time: new Date(Math.min(end, now)).toISOString(), statistic_ids: [id], types })) || {})[id] || [];
    try {
      const [fine, hours, helped] = await Promise.all([placed && end > now - 11 * DAY ? ask("5minute", Math.max(start, now - 11 * DAY), source, ["mean"]) : [],
        placed && !day ? ask("hour", start, source, ["mean"]) : [], !day && e.sunshine ? ask("day", start, e.sunshine, ["max", "change"]) : []]);
      const known = new Set(), parts = [], spans = [];
      let sunny = false;
      for (const r of fine) {
        if (r.mean == null) continue;
        const t = at(r), height = sunHeight(t + 150000, latitude, longitude), last = spans[spans.length - 1];
        sunny = height >= 3 && r.mean * factor >= clearSky(height) * (sunny ? 0.45 : 0.6);
        known.add(Math.floor(t / HOUR));
        parts.push([t, sunny ? 1 / 12 : 0]);
        if (sunny && last && t - last[1] < 1000) last[1] = t + 300000;
        else if (sunny) spans.push([t, t + 300000]);
      }
      for (const r of hours) {
        const t = at(r), height = sunHeight(t + HOUR / 2, latitude, longitude);
        // An overcast sky still has about 30 % of the light. Half of the hour at 55 %, near the limits above, so that both count alike
        if (r.mean != null && !known.has(Math.floor(t / HOUR))) parts.push([t, height < 3 ? 0 : Math.min(1, Math.max(0, ((r.mean * factor) / clearSky(height) - 0.3) / 0.5))]);
      }
      const data = { start, end, midnight, fetched: now, spans }, perDay = new Map();
      const today = parts.filter(([t]) => t >= midnight);
      data.today = today.length ? today.reduce((a, [, v]) => a + v, 0) : null;
      if (!day) {
        for (const [t, v] of parts) { const key = new Date(t).setHours(0, 0, 0, 0); perDay.set(key, (perDay.get(key) || 0) + v); }
        for (const r of helped) { const v = r.max != null ? r.max : r.change; if (v != null) perDay.set(new Date(at(r)).setHours(0, 0, 0, 0), v * this._sunFactor); } // the helper is more exact
        data.n = Math.round((end - start) / DAY);
        data.bars = Array.from({ length: range === "year" ? 12 : days }, (_, i) => {
          const s = new Date(start), next = (k) => (range === "year" ? new Date(s.getFullYear(), s.getMonth() + k, 1) : new Date(s.getFullYear(), s.getMonth(), s.getDate() + k)).getTime();
          const list = [...perDay].filter(([t]) => t >= next(i) && t < next(i + 1));
          return { t: next(i), end: next(i + 1), v: list.length ? list.reduce((a, [, v]) => a + v, 0) : null };
        });
      }
      suns[range] = data;
    } catch (err) {
      console.warn("firehd8-weather-card: statistics fetch failed", err);
      suns[range] = { ...old, loading: false, failed: true, fetched: 0 };
    }
    this._drawCharts();
  }

  /* ----- review: months and years ----- */

  /** All days since the station exists, from the daily long-term statistics: Map of midnight: { lo, hi, mean, gust, rain, bolts }. */
  async _fetchReview() {
    const old = this._review, config = this._config, e = config.entities, midnight = new Date().setHours(0, 0, 0, 0);
    if (!this._hass || (old && (old.loading || (old.midnight === midnight && Date.now() - old.fetched < HOUR)))) return;
    const ids = { temperature: e.temperature, gust: e.gust || e.wind, total: e.rain_total, rain: e.rain, bolts: e.lightning_count };
    this._review = { ...old, loading: true };
    try {
      const res = (await this._hass.callWS({ type: "recorder/statistics_during_period", period: "day", start_time: new Date(2000, 0, 1).toISOString(), end_time: new Date().toISOString(),
        statistic_ids: Object.values(ids).filter(Boolean), types: ["min", "max", "mean", "change"] })) || {};
      const days = new Map(), total = (res[ids.total] || []).some((r) => r.change != null);
      const add = (id, values) => { for (const r of res[id] || []) {
        const t = new Date(typeof r.start === "number" ? r.start : Date.parse(r.start)).setHours(0, 0, 0, 0), found = Object.entries(values(r)).filter(([, v]) => v != null);
        if (found.length) days.set(t, { ...days.get(t), ...Object.fromEntries(found) });
      } };
      add(ids.temperature, (r) => ({ lo: r.min, hi: r.max, mean: r.mean }));
      add(ids.gust, (r) => ({ gust: r.max }));
      add(total ? ids.total : ids.rain, (r) => ({ rain: total || r.max == null ? r.change : r.max }));
      add(ids.bolts, (r) => ({ bolts: r.change != null ? r.change : r.max }));
      if (config === this._config) this._review = { midnight, fetched: Date.now(), days, first: days.size ? Math.min(...days.keys()) : null };
    } catch (err) {
      console.warn("firehd8-weather-card: statistics fetch failed", err);
      if (config === this._config) this._review = { ...old, loading: false, failed: true, fetched: 0 };
    }
    this._drawReview();
  }

  /** What is open; at first the present year. */
  get _reviewOf() { return this._reviewed || { year: new Date().getFullYear(), month: null }; }

  /** "all" for all years, "all-11" for November of all years, "2026" for a year, "2026-11" for a month. */
  _openReview(text) {
    const [year, month] = text.split("-").map(Number);
    const before = this._reviewOf;
    this._reviewed = { year: year || null, month: month ? month - 1 : null, from: before.year || before.from };
    if (!year && !month) this._fetchRecords(); // they are shown above the years
    if ((this._suns[text] || {}).failed) delete this._suns[text]; // try again
    this._drawReview();
  }

  /** The days of a month that have values: [{ d: day of the month, t, … }]; today with the present values. */
  _reviewDays(year, month) {
    const { days } = this._review, today = new Date().setHours(0, 0, 0, 0), list = [];
    for (let d = 1, n = new Date(year, month + 1, 0).getDate(); d <= n; d++) {
      const t = new Date(year, month, d).getTime(), row = { ...days.get(t) };
      if (t === today) {
        const best = (f, ...all) => { const known = all.filter((v) => v != null); return known.length ? f(...known) : undefined; }, e = this._config.entities;
        if (e.temperature) { row.lo = best(Math.min, row.lo, this._num("temperature_min"), this._num("temperature")); row.hi = best(Math.max, row.hi, this._num("temperature_max"), this._num("temperature")); }
        if (e.rain && this._num("rain") != null) row.rain = this._num("rain");
        if (e.lightning_count && this._bolts.loaded) row.bolts = Math.max(row.bolts || 0, this._stormToday().count || 0);
        const gust = this._num(e.gust ? "gust" : "wind"); if (gust != null) row.gust = best(Math.max, row.gust, gust);
      }
      if (Object.values(row).some((v) => v != null)) list.push({ d, t, ...row });
    }
    return list;
  }

  /** Mean temperature of a day. */
  _dayMean(x) { return x.mean != null ? x.mean : x.lo != null && x.hi != null ? (x.lo + x.hi) / 2 : null; }

  /** Everything the review tells about a month; null without values. */
  _monthReview(year, month) {
    const days = this._reviewDays(year, month), inch = (this._unit("rain") || this._unit("rain_total")).startsWith("in"), wet = inch ? 0.004 : 0.095; // 0.1 mm
    if (!days.length) return null;
    const fahrenheit = this._unit("temperature").includes("F"), celsius = (v) => (fahrenheit ? ((v - 32) * 5) / 9 : v), count = (key, ok) => days.filter((x) => x[key] != null && ok(celsius(x[key]))).length;
    const best = (key, sign = 1) => days.reduce((a, x) => (x[key] != null && (!a || sign * x[key] > sign * a[key]) ? x : a), null), sum = (list) => list.reduce((a, v) => a + v, 0);
    const means = days.map((x) => this._dayMean(x)).filter((v) => v != null), rain = days.filter((x) => x.rain != null), bolts = days.filter((x) => x.bolts >= 1);
    let dry = 0, run = 0, last = 0;
    for (const x of days) { run = x.rain == null || x.rain >= wet ? 0 : x.d === last + 1 ? run + 1 : 1; last = x.d; dry = Math.max(dry, run); }
    return { days, mean: means.length ? sum(means) / means.length : null, hi: best("hi"), lo: best("lo", -1), gust: best("gust"), frost: count("lo", (v) => v < 0), ice: count("hi", (v) => v < 0), summer: count("hi", (v) => v >= 25), hot: count("hi", (v) => v >= 30), tropic: count("lo", (v) => v >= 20),
      rain: rain.length ? sum(rain.map((x) => x.rain)) : null, wetDays: rain.filter((x) => x.rain >= wet).length, wettest: rain.some((x) => x.rain >= wet) ? best("rain") : null, dry, storms: bolts.length, bolts: Math.round(sum(bolts.map((x) => x.bolts))) };
  }

  /** The same for a whole year. Years that are over do not change any more. */
  _yearReview(year) {
    const known = this._review.years || (this._review.years = {}), over = year < new Date().getFullYear();
    if (over && year in known) return known[year];
    const months = Array.from({ length: 12 }, (_, m) => this._monthReview(year, m)).filter(Boolean), sum = (list) => list.reduce((a, v) => a + v, 0);
    const best = (key, sign = 1) => months.reduce((a, m) => (m[key] && (!a || sign * m[key][key] > sign * a[key]) ? m[key] : a), null), wet = months.filter((m) => m.rain != null);
    const means = months.flatMap((m) => m.days.map((x) => this._dayMean(x))).filter((v) => v != null);
    return (known[year] = !months.length ? null : { mean: means.length ? sum(means) / means.length : null, hi: best("hi"), lo: best("lo", -1), gust: best("gust"), frost: sum(months.map((m) => m.frost)), summer: sum(months.map((m) => m.summer)),
      rain: wet.length ? sum(wet.map((m) => m.rain)) : null, wetDays: sum(wet.map((m) => m.wetDays)) });
  }

  /** Compared with the same days of the year before: { degrees, rain }, each null if too few days are known. */
  _yearBefore(year, month) {
    const now = this._reviewDays(year, month), then = new Map(this._reviewDays(year - 1, month).map((x) => [x.d, x]));
    const difference = (value, whole) => {
      const known = now.filter((x) => value(x) != null), both = known.filter((x) => then.has(x.d) && value(then.get(x.d)) != null);
      if (both.length < 5 || both.length < 0.8 * known.length) return null;
      return both.reduce((a, x) => a + value(x) - value(then.get(x.d)), 0) / (whole ? 1 : both.length);
    };
    return { degrees: difference((x) => this._dayMean(x), false), rain: difference((x) => x.rain, true) };
  }

  /** Whether the review can be seen; the review card shows nothing else. */
  get _reviewOpen() { return this._page === "history"; }

  _drawReview() {
    const el = this._$(".reviewbox");
    if (!el || el.hidden || !this._reviewOpen || !this._hass) return;
    const t = TEXT[this._lang], data = this._review, message = (text) => { el._html = ""; el.innerHTML = `<p>${text}</p>`; };
    if (!data || !data.days) return message(data && data.failed ? t.nodata : t.loading);
    if (!data.days.size) return message(t.rv_none);
    const { year, month } = this._reviewOf;
    if (year == null && month != null) this._drawSame(el, month);
    else if (year == null) this._drawYears(el);
    else if (month == null) this._drawYear(el, year); else this._drawMonth(el, year, month);
  }

  /** Draws only what has changed, so that a touched day stays marked and no tap gets lost. */
  _fillReview(el, html) {
    const size = () => `${el.clientWidth}x${el.clientHeight}`;
    if (el._html === html && el._drawnAt === size()) return false;
    el._html = html;
    el.innerHTML = html;
    el._drawnAt = size(); // filling it can change its height
    return true;
  }

  /** Heading with arrows; there is no arrow where there are no values. */
  _reviewHead(title, before, after, more) {
    const arrow = (to, sign) => `<b class="turn${to ? "" : " off"}"${to ? ` data-review="${to}" role="button"` : ""}>${sign}</b>`;
    return `<div class="reviewhead${more.includes("data-review") ? "" : " top"}">${arrow(before, "‹")}<strong>${esc(title)}</strong>${arrow(after, "›")}${more}</div>`;
  }

  /** All years, above them the records. */
  _drawYears(el) {
    const t = TEXT[this._lang], first = new Date(this._review.first), rows = [];
    for (let year = new Date().getFullYear(); year >= first.getFullYear(); year--) { const m = this._yearReview(year); if (m) rows.push({ id: String(year), name: String(year), m }); }
    const facts = !this._records || !this._records.best ? [] : RECORDS.map((record) => {
      const { more, r, fresh } = this._recordOf(record), d = r && new Date(r.t), name = { warmest: "rv_high", coldest: "rv_low", strongest: "rv_gust", wettest: "rv_wettest" }[record[0]] || record[0];
      if (!r) return "";
      const day = r.t >= this._records.midnight ? t.today : this._date(r.t, { year: true });
      return `<div data-review="${d.getFullYear()}-${d.getMonth() + 1}" role="button"><span>${t[name]}</span><b>${this._fmt(r.v, 1)}</b><i>${esc(this._unit(more))}</i><small>${day}${fresh ? `<em>${t.new}</em>` : ""}</small></div>`;
    }).filter(Boolean);
    const since = `${t.since} ${first.toLocaleDateString(this._lang, { month: "short", year: "numeric" })}`, strip = facts.length ? `<div class="reviewfacts best6" style="grid-template-columns:repeat(${this._narrow ? Math.min(3, facts.length) : facts.length}, minmax(0, 1fr))">${facts.join("")}</div>` : "";
    this._fillReview(el, `${this._reviewHead(t.rv_all, "", "", `<span class="note">${since} · ${t.rv_open_year}</span>`)}${strip}${this._reviewLines(rows, "yearlist")}`);
  }

  /** The same month in all years, the newest first: [{ id, name, m }]. */
  _sameMonth(month) {
    const rows = [], first = new Date(this._review.first).getFullYear();
    for (let year = new Date().getFullYear(); year >= first; year--) { const m = this._monthReview(year, month); if (m) rows.push({ id: `${year}-${month + 1}`, name: String(year), m }); }
    return rows;
  }

  /** A month compared with the same month of the other years. From three complete ones on also with their average. */
  _drawSame(el, month) {
    const t = TEXT[this._lang], rows = this._sameMonth(month), name = new Date(2000, month, 1).toLocaleDateString(this._lang, { month: "long" }), { from } = this._reviewOf, back = rows.find((x) => x.name === String(from)) || rows[0];
    const whole = rows.filter(({ name: year, m }) => m.days.length >= 0.8 * new Date(Number(year), month + 1, 0).getDate()).map((x) => x.m), mean = (value) => { const list = whole.map(value).filter((v) => v != null); return list.length ? list.reduce((a, v) => a + v, 0) / list.length : null; };
    const hi = mean((m) => m.hi && m.hi.hi), lo = mean((m) => m.lo && m.lo.lo), rain = mean((m) => m.rain);
    const average = whole.length < 3 ? null : { mean: mean((m) => m.mean), hi: hi == null ? null : { hi }, lo: lo == null ? null : { lo }, gust: null, frost: Math.round(mean((m) => m.frost)), summer: Math.round(mean((m) => m.summer)), rain, wetDays: Math.round(mean((m) => (m.rain == null ? null : m.wetDays))) };
    const pill = back ? `<b class="pill" data-review="${back.id}" role="button"><span>${esc(name)} ${back.name}</span></b>` : "";
    this._fillReview(el, this._reviewHead(name, `all-${month || 12}`, `all-${((month + 1) % 12) + 1}`, `${pill}<span class="note">${rows.length ? t.rv_open_same : ""}</span>`)
      + (rows.length ? this._reviewLines(rows, "yearlist", average) : `<p>${t.nodata}</p>`));
  }

  _drawYear(el, year) {
    const t = TEXT[this._lang], first = new Date(this._review.first).getFullYear(), last = new Date().getFullYear();
    const rows = Array.from({ length: 12 }, (_, i) => ({ id: `${year}-${i + 1}`, name: new Date(year, i, 1).toLocaleDateString(this._lang, { month: "short" }), m: this._monthReview(year, i) }));
    this._fillReview(el, this._reviewHead(String(year), year > first ? String(year - 1) : "", year < last ? String(year + 1) : "", `<b class="pill" data-review="all" role="button"><span>${t.rv_all}</span></b><span class="note">${t.rv_open}</span>`) + this._reviewLines(rows));
  }

  /** A line for each month or year, below a heading: [{ id: what a tap opens, name, m: its values or null }]. With average: compared with it, and it is the last line. */
  _reviewLines(rows, list = "", average = null) {
    const t = TEXT[this._lang], e = this._config.entities, known = rows.map((x) => x.m).filter(Boolean), compared = average != null && average.mean != null;
    const off = (m) => {
      if (!compared || m === average || m.mean == null) return compared ? "<span></span>" : "";
      const d = Math.round((m.mean - average.mean) * 10) / 10 || 0;
      return `<span class="num">${d > 0 ? "+" : ""}${this._fmt(d, 1)}°</span>`;
    };
    const warm = !!e.temperature, wet = !!(e.rain || e.rain_total), windy = !!(e.gust || e.wind), all = known.flatMap((m) => [m.lo && m.lo.lo, m.hi && m.hi.hi]).filter((v) => v != null), low = Math.min(...all) - 1, high = Math.max(...all) + 1, most = Math.max(...known.map((m) => m.rain || 0), 1e-9);
    const zero = this._unit("temperature").includes("F"), color = (v) => reviewColor(zero ? ((v - 32) * 5) / 9 : v), at = (v) => (((v - low) / (high - low)) * 100).toFixed(1), unit = (key) => `<small>${esc(this._unit(key))}</small>`;
    const summer = !this._narrow && warm, number = (v, more = "") => `<span class="num${v == null || v === 0 ? " none" : ""}">${v == null || v === 0 ? "–" : v + more}</span>`;
    const columns = `4.6em ${warm ? "minmax(0, 1fr) 7.5em" : ""} ${compared ? (this._narrow ? "4.8em" : "6em") : ""} ${summer ? "8em 9.5em" : ""} ${wet ? (warm ? (this._narrow ? "8em" : "13em") : "minmax(0, 1fr)") : ""} ${windy && !this._narrow ? "8.5em" : ""}`;
    const head = ["", ...(warm ? [compared && this._narrow ? `${t.rv_low} – ${t.rv_high}` : t.rv_range, t.rv_mean] : []), ...(compared ? ["± Ø"] : []), ...(summer ? [t.rv_frost, t.rv_summer] : []), ...(wet ? [this._narrow ? t.rain_sum : t.rv_rain] : []), ...(windy && !this._narrow ? [t.gust] : [])];
    return `<div class="yearline yearhead" style="grid-template-columns:${columns}">${head.map((text, i) => `<span class="${i > (warm ? 1 : 0) ? "num" : ""}">${text}</span>`).join("")}</div>`
      + (list && `<div class="${list}">`) + [...rows, ...(average ? [{ name: "Ø", m: average }] : [])].map(({ id, name, m }) => {
        const range = m && m.lo && m.hi ? `<span class="span"><i style="left:${at(m.lo.lo)}%;right:${(100 - at(m.hi.hi)).toFixed(1)}%;background:linear-gradient(90deg,${color(m.lo.lo)},${color(m.mean)},${color(m.hi.hi)})"></i><b style="left:${at(m.mean)}%"></b></span>` : "<span></span>";
        const rain = m && m.rain != null ? `<span class="num rained"><i style="width:${((m.rain / most) * 100).toFixed(1)}%"></i>${this._fmt(m.rain, 0)}<small>${esc(this._unit("rain") || this._unit("rain_total") || "mm")}${this._narrow ? "" : ` · ${m.wetDays}`}</small></span>` : number(null);
        return `<div class="yearline${m && m === average ? " average" : ""}"${m && id ? ` data-review="${id}" role="button"` : ""} style="grid-template-columns:${columns}"><span class="${m ? "" : "none"}">${name}</span>${warm ? range + (m && m.mean != null ? `<span class="num">${this._fmt(m.mean, 1)}${unit("temperature")}</span>` : number(null)) + (m ? off(m) : compared ? "<span></span>" : "") : ""}${summer ? number(m && m.frost) + number(m && m.summer) : ""}${wet ? rain : ""}${windy && !this._narrow ? (m && m.gust ? `<span class="num">${this._fmt(m.gust.gust, 0)}${unit(e.gust ? "gust" : "wind")}</span>` : number(null)) : ""}</div>`;
      }).join("") + (list && "</div>");
  }

  _drawMonth(el, year, month) {
    const t = TEXT[this._lang], e = this._config.entities, m = this._monthReview(year, month), key = (d) => `${d.getFullYear()}-${d.getMonth() + 1}`, start = new Date(year, month, 1), next = new Date(year, month + 1, 1), before = new Date(year, month - 1, 1);
    const rainUnit = this._unit("rain") || this._unit("rain_total") || "mm", inch = rainUnit.startsWith("in"), many = (words, n) => words[n === 1 ? 0 : 1].replace("#", this._fmt(n, 0)), day = (x) => this._date(x.t);
    const { degrees, rain } = m ? this._yearBefore(year, month) : {}, compared = [];
    if (degrees != null) compared.push(Math.abs(degrees) < 0.05 ? t.rv_equal : (degrees > 0 ? t.rv_warmer : t.rv_colder).replace("#", `${this._fmt(Math.abs(degrees), 1)}°`));
    if (rain != null && Math.abs(rain) >= (inch ? 0.05 : 0.5)) compared.push((rain > 0 ? t.rv_more : t.rv_less).replace("#", `${this._fmt(Math.abs(rain), inch ? 1 : 0)} ${rainUnit}`));
    const from = m && m.days[0].d > 1 && m.days[0].t === this._review.first ? `${t.rv_from} ${day(m.days[0])}` : "", note = compared.length ? `${compared.join(", ")} ${t.rv_than} ${year - 1}` : from;
    const first = new Date(this._review.first), head = this._reviewHead(start.toLocaleDateString(this._lang, { month: "long", year: "numeric" }), start > first ? key(before) : "", next <= new Date() ? key(next) : "", `<b class="pill" data-review="${year}" role="button"><span>${year}</span></b>${this._sameMonth(month).length > 1 ? `<b class="pill" data-review="all-${month + 1}" role="button"><span>${t.rv_same}</span></b>` : ""}<span class="note">${esc(note)}</span>`);
    if (!m) { this._fillReview(el, `${head}<p>${t.nodata}</p>`); return; }
    const sunKey = this._sunKey, place = (this._hass && this._hass.config) || {}, sunId = `${year}-${month + 1}`, suns = (e[sunKey] && place.latitude != null) || e.sunshine ? this._suns[sunId] : null;
    if (e[sunKey] && (place.latitude != null || e.sunshine) && !(this._suns[sunId] || {}).failed) this._fetchSun(sunId); // after a failure only when it is opened again
    const sunny = suns && suns.bars ? suns.bars.filter((b) => b.v != null) : [], sun = sunny.reduce((a, b) => a + b.v, 0), best = sunny.reduce((a, b) => (!a || b.v > a.v ? b : a), null);
    const fact = (more, label, value, unit = "", below = "") => `<div data-more="${more}"><span>${label}</span><b>${value}</b>${unit ? `<i>${esc(unit)}</i>` : ""}<small>${below || "&nbsp;"}</small></div>`, degree = this._unit("temperature"), rains = e.rain ? "rain" : "rain_total", gust = e.gust ? "gust" : "wind";
    const facts = [
      m.hi && fact("temperature", t.rv_high, this._fmt(m.hi.hi, 1), degree, day(m.hi)), m.lo && fact("temperature", t.rv_low, this._fmt(m.lo.lo, 1), degree, day(m.lo)), m.mean != null && fact("temperature", t.rv_mean, this._fmt(m.mean, 1), degree),
      m.frost && fact("temperature", t.rv_frost, m.frost, "", m.ice ? t.rv_ice.replace("#", m.ice) : ""), m.summer && fact("temperature", t.rv_summer, m.summer, "", m.hot ? t.rv_hot.replace("#", m.hot) : ""), m.tropic && fact("temperature", t.rv_tropic, m.tropic),
      m.rain != null && fact(rains, t.rain_sum, this._fmt(m.rain, 1), rainUnit, many(t.rv_wet, m.wetDays)), m.wettest && fact(rains, t.rv_wettest, this._fmt(m.wettest.rain, 1), rainUnit, day(m.wettest)), m.rain != null && m.dry && fact(rains, t.rv_dry, m.dry, many(t.rv_days, m.dry).replace(/^\S+ /, ""), m.dry > 1 ? t.rv_row : ""),
      m.gust && fact(gust, t.rv_gust, this._fmt(m.gust.gust, 0), this._unit(gust), day(m.gust)), sunny.length && fact(sunKey, t.rv_sun, this._fmt(sun, 0), "h", best.v >= 0.5 ? `${day(best)}: ${this._fmt(best.v, 1)} h` : ""), m.storms && fact("lightning_count", t.rv_storm, m.storms, "", many(t.rv_strikes, m.bolts)),
    ].filter(Boolean);
    const perRow = this._narrow ? 3 : facts.length > 7 ? Math.ceil(facts.length / 2) : facts.length;
    const html = `${head}<div class="reviewfacts" style="grid-template-columns:repeat(${perRow}, minmax(0, 1fr))">${facts.join("")}</div><div class="stormhead"><span>${m.hi && m.rain != null ? t.rv_chart : ""}</span><span></span></div><div class="reviewplot"></div>`;
    if (!this._fillReview(el, `${html}<!--${esc(JSON.stringify(m.days))}-->`)) return;
    const plot = el.querySelector(".reviewplot");
    this._drawMonthChart(plot, el.querySelector(".stormhead").lastElementChild, m, next, rainUnit);
  }

  /** For each day a bar from the lowest to the highest temperature, below it the rain. */
  _drawMonthChart(plot, note, m, next, rainUnit) {
    const W = plot.clientWidth, H = plot.clientHeight, em = this._size || 10, small = 1.4 * em, count = new Date(next.getTime() - DAY / 2).getDate(), warm = m.days.filter((x) => x.lo != null && x.hi != null), wet = m.rain != null;
    if (!W || H < 40 || (!warm.length && !wet)) return;
    const fahrenheit = this._unit("temperature").includes("F"), step = fahrenheit ? 10 : 5, left = warm.length ? 3.8 * em : 0, slot = (W - left) / count, x = (d) => left + (d - 0.5) * slot, base = H - 2.4 * em;
    const high = warm.length ? Math.ceil((m.hi.hi + 0.5) / step) * step : 0, low = warm.length ? Math.floor((m.lo.lo - 0.5) / step) * step : 0, bottom = wet ? 0.66 * base : base - 0.6 * em, y = (v) => 0.7 * em + ((high - v) / (high - low)) * (bottom - 0.7 * em), color = (v) => reviewColor(fahrenheit ? ((v - 32) * 5) / 9 : v);
    const most = Math.max(...m.days.map((d) => d.rain || 0), rainUnit.startsWith("in") ? 0.08 : 2), room = warm.length ? base - bottom - 1.2 * em : base - em, wide = Math.min(1.3 * em, 0.55 * slot), lines = [], gap = (high - low) / step > 6 ? 2 * step : step;
    if (warm.length) for (let v = Math.ceil(low / gap) * gap; v <= high; v += gap) lines.push(`<line x1="${left}" x2="${W}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--${v === (fahrenheit ? 32 : 0) ? "dim" : "line"})"/><text x="${left - 0.7 * em}" y="${y(v) + 0.5 * em}" text-anchor="end" font-size="${small}">${this._fmt(v, 0)}°</text>`);
    const stops = Array.from({ length: 9 }, (_, i) => `<stop offset="${i / 8}" stop-color="${color(high - ((high - low) * i) / 8)}"/>`).join("");
    plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="reviewheat" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${warm.length ? y(high) : 0}" y2="${warm.length ? y(low) : 1}">${stops}</linearGradient></defs>${lines.join("")}<rect class="picked" width="${slot}" y="0" height="${base}" style="fill:var(--fg)" opacity=".1" visibility="hidden"/>
      ${warm.map((d) => `<rect class="heat" x="${x(d.d) - wide / 2}" width="${wide}" y="${y(d.hi)}" height="${Math.max(wide, y(d.lo) - y(d.hi))}" rx="${wide / 2}" fill="url(#reviewheat)"/>`).join("")}
      ${m.days.filter((d) => d.rain > 0).map((d) => { const h = Math.max(2, (d.rain / most) * room); return `<rect class="wetday" x="${x(d.d) - 0.36 * slot}" width="${0.72 * slot}" y="${base - h}" height="${h}" rx="2" style="fill:var(--blue)" opacity=".8"/>`; }).join("")}
      <line x1="${left}" x2="${W}" y1="${base}" y2="${base}" style="stroke:var(--dim)"/>${Array.from({ length: count }, (_, i) => i + 1).filter((d) => d === 1 || (d % 5 === 0 && d < 31)).map((d) => `<text x="${Math.min(x(d), W - 0.85 * em)}" y="${H - 0.6 * em}" text-anchor="middle" font-size="${small}">${d}</text>`).join("")}</svg>`;
    const picked = plot.querySelector(".picked"), pick = (ev) => {
      const box = plot.getBoundingClientRect(), d = Math.floor((((ev.clientX - box.left) / box.width) * W - left) / slot) + 1, found = m.days.find((v) => v.d === d);
      picked.setAttribute("visibility", found ? "visible" : "hidden"); picked.setAttribute("x", x(d) - slot / 2);
      note.textContent = !found ? "" : `${this._date(found.t)}: ${[found.lo != null && found.hi != null ? `${this._fmt(found.lo, 1)}° / ${this._fmt(found.hi, 1)}°` : "", found.rain != null ? `${this._fmt(found.rain, 1)} ${rainUnit}` : ""].filter(Boolean).join(", ")}`;
      note.previousElementSibling.hidden = this._narrow && !!found;
    };
    plot.onpointermove = plot.onpointerdown = pick;
    plot.onpointerleave = () => { picked.setAttribute("visibility", "hidden"); note.textContent = ""; note.previousElementSibling.hidden = false; };
  }

  /* ----- records ----- */

  /** The best days before today since the station exists and in this year, from the daily long-term statistics. */
  async _fetchRecords() {
    const old = this._records, config = this._config, e = config.entities, midnight = new Date().setHours(0, 0, 0, 0), year = new Date(new Date().getFullYear(), 0, 1).getTime();
    if (!this._hass || (old && (old.loading || (old.midnight === midnight && Date.now() - old.fetched < HOUR)))) return;
    const ids = { temperature: e.temperature, gust: e.gust || e.wind, pressure: e.pressure, total: e.rain_total, rain: e.rain };
    this._records = { ...old, loading: true };
    try {
      const res = (await this._hass.callWS({ type: "recorder/statistics_during_period", period: "day", start_time: new Date(2000, 0, 1).toISOString(), end_time: new Date().toISOString(),
        statistic_ids: Object.values(ids).filter(Boolean), types: ["min", "max", "change"] })) || {};
      const total = (res[ids.total] || []).some((r) => r.change != null), best = {}, next = { midnight, year, fetched: Date.now(), best, first: null };
      for (const [id, key, sign] of RECORDS) {
        const now = (best[id] = { all: null, year: null, today: null, days: 0, daysOfYear: 0 });
        for (const r of res[key === "rain" && total ? ids.total : ids[key]] || []) {
          const t = typeof r.start === "number" ? r.start : Date.parse(r.start), v = key !== "rain" ? r[sign > 0 ? "max" : "min"] : total || r.max == null ? r.change : r.max;
          if (v == null) continue;
          next.first = next.first == null ? t : Math.min(next.first, t);
          if (t >= midnight) { now.today = v; continue; }
          now.days++;
          if (!now.all || sign * (v - now.all.v) > 0) now.all = { v, t };
          if (t < year) continue;
          now.daysOfYear++;
          if (!now.year || sign * (v - now.year.v) > 0) now.year = { v, t };
        }
      }
      if (config === this._config) this._records = next;
    } catch (err) {
      console.warn("firehd8-weather-card: statistics fetch failed", err);
      if (config === this._config) this._records = { ...old, loading: false, failed: true, fetched: 0 };
    }
    this._drawRecords();
    if (this._reviewOf.year == null) this._drawReview();
  }

  /** One of the RECORDS with the values of today: { more: key of its sensor, r: { v, t } or null, fresh: marked as new }; of all days or only of this year. */
  _recordOf([id, key, sign], scope = "all") {
    const e = this._config.entities, best = this._records.best[id], more = key === "gust" && !e.gust ? "wind" : key === "rain" && !e.rain ? "rain_total" : key;
    const live = key === "temperature" ? [this._num(sign > 0 ? "temperature_max" : "temperature_min")] : key === "rain" ? [this._num("rain")] : this._sinceMidnight(more);
    const list = [best.today, ...live].filter((v) => v != null), pick = list.length ? sign * Math.max(...list.map((v) => sign * v)) : null;
    const today = key === "rain" && !(pick >= 0.1) ? null : pick, old = key === "rain" && best[scope] && best[scope].v < 0.1 ? null : best[scope];
    const now = today != null && (!old || sign * (today - old.v) > 0);
    return { more, known: !!best.all || today != null, r: now ? { v: today, t: this._records.midnight } : old, fresh: now && (scope === "all" ? best.days : best.daysOfYear) >= 7 }; // in the first days everything is a record
  }

  _drawRecords() {
    const el = this._$(".best");
    if (!el || el.hidden || this._page !== "history") return;
    const t = TEXT[this._lang], data = this._records;
    if (!data || !data.best) { el.innerHTML = `<p>${data && data.failed ? t.nodata : t.loading}</p>`; return; }
    const { midnight, year, first } = data, both = first != null && first < year;
    const place = ({ more, r, fresh }, date) => {
      if (!r) return "<span>–</span>";
      const day = r.t >= midnight ? `${t.today}${fresh ? `<em>${t.new}</em>` : ""}` : this._date(r.t, { year: date });
      return `<span><b>${this._fmt(r.v, 1)}</b> <i>${esc(this._unit(more))}</i><small>${day}</small></span>`;
    };
    const rows = RECORDS.map((record) => {
      const all = this._recordOf(record);
      return !all.known ? "" : `<div data-more="${all.more}"><strong>${t[record[0]]}</strong>${place(all, true)}${both ? place(this._recordOf(record, "year"), false) : ""}</div>`;
    }).join("");
    const since = first == null ? "" : `${t.since} ${new Date(first).toLocaleDateString(this._lang, { month: "short", year: "numeric" })}`;
    el.innerHTML = rows ? `<div><strong></strong><span>${since}</span>${both ? `<span>${t.this_year}</span>` : ""}</div>${rows}` : `<p>${t.nodata}</p>`;
  }

  /** Values of the subpages that no sensor has: calculated from the last 24 hours. */
  _updateFacts() {
    const data = this._data || {}, unit = (key) => this._unit(key);
    const change = (ago) => {
      const list = data.pressure || [], now = this._num("pressure"), then = list.slice(Math.max(0, BUCKETS - 1 - ago), BUCKETS - ago + 1).find((v) => v != null);
      return now == null || then == null ? null : now - then;
    };
    const today = this._sinceMidnight(this._sunKey);
    const forecast = this._barometer, shown = forecast ? forecast.change(3) : null;
    const gusts = ((this._shown || {}).gust || []).filter((v) => v != null);
    const facts = { sun_max: today.length ? Math.max(...today) : null, sunshine: this._sunToday, gust_max: gusts.length ? Math.max(...gusts) : null, change3: shown != null ? shown : change(18), change24: change(BUCKETS) };
    this._$$("[data-fact]").forEach((el) => {
      const key = el.dataset.fact, v = facts[key];
      el.textContent = v == null ? "–" : (key.startsWith("change") && Number(v.toFixed(1)) > 0 ? "+" : "") + this._fmt(v, Number(el.dataset.d));
      el.classList.toggle("na", v == null);
      el.nextElementSibling.textContent = v == null ? "" : unit(el.nextElementSibling.dataset.factUnit);
    });
  }

  /** Beside the title of a subpage: the sum or the highest and lowest value of the whole period. */
  _summary(c) {
    const t = TEXT[this._lang], data = this._shown || {}, list = (key) => (data[key] || []).filter((v) => v != null);
    const item = (label, v, key, more = "") => `<span class="s"><small>${label}</small> ${this._fmt(v, c.digits)} <small>${key ? esc(this._unit(key)) : ""}${more}</small></span>`; // two values: the unit only once
    if (c.id === "sunshine") {
      const known = this._dataOf(this._$(`[data-chart="sunshine"]`)), values = known ? known.sunshine.filter((v) => v != null) : [];
      return values.length ? item(t.sum, values.reduce((a, v) => a + v, 0), "sunshine") : "";
    }
    if (c.id === "rain") {
      const bars = (data.bars || []).filter((b) => b.v != null), wet = bars.filter((b) => b.v >= 0.1).length;
      return bars.length ? item(t.sum, bars.reduce((a, b) => a + b.v, 0), "rain", ["week", "month"].includes(this._range) ? ` · ${wet} ${t.rain_days[wet === 1 ? 0 : 1]}` : "") : "";
    }
    const series = this._seriesOf(c), long = this._isLong && c.long, unit = series[0].unit || series[0].key;
    const high = list(c.id === "wind" ? (list("gust").length ? "gust" : "wind") : series[0].key), low = list(series[long ? 1 : 0].key);
    if (!high.length || this._banded(c)) return ""; // the strongest gust stands at the top and in the chart
    if (long) return [[high, Math.max], [low, Math.min]].map(([values, pick], i) => `<span class="s"><b style="background:${series[i].color}"></b><small>${t[series[i].label]}</small> ${this._fmt(pick(...values), c.digits)}${i ? ` <small>${esc(this._unit(unit))}</small>` : ""}</span>`).join("");
    return (c.zero || !low.length ? "" : item(t.lowest, Math.min(...low), "")) + item(t.highest, Math.max(...high), unit);
  }

  /** Rain is drawn as bars per hour (option) or, over 7 days, always per day. */
  _barsOf(c) { return !!c.bars && (this._range !== "day" || this._config.rain_bars === true); }

  /**
   * Last 7 calendar days from the hourly long-term statistics of Home Assistant:
   * 168 values per sensor instead of tens of thousands of readings.
   */
  /** Rain of the finished days since the start of the week, month or year plus the rain of today. */
  _rainSum(key) {
    const sums = this._rainSums;
    if (!sums || sums[key] == null || sums.midnight !== new Date().setHours(0, 0, 0, 0)) return null;
    const live = this._num("rain");
    return sums[key] + (live != null ? live : sums.today);
  }

  async _fetchRainSums() {
    const e = this._config.entities, sums = this._rainSums, midnight = new Date().setHours(0, 0, 0, 0);
    if (!this._hass || this._fetchingSums || (sums && sums.midnight === midnight && Date.now() - sums.fetched < 10 * 60000)) return;
    if ((!e.rain_total && !e.rain) || RAIN_SUMS.every((key) => this._state(key))) return; // helpers for all three
    this._fetchingSums = true;
    const d = new Date(midnight);
    const from = {
      rain_week: new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)).getTime(), // Monday
      rain_month: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
      rain_year: new Date(d.getFullYear(), 0, 1).getTime(),
    };
    const next = { midnight, fetched: Date.now(), today: 0 };
    try {
      const res = await this._hass.callWS({
        type: "recorder/statistics_during_period", period: "day",
        start_time: new Date(Math.min(from.rain_week, from.rain_year)).toISOString(), end_time: new Date().toISOString(),
        statistic_ids: [e.rain_total, e.rain].filter(Boolean), types: ["max", "change"],
      });
      // Added up from the total counter, else from the highest daily total of each day
      const total = (res[e.rain_total] || []).some((r) => r.change != null);
      const days = (res[total ? e.rain_total : e.rain] || []).map((r) => ({
        t: typeof r.start === "number" ? r.start : Date.parse(r.start), v: Math.max(0, (total ? r.change : r.max != null ? r.max : r.change) || 0) }));
      for (const key of days.length ? RAIN_SUMS : []) {
        next[key] = days.filter((p) => p.t >= from[key] && p.t < midnight).reduce((a, p) => a + p.v, 0);
      }
      next.today = days.filter((p) => p.t >= midnight).reduce((a, p) => a + p.v, 0);
      this._rainSums = next;
    } catch (err) {
      console.warn("firehd8-weather-card: rain statistics fetch failed", err);
      // Try again in a minute
      this._rainSums = { ...(sums && sums.midnight === midnight ? sums : { midnight }), fetched: Date.now() - 9 * 60000 };
    } finally {
      this._fetchingSums = false;
    }
    this._updateValues();
  }

  async _fetchWeek() {
    if (this._fetchingWeek || !this._hass) return;
    if (this._week && Date.now() - this._week.fetched < 10 * 60000) return;
    this._fetchingWeek = true;
    const e = this._config.entities;
    const midnight = (offset) => { const x = new Date(); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + offset); return x.getTime(); };
    const start = midnight(1 - WEEK_DAYS), end = midnight(1), n = Math.round((end - start) / HOUR);
    const week = { start, end, n, fetched: Date.now() };
    const ids = [e.temperature, e.wind, e.gust, e.pressure, e.rain, e.rain_total, e[this._sunKey]].filter(Boolean);
    try {
      const res = !ids.length ? {} : await this._hass.callWS({
        type: "recorder/statistics_during_period", period: "hour",
        start_time: new Date(start).toISOString(), end_time: new Date().toISOString(),
        statistic_ids: ids,
        types: ["mean", "max", "change"],
      });
      const at = (r) => (typeof r.start === "number" ? r.start : Date.parse(r.start));
      for (const [key, type] of [["temperature", "mean"], ["wind", "mean"], ["gust", "max"], ["pressure", "mean"], [this._sunKey, "mean"]]) {
        const list = Array(n).fill(null);
        for (const r of res[e[key]] || []) {
          const i = Math.floor((at(r) - start) / HOUR);
          if (i >= 0 && i < n && r[type] != null) list[i] = r[type];
        }
        // The running hour has no statistics yet: end the line at the current value (not for wind, a single reading says little)
        const now = Math.floor((Date.now() - start) / HOUR), live = this._num(key);
        if (["temperature", "pressure"].includes(key) && list.some((v) => v != null) && now < n && list[now] == null && live != null) list[now] = live;
        week[key] = list;
      }
      // Rain per day: added up from the total counter, else from the daily total itself
      const total = (res[e.rain_total] || []).some((r) => r.change != null) ? res[e.rain_total] : null;
      const daily = res[e.rain] || [];
      if (total || daily.length) {
        week.bars = Array.from({ length: WEEK_DAYS }, (_, i) => {
          const t = midnight(1 - WEEK_DAYS + i), to = midnight(2 - WEEK_DAYS + i);
          const rows = (total || daily).filter((r) => at(r) >= t && at(r) < to);
          const sum = rows.reduce((a, r) => a + Math.max(0, r.change || 0), 0);
          const known = rows.some((r) => r.change != null || r.max != null);
          let v = known ? Math.max(sum, ...rows.map((r) => (total ? 0 : r.max || 0))) : null;
          if (i === WEEK_DAYS - 1 && this._num("rain") != null) v = this._num("rain"); // today: same as on the main page
          return { t, end: to, v };
        });
        week.rain = week.bars.map((b) => b.v);
      }
      this._week = week;
    } catch (err) {
      console.warn("firehd8-weather-card: statistics fetch failed", err);
      if (!this._week) this._week = { start, end, n, fetched: 0 }; // retry next time
    } finally {
      this._fetchingWeek = false;
    }
    this._drawCharts();
  }

  /** 30 days, or the last 12 calendar months, from the daily long-term statistics: one value per day. */
  async _fetchLong(range) {
    const old = this._long[range], today = new Date().setHours(0, 0, 0, 0);
    if (!this._hass || (old && (old.loading || (old.today === today && Date.now() - old.fetched < 10 * 60000)))) return;
    const e = this._config.entities, d = new Date(today), y = d.getFullYear(), m = d.getMonth();
    const start = (range === "year" ? new Date(y, m - 11, 1) : new Date(y, m, d.getDate() - 29)).getTime();
    const end = (range === "year" ? new Date(y, m + 1, 1) : new Date(y, m, d.getDate() + 1)).getTime();
    const day = (ms) => Math.round((ms - start) / DAY), n = day(end), now = day(today); // rounded: days with a clock change
    const data = { start, end, n, today, fetched: Date.now() };
    const ids = [e.temperature, e.wind, e.gust, e.pressure, e.rain, e.rain_total, e[this._sunKey]].filter(Boolean);
    if (old) old.loading = true;
    try {
      const res = !ids.length ? {} : await this._hass.callWS({
        type: "recorder/statistics_during_period", period: "day",
        start_time: new Date(start).toISOString(), end_time: new Date().toISOString(),
        statistic_ids: ids, types: ["mean", "min", "max", "change"],
      });
      const at = (r) => day(typeof r.start === "number" ? r.start : Date.parse(r.start));
      const list = (rows, value) => {
        const l = Array(n).fill(null);
        for (const r of rows || []) { const i = at(r), v = value(r); if (i >= 0 && i < n && v != null) l[i] = v; }
        return l;
      };
      data.temperature_max = list(res[e.temperature], (r) => r.max);
      data.temperature_min = list(res[e.temperature], (r) => r.min);
      data.wind = list(res[e.wind], (r) => r.mean);
      data.gust = list(res[e.gust], (r) => r.max);
      data.pressure = list(res[e.pressure], (r) => r.mean);
      data[this._sunKey] = list(res[e[this._sunKey]], (r) => r.max);
      // Rain: from the total counter, else from the highest daily total
      const total = (res[e.rain_total] || []).some((r) => r.change != null);
      const rain = list(total ? res[e.rain_total] : res[e.rain], (r) => (total || r.max == null ? (r.change == null ? null : Math.max(0, r.change)) : r.max));
      if (this._num("rain") != null) rain[now] = this._num("rain");
      if (rain.some((v) => v != null)) {
        const bar = (t, to) => {
          const known = rain.slice(day(t), day(to)).filter((v) => v != null);
          return { t, end: to, v: known.length ? known.reduce((a, b) => a + b, 0) : null };
        };
        const s = new Date(start);
        data.bars = range === "year"
          ? Array.from({ length: 12 }, (_, i) => bar(new Date(s.getFullYear(), s.getMonth() + i, 1).getTime(), new Date(s.getFullYear(), s.getMonth() + i + 1, 1).getTime()))
          : Array.from({ length: n }, (_, i) => bar(new Date(s.getFullYear(), s.getMonth(), s.getDate() + i).getTime(), new Date(s.getFullYear(), s.getMonth(), s.getDate() + i + 1).getTime()));
        data.rain = data.bars.map((b) => b.v);
      }
      this._long[range] = data;
    } catch (err) {
      console.warn("firehd8-weather-card: statistics fetch failed", err);
      if (old) old.loading = false;
      else this._long[range] = { ...data, fetched: 0 }; // retry next time
    }
    this._drawCharts();
  }

  async _fetchHistory() {
    if (this._page === "rooms") return this._fetchRooms();
    if (this._page === "history" && this._topic === "sun" && this._hasSunshine) this._fetchSun("day");
    if (this._page === "history" && (this._topic === "records" || (this._topic === "review" && this._reviewOf.year == null && this._reviewOf.month == null))) this._fetchRecords();
    if (this._page === "history" && this._topic === "review") this._fetchReview();
    if (this._page === "history" && this._topic === "lightning" && this._range !== "day") this._fetchStorm(this._range);
    if (this._page !== "history" || this._range === "day" || ["records", "review", "sky", "lightning"].includes(this._topic)) return this._fetchDay();
    if (["sun", "pressure"].includes(this._topic)) this._fetchDay(); // for the values at the top
    if (this._sunBars) this._fetchSun(this._range);
    if (this._topic === "wind" && this._hasRose) this._fetchRose(this._range);
    return this._range === "week" ? this._fetchWeek() : this._fetchLong(this._range);
  }

  async _fetchDay() {
    const full = this._page === "history"; // the other pages need less
    if (this._fetching || !this._hass) return;
    if (this._data && Date.now() - this._data.end < 60000 && (this._data.full || !full)) return;
    this._fetching = true;
    const end = Date.now(), start = end - HOURS * 3600000;
    const series = CHARTS.filter((c) => !c.inside && !c.calc && (full || !(c.week || c.own))).flatMap((c) => (c.own ? this._seriesOf(c) : c.series));
    if (full && this._hasRose) series.push({ key: "wind_direction", agg: "angle" });
    const ids = series.map((s) => this._config.entities[s.key]).filter(Boolean);
    try {
      const res = !ids.length ? {} : await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(),
        entity_ids: ids,
        minimal_response: true, no_attributes: true, significant_changes_only: false,
      });
      const data = { start, end, n: BUCKETS, full };
      for (const s of series) data[s.key] = this._bucket(res[this._config.entities[s.key]] || [], start, end, s.agg);
      data.bars = this._rainHours(res[this._config.entities.rain] || [], start, end);
      this._data = data;
    } catch (e) {
      console.warn("firehd8-weather-card: history fetch failed", e);
      if (!this._data) this._data = { start, end: 0, n: BUCKETS }; // end 0: retry next time
    } finally {
      this._fetching = false;
    }
    this._drawCharts();
    if (this._page === "history" && !this._data.full) this._fetchDay(); // opened while less was fetched
    if (this._page === "main") this._drawCurve();
  }

  /** Rain per clock hour from the daily total, which starts again at 0 at midnight. */
  _rainHours(rows, start, end) {
    const first = new Date(start).setMinutes(0, 0, 0), hours = [];
    for (let t = first; t < end; t += HOUR) hours.push({ t, end: t + HOUR, v: 0 });
    let last = null;
    for (const r of rows) {
      const t = r.lu != null ? r.lu * 1000 : Date.parse(r.last_updated || r.last_changed);
      const v = parseFloat(r.s != null ? r.s : r.state);
      if (!isFinite(v)) continue;
      // Much smaller than before: new day. Slightly smaller: rounding, no rain
      const add = last == null ? 0 : v >= last ? v - last : v <= last / 2 ? v : 0;
      last = v;
      const hour = hours[Math.floor((t - first) / 3600000)];
      if (hour && t >= start) hour.v += add;
    }
    return hours;
  }

  /** Time at the middle of a point of the chart. */
  /** What a chart shows. */
  _dataOf(el) { return el.dataset.chart === "barometer" ? this._barometer.series() : el.dataset.chart === "sunshine" ? this._sunData : this._shown; }
  get _barometer() { return this._$("#forecast firehd8-pressure-forecast"); }

  /** The chart below the forecast. Without a pressure it is not there. */
  _drawBarometer() {
    const el = this._$(`[data-chart="barometer"]`), source = this._barometer;
    if (!el || this._page !== "history") return;
    el.hidden = !source || !source.now;
    if (el.hidden) return;
    this._chartHead(el);
    if (source._config.show_graph) this._drawPlot(el);
  }

  _timeAt(i, s = this._shown) { return s.start + ((i + 0.5) / s.n) * (s.end - s.start); }

  /** The bar at a point of the chart. */
  _rainAt(i, data = this._shown) {
    const t = this._timeAt(i, data);
    return (data.bars || []).find((h) => t >= h.t && t < h.end);
  }

  /** Reduce state changes to fixed buckets; null where the sensor had no value. */
  _bucket(rows, start, end, agg) {
    const step = (end - start) / BUCKETS;
    const lists = Array.from({ length: BUCKETS }, () => []);
    let carry = null;
    for (const r of rows) {
      const t = r.lu != null ? r.lu * 1000 : Date.parse(r.last_updated || r.last_changed);
      const state = r.s != null ? r.s : r.state, n = agg === "angle" ? bearing(state) : parseFloat(state);
      const v = n != null && isFinite(n) ? n : null;
      const i = Math.floor((t - start) / step);
      if (i < 0) carry = v;
      else lists[Math.min(i, BUCKETS - 1)].push(v);
    }
    return lists.map((l) => {
      if (!l.length) return carry; // HA stores changes only: value still valid
      carry = l[l.length - 1];
      const ok = l.filter((v) => v != null);
      if (!ok.length) return null;
      if (agg === "max") return Math.max(...ok);
      if (agg === "angle") return meanBearing(ok);
      if (agg === "last") return ok[ok.length - 1];
      return ok.reduce((a, b) => a + b, 0) / ok.length;
    });
  }

  _chartHead(el) {
    const c = CHARTS.find((x) => x.id === el.dataset.chart), t = TEXT[this._lang];
    const i = el._pick;
    const range = this._range, bars = this._barsOf(c), week = range === "week", data = this._dataOf(el), source = c.inside ? this._barometer : null;
    const name = t[c.id !== "sun" ? c.id : this._isLong ? "per_day_max" : this._sunKey === "illuminance" ? "lux" : "solar"];
    if (source) return this._barometerHead(el, source, data);
    let title = `${c.id === "sunshine" ? t.sun_hours : bars ? { day: t.rate, year: t.per_month }[range] || t.per_day : name} · ${t[RANGES[range]]}`;
    const day = (ms) => this._date(ms, { weekday: true });
    if (i != null && data && this._isLong) {
      const at = this._timeAt(i, data);
      title = range === "month" ? day(at) : bars ? new Date(at).toLocaleDateString(this._lang, { month: "long", year: "numeric" })
        : this._date(at, { weekday: true, year: true });
    } else if (i != null && data && week) {
      const at = this._timeAt(i, data);
      title = bars ? day(at) : `${day(at)} ${this._time(at)}`;
    } else if (i != null && data) {
      const at = new Date(this._timeAt(i));
      title = this._time(at);
      const hour = bars && this._rainAt(i);
      if (hour) title = [0, 1].map((h) => this._time(hour.t + h * 3600000)).join(" – ");
    }
    el.querySelector(".chead").innerHTML = `<span class="t">${title}</span>` + (i == null && this._topic !== "overview" ? this._legend(c) + this._summary(c) : this._seriesOf(c).map((s, k, all) => {
      let v = i != null && data ? (data[s.key] || [])[i] : this._num(s.key);
      if (bars && i != null && data) { const hour = this._rainAt(i, data); v = hour ? hour.v : null; }
      const month = bars && i == null && range === "year"; // the bars are months, so is the value beside them
      if (month) { const hour = ((data || {}).bars || [])[11]; v = hour ? hour.v : null; }
      const key = bars && i == null ? `<small>${month ? t.this_month : t.today}</small> ` : s.label ? `<b style="background:${s.color}"></b><small>${t[s.label]}</small> ` : "";
      const unit = document.createElement("i");
      unit.textContent = s.unit && k < all.length - 1 ? "" : this._unit(s.unit || s.key); // same unit: only once
      return `<span class="s">${key}${v == null ? "–" : this._fmt(v, c.digits)} <small>${unit.innerHTML}</small></span>`;
    }).join(""));
  }

  /** Title, trend and value; while the chart is read, time and value. */
  _barometerHead(el, source, data) {
    const t = TEXT[this._lang], i = data ? el._pick : null, now = source.now, v = i == null ? now.v : data.sealevel[i], hours = source._hours("history_hours", 24), long = hours > 24; // data: null while it is loading
    const title = i == null ? `${t.pressure} · ${hours} h` : `${long ? `${this._date(this._timeAt(i, data), { weekday: true })} ` : ""}${this._time(new Date(this._timeAt(i, data)))}`;
    const trend = i == null && now.trend ? `<span class="s"><small>${trendArrow(now.trend.label)}${now.trend.delta > 0 ? "+" : ""}${this._fmt(now.trend.delta, 1)} in ${now.hours} h</small></span>` : "";
    el.querySelector(".chead").innerHTML = `<span class="t">${title}</span>${trend}<span class="s">${v == null ? "–" : this._fmt(v, 1)} <small>hPa</small></span>`;
  }

  /** Names of the lines on a subpage, where the summary takes the place of the values. */
  _legend(c) {
    return this._isLong && c.long ? "" : this._seriesOf(c).filter((s) => s.label).map((s) => `<span class="s"><b style="background:${s.color}"></b><small>${TEXT[this._lang][s.label]}</small></span>`).join("")
      + (this._banded(c) && this._shown && this._gusty(this._shown).includes(true) ? `<span class="s"><b style="background:${ORANGE}"></b><small>${TEXT[this._lang].gusty}</small></span>` : "");
  }

  /** The names of the subpages: closer together if they do not fit, or else scrolled sideways. That depends on their number, the language and the font of the device. */
  _fitTopics() {
    const el = this._$(".topics"), room = el ? el.parentElement.clientWidth : 0;
    if (!room) return;
    const key = `${room} ${getComputedStyle(el).fontFamily} ${el.textContent}`, same = el._for === key;
    if (!same) {
      const left = el.scrollLeft, wide = () => el.scrollWidth > el.clientWidth + 1;
      el._for = key;
      el.classList.remove("tight", "more");
      if (wide()) el.classList.add("tight"); // closer together, if that is enough
      if (wide()) { el.classList.remove("tight"); el.classList.add("more"); }
      el.scrollLeft = left;
    }
    if (el.classList.contains("more") && (!same || el._at !== this._topic)) {
      // The open subpage into the middle. Only when it changes, so that it does not work against the finger
      const open = el.querySelector(".active"), box = el.getBoundingClientRect(), b = open && open.getBoundingClientRect(), scale = box.width / el.offsetWidth || 1;
      if (b) el.scrollTo({ left: el.scrollLeft + (b.left + b.width / 2 - box.left - box.width / 2) / scale, behavior: same && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
    }
    el._at = this._topic;
    this._fadeTopics();
  }

  /** Fades out the ends of the row behind which there are more names. */
  _fadeTopics() {
    const el = this._$(".topics"), left = el.scrollLeft;
    el.classList.toggle("before", left > 2);
    el.classList.toggle("after", left < el.scrollWidth - el.clientWidth - 2);
  }

  _drawCharts() {
    this._fitTopics();
    if (this._page !== "history" || !this._builtLang) return;
    // Today is not over, and the statistics are up to an hour behind
    const long = this._isLong && this._shown;
    if (long && long.temperature_max) {
      const i = Math.round((long.today - long.start) / DAY);
      for (const [key, pick] of [["temperature_max", Math.max], ["temperature_min", Math.min]]) {
        const v = this._num(key), list = long[key];
        if (v != null) list[i] = list[i] == null ? v : pick(list[i], v);
      }
    }
    this._updateFacts();
    this._drawRecords();
    this._drawSky();
    this._drawStorm();
    this._drawReview();
    this._drawRose();
    this._$$(".charts > .chart[data-chart]:not([hidden])").forEach((el) => {
      this._chartHead(el);
      this._drawPlot(el);
    });
    this._drawBarometer();
  }

  _drawPlot(el) {
    const c = CHARTS.find((x) => x.id === el.dataset.chart), t = TEXT[this._lang];
    const plot = el.querySelector(".plot");
    const data = this._dataOf(el), week = this._range === "week", series = this._seriesOf(c);
    if (!data) { plot.innerHTML = `<div class="msg">${t.loading}</div>`; return; }
    const all = series.flatMap((s) => data[s.key] || []).filter((v) => v != null);
    if (!all.length) { plot.innerHTML = `<div class="msg">${t.nodata}</div>`; return; }

    const em = this._size || 10;
    const W = plot.clientWidth, H = plot.clientHeight, L = (["pressure", "barometer"].includes(c.id) ? 4.5 : c.id === "sun" ? (this._sunKey === "illuminance" ? 6.4 : 4.5) : 3.6) * em, strip = c.id === "sun" && this._range === "day" && this._hasSunshine, B = (strip ? 3.8 : 2.2) * em, T = (this._banded(c) && this._topic !== "overview" ? 2.6 : 0.8) * em, // room for the text above the strongest gust
      R = 0.6 * em;
    if (!W || !H) return;
    const bars = this._barsOf(c) ? data.bars : null;
    const minSpan = bars ? 1 : c.minSpan;
    let lo = c.zero ? 0 : Math.min(...all), hi = bars ? Math.max(...bars.map((h) => h.v || 0)) : Math.max(...all);
    const named = bars && c.calc && week; // a value above each bar
    const band = this._banded(c) ? data : null, gusts = band && this._topic !== "overview" ? data.gust || [] : [], peak = gusts.reduce((a, v, i) => (v != null && v > 0 && (a < 0 || v > gusts[a]) ? i : a), -1);
    if (named) hi *= 1.1;
    if (hi - lo < minSpan) {
      if (c.zero) hi = minSpan;
      else { const m = (hi + lo) / 2; lo = m - c.minSpan / 2; hi = m + c.minSpan / 2; }
    }
    // Round axis: 2-4 steps of 1/2/5 x 10^n
    const raw = (hi - lo) / 3, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw);
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step - 1e-9) * step;

    const { start, end, n } = data;
    const x = (i) => L + ((i + 0.5) / n) * (W - L - R);
    const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    const fs = 1.4 * em;
    let svg = "";
    for (let v = lo; v <= hi + step / 2; v += step) {
      svg += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/>` +
        `<text x="${L - 0.6 * em}" y="${y(v) + fs * 0.35}" text-anchor="end">${this._fmt(v, step < 1 ? 1 : 0)}</text>`;
    }
    const at = (ms) => L + Math.min(1, Math.max(0, (ms - start) / (end - start))) * (W - L - R);
    const tick = new Date(start);
    tick.setMinutes(0, 0, 0);
    if (this._range === "month") {
      // Every fifth date, ending near today
      for (let k = n - 3; k > 0; k -= 5) svg += `<text x="${x(k)}" y="${H - 0.5 * em}" text-anchor="middle">${this._date(start + (k + 0.5) * DAY)}</text>`;
    } else if (this._range === "year") {
      for (let k = 0; k < 12; k++) {
        const from = new Date(tick.getFullYear(), tick.getMonth() + k, 1), to = new Date(tick.getFullYear(), tick.getMonth() + k + 1, 1);
        if (k && !bars) svg += `<line x1="${at(from)}" x2="${at(from)}" y1="${T}" y2="${H - B}" style="stroke:var(--line2)"/>`;
        svg += `<text x="${(at(from) + at(to)) / 2}" y="${H - 0.5 * em}" text-anchor="middle">${from.toLocaleDateString(this._lang, { month: "short" })}</text>`;
      }
    } else if (week) {
      // Name of each day in its middle, with a faint line between the days
      for (let k = 0; k < WEEK_DAYS; k++) {
        const left = L + (k / WEEK_DAYS) * (W - L - R), middle = L + ((k + 0.5) / WEEK_DAYS) * (W - L - R);
        const name = new Date(start + (k + 0.5) * 24 * HOUR).toLocaleDateString(this._lang, { weekday: "short" });
        if (k && !bars) svg += `<line x1="${left}" x2="${left}" y1="${T}" y2="${H - B}" style="stroke:var(--line2)"/>`;
        svg += `<text x="${middle}" y="${H - 0.5 * em}" text-anchor="middle">${name}</text>`;
      }
    } else for (const hours = 6 * Math.ceil((end - start) / (30 * HOUR)), first = tick.setHours(Math.ceil((tick.getHours() + 1) / 6) * 6); first <= end && tick.getTime() < end; tick.setHours(tick.getHours() + hours)) {
      const tx = L + ((tick.getTime() - start) / (end - start)) * (W - L - R);
      if (tx < L + 1.5 * em || tx > W - R - 1.5 * em) continue;
      svg += `<text x="${tx}" y="${H - 0.5 * em}" text-anchor="middle">${this._time(tick)}</text>`;
    }
    if (bars) {
      const picked = el._pick != null ? this._rainAt(el._pick, data) : null;
      for (const h of bars) {
        const gap = this._range !== "day" ? (at(h.end) - at(h.t)) * 0.25 : 1.5;
        const x0 = at(h.t) + gap, w = at(h.end) - gap - x0;
        if (h === picked) svg += `<rect x="${x0 - gap}" y="${T}" width="${Math.max(0, w + 2 * gap)}" height="${H - B - T}" style="fill:var(--fg)" opacity=".12"/>`;
        if (h.v == null || h.v < 0.05 || w <= 0) continue;
        svg += `<rect x="${x0}" y="${y(h.v)}" width="${w}" height="${y(0) - y(h.v)}" rx="2" style="fill:${c.series[0].color}"/>`;
        if (named) svg += `<text class="v" x="${x0 + w / 2}" y="${y(h.v) - 0.5 * em}" text-anchor="middle">${this._fmt(h.v, 1)}</text>`;
      }
    } else for (const s of series) {
      let d = "", pen = false;
      if (band && s === series[1]) break; // drawn with the wind
      if (band) {
        const low = data.wind || [], high = data.gust || [], gusty = this._gusty(data), part = (i) => ([low[i], high[i], low[i + 1], high[i + 1]].some((v) => v == null) ? 0 : gusty[i] || gusty[i + 1] ? 2 : 1);
        for (let i = 0; i < high.length - 1;) {
          const kind = part(i), from = i;
          while (i < high.length - 1 && part(i) === kind) i++;
          if (!kind) continue;
          let area = "";
          for (let k = from; k <= i; k++) area += `${k > from ? "L" : "M"}${x(k).toFixed(1)},${y(high[k]).toFixed(1)}`;
          for (let k = i; k >= from; k--) area += `L${x(k).toFixed(1)},${y(Math.min(low[k], high[k])).toFixed(1)}`;
          svg += `<path class="${kind > 1 ? "gusty" : "band"}" d="${area}Z" style="fill:${kind > 1 ? ORANGE : BLUE}" opacity="${kind > 1 ? 0.6 : 0.32}"/>`;
        }
      }
      const list = data[s.key] || [];
      if (this._isLong && c.long && s === series[0]) { // area between the highest and the lowest value
        const low = data[series[1].key] || [];
        list.forEach((v, i) => {
          if ([v, low[i], list[i + 1], low[i + 1]].some((p) => p == null)) return;
          d += `M${x(i).toFixed(1)},${y(v).toFixed(1)}L${x(i + 1).toFixed(1)},${y(list[i + 1]).toFixed(1)}V${y(low[i + 1]).toFixed(1)}L${x(i).toFixed(1)},${y(low[i]).toFixed(1)}Z`;
        });
        svg += `<path d="${d}" style="fill:var(--icon)" opacity=".16" shape-rendering="crispEdges"/>`;
        d = "";
      }
      if (c.area && !this._isLong) {
        let from = null, area = "";
        list.forEach((v, i) => {
          if (v == null) return;
          if (from == null) { from = i; area += `M${x(i).toFixed(1)},${y(lo).toFixed(1)}`; }
          area += `L${x(i).toFixed(1)},${y(v).toFixed(1)}`;
          if (list[i + 1] == null) { area += `V${y(lo).toFixed(1)}Z`; from = null; }
        });
        svg += `<path d="${area}" style="fill:${s.color}" opacity=".14"/>`;
      }
      list.forEach((v, i) => {
        if (v == null) { pen = false; return; }
        d += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
        if (!pen && list[i + 1] == null) d += "h.1"; // a single value, e.g. of a new sensor: a dot
        pen = true;
      });
      svg += `<path d="${d}" fill="none" style="stroke:${s.color}" stroke-width="${this._range === "year" ? 1.5 : 2}" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    if (peak >= 0) {
      const ms = this._timeAt(peak, data), when = this._range === "day" ? this._time(ms) : week ? this._dayTime(ms) : this._date(ms, { weekday: this._range === "month" }), px = x(peak), side = px > W - 9 * em ? "end" : px < L + 7 * em ? "start" : "middle";
      svg += `<circle cx="${px}" cy="${y(gusts[peak])}" r="${0.45 * em}" style="fill:var(--fg)"/><text class="peak" x="${px}" y="${y(gusts[peak]) - 0.9 * em}" text-anchor="${side}" style="fill:var(--fg)">${this._fmt(gusts[peak], c.digits)} ${esc(this._unit("gust"))}, ${when}</text>`;
    }
    if (strip) { // when the sun was shining
      const top = H - B + 0.6 * em, rect = (from, to, style) => `<rect x="${from.toFixed(1)}" y="${top}" width="${Math.max(0, to - from).toFixed(1)}" height="${0.9 * em}" style="${style}"/>`;
      svg += rect(L, W - R, "fill:var(--line)") + ((this._suns.day || {}).spans || []).filter(([, to]) => to > start).map(([from, to]) => rect(at(from), at(to), "fill:var(--sun)")).join("");
    }
    if (el._pick != null && !bars) {
      const px = x(el._pick);
      svg += `<line x1="${px}" x2="${px}" y1="${T}" y2="${H - B}" style="stroke:var(--label)"/>`;
      for (const s of series) {
        const v = (data[s.key] || [])[el._pick];
        if (v != null) svg += `<circle cx="${px}" cy="${y(v)}" r="5" style="fill:${s.dot || s.color};stroke:var(--bg)" stroke-width="2"/>`;
      }
    }
    plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}" font-size="${fs}">${svg}</svg>`;
    el._toIndex = (px) => Math.min(n - 1, Math.max(0, Math.floor(((px - L) / (W - L - R)) * n)));
  }

  /** Touch or hover a chart: crosshair, and the header shows the values at that time. */
  _bindChart(el) {
    const plot = el.querySelector(".plot");
    const pick = (i) => { el._pick = i; this._chartHead(el); this._drawPlot(el); };
    const move = (e) => {
      if (el._toIndex && this._dataOf(el)) pick(el._toIndex(e.clientX - plot.getBoundingClientRect().left));
    };
    plot.addEventListener("pointerdown", move);
    plot.addEventListener("pointermove", move);
    // On touch the reading stays until the page is left or another spot is touched
    plot.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") pick(null); });
  }
}

const hasField = (schema, name) => schema.some((s) => s.name === name || (s.schema && hasField(s.schema, name)));

/** Visual editor: the sections of buildConfigForm() on tabs with forms of Home Assistant, and a tab for the extra pages. */
class FireHd8WeatherCardEditor extends HTMLElement {
  setConfig(config) {
    this._setData(config);
    if (!this.shadowRoot) this._build();
    this._update();
    // Changed elsewhere, e.g. in the code editor
    if (this._pagesBox && JSON.stringify(this._pages) !== this._pagesShown) this._drawPages();
  }

  set hass(hass) {
    this._hass = hass;
    if (this.shadowRoot) this._update();
  }

  /** The dashboard; Home Assistant sets it because the editor has this property. The card picker needs it. */
  set lovelace(lovelace) {
    this._lovelace = lovelace;
    if (this.shadowRoot) this._update();
  }
  get lovelace() { return this._lovelace; }

  /** Options that are not set are shown with their standard value, or a switch would look off although it is on. */
  _setData(config) {
    this._config = config;
    this._data = { ...DEFAULT_OPTIONS, ...config };
    if (!(config.fields || []).length) this._data.fields = standardFields(config);
  }

  /** Save only what is set or was changed, in the order it had. */
  _formChanged(value) {
    const config = {};
    for (const key of [...Object.keys(this._config), ...Object.keys(value).filter((k) => !(k in this._config))]) {
      if (!(key in value) || (!(key in this._config) && value[key] === this._data[key])) continue;
      config[key] = value[key];
    }
    // An emptied field arrives as undefined, which is not saved: the standard folder would come back
    if ("weather_icons" in value && value.weather_icons == null) config.weather_icons = "";
    this._save(config);
  }

  _save(config) {
    this._setData(config);
    this._update();
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }

  /** Without the forecast method if the image comes from the weather entity. */
  get _barometer() { return this._config.image_source !== "weather"; }
  /** The times and colours only appear with a calendar. */
  get _hasCalendar() { return (this._config.calendars || []).length > 0; }
  _makeForm() { this._withMethod = this._barometer; this._withCalendar = this._hasCalendar; return buildConfigForm(this._barometer, this._hasCalendar); }
  get _titles() { return [...this._form.tabs.map((tab) => tab.title), this._form.text.rooms, this._form.text.pages]; }

  _build() {
    this._form = this._makeForm();
    this._panels = []; // made when a tab is opened, and kept with the sections opened in it
    const version = this._form.schema.find((s) => s.name === "version");
    this.attachShadow({ mode: "open" }).innerHTML = `<style>
      button { font: inherit; font-weight: 500; cursor: pointer; color: var(--secondary-text-color); background: none; border: 0; }
      button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -2px; }
      button:disabled { opacity: .4; cursor: default; }
      .tabs { display: flex; margin-bottom: 24px; border-bottom: 1px solid var(--divider-color); }
      .tabs button { flex: 1 1 auto; min-height: 48px; padding: 8px; margin-bottom: -1px; border-bottom: 2px solid transparent; }
      .tabs [aria-selected="true"] { color: var(--primary-color); border-bottom-color: var(--primary-color); }
      [hidden] { display: none !important; }
      ha-form { display: block; }
      .version { margin-top: 24px; color: var(--secondary-text-color); }
      .list, .tools { display: flex; flex-wrap: wrap; gap: 8px; }
      .list button, .tools button { min-height: 40px; padding: 4px 14px; border: 1px solid var(--divider-color); border-radius: 20px; }
      .list [aria-pressed="true"] { color: var(--primary-color); border-color: var(--primary-color); }
      .page { margin-top: 16px; padding: 16px 12px; border: 1px solid var(--divider-color); border-radius: 8px; }
      .page p { margin: 24px 0 12px; font-weight: 500; }
      .tools { margin-top: 20px; } .tools .delete { margin-left: auto; color: var(--error-color, #db4437); }
    </style><div class="tabs" role="tablist"></div><div class="panels"></div>
    <div class="version">${this._form.computeLabel(version)}: ${version.value}</div>`;
    const bar = this.shadowRoot.querySelector(".tabs");
    this._buttons = this._titles.map((title, i) => {
      const button = this._button(title, () => this._open(i));
      button.setAttribute("role", "tab");
      bar.append(button);
      return button;
    });
    this._open(0);
  }

  _button(text, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.addEventListener("click", action);
    return button;
  }

  _newForm(schema, changed) {
    const form = document.createElement("ha-form");
    form.schema = schema;
    form.computeLabel = this._form.computeLabel;
    form.addEventListener("value-changed", (e) => { e.stopPropagation(); changed(e.detail.value); });
    return form;
  }

  _open(index) {
    if (!this._panels[index]) {
      const tab = this._form.tabs[index], rooms = index === this._form.tabs.length;
      this._panels[index] = tab ? this._newForm(tab.schema, (value) => this._formChanged(value)) : rooms ? this._newForm([], (value) => this._roomsChanged(value)) : document.createElement("div");
      this.shadowRoot.querySelector(".panels").append(this._panels[index]);
      if (rooms) this._roomsForm = this._panels[index];
      else if (!tab) {
        this._pagesBox = this._panels[index];
        this._selected = 0;
        this._drawPages();
      }
    }
    this._panels.forEach((panel, i) => { panel.hidden = i !== index; });
    this._buttons.forEach((button, i) => button.setAttribute("aria-selected", String(i === index)));
    this._update();
  }

  _update() {
    if (this._withMethod != null && (this._withMethod !== this._barometer || this._withCalendar !== this._hasCalendar)) { // only the large card
      this._form = this._makeForm();
      this._form.tabs.forEach((tab, i) => { if (this._panels[i] && hasField(tab.schema, "image_source")) this._panels[i].schema = tab.schema; });
    }
    this._panels.forEach((panel) => { if (panel !== this._pagesBox && panel !== this._roomsForm) { panel.hass = this._hass; panel.data = this._data; } });
    if (this._roomsForm) this._updateRoomsForm();
    for (const el of this._pageParts || []) {
      el.hass = this._hass;
      if (el.localName !== "ha-form") el.lovelace = this._lovelace;
    }
  }

  /* ----- rooms ----- */

  /** A list of thermostats and sensors, and a section for each room. */
  _updateRoomsForm() {
    const form = this._roomsForm, rooms = roomList(this._config, true), names = formRooms(this._hass, rooms);
    if (JSON.stringify(names) !== this._roomNames) {
      this._roomNames = JSON.stringify(names);
      const { schema, computeLabel } = buildIndoorForm(false, names, true);
      form.computeLabel = computeLabel;
      form.schema = schema.slice(0, -1); // without the version
    }
    form.hass = this._hass;
    form.data = { sensors: rooms.map(roomId), airing_tip: this._config.airing_tip === true, ...Object.fromEntries(rooms.map((room, i) => [`room_${i}`, room])), ...Object.fromEntries(ROOM_LIMITS.filter((key) => this._config[key] != null).map((key) => [key, this._config[key]])), ...Object.fromEntries(Object.keys(AREA_OPTIONS).map((key) => [key, this._config[key] !== false])) };
  }

  _roomsChanged(value) {
    const before = roomList(this._config, true), chosen = [...new Set(value.sensors || [])], { rooms: _, ...config } = this._config;
    const filled = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== "" && v != null && !(Array.isArray(v) && !v.length)));
    const rooms = chosen.join() === before.map(roomId).join()
      ? before.map((room, i) => { const r = fillFromArea(this._hass, room, filled(value[`room_${i}`] || room), true); return r.climate || r.temperature ? r : room; })
      : chosen.map((id) => before.find((room) => roomId(room) === id) || newRoom(this._hass, id));
    if (rooms.length) config.rooms = rooms;
    if (value.airing_tip === true) config.airing_tip = true; else delete config.airing_tip;
    for (const key of ROOM_LIMITS) if (value[key] == null || value[key] === "") delete config[key]; else config[key] = value[key];
    for (const key of Object.keys(AREA_OPTIONS)) if (value[key] === false) config[key] = false; else delete config[key];
    this._save(config);
  }

  /* ----- extra pages ----- */

  get _pages() { return Array.isArray(this._config.pages) ? this._config.pages : []; }

  _savePages(pages) {
    const { pages: _, ...rest } = this._config;
    this._pagesShown = JSON.stringify(pages);
    this._save(pages.length ? { ...this._config, pages } : rest);
  }

  /** List of the pages with "add", and below it the selected page. A new page is saved once it has a card. */
  _drawPages() {
    const t = this._form.text, pages = this._pages, adding = !(this._selected < pages.length), i = adding ? pages.length : this._selected;
    this._selected = i;
    this._pagesShown = JSON.stringify(pages);
    if (adding && !this._draft) this._draft = {};
    const select = (k) => { this._selected = k; this._drawPages(); };
    const list = document.createElement("div");
    list.className = "list";
    [...pages.map((page, k) => page.title || `${k + 1}`), `+ ${t.add}`].forEach((title, k) => {
      const button = this._button(title, () => select(k));
      button.setAttribute("aria-pressed", String(k === i));
      list.append(button);
    });

    const box = document.createElement("div"), heading = document.createElement("p");
    box.className = "page";
    heading.textContent = adding ? t.choose : t.card;
    const form = this._newForm(this._form.pageSchema, (value) => {
      const page = Object.fromEntries(Object.entries(value).filter(([, v]) => v !== "" && v != null));
      form.data = page;
      if (adding) { this._draft = page; return; }
      // The card may have been changed since this form was filled
      this._savePages(this._pages.map((p, k) => (k === i ? { ...page, card: p.card } : p)));
      list.children[i].textContent = page.title || `${i + 1}`;
    });
    form.data = adding ? this._draft : pages[i];
    const place = document.createElement("div"), tools = document.createElement("div");
    tools.className = "tools";
    box.append(form, heading, place, tools);
    this._pageParts = [form];
    this._pagesBox.replaceChildren(list, box);
    this._update();

    const setCard = (card) => {
      if (!card || !card.type) return;
      if (!adding) { this._savePages(this._pages.map((p, k) => (k === i ? { ...p, card } : p))); return; }
      const page = { ...this._draft, card };
      this._draft = null;
      this._savePages([...this._pages, page]);
      this._drawPages();
    };
    const move = (by) => {
      const moved = [...this._pages];
      moved.splice(i + by, 0, ...moved.splice(i, 1));
      this._savePages(moved);
      select(i + by);
    };
    if (!adding) {
      const left = this._button("←", () => move(-1)), right = this._button("→", () => move(1));
      left.disabled = i === 0; right.disabled = i === pages.length - 1;
      left.setAttribute("aria-label", t.left); right.setAttribute("aria-label", t.right);
      const remove = this._button(t.remove, () => {
        this._savePages(this._pages.filter((p, k) => k !== i));
        select(Math.max(0, i - 1));
      });
      remove.className = "delete";
      tools.append(left, right, remove);
    }

    // The card is chosen and edited with the elements that Home Assistant uses for its stack cards
    loadCardEditors().then((loaded) => {
      if (!place.isConnected && this._pagesBox.firstChild !== list) return; // another page was selected meanwhile
      const el = loaded ? document.createElement(adding ? "hui-card-picker" : "hui-card-element-editor")
        : this._newForm([{ name: "card", required: true, selector: { object: {} } }], (value) => { el.data = value; setCard(value.card); });
      if (!loaded) el.data = { card: adding ? undefined : pages[i].card };
      else {
        el.hass = this._hass;
        el.lovelace = this._lovelace;
        if (!adding) {
          el.value = pages[i].card;
          const code = this._button(t.code, () => el.toggleMode());
          tools.prepend(code);
          el.addEventListener("GUImode-changed", (e) => {
            e.stopPropagation();
            code.textContent = e.detail.guiMode ? t.code : t.visual;
            code.disabled = e.detail.guiModeAvailable === false;
          });
        }
        el.addEventListener("config-changed", (e) => { e.stopPropagation(); setCard(e.detail.config); });
      }
      this._pageParts = [form, el];
      place.replaceChildren(el);
      this._update();
    });
  }
}

/* ---------- small card ---------- */

const SMALL_STYLE = `<style>
  :host { background: none !important; overflow: visible !important; }
  .root { height: auto; }
  .root:not(.ha) { border: 1px solid var(--line); border-radius: var(--ha-card-border-radius, var(--ha-border-radius-lg, 12px)); }
  section { padding: 1.3em 1.5em 1.2em; }
  .now { display: flex; align-items: center; justify-content: space-between; gap: 1em; }
  .alerts { flex: none; } .alerts .texts { max-height: 44em; } .alerts header { height: 3.6em; margin-top: -.6em; } .alerts .close { height: 3.6em; width: 5em; padding: .9em 1.6em; margin-right: -1.5em; } .alerts article { padding: 1.1em 0; } .alerts p { font-size: 1.6em; } .alerts header span { white-space: nowrap; } .tight .alerts header span { font-size: 1.45em; }
  .now > div:first-child { flex: 1; min-width: 0; }
  .temp { font-size: 6.4em; font-weight: bold; letter-spacing: -.03em; white-space: nowrap; }
  .temp .unit { font-size: .42em; font-weight: normal; vertical-align: .95em; color: inherit; }
  .about { display: flex; flex-wrap: wrap; gap: .3em 1em; margin-top: .5em; font-size: 1.8em; line-height: 1.2; }
  .tempbox { display: flex; flex-wrap: wrap; align-items: center; gap: .4em 1.5em; }
  .today { display: flex; flex-direction: column; gap: .5em; } .today[hidden] { display: none; }
  .today span { font-size: 2.1em; white-space: nowrap; } .today i { font-style: normal; font-size: .6em; vertical-align: .15em; margin-right: .35em; }
  .tight .today { flex-direction: row; gap: 1.2em; }
  .about [data-more="humidity"], .about [data-extra] { color: var(--label); white-space: nowrap; }
  .about svg { height: .95em; width: .95em; fill: ${BLUE}; vertical-align: -.1em; margin-right: .2em; }
  .about [data-extra] svg { height: 1.1em; width: 1.1em; vertical-align: -.2em; margin-right: .3em; fill: none; stroke: var(--icon); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  .about ha-icon { --mdc-icon-size: 1.1em; color: var(--icon); margin-right: .3em; vertical-align: -.1em; }
  .about [data-extra] { overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
  .alert { font-size: 1.6em; margin-bottom: .6em; }
  .soon { margin-top: .6em; font-size: 1.6em; line-height: 1.2; } .soon[hidden] { display: none; } .soon svg { height: .95em; width: .95em; fill: ${BLUE}; vertical-align: -.1em; margin: 0 .35em 0 -.15em; } .soon.dry { color: var(--label); } .soon.dry svg { fill: var(--label); } .soon.frost svg { fill: none; margin-right: .35em; }
  .weather_lines { display: flex; flex-wrap: wrap; column-gap: 2em; }
  /* without a forecast: one low row */
  .row_only section { padding: .9em 1.5em; } .row_only .temp { font-size: 4.6em; } .row_only .about { margin-top: .35em; font-size: 1.6em; }
  .row_only .now .weather { height: 7.6em; width: 11em; } .row_only.tight .now .weather { width: 8em; } .row_only .today span { font-size: 1.8em; }
  .now .weather { flex: none; width: 13.5em; height: 10em; } .tight .now .weather { width: 9em; }
  .days { flex: none; align-items: stretch; margin-top: 1em; }
  .days > .msg, .now > .msg { font-size: 1.6em; line-height: 1.4; color: var(--label); padding: .8em 0; }
  .day { padding: .2em 0; }
  .day .name { font-size: 1.6em; } .day img, .day .drawn { height: 4.6em; margin: .4em 0; }
  /* two dots: days or hours */
  .dots { position: absolute; left: 0; right: 0; bottom: .45em; display: flex; justify-content: center; gap: .6em; pointer-events: none; }
  .dots b { width: .55em; height: .55em; border-radius: 50%; background: var(--label); opacity: .35; } .dots b.on { opacity: 1; }
  .hours_on .day .name { font-size: 1.4em; line-height: 1.143; }
  /* every hour, to be scrolled sideways; half a column at the edge shows that there is more */
  .hours_on .days { overflow-x: auto; overflow-y: hidden; scrollbar-width: none; overscroll-behavior-x: contain; cursor: grab; } .hours_on .days::-webkit-scrollbar { display: none; }
  .hours_on .day { flex: 1 0 calc(100% / var(--columns, 6.5)); } .hours_on .new_day { border-left-color: var(--label) !important; } .new_day .name { font-weight: bold; }
  .day .hi { font-size: 1.9em; } .day .lo { font-size: 1.4em; margin-left: .2em; }
  .long .hi { font-size: 1.55em; line-height: 1.225; } .long .lo { font-size: 1.15em; }
  .day .wet { font-size: 1.3em; margin-top: .45em; }
  .day .bar { left: 10%; right: 10%; bottom: 2em; height: calc(var(--rain) * 8.6em); }
  /* the background is made for the large card: same size of stars and drops, sun behind the image on the right */
  .stars b, .stars i:not(.meteor), .rain b { background-size: 96em 54em; }
  .rain { background: linear-gradient(rgba(98,143,182,.2), rgba(88,130,168,.14)); } .rain b { opacity: .5; } .rain i { opacity: .65; }
  .light .rain b { opacity: .35; } .light .rain i { opacity: .45; }
  .stars .meteor { left: calc(100% - 14em); }
  .sunshine { background: radial-gradient(circle at calc(100% - 9.5em) 6.3em, rgba(255,170,40,.3), rgba(255,150,30,.1) 20em, transparent 40em); }
  .light .sunshine { background: radial-gradient(circle at calc(100% - 9.5em) 6.3em, rgba(255,190,60,.5), rgba(255,200,90,.2) 20em, transparent 40em); }
  .twilight { background: radial-gradient(ellipse 60em 26em at 0 100%, rgba(255,176,116,.42), rgba(222,120,122,.2) 42%, transparent); }
  .bg.dusk > .twilight { background: radial-gradient(ellipse 60em 26em at 100% 100%, rgba(255,140,56,.44), rgba(196,74,66,.2) 42%, transparent); }
  .moonlight { background: radial-gradient(circle at calc(100% - 9.5em) 6.3em, rgba(226,234,250,.4), rgba(190,204,230,.2) 9em, transparent 28em); }
  .sunshine i { left: calc(100% - 59.5em); top: -43.7em; }
</style>`;
const SMALL_TEMPLATE = `
<div class="root">
  <section data-page="main">
${BACKGROUND}
    ${ALERT}
    <div class="now">
      <div>
        <div class="tempbox"><div class="temp" data-more="temperature"><span data-v="temperature" data-d="1"></span><span class="unit" data-u="temperature"></span></div>
          <div class="today" hidden><span data-more="temperature_max"><i class="max">▲</i><b></b></span><span data-more="temperature_min"><i class="min">▼</i><b></b></span></div></div>
        <div class="about"><span id="condition" data-more="weather"></span><span data-more="humidity"><svg viewBox="0 0 24 24"><path
          d="M12 2.5c4.4 5.200 6.800 8.500 6.800 11.900a6.800 6.800 0 0 1-13.600 0c0-3.400 2.400-6.700 6.800-11.900z"/></svg><span data-v="humidity" data-d="0"></span> %</span></div>
      </div>
      <div class="weather" id="weather" data-more="weather"></div>
    </div>
    <div class="weather_lines"><div class="soon strike_line" data-more="" hidden>${STRIKE_LINE}</div><div class="soon frost" data-more="weather" hidden>${FROST_LINE}</div>
    <div class="soon rain_line" data-more="weather" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path
      d="M12 2.5c4.4 5.200 6.800 8.500 6.800 11.900a6.800 6.800 0 0 1-13.600 0c0-3.400 2.400-6.700 6.800-11.900z"/></svg><span></span></div></div>
    <div class="days" id="days" data-more="weather"></div>
    <div class="dots" hidden><b></b><b></b></div>
  </section>
  <svg id="theme" hidden><path/></svg>
</div>`;
const KMH = { "km/h": 1, "m/s": 3.6, mph: 1.609, kn: 1.852, "ft/s": 1.097 };

/** extended: with the sensors for that forecast method. */
function buildSmallForm(extended, barometer = true) {
  const all = buildConfigForm(), l = all.german ? 1 : 0;
  const find = (list, ok) => list.reduce((found, s) => found || (ok(s) ? s : s.schema && find(s.schema, ok)), undefined);
  const entity = (name, domain) => ({ name, selector: { entity: { filter: [{ domain }] } } });
  const labels = {
    weather: ["Weather entity", "Wetter-Entität"],
    temperature: ["Temperature sensor (empty = from the weather entity)", "Temperatursensor (leer = aus der Wetter-Entität)"],
    humidity: ["Humidity sensor (empty = from the weather entity)", "Luftfeuchtesensor (leer = aus der Wetter-Entität)"],
    temperature_max: ["Highest temperature today (empty = from the forecast)", "Höchste Temperatur heute (leer = aus der Vorhersage)"],
    temperature_min: ["Lowest temperature today (empty = from the forecast)", "Tiefste Temperatur heute (leer = aus der Vorhersage)"],
    raining: ["Rain sensor (on while it rains; empty = weather entity)", "Regensensor (an, solange es regnet; leer = Wetter-Entität)"],
    rain_total: ["Rain counter, total rain (tells raindrops, rain and heavy rain apart)", "Regenzähler, Regen gesamt (unterscheidet Tropfen, Regen und Starkregen)"],
    days: ["Days in the forecast (0 = no forecast, one row only)", "Tage in der Vorhersage (0 = ohne Vorhersage, nur eine Zeile)"],
    forecast_view: ["Forecast shows first (tap to switch)", "Vorhersage zeigt zuerst (Antippen wechselt)"],
    pressure: ["Pressure sensor (empty = image and text from the weather entity)", "Luftdrucksensor (leer = Bild und Text aus der Wetter-Entität)"],
    image_source: ["Image and text from", "Bild und Text aus"],
    fields: [`Extra values, at most ${MAX_SMALL_FIELDS}`, `Weitere Werte, höchstens ${MAX_SMALL_FIELDS}`],
  };
  // Values of the weather entity, then all sensors of Home Assistant
  const ha = document.querySelector("home-assistant"), states = (ha && ha.hass && ha.hass.states) || {}, text = TEXT[l ? "de" : "en"];
  const values = [...SMALL_FIELDS.map((value) => ({ value, label: text[FIELDS[value][0]] })),
    ...Object.keys(states).filter((id) => /^(binary_)?sensor\./.test(id)).sort().map((value) => ({ value, label: `${states[value].attributes.friendly_name || value} (${value})` }))];
  const lightning = find(all.schema, (s) => s.schema && s.schema.some((x) => x.name === "lightning_line"));
  const background = find(all.schema, (s) => s.schema && s.schema.some((x) => x.name === "animated_background")), named = (name) => find(all.schema, (s) => s.name === name);
  const tabs = [
    { title: l ? "Anzeige" : "Display", schema: [
      { name: "entities", type: "expandable", expanded: true, title: l ? "Wetter und Sensoren" : "Weather and sensors", icon: "mdi:weather-partly-cloudy",
        schema: [entity("weather", "weather"), entity("temperature", "sensor"), entity("humidity", "sensor"), entity("temperature_max", "sensor"), entity("temperature_min", "sensor")] },
      { name: "fields", selector: { select: { multiple: true, custom_value: true, reorder: true, mode: "dropdown", options: values } } },
      { name: "", type: "grid", schema: [{ name: "days", selector: { number: { min: 0, max: FORECAST_DAYS, step: 1, mode: "box" } } },
        { name: "forecast_view", selector: { select: { mode: "dropdown", options: [{ value: "days", label: l ? "Tage" : "Days" }, { value: "hours", label: l ? "Stunden" : "Hours" }] } } },
        find(all.schema, (s) => s.name === "theme")] },
      ...["frost_warning", "rain_soon", "forecast_48h"].map((name) => find(all.schema, (s) => s.name === name)),
      find(all.schema, (s) => s.name === "weather_icons"),
      find(all.schema, (s) => s.schema && s.schema.some((x) => x.name === "warning")),
      { name: "entities", type: "expandable", title: l ? "Regensensoren für den Hintergrund" : "Rain sensors for the background", icon: "mdi:weather-rainy",
        schema: [entity("raining", "binary_sensor"), entity("rain_total", "sensor")] },
      { ...lightning, schema: lightning.schema.filter((s) => s.name !== "lightning_page") }, // there is no History page
      background,
    ] },
    { title: l ? "Vorhersage aus dem Luftdruck" : "Forecast from the pressure", schema: [
      named("image_source"),
      ...(barometer ? [{ name: "entities", type: "expandable", expanded: true, title: l ? "Luftdruck" : "Air pressure", icon: "mdi:gauge", schema: [named("pressure")] },
        named("forecast_method"), ...(extended ? [extendedSensors(named, l)] : []), named("altitude")] : []),
    ] },
  ];
  return {
    tabs,
    schema: [...tabs.flatMap((tab) => tab.schema), all.schema[all.schema.length - 1]], // the last one is the version
    computeLabel: (s) => (labels[s.name] ? labels[s.name][l] : all.computeLabel(s)),
  };
}

/** Section with the sensors that only the method "extended" needs. */
const extendedSensors = (named, l) => ({ name: "entities", type: "expandable", expanded: true, title: l ? "Sensoren für „Erweitert“ (alle optional)" : "Sensors for \"Extended\" (all optional)", icon: "mdi:weather-windy",
  schema: ["wind", "wind_direction", "solar_radiation", "illuminance", "raining", "rain_total"].map(named) });

/** Weather, temperature, humidity and the next days. Values without a sensor of their own come from the weather entity. */
class FireHd8SmallCard extends FireHd8WeatherCard {
  static getConfigElement() { return newEditor("firehd8-weather-card-small-editor"); }
  static getConfigForm() { return buildSmallForm(true); }
  static getStubConfig() { return { entities: {}, ...SMALL_OPTIONS }; }

  setConfig(config) {
    this._view = config && config.forecast_view === "hours" ? "hours" : "days";
    this._extra = [...new Set((config && config.fields) || [])].slice(0, MAX_SMALL_FIELDS);
    super.setConfig({
      ...SMALL_OPTIONS, ...config,
      forecast: { fog_humidity: 101, ...((config && config.forecast) || {}) }, // fog as the weather entity reports it, not from the humidity
      pages: [], theme_button: false, temperature_curve: false, daylight: false, night_mode: false,
    });
  }

  getCardSize() { return this.offsetHeight ? Math.ceil(this.offsetHeight / 50) : 5; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    if (this._builtLang !== this._buildKey) this._build();
    if (!this._config.entities.weather) { this._updateSun(); return; }
    this._subscribeForecast();
    for (const el of this._embedded) el.hass = hass;
    this._updateValues();
  }

  _build() {
    this._builtLang = this._buildKey;
    this.shadowRoot.innerHTML = FHD8_STYLE + SMALL_STYLE + SMALL_TEMPLATE;
    this._size = null;
    const root = this._$(".root");
    root.classList.toggle("animated_background", this._config.animated_background === true);
    root.classList.toggle("row_only", this._wantedDays === 0);
    this._embedded = [];
    if (this._config.entities.weather) {
      root.addEventListener("click", (e) => {
        const more = e.target.closest("[data-more]");
        if (more && more.id === "days" && this._scrolled) this._scrolled = false; // dragged with the mouse, not clicked
        else if (more && more.id === "days" && this._hourRows().length) this._switchView(this._view === "days" ? "hours" : "days");
        else if (more) this._moreInfo(this._entityFor(more.dataset.more));
      });
      this._bindAlert();
      watchPictures(root);
      this._addExtra();
      if (this._wantedDays === 0) this._$("#days").remove();
      else this._bindScroll(this._$("#days"));
      this._embedForecast();
    } else {
      this._$("#days").remove();
      this._$(".now").innerHTML = `<div class="msg">${TEXT[this._lang].select_weather}</div>`;
    }
    this._fit();
    this._drawForecast();
  }

  /** Text of a normal size at any width: a narrower card shows fewer days. */
  _fit() {
    const root = this._$(".root"), w = this.clientWidth;
    if (!root || !w) return;
    const size = Math.min(11, Math.max(8.5, w / 46)), room = Math.max(2, Math.floor((w / size - 3) / 6.8));
    if (size !== this._size) root.style.fontSize = `${size}px`;
    this._size = size;
    if (room === this._room) return;
    this._room = room;
    root.classList.toggle("tight", room < 5);
    this._drawForecast();
  }

  get _wantedDays() {
    const days = this._config.days === "" || this._config.days == null ? NaN : Number(this._config.days);
    return days >= 0 ? Math.min(FORECAST_DAYS, Math.round(days)) : SMALL_OPTIONS.days;
  }

  /** Days or hours; after a minute (idle_return) back to the one that is set. */
  _switchView(view) {
    const standard = this._config.forecast_view === "hours" ? "hours" : "days", s = Number(this._config.idle_return);
    this._view = view;
    this._drawForecast();
    if (this._$("#days")) this._$("#days").scrollLeft = 0;
    clearTimeout(this._viewTimer);
    if (view !== standard && s > 0) this._viewTimer = setTimeout(() => this._switchView(standard), s * 1000);
  }

  _bindScroll(box) {
    super._bindScroll(box);
    box.addEventListener("scroll", () => {
      if (!box.scrollLeft) return;
      // Back to the start, and to the view that is set, some time after the last movement
      const s = Number(this._config.idle_return);
      clearTimeout(this._viewTimer);
      if (s > 0) this._viewTimer = setTimeout(() => this._switchView(this._config.forecast_view === "hours" ? "hours" : "days"), s * 1000);
    }, { passive: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._viewTimer);
  }

  /** Extra values beside the humidity: a symbol, the value and its unit. */
  _addExtra() {
    const t = TEXT[this._lang], about = this._$(".about");
    for (const key of this._extra) {
      const own = !FIELDS[key], el = document.createElement("span");
      el.dataset.extra = el.dataset.more = key;
      if (!own) {
        el.title = t[FIELDS[key][0]] || "";
        el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${LABEL_ICONS[FIELDS[key][0]] || ""}"/></svg>`;
      }
      el.append(document.createElement("span"));
      about.append(el);
    }
  }

  _updateExtra(el) {
    const key = el.dataset.extra, value = el.lastElementChild;
    if (key === "wind_direction") { value.textContent = this._direction().text || "–"; return; }
    if (FIELDS[key]) {
      const v = this._num(key), s = this._state(key), known = v != null || (s && !["unknown", "unavailable", ""].includes(s.state));
      const text = v != null ? this._fmt(v, FIELDS[key][1] || 0) : known ? s.state : "–";
      value.textContent = v != null && this._unit(key) ? `${text} ${this._unit(key)}` : text;
      return;
    }
    const a = (this._hass.states[key] || { attributes: {} }).attributes, name = (this._config.field_names || {})[key] || a.friendly_name || key;
    if (el.title !== name || (a.icon || "") !== (el.dataset.icon || "")) {
      el.title = name;
      el.dataset.icon = a.icon || "";
      if (el.children.length > 1) el.firstElementChild.remove();
      const label = document.createElement(a.icon ? "ha-icon" : "span"); // without a symbol its name tells what it is
      if (a.icon) label.setAttribute("icon", a.icon); else label.textContent = `${name}: `;
      el.prepend(label);
    }
    const { number, text } = this._ownValue(key);
    value.textContent = number && a.unit_of_measurement ? `${text} ${a.unit_of_measurement}` : text;
  }

  /** The sensor, or what the weather entity reports if there is none or it has no value. */
  _state(key) {
    const s = super._state(key), w = this._hass.states[this._config.entities.weather];
    if (key === "weather" || !w || (s && !["unknown", "unavailable", ""].includes(s.state))) return s;
    const a = w.attributes, speed = a.wind_speed == null ? NaN : a.wind_speed * (KMH[a.wind_speed_unit] || 1), windy = w.state.startsWith("windy") ? 6 : 0;
    const [value, unit] = {
      temperature: [a.temperature, a.temperature_unit], humidity: [a.humidity, "%"],
      wind: [a.wind_speed, a.wind_speed_unit], gust: [a.wind_gust_speed, a.wind_speed_unit], dew_point: [a.dew_point, a.temperature_unit], uv_index: [a.uv_index, ""],
      beaufort: [Math.max(windy, isNaN(speed) ? 0 : Math.round((speed / 3.01) ** (2 / 3)))],
      wind_direction: [a.wind_bearing == null ? null : isNaN(a.wind_bearing) ? a.wind_bearing : COMPASS[Math.round(a.wind_bearing / 22.5) % 16]],
    }[key] || [];
    return value == null ? s : { entity_id: w.entity_id, state: String(value), last_updated: w.last_updated, attributes: { unit_of_measurement: unit } };
  }

  _entityFor(key) {
    const e = this._config.entities;
    return (this._state(key) || {}).entity_id || e[key] || (key.startsWith("temperature_") ? e.weather : undefined); // high and low from the forecast
  }
  _updateGraphics() {}

  /** Highest and lowest temperature of today: helpers of Home Assistant first, else the forecast, unless it is already warmer or colder. */
  _updateHighLow() {
    const box = this._$(".today");
    if (!box) return;
    const midnight = new Date().setHours(0, 0, 0, 0), day = (this._fc && this._state("weather") && this._forecastDays().find((d) => d.day === midnight)) || {};
    const now = this._num("temperature");
    const values = [["temperature_max", day.hi, Math.max], ["temperature_min", day.lo, Math.min]].map(([key, forecast, most]) => {
      const v = this._num(key);
      return v != null ? this._fmt(v, 1) : forecast != null ? this._fmt(now == null ? forecast : most(forecast, now), 0) : null;
    });
    box.hidden = values.every((v) => v == null);
    box.querySelectorAll("b").forEach((b, i) => { b.textContent = values[i] == null ? "–" : `${values[i]}°`; });
  }

  _updateValues() {
    this._$$("[data-v]").forEach((el) => {
      const v = this._num(el.dataset.v);
      el.textContent = v == null ? "–" : this._fmt(v, Number(el.dataset.d));
      el.classList.toggle("na", v == null);
    });
    this._$("[data-u]").textContent = this._num("temperature") == null ? "" : ` ${this._unit("temperature")}`;
    this._iconShown();
    this._updateAlert();
    this._updateFrost();
    this._updateStrikes();
    this._$$("[data-extra]").forEach((el) => this._updateExtra(el));
    if (this._extra.some((key) => RAIN_SUMS.includes(key))) this._fetchRainSums();
    if (this._extra.includes("rain_24h") && !this._state("rain_24h")) this._fetchRain24();
    this._updateHighLow();
    this._updateBackground();
    this._updateSun();
  }

  /** The text belongs to the image: the forecast from the barometer, or the weather entity. */
  _iconShown() {
    const el = this._$("#condition"), icon = this._icon;
    if (!el || !icon) return;
    const outlook = icon.outlook, condition = outlook ? null : icon._condition();
    el.textContent = outlook ? outlook.text : condition ? condition.text : "";
    el.title = outlook ? outlook.title : "";
    el.dataset.more = this._$("#weather").dataset.more = outlook ? "pressure" : "weather"; // opened by a tap
  }

  /** One column for each hour. */
  _hourColumns() {
    const night = this._nightCheck();
    return this._hourRows().map((r) => ({ hour: r.t, hi: r.temperature, image: this._conditionImage(r.condition, night(r)), rain: r.precipitation, chance: r.precipitation_probability }));
  }

  _drawForecast() {
    const box = this._$("#days"), fc = this._fc, state = this._hass && this._state("weather");
    this._updateHighLow();
    this._updateFrost();
    const soon = this._$(".rain_line"), text = fc && state ? this._rainSoon() : "";
    if (soon) {
      soon.hidden = !text;
      soon.classList.toggle("dry", text === TEXT[this._lang].rain_none);
      soon.lastElementChild.textContent = text;
    }
    if (!box) return;
    const t = TEXT[this._lang], today = new Date().setHours(0, 0, 0, 0), dots = this._$(".dots");
    if (fc) fc.hour = new Date().setMinutes(0, 0, 0);
    const both = !!state && this._hourRows().length > 0, hours = both && this._view === "hours";
    const list = !fc || !state ? [] : hours ? this._hourColumns()
      : this._forecastDays().slice(0, Math.min(this._wantedDays, this._room || FORECAST_DAYS)).map((d) => ({ ...d, image: this._conditionImage(d.condition, false) }));
    dots.hidden = !both || !list.length;
    [...dots.children].forEach((dot, i) => dot.classList.toggle("on", (i === 1) === hours));
    this._$(".root").classList.toggle("hours_on", hours);
    box.style.setProperty("--columns", (this._room || 6) + 0.5);
    if (!list.length) {
      const msg = document.createElement("div");
      msg.className = "msg";
      msg.textContent = fc && fc.waiting ? t.fc_loading : `${t.fc_none} ${this._config.entities.weather}`;
      box.replaceChildren(msg);
      return;
    }
    const bar = this._rainBars(list, hours ? 2 : 5), amounts = list.some((d) => d.rain != null), degrees = (v) => `${this._fmt(v, 0)}°`;
    box.classList.toggle("long", list.some((d) => d.hi != null && d.lo != null && (degrees(d.hi) + degrees(d.lo)).length > 7)); // such as -18° -26°
    box.innerHTML = list.map((d, i) => {
      const label = hours ? this._hourLabel(d.hour, i ? list[i - 1].hour : null) : {};
      const wet = amounts ? (d.rain >= 0.05 || (d.rain > 0 && state.attributes.precipitation_unit === "in") ? this._rainText(d.rain) : "") : d.chance >= 1 ? `${this._fmt(d.chance, 0)} %` : "";
      const name = hours ? label.text : d.day === today ? t.today : new Date(d.day).toLocaleDateString(this._lang, { weekday: "short" });
      return `<div class="day${label.day ? " new_day" : ""}"><div class="name">${name}</div>
        ${d.image ? `<img alt="" ${pictureAttributes(d.image, pictureUrl(this._config.weather_icons, d.image))}>${drawPicture(d.image)}` : `<img alt="" style="visibility:hidden">`}
        <div class="temps"><span class="hi">${d.hi == null ? "–" : degrees(d.hi)}</span>${d.lo == null ? "" : `<span class="lo">${degrees(d.lo)}</span>`}</div>
        <div class="wet">${wet}</div>${bar(d)}</div>`;
    }).join("");
  }

  _tick() {
    if (!this._hass || !this._builtLang) return;
    this._updateSun();
    if (!this._config.entities.weather) return;
    this._updateStrikes();
    // Try again after 5 minutes if there was no forecast
    this._failed = this._fc && this._fc.failed ? (this._failed || 0) + 1 : 0;
    if (this._failed >= 60) this._dropForecast();
    this._subscribeForecast();
    if (this._fc && this._fc.hour !== new Date().setMinutes(0, 0, 0)) this._drawForecast(); // a new day may have begun
  }
}

class FireHd8SmallCardEditor extends FireHd8WeatherCardEditor {
  /** What decides which fields appear. */
  get _kind() { return this._config.image_source === "weather" ? "weather" : this._config.forecast_method === "extended" ? "extended" : "barometer"; }
  get _titles() { return this._form.tabs.map((tab) => tab.title); }
  _makeForm() { this._shown = this._kind; return buildSmallForm(this._kind === "extended", this._kind !== "weather"); }

  _setData(config) {
    this._config = config;
    this._data = { ...DEFAULT_OPTIONS, ...SMALL_OPTIONS, ...config };
  }

  /** The settings for the pressure only appear with the barometer, and the sensors for "extended" only with this method. */
  _update() {
    if (this._shown !== this._kind) {
      this._form = this._makeForm();
      if (this._panels[1]) this._panels[1].schema = this._form.tabs[1].schema;
    }
    super._update();
  }
}

/** Editor of one form without tabs. */
class FireHd8FormEditor extends FireHd8WeatherCardEditor {

  _build() {
    this._form = this._makeForm();
    const version = this._form.schema.pop();
    this.attachShadow({ mode: "open" }).innerHTML = `<style>ha-form { display: block; } .version { margin-top: 24px; color: var(--secondary-text-color); }</style>
      <div class="version">${this._form.computeLabel(version)}: ${version.value}</div>`;
    this._panels = [this._newForm(this._form.schema, (value) => this._formChanged(value))];
    this.shadowRoot.querySelector(".version").before(this._panels[0]);
  }
}

/* ---------- indoor cards: one room, air quality ---------- */

const INDOOR_TEXT = {
  de: {
    select_room: "Bitte einen Temperatursensor auswählen", select_air: "Bitte einen Sensor für die Luftqualität auswählen", air: "Raumluft", day: "Letzte 24 Stunden", now: "Jetzt",
    good: "Angenehm", cool: "Kühl", warm: "Warm", humid: "Zu feucht", dry: "Zu trocken",
    air_now: "Jetzt lüften", keep_closed: "Fenster zu lassen", close_now: "Fenster schließen", drier: "Lüften macht die Luft trockener", damper: "Lüften macht die Luft feuchter", same: "Lüften ändert die Feuchte kaum", inside: "Innen", outside: "außen",
    classes: ["Ausgezeichnet", "Gut", "Leicht belastet", "Mäßig belastet", "Stark belastet", "Sehr stark belastet", "Extrem belastet"],
    indoor_temperature: "Temperatur", indoor_humidity: "Luftfeuchte",
    select_review: "Bitte die Sensoren auswählen, z. B. Temperatur und Regen", select_lightning: "Bitte die Blitzsensoren auswählen", select_pressure: "Bitte einen Luftdrucksensor auswählen", select_rooms: "Bitte die Temperatursensoren der Räume auswählen", window_open: "Fenster offen", door_open: "Tür offen", signs: { light: "Licht an", tv: "Fernseher an", music: "Musik", water: "Wasser", smoke: "Alarm" }, occupied: "Jemand ist da", since: "seit", close_window: "Fenster schließen, es wird kühl",
    close: "Zurück zur Liste", colder: "Kälter", warmer: "Wärmer", heat_on: "An", heat_off: "Aus", manual: "Manuell", from: "Ab", locked: "Am Thermostat ist die Tastensperre aktiv",
    presets: { comfort: "Komfort", eco: "Eco", boost: "Boost", away: "Abwesend", home: "Zuhause", sleep: "Schlafen", holiday: "Urlaub", summer: "Sommerpause" }, fixed: "Beim Thermostat aktiv, hier nicht änderbar",
  },
  en: {
    select_room: "Please select a temperature sensor", select_air: "Please select a sensor for the air quality", air: "Indoor air", day: "Last 24 hours", now: "Now",
    good: "Comfortable", cool: "Cool", warm: "Warm", humid: "Too humid", dry: "Too dry",
    air_now: "Air now", keep_closed: "Keep window closed", close_now: "Close window", drier: "Airing makes the air drier", damper: "Airing makes the air more humid", same: "Airing hardly changes the humidity", inside: "Inside", outside: "outside",
    classes: ["Excellent", "Good", "Slightly polluted", "Moderately polluted", "Heavily polluted", "Severely polluted", "Extremely polluted"],
    indoor_temperature: "Temperature", indoor_humidity: "Humidity",
    select_review: "Please select the sensors, such as temperature and rain", select_lightning: "Please select the lightning sensors", select_pressure: "Please select a pressure sensor", select_rooms: "Please select the temperature sensors of the rooms", window_open: "Window open", door_open: "Door open", signs: { light: "Light on", tv: "TV on", music: "Music", water: "Water", smoke: "Alarm" }, occupied: "Somebody is here", since: "since", close_window: "Close window, getting cool",
    close: "Back to the list", colder: "Colder", warmer: "Warmer", heat_on: "On", heat_off: "Off", manual: "Manual", from: "From", locked: "The thermostat is locked",
    presets: { comfort: "Comfort", eco: "Eco", boost: "Boost", away: "Away", home: "Home", sleep: "Sleep", holiday: "Holiday", summer: "Summer break" }, fixed: "Active on the thermostat, cannot be changed here",
  },
};
const ROOM_OPTIONS = { theme: "ha", chart: true, chart_values: false, chart_comfort: false, chart_humidity: false }, AIR_OPTIONS = { theme: "ha" }, ROOMS_OPTIONS = { theme: "ha", room_chart: false, airing_tip: false }, PRESSURE_OPTIONS = { theme: "ha", design: "barometer" };
const AIR_TILES = { co2: 0, voc: 2, indoor_temperature: 1, indoor_humidity: 0 }; // with their decimals
const BATTERY_WARNING = 20; // %
const AIRING = 1; // g/m³: a smaller difference between inside and outside is hardly noticed
const PERSON = "M12 3.800a3.700 3.700 0 1 1 0 7.400a3.700 3.700 0 0 1 0-7.400zM4.800 20.200c0-4.400 3-7 7.200-7s7.200 2.600 7.200 7z";
const ROOM_SENSORS = ["temperature", "humidity", "window", "battery", "presence"]; // of each room in the card for all rooms and on the Rooms page
const ROOM_LIMITS = ["temperature_from", "temperature_to", "humidity_from", "humidity_to"];
// Symbols of the rooms. Those of an area and the option that switches them; the first ones are the most important.
const SIGN_PATHS = { presence: PERSON, window: WINDOW, battery: BATTERY, door: WINDOW, light: "M9 17.500h6M10 21h4M8.500 14.500a6 6 0 1 1 7 0c-.500.500-.500 1.500-.500 3h-6c0-1.500 0-2.500-.500-3z", tv: "M3.500 7.500h17v12h-17zM8.500 3l3.500 4.500L15.500 3",
  music: "M9 17.500V5l10.500-2v12.500M9 17.500a2.800 2.500 0 1 1-5.600 0a2.800 2.500 0 0 1 5.600 0zM19.500 15.500a2.800 2.500 0 1 1-5.600 0a2.800 2.500 0 0 1 5.600 0z", water: "M12 3c3.500 4.300 6 7.300 6 11a6 6 0 0 1-12 0c0-3.700 2.500-6.700 6-11z", smoke: "M12 3.500L22 20.500H2zM12 10v5M12 17.800v.200" };
const AREA_SWITCHES = { light: "area_lights", window: "area_openings", door: "area_openings", presence: "area_presence", tv: "area_media", music: "area_media", water: "area_alarms", smoke: "area_alarms" };
const AREA_OPTIONS = Object.fromEntries(Object.values(AREA_SWITCHES).map((key) => [key, true]));
const HEATING = "M4 6.500v11M8 6.500v11M12 6.500v11M16 6.500v11M20 6.500v11M4 9h16M4 15h16";

const INDOOR_STYLE = `<style>
  .title { font-size: 1.6em; color: var(--label); margin-bottom: .55em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.2; }
  .head { display: flex; gap: 1.5em; } .head .title { flex: 1; min-width: 0; }
  .battery { flex: none; display: flex; align-items: center; color: var(--label); height: 1.9em; } .battery span { font-size: 1.3em; margin-left: .35em; white-space: nowrap; }
  .battery svg { width: 1.9em; height: 1.9em; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; } .battery rect { fill: currentColor; stroke: none; }
  .battery.low { color: var(--warn); }
  /* review: as high as its content */
  .review_card .reviewhead { height: 3.4em; margin-top: -.7em; } .review_card .yearline:not(.yearhead) { flex: none; height: 3.5em; } .review_card .yearlist { flex: none; overflow: visible; } .review_card .yearlist .yearline:not(.yearhead) { height: 4.2em; }
  .review_card .reviewbox .yearline:last-child { margin-bottom: -.6em; } .review_card .reviewplot { flex: none; height: 25em; } .review_card .reviewbox > p { padding: 1.5em 0; }
  .slim .reviewhead { height: auto; min-height: 3.4em; flex-wrap: wrap; } .slim .reviewhead .note { flex-basis: 100%; margin: 0; padding: 0 0 .5em .75em; text-align: left; font-size: 1.5em; } .slim .reviewhead.top strong { line-height: 1.6; } .slim .reviewhead.top .note { padding-left: 0; }
  .slim .yearline { column-gap: .8em; } .slim .reviewfacts b { font-size: 2.3em; } .slim .reviewfacts span { font-size: 1.3em; } .slim .reviewfacts small { font-size: 1.25em; } .slim .stormhead { font-size: 1.5em; } .slim .reviewplot { height: 22em; }
  /* lightning */
  .bolthead { display: flex; align-items: center; gap: 1.2em; } .bolthead svg, .boltquiet svg { flex: none; fill: var(--sun); } .bolthead svg { width: 4.8em; height: 4.8em; }
  .boltbig { flex: 1; min-width: 0; white-space: nowrap; } .boltbig b { font-weight: 400; font-size: 5.2em; } .boltbig b.words { font-size: 3.2em; } .boltbig i { font-style: normal; font-size: 2.3em; color: var(--unit); margin-left: .25em; }
  .boltnow { flex: none; text-align: right; } .boltnow span { display: block; font-size: 1.7em; line-height: 1.35; white-space: nowrap; } .boltnow .closer { color: var(--warn); }
  .boltplot { flex: none; height: 20em; margin-top: 1.2em; }
  .boltfacts { display: flex; justify-content: space-between; gap: 1em; border-top: 1px solid var(--line); margin-top: 1.1em; padding-top: .9em; } .boltfacts span { display: block; font-size: 1.5em; line-height: 1.3; color: var(--label); white-space: nowrap; } .boltfacts b { font-weight: 400; font-size: 2.5em; line-height: 1.2; } .boltfacts i { font-style: normal; font-size: 1.4em; color: var(--unit); margin-left: .25em; }
  .boltquiet { display: flex; align-items: center; flex-wrap: wrap; gap: .3em 1em; } .boltquiet svg { width: 2.8em; height: 2.8em; fill: var(--label); } .boltquiet b { flex: 1; font-weight: 400; font-size: 1.9em; white-space: nowrap; } .boltquiet span { font-size: 1.5em; color: var(--label); white-space: nowrap; }
  .tight .boltbig b { font-size: 4.2em; } .tight .boltbig b.words { font-size: 2.2em; } .tight .bolthead { gap: .7em; } .tight .bolthead svg { width: 3.4em; height: 3.4em; } .tight .boltnow span { font-size: 1.4em; } .tight .boltplot { height: 16em; } .tight .boltfacts span { font-size: 1.15em; } .tight .boltfacts b { font-size: 2em; }
  .about .dot { width: .65em; height: .65em; margin-right: .45em; }
  .window { display: flex; align-items: center; margin-top: 1em; } .window[hidden] { display: none; } .window span { font-size: 1.5em; line-height: 1.2; margin-left: .4em; min-width: 0; }
  .window svg, .signs svg { flex: none; width: 1.9em; height: 1.9em; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; } .window.cold, .signs .low { color: var(--warn); }
  /* all rooms: one line each */
  .line { display: flex; align-items: center; padding: .85em 0; } .line + .line { border-top: 1px solid var(--line); } .line:first-child { padding-top: 0; } .line:last-child { padding-bottom: 0; }
  .line .dot { flex: none; width: 1.05em; height: 1.05em; margin-right: 1.1em; } .who { flex: 1; min-width: 0; display: flex; align-items: baseline; }
  .who span, .who small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.25; } .who span { flex: 0 1 auto; font-size: 1.9em; } .who small { flex: 1 1 0; font-size: 1.4em; color: var(--label); margin-left: 1em; }
  .signs { flex: none; display: flex; gap: .5em; color: var(--label); margin-left: .6em; } .signs [hidden] { display: none; } .signs .sign_presence { color: ${BLUE}; fill: currentColor; }
  ${SIGN_STYLE}
  .line .humidity { flex: none; width: 6em; text-align: right; color: var(--label); white-space: nowrap; } .line .humidity span { font-size: 1.6em; } .line .humidity .unit { margin-left: .2em; color: inherit; }
  .line .degrees { flex: none; width: 7.8em; text-align: right; white-space: nowrap; } .line .degrees span { font-size: 2.3em; font-weight: bold; }
  .who small i, .who small em { font-style: normal; } .tipped em { color: ${BLUE}; } .who small.tipped, .tight .who small.tipped { ${TIPPED} } .who .tipped em { order: -1; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
  .tight .who { display: block; } .tight .who span, .tight .who small { display: block; margin: 0; } .tight .who span { font-size: 1.6em; } .tight .who small { font-size: 1.25em; }
  .tight .line .dot { margin-right: .9em; } .tight .line .humidity { width: 4.9em; } .tight .line .humidity span { font-size: 1.4em; } .tight .line .degrees { width: 5.9em; } .tight .line .degrees span { font-size: 1.9em; } .tight .signs { gap: .2em; margin-left: .3em; }
  .people.tight .signs { display: grid; grid-template-rows: repeat(2, auto); grid-auto-flow: column; gap: 0 .2em; } .people.tight .signs svg { width: 1.75em; height: 1.75em; } /* one above the other, to leave room for the name */
  .ring { flex: none; position: relative; width: 9.4em; height: 9.4em; } .tight .ring { width: 7.6em; height: 7.6em; }
  .ring svg { width: 100%; height: 100%; display: block; fill: none; stroke-width: 4; } .ring circle { stroke: var(--line); } .ring circle + circle { stroke: ${BLUE}; stroke-linecap: round; }
  .ring span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 2em; } .tight .ring span { font-size: 1.7em; }
  .trend { margin-top: 1.2em; border-top: 1px solid var(--line); padding-top: 1em; }
  .trend figure { position: relative; height: 7em; margin: .7em -1.5em .5em; } .trend svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .trend path { fill: none; stroke: ${ORANGE}; stroke-width: 2.5px; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
  .trend div { position: relative; display: flex; justify-content: space-between; font-size: 1.4em; color: var(--label); line-height: 1.2; } .trend #span { color: var(--fg); }
  .trend path.area { stroke: none; fill: ${ORANGE}; opacity: .16; }
  /* room card in half the width: temperature and ring, below them comfort and today, the chart from edge to edge */
  .room.tight .now { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 1.1em .8em; } .room.tight .now > div:first-child, .room.tight .tempbox { display: contents; }
  .room.tight .temp { font-size: 5.6em; grid-area: 1 / 1; } .room.tight .temp .unit { font-size: .36em; vertical-align: 1.25em; color: var(--label); letter-spacing: 0; }
  .room.tight .ring { grid-area: 1 / 2; justify-self: end; width: 6.4em; height: 6.4em; } .room.tight .ring svg { stroke-width: 3.4; } .room.tight .ring span { font-size: 1.5em; }
  .room.tight .about { grid-area: 2 / 1; margin: 0; font-size: 1.5em; } .room.tight .today { grid-area: 2 / 2; gap: .9em; align-self: center; } .room.tight .today span { font-size: 1.4em; color: var(--label); } .room.tight .today b { font-weight: normal; }
  .room.tight .trend { border: 0; margin-top: .5em; padding-top: .8em; } .room.tight .trend div { font-size: 1.25em; } .room.tight .trend #span { color: var(--label); }
  .room.tight .trend figure { height: 6em; margin: .6em -1.5em; } .room.tight .trend path { stroke-width: 2px; }
  .room.tight.long .temp { font-size: 4.5em; }
  /* card for all rooms: the chart of the room that was tapped, below its line; its area ends at the next line or at the edge of the card */
  .rooms .trend { overflow: hidden; border: 0; margin: 0 -1.5em; padding: 0 1.5em 1em; } .rooms .trend:last-child { margin-bottom: -1.2em; padding-bottom: 1.2em; } .trend + .line { border-top: 1px solid var(--line); }
  .rooms .trend figure { height: 6em; margin-bottom: .6em; } .tight .trend div { font-size: 1.25em; } .rooms.charts_on .line { cursor: pointer; }
  /* options of the chart: comfortable range, reading values, humidity */
  .room .trend svg .limit { stroke: var(--label); stroke-width: 1px; stroke-dasharray: 3 5; opacity: .75; }
  .trend small { position: absolute; right: 1.3em; font-size: 1.15em; line-height: 1; color: var(--label); transform: translateY(-1.25em); } .trend small.under { transform: translateY(.35em); }
  .trend svg .cursor { stroke: var(--label); stroke-width: 1px; } .rooms .trend { touch-action: pan-y; } .trend svg .knob { stroke-width: 10px; stroke: var(--fg); } .room.values_on .trend { touch-action: pan-y; }
  .trend.reading #span { color: var(--fg); white-space: pre; }
  .humid .trend .line, .trend.humid .line { stroke: ${BLUE}; } .humid .trend path.area, .trend.humid path.area { fill: ${BLUE}; }
  .airhead { display: flex; flex-wrap: wrap; align-items: center; gap: .3em 2em; margin-bottom: 1.5em; }
  .airhead .temp .unit { font-size: .3em; vertical-align: 1.55em; margin-left: .3em; letter-spacing: 0; } .airhead .grade { font-size: 1.9em; line-height: 1.2; } .grade .dot { width: .65em; height: .65em; margin-right: .45em; }
  .scale { height: 1em; } .scale em { top: -.5em; width: .7em; height: 2em; margin-left: -.35em; } .ticks { height: 2em; } .ticks span { font-size: 1.3em; }
  .tiles { display: flex; flex-wrap: wrap; border-top: 1px solid var(--line); margin-top: 1em; padding-top: 1em; gap: 1em 0; } .airhead[hidden] + .scale + .ticks + .tiles { border: 0; margin: 0; padding: 0; }
  .tiles > div { flex: 1 0 auto; min-width: 11.5em; padding: 0 1.2em; } .tiles > div + div { border-left: 1px solid var(--line); } .tiles > div:first-child { padding-left: 0; }
  .tiles small { display: block; font-size: 1.4em; color: var(--label); margin-bottom: .45em; line-height: 1.2; } .tiles span { font-size: 2.3em; white-space: nowrap; } .tiles span.unit { font-size: 1.5em; margin-left: .25em; }
  .tight .tiles > div, .tiles.four > div { flex: 1 0 45%; min-width: 0; padding: 0; border: 0; }
  .airing { border-top: 1px solid var(--line); margin-top: 1.1em; padding-top: 1em; font-size: 1em; } .airing b { display: block; font-weight: normal; font-size: 1.8em; line-height: 1.2; }
  .airing span { display: block; font-size: 1.4em; color: var(--label); margin-top: .4em; line-height: 1.2; }
  .msg { font-size: 1.6em; line-height: 1.4; color: var(--label); }
</style>`;
const THEME_HOLDER = `<svg id="theme" hidden><path/></svg>`; // the theme switch of the large card, not shown here
const ROOM_TEMPLATE = `
<div class="root room">
  <section data-page="main">
    <div class="head"><div class="title" id="name"></div><div class="battery" data-more="battery"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${BATTERY}"/><rect x="5" y="9.500" height="5"/></svg><span></span></div></div>
    <div class="now">
      <div>
        <div class="tempbox"><div class="temp" data-more="temperature"><span data-v="temperature" data-d="1"></span><span class="unit" data-u="temperature"></span></div>
          <div class="today" hidden><span data-more="temperature_max"><i class="max">▲</i><b></b></span><span data-more="temperature_min"><i class="min">▼</i><b></b></span></div></div>
        <div class="about"><span id="comfort"><b class="dot"></b><span></span></span></div>
      </div>
      <div class="ring" data-more="humidity"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19.500"/><circle cx="22" cy="22" r="19.500" pathLength="100" transform="rotate(-90 22 22)"/></svg><span></span></div>
    </div>
    <div class="window" data-more="window" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${WINDOW}"/></svg><span></span></div>
    <div class="trend" data-more="temperature"><div><span id="day"></span><span id="span"></span></div>
      <figure><svg viewBox="0 0 ${BUCKETS - 1} 100" preserveAspectRatio="none" aria-hidden="true"><path class="area"/><path class="limit"/><path class="line"/><path class="cursor"/><path class="knob"/></svg><small></small><small></small></figure><div><span>−24 h</span><span>−12 h</span><span id="now"></span></div></div>
    <div class="dots" hidden><b></b><b></b></div>
  </section>
  ${THEME_HOLDER}
</div>`;
const AIR_TEMPLATE = `
<div class="root">
  <section data-page="main">
    <div class="title" id="name"></div>
    <div class="airhead" data-more="iaq"><div class="temp"><span data-v="iaq" data-d="0"></span><span class="unit">IAQ</span></div><div class="grade"><b class="dot"></b><span></span></div></div>
    <div class="scale" data-more="iaq"><div style="flex:100;background:#0aac23"></div><div style="flex:50;background:#fbb315"></div><div style="flex:50;background:#f18a59"></div><div style="flex:150;background:#dc3c3d"></div><em id="marker"></em></div>
    <div class="ticks"><span style="left:0">0</span><span style="left:28.57%">100</span><span style="left:42.86%">150</span><span style="left:57.14%">200</span><span style="left:100%">350</span></div>
    <div class="tiles"></div>
    <div class="airing" data-more="indoor_absolute_humidity" hidden><b></b><span></span></div>
  </section>
  ${THEME_HOLDER}
</div>`;

/** Water in the air in g/m³ from the temperature in °C and the relative humidity in % (Magnus formula). */
const waterInAir = (t, humidity) => 216.7 * ((humidity / 100) * 6.112 * Math.exp((17.62 * t) / (243.12 + t))) / (273.15 + t);
const toCelsius = (t, unit) => (String(unit).includes("F") ? (t - 32) * 5 / 9 : t);

/** The rooms of the card for all rooms; a room may also be only the name of its temperature sensor. heated: on the Rooms page a thermostat is enough. */
const roomList = (config, heated) => (Array.isArray(config && config.rooms) ? config.rooms : [])
  .map((r) => (typeof r !== "string" ? r : heated && isClimate(r) ? { climate: r } : { temperature: r })).filter((r) => r && (r.temperature || (heated && r.climate)));
const isClimate = (id) => String(id).startsWith("climate.");
const roomId = (room) => room.climate || room.temperature; // stands for the room in the editor of the Rooms page

/** Another entity of the same device by its translation key, such as "nextchange_time" of a FRITZ! thermostat. */
function mateOf(hass, id, key) {
  const all = (hass && hass.entities) || {}, device = (all[id] || {}).device_id;
  return device ? Object.keys(all).find((e) => all[e].device_id === device && all[e].translation_key === key && all[e].platform === all[id].platform) : undefined;
}

/** The area of an entity as in Home Assistant: its own, else that of its device, else that of the device this one is a part of, such as a channel of a switch. */
function areaIdOf(hass, id) {
  const h = hass || {}, devices = h.devices || {}, entry = (h.entities || {})[id] || {}, device = devices[entry.device_id] || {};
  return entry.area_id || device.area_id || (devices[device.parent_device_id] || {}).area_id || undefined;
}

/** Lights, media players and binary sensors of an area. Not those that are hidden or only for diagnostics and settings. */
function areaEntities(hass, area) {
  const all = (hass && hass.entities) || {};
  return Object.keys(all).filter((id) => /^(light|media_player|binary_sensor)\./.test(id) && !all[id].hidden && !all[id].entity_category && areaIdOf(hass, id) === area).sort();
}

/** The entities that are not left out (hide). A lamp that is on always counts; a group of lights only while none of its lamps in the area is on. */
function withoutGroups(hass, ids, hide) {
  const members = (id) => [].concat((id.startsWith("light.") && (hass.states[id] || { attributes: {} }).attributes.entity_id) || []);
  const lit = (id) => ids.includes(id) && (hass.states[id] || {}).state === "on";
  return ids.filter((id) => !hide.includes(id) && !members(id).some((lamp) => lit(lamp) && !members(lamp).includes(id))); // some groups name themselves
}

/** The symbol for an entity of an area that is on, open or playing. Else undefined. */
function areaSign(id, s) {
  const kind = s && s.attributes.device_class, domain = id.split(".")[0];
  if (!s) return undefined;
  if (domain === "media_player") return kind === "tv" ? (["playing", "paused", "idle", "on"].includes(s.state) ? "tv" : undefined) : s.state === "playing" ? "music" : undefined;
  if (s.state !== "on") return undefined;
  return domain === "light" ? "light" : { window: "window", opening: "window", door: "door", garage_door: "door", occupancy: "presence", presence: "presence", motion: "presence", moving: "presence", moisture: "water", smoke: "smoke", gas: "smoke", carbon_monoxide: "smoke" }[kind];
}

/** Name of a room: the one that was set, that of its area, else that of the sensor. */
const roomTitle = (hass, room) => roomName(hass, room.name || (((hass && hass.areas) || {})[room.area] || {}).name, room.temperature || room.climate);

/** An area that was just selected in the editor fills in what is still empty: the sensors that Home Assistant knows for the area and, if there is exactly one, the thermostat. */
function fillFromArea(hass, before, room, heated) {
  const area = ((hass && hass.areas) || {})[room.area];
  if (!room.area) delete room.hide;
  if (!area || room.area === (before || {}).area) return room;
  if (!room.humidity && area.humidity_entity_id) room.humidity = area.humidity_entity_id;
  if (!heated) return room;
  if (!room.temperature && area.temperature_entity_id) room.temperature = area.temperature_entity_id;
  const all = hass.entities || {}, found = Object.keys(all).filter((id) => isClimate(id) && !all[id].hidden && areaIdOf(hass, id) === room.area);
  if (!room.climate && found.length === 1) room.climate = found[0];
  return room;
}

/** What the form has to know about the rooms: their names, and what could be left out. */
const formRooms = (hass, rooms) => rooms.map((room) => ({ title: roomTitle(hass, room), found: room.area ? areaEntities(hass, room.area) : null }));

/** The name that was set, else the area of the sensor, else its own name. */
function roomName(hass, name, id) {
  const h = hass || {}, area = (h.areas || {})[areaIdOf(h, id)], s = (h.states || {})[id];
  return name || (area && area.name) || (s && s.attributes.friendly_name) || id;
}

/** A room for a sensor that was just selected in the editor, with humidity and battery of the same device if there is exactly one of each. */
function newRoom(hass, id) {
  const all = (hass && hass.entities) || {}, device = (all[id] || {}).device_id, room = { [isClimate(id) ? "climate" : "temperature"]: id };
  for (const key of device ? ["humidity", "battery"] : []) {
    const found = Object.keys(all).filter((e) => all[e].device_id === device && e.startsWith("sensor.") && ((hass.states[e] || { attributes: {} }).attributes.device_class === key));
    if (found.length === 1) room[key] = found[0];
  }
  const window = isClimate(id) && mateOf(hass, id, "window_open");
  if (window) room.window = window;
  return room;
}

/** Form of the room card, the air card (air), the card for all rooms (rooms: as from formRooms) or the Rooms page of the large card (heated). outside: with the humidity outside. */
function buildIndoorForm(air, rooms, heated, outside) {
  const all = buildConfigForm(), l = all.german ? 1 : 0;
  const theme = all.tabs[0].schema[0].schema.find((s) => s.name === "theme");
  const entity = (name, domain = "sensor") => ({ name, selector: { entity: { filter: [{ domain }] } } });
  const number = (name, unit, max) => ({ name, selector: { number: { min: 0, max, step: 0.5, mode: "box", ...(unit ? { unit_of_measurement: unit } : {}) } } });
  const labels = {
    name: rooms ? ["Title (optional)", "Titel (optional)"] : air ? ["Name (empty = Indoor air)", "Name (leer = Raumluft)"] : ["Name (empty = area or name of the sensor)", "Name (leer = Bereich oder Name des Sensors)"],
    temperature: heated ? ["Temperature sensor (empty = that of the thermostat)", "Temperatursensor (leer = der des Thermostats)"] : ["Temperature sensor", "Temperatursensor"], climate: ["Thermostat (optional)", "Thermostat (optional)"], humidity: ["Humidity sensor (optional)", "Luftfeuchtesensor (optional)"],
    temperature_max: ["Highest temperature today (empty = calculated)", "Höchste Temperatur heute (leer = berechnet)"],
    temperature_min: ["Lowest temperature today (empty = calculated)", "Tiefste Temperatur heute (leer = berechnet)"],
    battery: ["Battery of the sensor (optional)", "Batterie des Sensors (optional)"], window: ["Window (optional)", "Fenster (optional)"], presence: ["Presence or motion sensor (optional)", "Präsenz- oder Bewegungssensor (optional)"],
    sensors: heated ? ["Thermostats or temperature sensors, one for each room", "Thermostate oder Temperatursensoren, je einer pro Raum"] : ["Temperature sensors of the rooms", "Temperatursensoren der Räume"], room_name: ["Name (empty = area or name of the sensor)", "Name (leer = Bereich oder Name des Sensors)"],
    chart: ["Chart of the last 24 hours", "Verlauf der letzten 24 Stunden"], chart_values: ["Read values by dragging", "Werte durch Ziehen ablesen"],
    chart_comfort: ["Show the limits of the comfortable range", "Grenzen des angenehmen Bereichs anzeigen"], chart_humidity: ["Tap to switch to humidity", "Antippen wechselt zur Luftfeuchte"],
    area: ["Area (optional, for symbols of lights, windows, TV …)", "Bereich (optional, für Symbole von Licht, Fenster, TV …)"], hide: ["Leave out these devices of the area", "Diese Geräte des Bereichs weglassen"],
    area_lights: ["Lights", "Licht"], area_openings: ["Windows and doors", "Fenster und Türen"], area_presence: ["Presence and motion", "Anwesenheit und Bewegung"], area_media: ["TV and music", "Fernseher und Musik"], area_alarms: ["Water, smoke and gas", "Wasser, Rauch und Gas"],
    room_chart: ["Tap a room to show its last 24 hours", "Antippen zeigt die letzten 24 Stunden des Raums"],
    airing_tip: ["Room too humid: show whether airing helps", "Raum zu feucht: anzeigen, ob Lüften hilft"],
    temperature_from: ["Comfortable from (empty = 19 °C)", "Angenehm ab (leer = 19 °C)"], temperature_to: ["Comfortable up to (empty = 24 °C)", "Angenehm bis (leer = 24 °C)"],
    humidity_from: ["Humidity from (empty = 40 %)", "Luftfeuchte ab (leer = 40 %)"], humidity_to: ["Humidity up to (empty = 60 %)", "Luftfeuchte bis (leer = 60 %)"],
    iaq: ["Air quality index (IAQ)", "Luftqualitätsindex (IAQ)"], air_quality: ["Air quality as text (empty = from the index)", "Luftqualität als Text (leer = aus dem Index)"],
    co2: ["CO₂ or CO₂ equivalent", "CO₂ oder CO₂-Äquivalent"], voc: ["VOC or VOC equivalent", "VOC oder VOC-Äquivalent"],
    indoor_temperature: ["Temperature", "Temperatur"], indoor_humidity: ["Humidity", "Luftfeuchte"],
    indoor_absolute_humidity: ["Absolute humidity inside (empty = calculated from temperature and humidity)", "Absolute Feuchte innen (leer = aus Temperatur und Luftfeuchte berechnet)"],
    absolute_humidity: ["Absolute humidity outside (empty = calculated from the weather entity)", "Absolute Feuchte außen (leer = aus der Wetter-Entität berechnet)"],
    weather: ["Weather entity (only without a sensor for outside)", "Wetter-Entität (nur ohne Sensor für außen)"],
  };
  const name = { name: "name", selector: { text: {} } };
  // The window detection of FRITZ! thermostats has no device class
  const extras = [{ name: "battery", selector: { entity: { filter: [{ domain: ["sensor", "binary_sensor"], device_class: "battery" }, { domain: "sensor", device_class: "voltage" }] } } },
    { name: "window", selector: { entity: { filter: [{ domain: "binary_sensor", device_class: ["window", "door", "opening"] }, ...(heated ? [{ domain: "binary_sensor", integration: "fritzbox" }] : [])] } } }];
  const range = { name: "", type: "expandable", title: l ? "Angenehmer Bereich" : "Comfortable range", icon: "mdi:emoticon-happy-outline", flatten: true,
    schema: [{ name: "", type: "grid", schema: [number("temperature_from", "", 100), number("temperature_to", "", 100), number("humidity_from", "%", 100), number("humidity_to", "%", 100)] }] };
  return {
    schema: [
      ...(rooms ? [
        { name: "sensors", selector: { entity: { multiple: true, reorder: true, filter: [...(heated ? [{ domain: "climate" }] : []), { domain: "sensor", device_class: "temperature" }] } } },
        ...rooms.map(({ title, found }, i) => ({ name: `room_${i}`, type: "expandable", title, icon: "mdi:home-thermometer-outline",
          schema: [{ name: "name", label: labels.room_name[l], selector: { text: {} } }, { name: "area", selector: { area: {} } },
            ...(heated ? [{ name: "climate", selector: { entity: { filter: [{ domain: "climate" }] } } }, { name: "temperature", selector: { entity: { filter: [{ domain: "sensor", device_class: "temperature" }] } } }] : []), { name: "humidity", selector: { entity: { filter: [{ domain: "sensor", device_class: "humidity" }] } } }, ...extras,
            { name: "presence", selector: { entity: { filter: [{ domain: "binary_sensor", device_class: ["occupancy", "presence", "motion", "moving"] }] } } },
            ...(found && found.length ? [{ name: "hide", selector: { entity: { multiple: true, include_entities: found } } }] : [])] })),
        ...(rooms.some((room) => room.found) ? [{ name: "", type: "expandable", title: l ? "Symbole aus den Bereichen" : "Symbols from the areas", icon: "mdi:lightbulb-on-outline", flatten: true,
          schema: Object.keys(AREA_OPTIONS).map((key) => ({ name: key, selector: { boolean: {} } })) }] : []),
        ...(heated ? [] : [{ name: "", type: "grid", schema: [name, theme] }, { name: "room_chart", selector: { boolean: {} } }]),
        { name: "airing_tip", selector: { boolean: {} } },
        ...(outside ? [{ name: "entities", type: "expandable", expanded: true, title: l ? "Lüften: Feuchte außen" : "Airing: humidity outside", icon: "mdi:window-open-variant", schema: [entity("absolute_humidity"), entity("weather", "weather")] }] : []),
        range,
      ] : air ? [
        { name: "entities", type: "expandable", expanded: true, title: l ? "Sensoren" : "Sensors", icon: "mdi:air-filter", schema: ["iaq", "air_quality", "co2", "voc", "indoor_temperature", "indoor_humidity"].map((key) => entity(key)) },
        { name: "entities", type: "expandable", title: l ? "Lüften: Feuchte innen und außen" : "Airing: humidity inside and outside", icon: "mdi:window-open-variant",
          schema: [entity("indoor_absolute_humidity"), entity("absolute_humidity"), entity("weather", "weather")] },
        { name: "", type: "grid", schema: [name, theme] },
      ] : [
        { name: "entities", type: "expandable", expanded: true, title: l ? "Sensoren" : "Sensors", icon: "mdi:home-thermometer-outline", schema: [...["temperature", "humidity", "temperature_max", "temperature_min"].map((key) => entity(key)), ...extras] },
        { name: "", type: "grid", schema: [name, theme] },
        { name: "", type: "expandable", title: l ? "Verlauf" : "Chart", icon: "mdi:chart-line", flatten: true,
          schema: ["chart", "chart_values", "chart_comfort", "chart_humidity"].map((key) => ({ name: key, selector: { boolean: {} } })) },
        range,
      ]),
      all.schema[all.schema.length - 1], // version
    ],
    computeLabel: (s) => s.label || (labels[s.name] ? labels[s.name][l] : all.computeLabel(s)),
  };
}

/** A chart without every small step of the sensor: means of size values (10 minutes each), joined by a curve, with an area below.
    at: the heights of all values; they are moved onto the curve. */
function smoothCurve(list, y, size, at = []) {
  const parts = [[]], end = BUCKETS - 1;
  for (let i = 0; i < list.length; i += size) {
    const some = list.slice(i, i + size).filter((v) => v != null);
    if (!some.length) { parts.push([]); continue; }
    const last = i + size >= list.length; // the present value stays as it is
    parts[parts.length - 1].push([i ? (last ? end : i + (size - 1) / 2) : 0, Number(y(last ? some[some.length - 1] : some.reduce((a, b) => a + b, 0) / some.length))]);
  }
  let line = "", area = "";
  for (const p of parts.filter((part) => part.length > 1)) {
    let d = `M${p[0].join(" ")}`;
    for (let i = 1; i < p.length; i++) { // level at every point, so the curve never swings beyond the values
      const x = (p[i - 1][0] + p[i][0]) / 2;
      d += `C${x} ${p[i - 1][1]} ${x} ${p[i][1]} ${p[i].join(" ")}`;
      // The dot for reading sits on the curve that is drawn
      for (let k = Math.ceil(p[i - 1][0]); k <= p[i][0]; k++) {
        const f = (k - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
        if (at[k] != null) at[k] = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f * f * (3 - 2 * f);
      }
    }
    line += d;
    area += `${d}L${p[p.length - 1][0]} 170L${p[0][0]} 170Z`;
  }
  return { line, area };
}

/** What the indoor cards have in common: size, theme, taps, and what is comfortable. */
class FireHd8IndoorCard extends FireHd8WeatherCard {
  setConfig(config) {
    super.setConfig({ ...config, theme: (config && config.theme) || "ha", pages: [], fields: [], theme_button: false, temperature_curve: false, daylight: false, night_mode: false, animated_background: false });
  }

  getCardSize() { return this.offsetHeight ? Math.ceil(this.offsetHeight / 50) : 5; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    if (this._builtLang !== this._buildKey) this._build();
    if (this._ready) this._updateValues();
    this._updateSun();
  }

  _build() {
    this._builtLang = this._buildKey;
    this._text = INDOOR_TEXT[this._lang];
    this.shadowRoot.innerHTML = FHD8_STYLE + SMALL_STYLE + INDOOR_STYLE + this._template;
    this._size = null;
    if (this._ready) {
      this._$(".root").addEventListener("click", (e) => {
        const more = e.target.closest("[data-more]");
        if (more && more.classList.contains("trend")) this._tapChart();
        else if (more) this._tap(more.dataset.more);
      });
      this._prepare();
    } else {
      this._$("section").innerHTML = `<div class="msg">${this._text[this._missing]}</div>`;
    }
    this._fit();
  }

  /** Text of a normal size at any width. */
  _fit() {
    const root = this._$(".root"), w = this.clientWidth;
    if (!root || !w) return;
    const size = Math.min(11, Math.max(8.5, w / 46));
    if (size !== this._size) root.style.fontSize = `${size}px`;
    this._size = size;
    root.classList.toggle("tight", w / size < 37);
  }

  _tap(key) { this._moreInfo(this._entityFor(key)); }

  _updateGraphics() {}
  _drawForecast() {}
  _drawCharts() {}
  _needsHistory() { return false; }
  _tick() { if (this._hass && this._builtLang) this._updateSun(); }

  _writeValues() {
    this._$$("[data-v]").forEach((el) => {
      const v = this._num(el.dataset.v);
      el.textContent = v == null ? "–" : this._fmt(v, Number(el.dataset.d));
      el.classList.toggle("na", v == null);
    });
    this._$$("[data-u]").forEach((el) => { el.textContent = this._num(el.dataset.u) == null ? "" : this._unit(el.dataset.u); });
  }
}

/** One room: temperature, humidity, high and low of today and, if wanted, the last 24 hours. */
class FireHd8RoomCard extends FireHd8IndoorCard {
  static getConfigElement() { return newEditor("firehd8-room-card-editor"); }
  static getConfigForm() { return buildIndoorForm(false); }
  static getStubConfig() { return { entities: {}, ...ROOM_OPTIONS }; }

  get _template() { return ROOM_TEMPLATE; }
  get _ready() { return !!this._config.entities.temperature; }
  get _missing() { return "select_room"; }
  _needsHistory() { return this._ready && this._config.chart !== false; }

  _prepare() {
    if (!this._config.entities.humidity) this._$(".ring").remove();
    if (!this._config.entities.battery) this._$(".battery").remove();
    if (!this._config.entities.window) this._$(".window").remove();
    if (!this._needsHistory()) { this._$(".trend").remove(); return; }
    const c = this._config, root = this._$(".root");
    root.classList.toggle("values_on", c.chart_values === true);
    this._$(".dots").hidden = !this._withHumidity;
    this._series = "temperature";
    this._drawn = null;
    this._stopReading();
    clearTimeout(this._seriesTimer);
    if (c.chart_values === true) this._bindReading(this._$(".trend"));
    this._$("#now").textContent = this._text.now;
    this._drawCurve();
    this._fetchHistory();
  }

  async _fetchHistory() {
    if (this._fetching || !this._hass || !this._needsHistory()) return;
    if (this._data && Date.now() - this._data.end < 60000) return;
    this._fetching = true;
    const config = this._config, end = Date.now(), start = end - DAY, keys = this._withHumidity ? ["temperature", "humidity"] : ["temperature"];
    let data = this._data || { start, end: 0 }; // end 0: retry next time
    try {
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(),
        entity_ids: [...new Set(keys.map((key) => config.entities[key]))],
        minimal_response: true, no_attributes: true, significant_changes_only: false,
      });
      data = { start, end };
      for (const key of keys) data[key] = this._bucket(res[config.entities[key]] || [], start, end);
    } catch (e) {
      console.warn("firehd8-weather-card: history fetch failed", e);
    } finally {
      this._fetching = false;
    }
    // The sensor may have been changed while its history was loading: then load again
    if (config !== this._config) { this._fetchHistory(); return; }
    this._data = data;
    this._drawCurve();
  }

  _updateWindow() {
    const el = this._$(".window"), open = el && this._window();
    if (!el) return;
    el.hidden = !open;
    if (!open) return;
    el.classList.toggle("cold", open.cold);
    el.lastElementChild.textContent = open.text;
  }

  _updateBattery() {
    const el = this._$(".battery");
    if (!el) return;
    const { v, unit, percent, flag, low } = this._battery(), t = TEXT[this._lang];
    el.classList.toggle("low", low);
    el.title = low ? t.warn_battery : "";
    el.querySelector("rect").setAttribute("width", v != null && percent ? (Math.min(100, Math.max(0, v)) * 0.11).toFixed(1) : flag === "off" ? 11 : flag ? 1.5 : 0);
    el.lastElementChild.textContent = flag === "on" ? t.warn_battery : flag ? "" : v == null ? "–" : `${this._fmt(v, percent ? 0 : 2)} ${unit}`;
  }

  _updateValues() {
    this._updateToday();
    this._writeValues();
    this._$("#name").textContent = roomName(this._hass, this._config.name, this._config.entities.temperature);
    this._updateBattery();
    this._updateWindow();
    this._$(".root").classList.toggle("long", this._$(".temp [data-v]").textContent.length > 4); // such as −18,8
    const values = ["temperature_max", "temperature_min"].map((key) => this._num(key)), today = this._$(".today");
    today.hidden = values.every((v) => v == null);
    today.querySelectorAll("b").forEach((b, i) => { b.textContent = values[i] == null ? "–" : `${this._fmt(values[i], 1)}°`; });
    const comfort = this._comfort(), el = this._$("#comfort");
    el.hidden = !comfort;
    if (comfort) { el.firstElementChild.style.background = comfort.color; el.lastElementChild.textContent = comfort.text; }
    const ring = this._$(".ring"), humidity = this._num("humidity");
    if (ring) {
      ring.lastElementChild.textContent = humidity == null ? "–" : `${this._fmt(humidity, 0)} %`;
      const part = Math.min(100, Math.max(0, humidity || 0)), arc = ring.querySelector("circle + circle");
      arc.style.display = part ? "" : "none"; // a round line end would leave a dot
      arc.setAttribute("stroke-dasharray", `${part} 100`);
    }
  }

  /** What the chart can show: { key, unit, digits, span: least height, from, to: comfortable range }. */
  get _curve() {
    if (this._series === "humidity") return { key: "humidity", unit: " %", digits: 0, span: 10, from: this._limit("humidity_from", 40), to: this._limit("humidity_to", 60) };
    const f = this._unit("temperature").includes("F");
    return { key: "temperature", unit: "°", digits: 1, span: 2, from: this._limit("temperature_from", f ? 66 : 19), to: this._limit("temperature_to", f ? 75 : 24) };
  }

  get _withHumidity() { return this._config.chart_humidity === true && !!this._config.entities.humidity; }

  /** The last 24 hours; gaps stay open. */
  _drawCurve() {
    const path = this._$(".trend .line"), root = this._$(".root"), tight = root.classList.contains("tight");
    if (!path) return;
    this._drawnTight = tight;
    const c = this._curve, x = this._text, humid = c.key === "humidity";
    const list = [...((this._data && this._data[c.key]) || [])], now = this._num(c.key), known = list.filter((v) => v != null);
    if (known.length && now != null) { list[list.length - 1] = now; known.push(now); }
    const low = Math.min(...known), high = Math.max(...known), room = Math.max(0, c.span - (high - low)) / 2; // a least height, or noise looks like a change
    const y = (v) => (100 - ((v - low + room) / (high - low + 2 * room)) * 100).toFixed(1), value = (v) => `${this._fmt(v, c.digits)}${c.unit}`;
    root.classList.toggle("humid", humid);
    this._$("#day").textContent = this._withHumidity ? `${humid ? x.indoor_humidity : x.indoor_temperature}, 24 h` : x.day;
    // In half the width the high and low of the temperature are right above
    this._rangeText = !known.length ? TEXT[this._lang][this._data ? "nodata" : "loading"] : tight && !humid ? "" : `${value(low)} – ${value(high)}`;
    this._$("#span").textContent = this._rangeText;
    this._$$(".dots b").forEach((dot, i) => dot.classList.toggle("on", (i === 1) === humid));

    // The limits of the comfortable range, if they lie in the chart
    let limits = "";
    this._$$(".trend small").forEach((label, i) => {
      const limit = i ? c.from : c.to, at = known.length ? Number(y(limit)) : -1, shown = this._config.chart_comfort === true && at >= 0 && at <= 100;
      if (shown) limits += `M0 ${at}H${BUCKETS - 1}`;
      label.textContent = shown ? `${this._fmt(limit, limit % 1 ? 1 : 0)}${c.unit}` : "";
      label.style.top = shown ? `${at}%` : "";
      label.classList.toggle("under", at < 22); // no room above the line
    });
    this._$(".trend .limit").setAttribute("d", limits);

    this._drawn = { list, value, at: list.map((v) => (v == null ? null : Number(y(v)))) };
    const curve = smoothCurve(list, y, tight ? 4 : 3, this._drawn.at);
    path.setAttribute("d", curve.line);
    this._$(".trend .area").setAttribute("d", curve.area);
    this._reader = { box: this._$(".trend"), span: this._$("#span"), rest: this._rangeText, start: this._data ? this._data.start : 0, ...this._drawn };
    if (this._readAt != null) this._read(this._readAt);
  }

  _tapChart() {
    if (this._dragged) { this._dragged = false; return; }
    if (this._withHumidity) this._showSeries(this._series === "humidity" ? "temperature" : "humidity");
    else this._moreInfo(this._entityFor("temperature"));
  }

  /** Temperature or humidity; after a minute (idle_return) back to the temperature. */
  _showSeries(key) {
    this._series = key;
    clearTimeout(this._seriesTimer);
    const s = Number(this._config.idle_return);
    if (key === "humidity" && s > 0) this._seriesTimer = setTimeout(() => this._showSeries("temperature"), s * 1000);
    if (this._drawn) this._drawCurve();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._readTimer);
    this._readAt = null;
    this._showSeries("temperature"); // also stops its timer
  }

  _fit() {
    super._fit();
    const root = this._$(".root");
    if (root && this._$(".trend .line") && this._drawnTight !== root.classList.contains("tight")) this._drawCurve();
  }

  _tick() {
    super._tick();
    // New day without new sensor data: do not keep showing the values of yesterday
    if (this._hass && this._builtLang && this._ready && this._today && this._today.midnight !== new Date().setHours(0, 0, 0, 0)) this._updateValues();
  }
}

/** All rooms, one line each. */
class FireHd8RoomsCard extends FireHd8IndoorCard {
  static getConfigElement() { return newEditor("firehd8-rooms-card-editor"); }
  static getConfigForm() { return null; } // its form changes with the rooms, which only the editor above can do
  static getStubConfig() { return { rooms: [], ...ROOMS_OPTIONS }; }

  setConfig(config) {
    const rooms = roomList(config);
    if (config && config.rooms != null && (!Array.isArray(config.rooms) || rooms.length < config.rooms.length)) throw new Error("rooms: must be a list, and every room needs a temperature sensor");
    const { absolute_humidity, weather } = (config && config.entities) || {}; // outside, for the option airing_tip
    super.setConfig({ ...config, rooms, entities: { absolute_humidity, weather } });
  }

  get _template() {
    return `<div class="root rooms"><section data-page="main"><div class="title" id="name"></div><div class="lines">${this._config.rooms.map((room, i) => `
      <div class="line" data-more="temperature:${i}"><b class="dot"></b><div class="who"><span></span><small></small></div>
        ${roomSigns(signsOf(room), (key) => ` data-more="${key}:${i}"`)}
        <div class="humidity"${room.humidity ? ` data-more="humidity:${i}"><span data-v="humidity:${i}" data-d="0"></span><span class="unit" data-u="humidity:${i}"></span>` : ">"}</div>
        <div class="degrees"><span data-v="temperature:${i}" data-d="1"></span></div></div>`).join("")}</div></section>${THEME_HOLDER}</div>`;
  }
  get _ready() { return this._config.rooms.length > 0; }
  get _missing() { return "select_rooms"; }

  _prepare() {
    this._$("#name").textContent = this._config.name || "";
    this._$("#name").hidden = !this._config.name;
    this._$(".root").classList.toggle("charts_on", this._config.room_chart === true);
    this._$(".root").classList.toggle("people", this._config.rooms.some((room) => room.presence || room.area));
    this._past = {};
    this._open(null);
  }

  /* ----- option room_chart: the last 24 hours of the room that was tapped ----- */

  /** A tap on the line shows the temperature, on the humidity the humidity; the same tap again closes it. Symbols open their sensor. */
  _tap(key) {
    if (this._config.room_chart !== true || !/^(temperature|humidity):/.test(key)) super._tap(key);
    else this._open(key === this._opened ? null : key);
  }

  /** A tap on the chart opens the sensor in Home Assistant. */
  _tapChart() {
    if (this._dragged) { this._dragged = false; return; }
    this._moreInfo(this._entityFor(this._opened));
  }

  /** key: "temperature:0", or null to close. It closes by itself after a minute (idle_return). */
  _open(key) {
    this._opened = key;
    clearTimeout(this._closeTimer);
    const old = this._$(".trend");
    if (old) old.remove();
    this._stopReading();
    if (!key) return;
    this._closeLater();
    const [kind, i] = key.split(":"), x = this._text;
    this._$$(".line[data-more]")[i].insertAdjacentHTML("afterend", `<div class="trend${kind === "humidity" ? " humid" : ""}" data-more="${key}"><div><span>${x[`indoor_${kind}`]}, 24 h</span><span id="span"></span></div>
      <figure><svg viewBox="0 0 ${BUCKETS - 1} 100" preserveAspectRatio="none" aria-hidden="true"><path class="area"/><path class="line"/><path class="cursor"/><path class="knob"/></svg></figure><div><span>−24 h</span><span>−12 h</span><span>${x.now}</span></div></div>`);
    const el = this._$(".trend");
    this._bindReading(el);
    for (const type of ["pointerdown", "pointermove"]) el.addEventListener(type, () => this._closeLater()); // not while it is read
    this._drawRoom();
    this._fetchHistory();
  }

  _closeLater() {
    const s = Number(this._config.idle_return);
    clearTimeout(this._closeTimer);
    if (s > 0) this._closeTimer = setTimeout(() => this._open(null), s * 1000);
  }

  _needsHistory() { return !!this._opened; }

  async _fetchHistory() {
    const key = this._opened, all = this._past, known = all && all[key], end = Date.now(), start = end - DAY;
    if (!key || !this._hass || (known && (known.loading || end - known.end < 60000))) return;
    const id = this._config.entities[key];
    all[key] = { ...known, loading: true };
    try {
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(), entity_ids: [id],
        minimal_response: true, no_attributes: true, significant_changes_only: false,
      });
      all[key] = { list: this._bucket(res[id] || [], start, end), end };
    } catch (e) {
      console.warn("firehd8-weather-card: history fetch failed", e);
      all[key] = { list: (known && known.list) || [], end: 0 }; // retry next time
    }
    if (all === this._past) this._drawRoom(); // else the card was changed meanwhile
  }

  _drawRoom() {
    const el = this._$(".trend"), key = this._opened;
    if (!el || !key) return;
    const humid = key.startsWith("humidity"), digits = humid ? 0 : 1, least = humid ? 10 : 2, data = this._past[key] || {}, now = this._num(key);
    const list = [...(data.list || [])], value = (v) => `${this._fmt(v, digits)}${humid ? " %" : "°"}`;
    if (now != null && list.some((v) => v != null)) list[list.length - 1] = now;
    const known = list.filter((v) => v != null), low = Math.min(...known), high = Math.max(...known), room = Math.max(0, least - (high - low)) / 2; // a least height, as in the room card
    const y = (v) => (100 - ((v - low + room) / (high - low + 2 * room)) * 100).toFixed(1), at = list.map((v) => (v == null ? null : Number(y(v))));
    const curve = smoothCurve(list, y, this._$(".root").classList.contains("tight") ? 4 : 3, at);
    el.querySelector(".line").setAttribute("d", curve.line);
    el.querySelector(".area").setAttribute("d", curve.area);
    const rest = known.length ? `${value(low)} – ${value(high)}` : TEXT[this._lang][data.list ? "nodata" : "loading"];
    this._reader = { box: el, span: el.querySelector("#span"), rest, start: (data.end || Date.now()) - DAY, list: known.length ? list : [], at, value };
    this._read(this._readAt);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._opened) this._open(null);
  }

  _updateValues() {
    this._writeValues();
    this._$$(".line[data-more]").forEach((line, i) => {
      const at = `:${i}`, $ = (sel) => line.querySelector(sel), room = this._config.rooms[i], comfort = this._comfort(at), degrees = $(".degrees span");
      if (comfort) degrees.textContent += "°";
      $(".dot").style.background = comfort ? comfort.color : "#777";
      $(".who span").textContent = roomTitle(this._hass, room);
      this._writeComfort($(".who small"), at);
      this._updateSigns(line, i);
    });
    this._drawRoom();
  }
}

/** Air quality with its scale, up to four values and what airing does to the humidity. */
class FireHd8AirCard extends FireHd8IndoorCard {
  static getConfigElement() { return newEditor("firehd8-air-card-editor"); }
  static getConfigForm() { return buildIndoorForm(true); }
  static getStubConfig() { return { entities: {}, ...AIR_OPTIONS }; }

  get _template() { return AIR_TEMPLATE; }
  get _ready() { return ["iaq", "co2", "voc"].some((key) => this._config.entities[key]); }
  get _missing() { return "select_air"; }

  _prepare() {
    const e = this._config.entities, t = TEXT[this._lang], x = this._text;
    this._$("#name").textContent = this._config.name || x.air;
    if (!e.iaq) this._$$(".airhead, .scale, .ticks").forEach((el) => { el.hidden = true; });
    const tiles = Object.entries(AIR_TILES).filter(([key]) => e[key]);
    this._$(".tiles").hidden = !tiles.length;
    this._$(".tiles").classList.toggle("four", tiles.length > 3); // two rows of two
    this._$(".tiles").innerHTML = tiles.map(([key, digits]) =>
      `<div data-more="${key}"><small>${x[key] || t[key]}</small><span data-v="${key}" data-d="${digits}"></span><span class="unit" data-u="${key}"></span></div>`).join("");
  }

  /** "CO₂" or "CO₂ equivalent": many air quality sensors only estimate the value from other gases. */
  _nameGases() {
    for (const [key, name] of [["co2", "CO₂"], ["voc", "VOC"]]) {
      const label = this._$(`.tiles [data-more="${key}"] small`), id = this._config.entities[key], a = (this._hass.states[id] || { attributes: {} }).attributes;
      const measured = /^(carbon_dioxide|volatile_organic_compounds)/.test(a.device_class || "") && !/[aä]quivalent|equivalent|eco2/i.test(`${id} ${a.friendly_name}`);
      if (label) label.textContent = measured ? name : TEXT[this._lang][key];
    }
  }

  _entityFor(key) {
    const e = this._config.entities;
    return e[key] || (key === "indoor_absolute_humidity" ? e.indoor_humidity : undefined);
  }

  _updateValues() {
    this._writeValues();
    this._nameGases();
    const iaq = this._num("iaq"), s = this._state("air_quality"), x = this._text, grade = this._$(".grade"), marker = this._$("#marker");
    const own = s && !["unknown", "unavailable", ""].includes(s.state) ? s.state : "";
    grade.hidden = iaq == null && !own;
    grade.firstElementChild.style.background = iaq == null ? "#777" : iaqColor(iaq);
    grade.lastElementChild.textContent = own || (iaq == null ? "" : x.classes[[50, 100, 150, 200, 250, 350].filter((max) => iaq > max).length]);
    marker.hidden = iaq == null;
    if (iaq != null) marker.style.left = `${(Math.min(Math.max(iaq, 0), IAQ_MAX) / IAQ_MAX) * 100}%`;

    const inside = this._insideWater(), outside = this._outsideWater(), box = this._$(".airing");
    box.hidden = inside == null || outside == null;
    if (box.hidden) return;
    const less = inside - outside;
    box.firstElementChild.textContent = less >= AIRING ? x.drier : less <= -AIRING ? x.damper : x.same;
    box.lastElementChild.textContent = `${x.inside} ${this._fmt(inside, 1)} g/m³, ${x.outside} ${this._fmt(outside, 1)} g/m³`;
  }
}

class FireHd8RoomCardEditor extends FireHd8FormEditor {
  _makeForm() { return buildIndoorForm(false); }
  _setData(config) { this._config = config; this._data = { ...ROOM_OPTIONS, ...config }; }
}

class FireHd8RoomsCardEditor extends FireHd8FormEditor {
  _makeForm() { return buildIndoorForm(false, this._names(), false, (this._config || {}).airing_tip === true); }
  _names() { return formRooms(this._hass, roomList(this._config)); }

  /** The form knows a list of sensors, and a section for each room. */
  _setData(config) {
    const { rooms: _, ...rest } = config, rooms = roomList(config);
    this._config = config;
    this._data = { ...ROOMS_OPTIONS, ...AREA_OPTIONS, ...rest, sensors: rooms.map((r) => r.temperature), ...Object.fromEntries(rooms.map((r, i) => [`room_${i}`, r])) };
  }

  _update() {
    const names = JSON.stringify([this._names(), this._config.airing_tip === true]);
    if (names !== this._shown) {
      this._shown = names;
      this._panels[0].schema = this._makeForm().schema.slice(0, -1); // without the version
    }
    super._update();
  }

  _formChanged(value) {
    const before = roomList(this._config), sensors = [...new Set(value.sensors || [])], config = { ...this._config };
    const filled = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== "" && v != null && !(Array.isArray(v) && !v.length)));
    for (const [key, v] of Object.entries(value)) {
      if (key === "sensors" || /^room_\d+$/.test(key)) continue;
      if (v === "" || v == null) delete config[key];
      else if (key in config || v !== this._data[key]) config[key] = v;
    }
    config.rooms = sensors.join() === before.map((r) => r.temperature).join()
      ? before.map((r, i) => fillFromArea(this._hass, r, { ...filled(value[`room_${i}`] || r), temperature: r.temperature }))
      : sensors.map((id) => before.find((r) => r.temperature === id) || newRoom(this._hass, id));
    this._save(config);
  }
}

/** The forecast from the air pressure on its own: as a round barometer, or large in front of the curve of the pressure. */
class FireHd8PressureCard extends FireHd8IndoorCard {
  static getConfigElement() { return newEditor("firehd8-pressure-card-editor"); }
  static getConfigForm() { return buildPressureForm(true); }
  static getStubConfig() { return { entities: {}, ...PRESSURE_OPTIONS }; }

  get _template() { return `<div class="root"><section data-page="main"><div id="outlook"></div></section>${THEME_HOLDER}</div>`; }
  get _ready() { return !!(this._config.entities.pressure || this._config.entities.weather); }
  get _missing() { return "select_pressure"; }

  _prepare() {
    this._embedded = [];
    this._addForecast(this._$("#outlook"), this._config.design === "forecast" ? "wide" : "dial").toggleAttribute("card", true);
  }

  _updateValues() { for (const el of this._embedded) el.hass = this._hass; }

  _fit() {
    super._fit();
    for (const el of this._embedded) el.toggleAttribute("tight", this._$(".root").classList.contains("tight"));
  }
}

/** Form of the pressure card: only what it needs. extended: with the sensors for that method. */
function buildPressureForm(extended) {
  const all = buildConfigForm(), l = all.german ? 1 : 0;
  const find = (list, ok) => list.reduce((found, s) => found || (ok(s) ? s : s.schema && find(s.schema, ok)), undefined), named = (name) => find(all.schema, (s) => s.name === name);
  const labels = { design: ["Look", "Aussehen"], pressure: ["Pressure sensor", "Luftdrucksensor"], weather: extended ? ["Weather entity (without a pressure sensor, and for clouds at night)", "Wetter-Entität (ohne Luftdrucksensor, und für die Wolken bei Nacht)"] : ["Weather entity (only without a pressure sensor)", "Wetter-Entität (nur ohne Luftdrucksensor)"],
    raining: ["Rain sensor (on while it rains)", "Regensensor (an, solange es regnet)"] };
  return {
    schema: [
      { name: "entities", type: "expandable", expanded: true, title: l ? "Luftdruck" : "Air pressure", icon: "mdi:gauge", schema: [named("pressure"), { name: "weather", selector: { entity: { filter: [{ domain: "weather" }] } } }] },
      { name: "", type: "grid", schema: [
        { name: "design", selector: { select: { mode: "dropdown", options: [{ value: "barometer", label: l ? "Rundes Barometer" : "Round barometer" }, { value: "forecast", label: l ? "Große Vorhersage mit Verlauf" : "Large forecast with curve" }] } } },
        named("theme")] },
      named("forecast_method"),
      ...(extended ? [extendedSensors(named, l)] : []),
      named("altitude"), named("weather_icons"),
      all.schema[all.schema.length - 1], // version
    ],
    computeLabel: (s) => (labels[s.name] ? labels[s.name][l] : all.computeLabel(s)),
  };
}

class FireHd8PressureCardEditor extends FireHd8FormEditor {
  get _extended() { return this._config.forecast_method === "extended"; }
  _makeForm() { this._shown = this._extended; return buildPressureForm(this._extended); }
  _setData(config) { this._config = config; this._data = { ...DEFAULT_OPTIONS, ...PRESSURE_OPTIONS, ...config }; }

  /** The sensors for "extended" only appear with this method. */
  _update() {
    if (this._shown !== this._extended) {
      const { schema, computeLabel } = this._makeForm();
      this._panels[0].computeLabel = computeLabel;
      this._panels[0].schema = schema.slice(0, -1); // without the version
    }
    super._update();
  }
}

/** Only lightning: the last strike and, as chosen, the last 24 hours or rings with the distance. One line without a thunderstorm. */
class FireHd8LightningCard extends FireHd8IndoorCard {
  static getConfigElement() { return newEditor("firehd8-lightning-card-editor"); }
  static getConfigForm() { return buildLightningForm(); }
  static getStubConfig() { return { entities: {}, ...LIGHTNING_OPTIONS }; }

  setConfig(config) { super.setConfig({ ...config, lightning_page: true, lightning_line: false, lightning_flash: false }); }

  get _template() { return `<div class="root"><section data-page="main"></section>${THEME_HOLDER}</div>`; }
  get _ready() { return !!this._strikeKey; }
  get _missing() { return "select_lightning"; }
  get _design() { const design = this._config.design; return !this._config.entities.lightning_distance && design === "rings" ? "compact" : ["compact", "rings"].includes(design) ? design : LIGHTNING_OPTIONS.design; }

  _prepare() {}
  _updateValues() { this._updateStrikes(); this._drawStorm(); }
  _fit() { super._fit(); if (this._hass && this._ready) this._drawStorm(); }
  _tick() {
    super._tick();
    if (!this._hass || !this._builtLang || !this._ready) return;
    this._updateStrikes();
    const minute = Math.floor(Date.now() / 60000);
    if (minute !== this._minute) { this._minute = minute; this._drawStorm(); }
  }

  _drawStorm() {
    const box = this._$("section");
    if (!box || !this._hass || !this._ready) return;
    const t = TEXT[this._lang], e = this._config.entities, now = Date.now(), last = this._lastStrike, d = this._num("lightning_distance"), unit = esc(this._strikeUnit), more = e.lightning_distance ? "lightning_distance" : this._strikeKey;
    const sign = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 1.500L4.500 13.500h6L8.500 22.500L19.500 9.500h-6.500z"/></svg>`, far = d == null ? "" : `${this._fmt(d, 0)} ${unit}`;
    if (last == null || now - last >= STORM_OVER) {
      const s = this._state(this._strikeKey), known = last != null || (s && this._strikeValue(this._strikeKey, s.state) != null), lost = !s || ["unavailable", "unknown", ""].includes(s.state) && !known;
      const waiting = last == null && !this._bolts.loaded && now - this._bolts.asked < 20000, gone = s && s.state === "unavailable";
      const when = last == null ? "" : `${t.storm_last}: ${last >= new Date().setHours(0, 0, 0, 0) ? this._time(last) : this._date(last)}${far ? `, ${far}` : ""}`;
      box.innerHTML = `<div class="boltquiet" data-more="${more}">${sign}<b>${lost || gone ? t.storm_lost : waiting ? t.loading : t.storm_quiet}</b><span>${when}</span></div>`;
      return;
    }
    const { count, near } = this._stormToday(), hour = this._strikes.filter((s) => s.t > now - HOUR).reduce((sum, s) => sum + s.n, 0), trend = this._trendText(), design = this._design;
    const fact = (label, v, more = "") => `<div><span>${label}</span><b>${v == null ? "–" : this._fmt(v, 0)}</b>${more && v != null ? `<i>${more}</i>` : ""}</div>`;
    const facts = (e.lightning_count ? fact(t.storm_today, count) : "") + (e.lightning_distance ? fact(t.storm_near, near, unit) : "") + (e.lightning_count ? fact(t.storm_hour, hour) : "");
    box.innerHTML = `<div class="bolthead" data-more="${more}">${sign}<div class="boltbig">${d == null ? `<b class="words">${this._strikeAgo(last)}</b>` : `<b>${this._fmt(d, 0)}</b><i>${unit}</i>`}</div>
      <div class="boltnow">${d == null ? "" : `<span>${this._strikeAgo(last)}</span>`}<span class="${this._stormTrend() > 0 ? "closer" : ""}">${trend}</span></div></div>
      ${design === "compact" ? "" : `<div class="boltplot stormplot ${design}"></div>`}${facts ? `<div class="boltfacts" data-more="${this._strikeKey}">${facts}</div>` : ""}`;
    const plot = box.querySelector(".boltplot");
    if (!plot) return;
    if (design === "rings") this._drawRings(plot);
    else this._drawStrikes(document.createElement("i"), box.querySelector(".boltnow").lastElementChild, plot, true);
  }

  /** The sensor does not know the direction, so a strike is a whole arc around the house. The newest one is the brightest. */
  _drawRings(plot) {
    const W = plot.clientWidth, H = plot.clientHeight, em = this._size || 10, now = Date.now(), unit = this._strikeUnit, limit = unit.startsWith("mi") ? 25 : 40, step = limit / (limit === 25 ? 5 : 4);
    if (!W || !H) return;
    const x = W / 2, y = H - 2.2 * em, most = Math.min(y - 0.4 * em, W / 2 - 1.2 * em), r = (d) => 2.2 * em + (Math.min(d, limit) / limit) * (most - 2.2 * em);
    const arc = (d, style) => `<path d="M${(x - r(d)).toFixed(1)},${y}A${r(d).toFixed(1)},${r(d).toFixed(1)} 0 0 1 ${(x + r(d)).toFixed(1)},${y}" ${style}/>`, scale = Array.from({ length: Math.round(limit / step) }, (_, i) => (i + 1) * step);
    const newest = new Map(this._strikes.filter((s) => s.d != null && s.t > now - HOUR).map((s) => [Math.round(s.d), s])), list = [...newest.values()].sort((a, b) => a.t - b.t);
    plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${arc(limit === 25 ? 5 : 10, `style="fill:var(--sun)" opacity=".1"`)}
      ${scale.map((d) => `${arc(d, `fill="none" style="stroke:var(--dim)" opacity=".6"`)}<text x="${x + r(d)}" y="${y + 1.7 * em}" font-size="${1.4 * em}" text-anchor="middle">${d}</text>`).join("")}
      ${list.map((s, i) => { const last = i === list.length - 1; return arc(s.d, `class="strike_arc" fill="none" style="stroke:var(--sun)" stroke-width="${(last ? 0.4 : 0.22) * em}" opacity="${last ? 1 : (0.7 - ((now - s.t) / HOUR) * 0.55).toFixed(2)}"`); }).join("")}
      <line x1="${x - most}" x2="${x + most}" y1="${y}" y2="${y}" style="stroke:var(--dim)"/><path d="M${x - 0.9 * em},${y}v${-0.9 * em}l${0.9 * em},${-0.8 * em}l${0.9 * em},${0.8 * em}v${0.9 * em}z" style="fill:var(--fg)"/><text x="${x}" y="${y + 1.7 * em}" font-size="${1.4 * em}" text-anchor="middle">${esc(unit)}</text></svg>`;
  }
}

/** Only the review: all years, a year with its months, or a month with its days. */
class FireHd8ReviewCard extends FireHd8IndoorCard {
  static getConfigElement() { return newEditor("firehd8-review-card-editor"); }
  static getConfigForm() { return buildReviewForm(); }
  static getStubConfig() { return { entities: {}, ...REVIEW_OPTIONS }; }

  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 9 }; }

  get _template() { return `<div class="root review_card"><section data-page="main"><div class="reviewbox"></div></section>${THEME_HOLDER}</div>`; }
  get _ready() { return ["temperature", "gust", "wind", "rain", "rain_total"].some((key) => this._config.entities[key]); }
  get _missing() { return "select_review"; }
  get _reviewOpen() { return true; }

  /** What is open; at first, and again after a minute without a touch (idle_return), what is set. */
  get _reviewOf() {
    const now = new Date(), { view } = this._config;
    return this._reviewed || { year: view === "all" ? null : now.getFullYear(), month: view === "month" ? now.getMonth() : null };
  }

  _prepare() {
    this._seen = null;
    const root = this._$(".root");
    root.addEventListener("click", (e) => { const to = e.target.closest("[data-review]"); if (to) this._openReview(to.dataset.review); });
    for (const type of ["pointerdown", "pointermove"]) root.addEventListener(type, () => this._backLater());
  }

  _backLater() {
    clearTimeout(this._backTimer);
    const s = Number(this._config.idle_return);
    if (s > 0) this._backTimer = setTimeout(() => { this._reviewed = null; this._updateValues(true); }, s * 1000);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._backTimer);
  }

  /** Home Assistant reports every change of any entity: only those of this card count, and a new minute. */
  _updateValues(always) {
    const states = Object.values(this._config.entities).map((id) => this._hass.states[id]), minute = Math.floor(Date.now() / 60000), seen = this._seen;
    if (!always && seen && seen.minute === minute && states.every((s, i) => s === seen.states[i])) return;
    this._seen = { minute, states };
    this._fetchReview();
    if (this._reviewOf.year == null && this._reviewOf.month == null) this._fetchRecords();
    this._drawReview();
  }

  _tick() {
    super._tick();
    if (this._hass && this._builtLang && this._ready) this._updateValues();
  }

  _drawCharts() { this._drawReview(); } // the hours of sunshine have arrived

  _fit() {
    super._fit();
    const root = this._$(".root"), w = this.clientWidth;
    if (!root || !w) return;
    this._size = Math.min(11, Math.max(8, w / 46));
    root.style.fontSize = `${this._size}px`;
    this._narrow = w / this._size < 74;
    root.classList.toggle("slim", this._narrow); // not "narrow": that is the large card
    if (this._hass && this._ready) this._drawReview();
  }
}

/** Form of the review card: its sensors, what it shows first, and the theme. */
function buildReviewForm() {
  const all = buildConfigForm(), l = all.german ? 1 : 0;
  const find = (list, name) => list.reduce((found, s) => found || (s.name === name ? s : s.schema && find(s.schema, name)), undefined), named = (names) => names.map((name) => find(all.schema, name));
  return {
    schema: [
      { name: "entities", type: "expandable", expanded: true, title: l ? "Sensoren" : "Sensors", icon: "mdi:calendar-month", schema: named(["temperature", "rain_total", "rain", "gust"]) },
      { name: "entities", type: "expandable", title: l ? "Mehr: Luftdruck, Sonnenstunden, Gewitter" : "More: pressure, sunshine, thunderstorms", icon: "mdi:plus-circle-outline", schema: named(["pressure", "solar_radiation", "illuminance", "lightning_count"]) },
      { name: "", type: "grid", schema: [
        { name: "view", selector: { select: { mode: "dropdown", options: [["month", "This month", "Dieser Monat"], ["year", "This year", "Dieses Jahr"], ["all", "All years", "Alle Jahre"]].map(([value, en, de]) => ({ value, label: l ? de : en })) } } },
        find(all.schema, "theme")] },
      all.schema[all.schema.length - 1], // version
    ],
    computeLabel: (s) => (s.name === "view" ? ["Shows first", "Zeigt zuerst"][l] : all.computeLabel(s)),
  };
}

class FireHd8ReviewCardEditor extends FireHd8FormEditor {
  _makeForm() { return buildReviewForm(); }
  _setData(config) { this._config = config; this._data = { ...REVIEW_OPTIONS, ...config }; }
}

/** Form of the lightning card: its sensors, the look and the theme. */
function buildLightningForm() {
  const all = buildConfigForm(), l = all.german ? 1 : 0;
  const find = (list, name) => list.reduce((found, s) => found || (s.name === name ? s : s.schema && find(s.schema, name)), undefined);
  return {
    schema: [
      { name: "entities", type: "expandable", expanded: true, title: l ? "Blitzsensor, z. B. Ecowitt WH57" : "Lightning sensor, such as Ecowitt WH57", icon: "mdi:weather-lightning", schema: LIGHTNING.map((name) => find(all.schema, name)) },
      { name: "", type: "grid", schema: [
        { name: "design", selector: { select: { mode: "dropdown", options: [["compact", "Compact", "Kompakt"], ["history", "Last 24 hours", "Letzte 24 Stunden"], ["rings", "Rings with the distance", "Entfernungsringe"]].map(([value, en, de]) => ({ value, label: l ? de : en })) } } },
        find(all.schema, "theme")] },
      all.schema[all.schema.length - 1], // version
    ],
    computeLabel: (s) => (s.name === "design" ? ["Look", "Aussehen"][l] : all.computeLabel(s)),
  };
}

class FireHd8LightningCardEditor extends FireHd8FormEditor {
  _makeForm() { return buildLightningForm(); }
  _setData(config) { this._config = config; this._data = { ...LIGHTNING_OPTIONS, ...config }; }
}

class FireHd8AirCardEditor extends FireHd8FormEditor {
  _makeForm() { return buildIndoorForm(true); }
  _setData(config) { this._config = config; this._data = { ...AIR_OPTIONS, ...config }; }
}

/** Card picker and card editor of Home Assistant, loaded with the editor of a stack card. False if they are not available. */
let cardEditors;
function loadCardEditors() {
  const ready = () => !!customElements.get("hui-card-picker") && !!customElements.get("hui-card-element-editor");
  if (ready()) return Promise.resolve(true);
  cardEditors = cardEditors || (async () => {
    try {
      const name = "hui-vertical-stack-card", late = new Promise((resolve) => setTimeout(resolve, 5000));
      if (!customElements.get(name)) (await window.loadCardHelpers()).createCardElement({ type: "vertical-stack", cards: [] });
      await Promise.race([customElements.whenDefined(name), late]);
      await customElements.get(name).getConfigElement();
    } catch (e) { console.warn("firehd8-weather-card: card editor", e); }
    return ready();
  })();
  return cardEditors;
}

customElements.define("firehd8-pressure-forecast", FireHd8PressureForecast);
customElements.define("firehd8-weather-card-editor", FireHd8WeatherCardEditor);
customElements.define("firehd8-weather-card", FireHd8WeatherCard);
customElements.define("firehd8-weather-card-small-editor", FireHd8SmallCardEditor);
customElements.define("firehd8-weather-card-small", FireHd8SmallCard);
customElements.define("firehd8-room-card-editor", FireHd8RoomCardEditor);
customElements.define("firehd8-room-card", FireHd8RoomCard);
customElements.define("firehd8-rooms-card-editor", FireHd8RoomsCardEditor);
customElements.define("firehd8-rooms-card", FireHd8RoomsCard);
customElements.define("firehd8-pressure-card-editor", FireHd8PressureCardEditor);
customElements.define("firehd8-pressure-card", FireHd8PressureCard);
customElements.define("firehd8-lightning-card-editor", FireHd8LightningCardEditor);
customElements.define("firehd8-lightning-card", FireHd8LightningCard);
customElements.define("firehd8-review-card-editor", FireHd8ReviewCardEditor);
customElements.define("firehd8-review-card", FireHd8ReviewCard);
customElements.define("firehd8-air-card-editor", FireHd8AirCardEditor);
customElements.define("firehd8-air-card", FireHd8AirCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "firehd8-weather-card",
  name: "Fire HD 8 Weather Card",
  description: "Full-screen weather station display for a kiosk tablet (use in a panel view)",
  preview: false,
}, {
  type: "firehd8-weather-card-small",
  name: "Fire HD 8 Weather Card (small)",
  description: "Weather, temperature, humidity and the next days, for any dashboard",
  preview: false,
}, {
  type: "firehd8-room-card",
  name: "Fire HD 8 Room Card",
  description: "Temperature and humidity of one room, with an optional chart of the last 24 hours",
  preview: false,
}, {
  type: "firehd8-rooms-card",
  name: "Fire HD 8 Rooms Card",
  description: "All rooms in one card: temperature, humidity, open windows and low batteries",
  preview: false,
}, {
  type: "firehd8-air-card",
  name: "Fire HD 8 Air Card",
  description: "Indoor air quality, CO₂, VOC and whether airing makes the air drier",
  preview: false,
}, {
  type: "firehd8-pressure-card",
  name: "Fire HD 8 Pressure Card",
  description: "Forecast from the air pressure, as a round barometer or large with the curve of the last 24 hours",
  preview: false,
}, {
  type: "firehd8-lightning-card",
  name: "Fire HD 8 Lightning Card",
  description: "Last strike, its distance and if a thunderstorm comes closer, from a lightning sensor such as the Ecowitt WH57",
  preview: false,
}, {
  type: "firehd8-review-card",
  name: "Fire HD 8 Review Card",
  description: "Months and years in review: temperature, frost and summer days, rain, gusts and records",
  preview: false,
});

console.info(`FIREHD8-WEATHER-CARD v${FHD8_VERSION}`);
