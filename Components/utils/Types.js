const BLUETOOTH_PHASE = {
  sendPass: 0,
  sendPassWait: 1,
  sendCommand: 2,
  sendCommandWait: 3,
  sendToServer: 4,
  sendToServerWait: 5,
  waitVersion: 6,
  unlockDevice: 7,
};
const FONTS = {
  0: 'IRANSans1',
  1: 'montserrat.regular',
  2: 'montserrat.bold',
};
const DEVICE_TYPES_CONVERTER = {
  dor: '3rel',
  grg: 'hoom',
  rom: 'roma',
  hpk: '1rel',
};

const SETUP_COMMAND_TYPES = {
  1: 'o',
  2: 'c',
  3: 'a',
  4: 'b',
  done: 'd',
  password: 'p',
  version: 'v',
};

const COMMAND_TYPES = {
  1: '1',
  2: '2',
  3: '3',
  4: '4',
  relay: 'R',
  secondRelay: 'J',
};

const NEW_COMMAND_TYPES = {
  physicalRemotes: '001',
  virtualKeys: '000',
  relay: '010',
  keysAccess: '011',
  remoteAccess: '100',
  setup: '101',
  stats: '110',
  reserved: '111',
  copy: '0000',
  send: '0001',
  delete: '0010',
  nextLvlReserved: '0011',
  disable: '0100',
  enable: '0101',
  setPassword: '0110',
  lock: '0111',
  resetPassword: '1000',
  getVersion: '1011',
  getLog: '1100',
  getStorage: '1101',
};

const BLUETOOTH_RESPONSES = {
  success: 1,
  invalidCommand: 2,
  incorrectPass: 3,
  addedBefore: 4,
  outOfCharge: 5,
  notSetup: 6,
  incorrectTpPass: 7,
};

const DEVICE_TYPES = {
  remote: 0,
  relay: 1,
  callUse: 3,
  vakera: 4,
  roma: 5,
};

const COOPERATION_TYPES = {
  roma: 'rom',
};

const IMAGE_SIZES = {
  small: 'sm',
  medium: 'md',
  large: 'lg',
};

const HASH_TYPES = {
  highPriority: 'HIGH-PRIORITY',
  ordinary: 'ORDINARY',
  getRequest: 'GET-REQUEST',
  doorRF: 'DOOR',
  fileUploading: 'FILE-UPLOADING',
  reLogin: 'RE-LOGIN',
};

const BLUETOOTH_RESPONSES_TEXT = {
  1: 'success',
  2: 'invalidCommand',
  3: 'incorrectPass',
  4: 'addedBefore',
  5: 'outOfCharge',
  6: 'notSetup',
  7: 'incorrectTpPass',
};

const RELAY_TYPE_A = {
  0: 0x0e,
  1: 0x00,
  2: 0x01,
  3: null,
};

const RELAY_TYPE_B = {
  0: 0x0f,
  1: 0x02,
  2: 0x03,
  3: null,
};
const CUBE_HOOD_ACTIONS = {
  speed: 5,
  dimmer: 6,
  color: 7,
  lightState: 8,
};
const RELAY_TYPE_C = {
  0: 0x10,
  1: 0x04,
  2: 0x05,
  3: null,
};

const RELAY_KEY_NAME = {
  0x00: 'A',
  0x01: 'A',
  0x0e: 'A',
  0x02: 'B',
  0x03: 'B',
  0x0f: 'B',
  0x04: 'C',
  0x05: 'C',
  0x10: 'C',
};

const HOOM_NEW_GEN_CATEGORY = {
  Dashboard: 'Dashboard',
  TrafficReport: 'TrafficReport',
};

const HOOM_NEW_GEN_API_NAME = {
  GetToken: 'GetTokenForHoomNewVersion',
  GetRemainingUseLog: 'CheckUserStateForTrafficReport',
};

const APP_VERSION = {
  0: '۷.۰.۷',
  1: '7.0.7',
};

const ERRORS = {
  UpToDate: 'UpToDate',
  TokenExpired: 'TokenExpired',
  Ping: 'Ping',
  NullException: 'NullException',
};

const COLORS = {
  transparent: 'transparent',
  hexLightGreen: '#1cbb9f',
  hexLightGreenGradient1: '#13826F',
  hexLightGreenGradient2: '#76D6C5',
  hexLightGreenGradient3: '#05251F',
  hexLightGreenGradient4: '#1cbb9f',
  hexLightGreenGradient5: '#D1F1EB',
  rgbLightGreen: 'rgb(28,187,159)',
  hexGradientGreenStart: '#19A88F',
  hexGradientGreenMid: '#16957F',
  hexGradientGreenEnd: '#13826F',
  hexDarkGreen: '#16a086',
  fancyGradient1: '#17ffc6',
  fancyGradient2: '#03448c',
  rgbDarkGreen: 'rgb(22,160,134)',
  hexRed: '#c23a2c',
  hexRedGradient1: '#fa3e3e',
  hexRedGradient2: '#962525',
  hexRedBadge: '#FA3E3E',
  rgbRed: 'rgb(194,58,44)',
  hexPurple: '#8f44ad',
  hexBlue: '#6b92e5',
  rgbPurple: 'rgb(143,68,173)',
  hexWhiteGrey: '#ecf0f1',
  rgbWhiteGrey: 'rgb(236,240,241)',
  hexDarkBlue: '#2d3e52',
  hexDarkBlueGradient1: '#243141',
  hexDarkBlueGradient2: '#425163',
  rgbDarkBlue: 'rgb(45,62,82)',
  hexYellow: '#ffb520',
  rgbYellow: 'rgb(255,181,32)',
  hexBlack: '#23282D',
  hexLightGrey: '#B6B6B8',
  hexLightGrey2: '#a6b4cb',
  hexLightBlack: '#6D6E71',
  hexgrey: '#909395',
  hexSuperLightGray: '#E9E9EA',
  hexNeuGray: '#b9bcc1',
  hexWhiteNeuBg: '#F3F3F3',
  hexWhiteNeuBgGradient1: '#dadada',
  hexWhiteNeuBgGradient2: '#f4f4f4',
  initialBtnGradient1: '#0A0161',
  initialBtnGradient2: '#91B3FA',
  initialBtnGradient3: '#048CBF',
  initialBtnGradient4: '#14C48F',
  smartLockGreen1: '#92ffc0',
  smartLockGreen2: '#002661',
  hexWhite: '#fbfbff',
  hexWhite2: '#FFFFFF',
  hexHoodYellow: '#FFCE00',
  black: '#23282D',
  rgbMidGreen: '#4db848',
  rgbPaleTeal: '#edf8ec',
  rgbLightGold: 'rgb(255, 223, 79)',
  hexUltraLightGreen: '#a3e0d5',
  hexNeuGray2: '#a6b4cb',
  hexUltraDarkGreen: '#116b5b',
  hexUltraDarkYellow: '#f7a500',
  hexUltraLightYellow: '#ffd787',
  welcomeGradient1: '#106f5e',
  welcomeGradient2: '#169680',
};

const LOGIN_TYPES = {
  phone: 'SMS',
  email: 'EMAIL',
};

const SharedTypes = {
  Bluetooth: 'Bluetooth',
  MQTT: 'MQTT',
  GlobalSettings: 'GlobalSettings',
  User: 'User',
  Constants: 'Constants',
  MemoryStorage: 'MemoryStorage',
  DeviceManager: 'DeviceManager',
};

const DeviceTypes = {
  Protocol3: 'dor',
  Hoopark: 'grg',
  roma: 'rom',
  hooparkPlus: 'hpk',
};

const WEB_QUERIES = {
  GetDeviceRemotes: 'get_remotes',
  GetQueryHash: 'get_query_hash',
  DisableRemotes: 'disable_remotes',
  EnableRemotes: 'enable_remotes',
  SetRemoteProperties: 'set_remote_properties',
  AddRemote: 'add_remote',
  RemoveRemotes: 'remove_remotes',
  GetUserId: 'get_user_id',
  ChangeUserAccess: 'change_user_access',
  GetUserBasics: 'get_user_basics',
  GetDevicesList: 'get_devices_list',
  GetServerTime: 'get_server_time',
  GetRemainingTime: 'get_remaining_time',
  GetKeyProperties: 'get_key_properties',
  AdminCheck: 'admin_check',
  GetDeviceProperties: 'get_device_properties',
  GetDeviceStatus: 'get_status',
  SetDeviceInfo: 'set_device_info',
  DropConnection: 'drop_connection',
  GetDevicesPill: 'get_devices_pill',
  CounterLog: 'counter_log',
};

const USER_TYPES = {
  AppUser: 0,
  RemoteUser: 1,
};

module.exports = {
  BLUETOOTH_PHASE,
  SETUP_COMMAND_TYPES,
  COMMAND_TYPES,
  BLUETOOTH_RESPONSES,
  BLUETOOTH_RESPONSES_TEXT,
  DEVICE_TYPES,
  APP_VERSION,
  HASH_TYPES,
  IMAGE_SIZES,
  LOGIN_TYPES,
  NEW_COMMAND_TYPES,
  RELAY_TYPE_A,
  RELAY_TYPE_B,
  RELAY_TYPE_C,
  RELAY_KEY_NAME,
  COLORS,
  SharedTypes,
  DeviceTypes,
  WEB_QUERIES,
  USER_TYPES,
  COOPERATION_TYPES,
  DEVICE_TYPES_CONVERTER,
  ERRORS,
  HOOM_NEW_GEN_CATEGORY,
  HOOM_NEW_GEN_API_NAME,
  FONTS,
  CUBE_HOOD_ACTIONS,
};
