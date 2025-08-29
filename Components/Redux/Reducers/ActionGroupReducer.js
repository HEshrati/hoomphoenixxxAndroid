import * as ActionTypes from '../Actions/types';

/** Action Group Obj
 * @params {String} actionGroupId
 * @params {String} actionGroupName
 * @params {String} zoneId
 * @params {String} deviceId
 * @params {Array} actions
 * @params {String} localId
 * @params {Number} UITypeId
 * @params {String} inviteToken
 * @params {B64} nonce
 * @params {String} ownerId
 * @params {Boolean} isAuth
 * @params {Number} protocolType
 * @params {Boolean} sessionEnable
 * @params {Boolean} isLimited
 * @params {Boolean} remoteAccess
 * @params {Number} triggerActionOption
 * @params {String/Date} remainingTime
 * @params {Boolean} updatable
 * @params {Number} paymentStatusId
 * @params {Number} timezoneOffset
 */
/** Actions Obj
 * @params {String} actionType
 * @params {String} actionTimer
 * @params {String} actionCommandIdx
 * @params {String} actionImgActive
 */
const INITIAL_STATE = {
  actionGroupArray: [],
};

export default (state = INITIAL_STATE, action) => {
  switch (action.type) {
    case ActionTypes.ADD_ACTION_GROUP:
      return {
        ...state,
        actionGroupArray: state.actionGroupArray.concat(action.payload),
      };
    case ActionTypes.DELETE_ACTION_GROUP_WITH_ID: {
      const filteredActionGrps = state.actionGroupArray.filter(
        item => item.actionGroupId !== action.payload,
      );
      return {
        ...state,
        actionGroupArray: filteredActionGrps,
      };
    }
    case ActionTypes.DELETE_ACTION_GROUP_WITH_DEVICE_ID: {
      const filteredActionGrpsDevId = state.actionGroupArray.filter(
        item => item.deviceId !== action.payload,
      );
      return {
        ...state,
        actionGroupArray: filteredActionGrpsDevId,
      };
    }
    case ActionTypes.UPDTAE_ACTION_GROUP_NAME: {
      let idx = state.actionGroupArray
        .map(item => item.actionGroupId)
        .indexOf(action.actionGroupId);
      const tmpArray = [...state.actionGroupArray];
      tmpArray[idx].actionGroupName = action.payload;
      return {
        ...state,
        actionGroupArray: tmpArray,
      };
    }
    case ActionTypes.UPDTAE_ACTION_GROUP_ZONE: {
      let idx = state.actionGroupArray
        .map(item => item.actionGroupId)
        .indexOf(action.actionGroupId);
      const tmpArray = [...state.actionGroupArray];
      tmpArray[idx].zoneId = action.payload;
      return {
        ...state,
        actionGroupArray: tmpArray,
      };
    }
    case ActionTypes.UPDATE_IS_AUTH: {
      let idx = state.actionGroupArray
        .map(item => item.actionGroupId)
        .indexOf(action.actionGroupId);
      const tmpArray = [...state.actionGroupArray];
      tmpArray[idx].isAuth = action.payload;
      return {
        ...state,
        actionGroupArray: tmpArray,
      };
    }
    case ActionTypes.UPDATE_SESSION_ENABLE: {
      let idx = state.actionGroupArray
        .map(item => item.actionGroupId)
        .indexOf(action.actionGroupId);
      const tmpArray = [...state.actionGroupArray];
      tmpArray[idx].sessionEnable = action.payload;
      return {
        ...state,
        actionGroupArray: tmpArray,
      };
    }
    case ActionTypes.UPDATE_REMAINING_TIME: {
      let idx = state.actionGroupArray
        .map(item => item.actionGroupId)
        .indexOf(action.actionGroupId);
      const tmpArray = [...state.actionGroupArray];
      tmpArray[idx].remainingTime = action.payload;
      return {
        ...state,
        actionGroupArray: tmpArray,
      };
    }
    case ActionTypes.UPDATE_IS_LIMITED: {
      let idx = state.actionGroupArray
        .map(item => item.actionGroupId)
        .indexOf(action.actionGroupId);
      const tmpArray = [...state.actionGroupArray];
      tmpArray[idx].isLimited = action.payload;
      return {
        ...state,
        actionGroupArray: tmpArray,
      };
    }
    case ActionTypes.UPDATE_TRIGGER_ACTION_OPTION: {
      let idx = state.actionGroupArray
        .map(item => item.actionGroupId)
        .indexOf(action.actionGroupId);
      const tmpArray = [...state.actionGroupArray];
      tmpArray[idx].triggerActionOption = action.payload;
      return {
        ...state,
        actionGroupArray: tmpArray,
      };
    }
    case ActionTypes.DELETE_ALL_ACTION_GROUPS:
      return INITIAL_STATE;
    default:
      return state;
  }
};
