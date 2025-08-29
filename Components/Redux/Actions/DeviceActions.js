import * as ActionTypes from './types';

export const addDevice = obj => ({
  type: ActionTypes.ADD_DEVICE,
  payload: obj,
});
export const deleteDevice = deviceId => ({
  type: ActionTypes.DELETE_DEVICE,
  payload: deviceId,
});
export const updateFirmwareVersion = (deviceId, firmwareVersion) => ({
  type: ActionTypes.UPDTAE_FIRMWARE_VERSION,
  deviceId: deviceId,
  payload: firmwareVersion,
});
export const updateSharedKey = (deviceId, sharedKey) => ({
  type: ActionTypes.UPDTAE_SHARED_KEY,
  deviceId: deviceId,
  payload: sharedKey,
});
export const deleteAllDevices = () => ({
  type: ActionTypes.DELETE_ALL_DEVICES,
});
