import * as ActionTypes from './types';

export const addZone = obj => ({
  type: ActionTypes.ADD_ZONE,
  payload: obj,
});
export const deleteZone = zoneId => ({
  type: ActionTypes.DELETE_ZONE,
  payload: zoneId,
});
export const updateZoneName = (zoneName, zoneId) => ({
  type: ActionTypes.UPDTAE_ZONE_NAME,
  zoneId: zoneId,
  payload: zoneName,
});
export const updateZoneIcon = (zoneIcon, zoneId) => ({
  type: ActionTypes.UPDTAE_ZONE_ICON,
  zoneId: zoneId,
  payload: zoneIcon,
});
export const updateZoneLocation = (zoneLocObj, zoneId) => ({
  type: ActionTypes.UPDTAE_ZONE_LOCATION,
  zoneId: zoneId,
  payload: zoneLocObj,
});
export const deleteAllZones = () => ({
  type: ActionTypes.DELETE_ALL_ZONES,
});
