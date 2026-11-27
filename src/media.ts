import assetList from "./data/assetlist.json";

const set = new Set<string>(assetList as string[]);
export const has = (p: string) => set.has(p);

// semantische Footage-Schlüssel -> Dateien
export const VID: Record<string, string[]> = {
  money: ["vid/money_falling_dark.mp4"],
  money2: ["vid/money_counting_machine.mp4"],
  burn: ["vid/money_burning.mp4"],
  chip: ["vid/chip_processor_board.mp4", "vid/chip_chipset_closeup.mp4"],
  chip2: ["vid/chip_board_gold_closeup.mp4", "vid/circuit_board_teal.mp4"],
  datacenter: ["vid/datacenter_hallway.mp4", "vid/datacenter_night.mp4"],
  datacenter2: ["vid/datacenter_server_lights.mp4", "vid/datacenter_rack_lights.mp4"],
  wallstreet: ["vid/wallstreet_signs.mp4", "vid/nyc_night_skyline.mp4"],
  nyc: ["vid/nyc_aerial_night.mp4", "vid/nyc_buildings_night_pan.mp4"],
  phone: ["vid/news_tablet_browsing.mp4"],
  phone2: ["vid/smartphone_texting_night.mp4"],
  trader: ["vid/trader_analyzing_screens.mp4", "vid/numbers_reflection_glasses.mp4"],
  chart_red: ["vid/chart_red_negative_3d.mp4", "vid/bad_investment_chart.mp4"],
  chart_red2: ["vid/chart_red_candles.mp4", "vid/chart_trading_screen.mp4"],
  ticker: ["vid/ticker_numbers_board.mp4", "vid/stock_data_table.mp4"],
  storm: ["vid/storm_lightning_strike.mp4", "vid/storm_dark_clouds.mp4"],
  fireworks: ["vid/fireworks_black_sky.mp4"],
  rocket: ["vid/rocket_launch.mp4"],
  boardroom: ["vid/boardroom_silhouettes.mp4", "vid/boardroom_meeting.mp4"],
  port: ["vid/port_singapore_timelapse.mp4", "vid/cargo_ship_terminal.mp4"],
  press: ["vid/press_journalists_flashes.mp4", "vid/press_reporters_interview.mp4"],
  stressed: ["vid/stressed_man_head_in_hands.mp4", "vid/stressed_businessman_laptop.mp4"],
  dominoes: ["vid/dominoes_falling.mp4"],
  coaster: ["vid/rollercoaster_loop.mp4"],
  alarm: ["vid/alarm_police_lights.mp4"],
  capitol: ["vid/washington_capitol_drive.mp4"],
  whitehouse: ["vid/whitehouse_statue.mp4"],
  handshake: ["vid/handshake_deal.mp4"],
  typing: ["vid/typing_keyboard_closeup.mp4"],
  network: ["vid/network_abstract.mp4", "vid/network_sphere.mp4"],
  clock: ["vid/clock_black.mp4"],
  sky: ["vid/clouds_speeding.mp4"],
  gold: ["vid/abstract_luminous.mp4"],
  money3: ["vid/forex_prices.mp4"],
  analysts: ["vid/gold_coins.mp4"],
  network2: ["vid/hud_graph_growth.mp4"],
  worlddust: ["vid/newspaper_flip.mp4"],
  nycstreet: ["vid/nyc_sky_night.mp4"],
  america: ["vid/nyc_zoomout.mp4"],
  redtunnel: ["vid/red_bokeh.mp4"],
  watch: ["vid/sky_clouds.mp4"],
  europe: ["vid/sky_clouds2.mp4"],
  server3: ["vid/datacenter_night2.mp4"],
  phonebed: ["vid/police_lights.mp4"],
  counting: ["vid/banknotes_falling.mp4"],
  crowd: ["vid/crowd_street_crossing.mp4"],
};

export const vid = (key?: string): string | null => {
  if (!key) return null;
  const list = VID[key] ?? [key.includes("/") ? key : `vid/${key}.mp4`];
  return list.find(has) ?? null;
};

const firstExisting = (cands: string[]) => cands.find(has) ?? null;

// Fotos: img/<id>.jpg|png|jpeg|webp
export const img = (id?: string | null): string | null => {
  if (!id) return null;
  if (id.includes("/")) return has(id) ? id : null;
  return firstExisting(["jpg", "jpeg", "png", "webp"].map((e) => `img/${id}.${e}`));
};

// Freisteller: cut/<id>.png ; Aliase
const CUT_ALIAS: Record<string, string[]> = {
  jensen_cut_1: ["jensen_cut_1"],
  jensen_cut_2: ["jensen_cut_2"],
  jensen_cut_3: ["jensen_cut_3"],
  gpu_cut: ["gpu_1", "gpu_2", "gpu_3"],
  money_stack: ["money_stack"],
  trump_portrait: ["trump_portrait", "trump"],
  bessent_portrait: ["bessent_portrait", "bessent"],
  kress: ["kress"],
  nvidia_hq_1: ["nvidia_hq_1", "nvidia_hq_2"],
  earth_globe: ["earth_globe"],
};
export const cut = (id?: string | null): string | null => {
  if (!id) return null;
  const c = CUT_ALIAS[id] ?? [id];
  return firstExisting(c.flatMap((x) => [`cut/${x}.png`, `cut/${x}.webp`]));
};

export const tex = (id: string): string | null => firstExisting(["jpg", "jpeg", "png"].map((e) => `tex/${id}.${e}`));

export const sfx = (id: string): string | null => {
  const cands = assetList as string[];
  const m = cands.filter((p) => p.startsWith(`sfx/${id}`));
  return m[0] ?? null;
};
export const sfxVariants = (prefix: string): string[] => (assetList as string[]).filter((p) => p.startsWith(`sfx/${prefix}`)).sort();
export const music = (): string[] => (assetList as string[]).filter((p) => p.startsWith("music/")).sort();
