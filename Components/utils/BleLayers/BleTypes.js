const FUNCTION_STATES = {
  Hault: 'Hault',
  Active: 'Active',
};

const RESP_TYPES = {
  OK: 'OK',
  Timeout: 'Timeout',
  UnkownError: 'UnkownError',
  NotInRange: 'NotInRange',
  CommunicationError: 'CommunicationError',
  Passed: 'Passed',
};

const LISTENER_TYPES = {
  FindOne: 'FindOne',
  FindAll: 'FindAll',
  MeetCondition: 'MeetCondition',
};

const BLE_STATES = {
  Unknown: 'Unknown',
  Resetting: 'Resetting',
  Unsupported: 'Unsupported',
  Unauthorized: 'Unauthorized',
  PoweredOff: 'PoweredOff',
  PoweredOn: 'PoweredOn',
  Connected: 'Connected',
  Disconnected: 'Disconnected',
};

const BLE_SEND_COMMAND_STATE = {
  TurnBleOn: 'TurnBleOn',
  ConnectToDevice: 'ConnectToDevice',
  ScanForDevice: 'ScanForDevice',
  DiscoverServices: 'DiscoverServices',
  ReadRssi: 'ReadRssi',
  EncounteredError: 'EncounteredError',
  GiveUp: 'GiveUp',
  MonitorForNotification: 'MonitorForNotification',
  Write: 'Write',
  DummyRead: 'DummyRead',
};

const BLE_COMMANDS = {
  Authentication: [0xff],
  SetPassword: [0x14],
  ResetFactory: [0x16],
  LockDevice: [0x15],
  GetVersion: [0x18],
  VirtualKeyCopy: [0x04], // ye kelid e majaazi montasab be ye shakhse khaas misaaze
  VirtualKeyCancel: [0x05], // kelid ro paak mikone
  VirtualKeyDone: [0x07], // done baraaye kelid mifreste
  VirtualKeyRemove: [0x10],
  VirtualKeyRemoveDone: [0x13],
  RelayFunction: [0x08], // ye task baraaye relay ro call mikone
  RemoteCopy: [0x00], // haghighatan remote ro copy mikone
  RemoteCopyDone: [0x03],
  RemoteSend: [0x01], // remote e copy shoda ro repeat mikone
  RemoteRemove: [0x11], // remote e copy shoda ro paak mikone
  RemoteRemoveDone: [0x13], // remote e copy shoda ro paak mikone
  GetLogs: [0x1a],
  BlackListPut: [0x0d],
  BlackListRemove: [0x0c],
  Unkown: 'Unkown',
};

const WIFI_COMMANDS = {
  RelayFunction: [0x08], // ye task baraaye relay ro call mikone
  RemoteSend: [0x01], // remote e copy shoda ro repeat mikone
  Unkown: 'Unkown',
};

const DEVICE_RESPS = {
  Authentication: 0xe9,
  Log: 0xea,
  CommandCommand: 0xeb,
  Version: 0xec,
  NoSlotLeftInBlackList: 0xed,
  AddedBefore: 0xee,
  NoPersonLikeThat: 0xef,
  AlreadyBeenInBlackList: 0xf1,
  Timeout: 0xf2,
  IncorrectPass: 0xf3,
  PermissionDenied: 0xf4,
  BlackList: 0xf5,
  NoSlotLeft: 0xf6,
  RemoteCopied: 0xf7,
  HaveSlot: 0xf8,
  OwnerHasBeenSet: 0xf9,
  PassHasBeenSet: 0xfa,
  FreshDevice: 0xfb,
  DeviceHasBeenLocked: 0xfc,
  CorrectCompanyPass: 0xfd,
  InvalidCommand: 0xfe,
  OK: 0xff,
  OKLegacy: 0x00,
};

const WIFI_DEVICE_RESPS = {
  NoSlotLeftInBlackList: 'ED',
  AddedBefore: 'EE',
  NoPersonLikeThat: 'EF',
  AlreadyBeenInBlackList: 'F1',
  Timeout: 'F2',
  IncorrectPass: 'F3',
  PermissionDenied: 'F4',
  BlackList: 'F5',
  DeviceHasBeenLocked: 'FC',
  CorrectCompanyPass: 'FD',
  InvalidCommand: 'FE',
  OK: 'FF',
};

const DEVICE_RESPS_STRING = {
  0xe9: 'Authentication',
  0xea: 'Log',
  0xeb: 'CommandCommand',
  0xec: 'Version',
  0xed: 'NoSlotLeftInBlackList',
  0xee: 'AddedBefore',
  0xef: 'NoPersonLikeThat',
  0xf1: 'AlreadyBeenInBlackList',
  0xf2: 'Timeout',
  0xf3: 'IncorrectPass',
  0xf4: 'PermissionDenied',
  0xf5: 'BlackList',
  0xf6: 'NoSlotLeft',
  0xf7: 'RemoteCopied',
  0xf8: 'HaveSlot',
  0xf9: 'OwnerHasBeenSet',
  0xfa: 'PassHasBeenSet',
  0xfb: 'FreshDevice',
  0xfc: 'DeviceHasBeenLocked',
  0xfd: 'CorrectCompanyPass',
  0xfe: 'InvalidCommand',
  0xff: 'OK',
};
const BLUETOOTH_ERRORS = {
  NotInRange: 8,
  CommunicationError: 9,
  Timeout: 10,
  UnkownError: 11,
  else: 12,
};
const MQTT_ERRORS = {
  ok: 64,
  deviceNotOnline: 65,
  mqttNetworkError: 66,
};
const KEY_VERSIONS = {
  Relay: 10,
  OneBtn: 1,
  TwoBtn: 2,
  ThreeBtn: 3,
  FourBtn: 4,
  Vakera: 12,
  Calluse: 11,
};

const KEY_TYPES = {
  Relay: 'Relay',
  VirtualRemote: 'VirtualRemote',
  PhysicalRemote: 'PhysicalRemote',
};

const FLOWS = {
  MainFlow: 'MainFlow',
  ReadRSSIFlow: 'ReadRSSIFlow',
};

const ACCESS_TYPES = {
  Disabled: 0,
  Enabled: 1,
};

const HOOPARK_RESPS = {
  OK: 1,
  InvalidCommand: 2,
  IncorrectPassword: 3,
  AddedBefore: 4,
  RemainingCharge: 5,
  FactoryDevice: 6,
  NotValidPass: 7,
};

module.exports = {
  DEVICE_RESPS_STRING,
  DEVICE_RESPS,
  BLE_COMMANDS,
  BLE_SEND_COMMAND_STATE,
  BLE_STATES,
  LISTENER_TYPES,
  RESP_TYPES,
  FUNCTION_STATES,
  KEY_VERSIONS,
  KEY_TYPES,
  FLOWS,
  ACCESS_TYPES,
  HOOPARK_RESPS,
  WIFI_COMMANDS,
  WIFI_DEVICE_RESPS,
  BLUETOOTH_ERRORS,
  MQTT_ERRORS,
};
