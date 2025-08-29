import * as ActionTypes from '../Actions/types';
/** device Obj
 * @params {String} peripheral without :
 * @params {String} firmwareVersion
 * @params {B64} sharedKey
 * @params {String} deviceId
 * @params {Boolean} renewSharedKey
 * @params {Boolean} recoverSharedKey
 * @params {Number} deviceModelId
 */
const INITIAL_STATE = {
  devicesArray: [],
};

export default (state = INITIAL_STATE, action) => {
  switch (action.type) {
    case ActionTypes.ADD_DEVICE:
      return {
        ...state,
        devicesArray: state.devicesArray.concat(action.payload),
      };
    case ActionTypes.DELETE_DEVICE: {
      const idx = state.devicesArray
        .map(item => item.deviceId)
        .indexOf(action.payload);
      return {
        devicesArray: [
          ...state.devicesArray.slice(0, idx),
          ...state.devicesArray.slice(idx + 1),
        ],
      };
    }
    case ActionTypes.UPDTAE_FIRMWARE_VERSION: {
      let idx = state.devicesArray
        .map(item => item.deviceId)
        .indexOf(action.deviceId);
      const tmpArray = [...state.devicesArray];
      tmpArray[idx].firmwareVersion = action.payload;
      return {
        ...state,
        devicesArray: tmpArray,
      };
    }
    case ActionTypes.UPDTAE_SHARED_KEY: {
      let idx = state.devicesArray
        .map(item => item.deviceId)
        .indexOf(action.deviceId);
      const tmpArray = [...state.devicesArray];
      tmpArray[idx].sharedKey = action.payload;
      return {
        ...state,
        devicesArray: tmpArray,
      };
    }
    case ActionTypes.DELETE_ALL_DEVICES:
      return INITIAL_STATE;
    default:
      return state;
  }
};
