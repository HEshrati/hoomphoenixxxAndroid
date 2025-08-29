import * as ActionTypes from '../Actions/types';
/**
 * @params {String} zoneId
 * @params {String} zoneName
 * @params {String} zoneImgPath
 * @params {String} zoneIconPackage
 * @params {String} zoneIconName
 * @params {boolean} zoneHasImg
 * @params {obj} zoneLoc
 */
const INITIAL_STATE = {
  zoneArray: [],
};

export default (state = INITIAL_STATE, action) => {
  switch (action.type) {
    case ActionTypes.ADD_ZONE:
      return {...state, zoneArray: state.zoneArray.concat(action.payload)};
    case ActionTypes.DELETE_ZONE: {
      const idx = state.zoneArray
        .map(item => item.zoneId)
        .indexOf(action.payload);
      return {
        zoneArray: [
          ...state.zoneArray.slice(0, idx),
          ...state.zoneArray.slice(idx + 1),
        ],
      };
    }
    case ActionTypes.UPDTAE_ZONE_NAME: {
      let idx = state.zoneArray.map(item => item.zoneId).indexOf(action.zoneId);
      const tmpArray = [...state.zoneArray];
      tmpArray[idx].zoneName = action.payload;
      return {
        ...state,
        zoneArray: tmpArray,
      };
    }
    case ActionTypes.UPDTAE_ZONE_ICON: {
      let idx = state.zoneArray.map(item => item.zoneId).indexOf(action.zoneId);
      const tmpArray = [...state.zoneArray];
      tmpArray[idx].zoneIcon = action.payload;
      return {
        ...state,
        zoneArray: tmpArray,
      };
    }
    case ActionTypes.UPDTAE_ZONE_LOCATION: {
      let idx = state.zoneArray.map(item => item.zoneId).indexOf(action.zoneId);
      const tmpArray = [...state.zoneArray];
      tmpArray[idx].zoneLocation = action.payload;
      return {
        ...state,
        zoneArray: tmpArray,
      };
    }
    case ActionTypes.DELETE_ALL_ZONES:
      return INITIAL_STATE;
    default:
      return state;
  }
};
