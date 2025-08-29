import * as ActionTypes from './types';

export const addActionGroup = obj => ({
  type: ActionTypes.ADD_ACTION_GROUP,
  payload: obj,
});
export const deleteActionGroupWithId = actionGroupId => ({
  type: ActionTypes.DELETE_ACTION_GROUP_WITH_ID,
  payload: actionGroupId,
});
export const deleteActionGroupWithDeviceId = deviceId => ({
  type: ActionTypes.DELETE_ACTION_GROUP_WITH_DEVICE_ID,
  payload: deviceId,
});
export const updateActionGroupName = (actionGroupId, actionGroupName) => ({
  type: ActionTypes.UPDTAE_ACTION_GROUP_NAME,
  actionGroupId: actionGroupId,
  payload: actionGroupName,
});
export const updateActionGroupZone = (actionGroupId, actionGroupZone) => ({
  type: ActionTypes.UPDTAE_ACTION_GROUP_ZONE,
  actionGroupId: actionGroupId,
  payload: actionGroupZone,
});
export const updateIsAuth = (actionGroupId, actionGroupIsAuth) => ({
  type: ActionTypes.UPDATE_IS_AUTH,
  actionGroupId: actionGroupId,
  payload: actionGroupIsAuth,
});
export const updateSessionEnable = (actionGroupId, isEnable) => ({
  type: ActionTypes.UPDATE_SESSION_ENABLE,
  actionGroupId: actionGroupId,
  payload: isEnable,
});
export const updateIsLimited = (actionGroupId, isLimited) => ({
  type: ActionTypes.UPDATE_IS_LIMITED,
  actionGroupId: actionGroupId,
  payload: isLimited,
});
export const updateRemainingTime = (actionGroupId, date) => ({
  type: ActionTypes.UPDATE_REMAINING_TIME,
  actionGroupId: actionGroupId,
  payload: date,
});
export const updateTriggerActionOption = (
  actionGroupId,
  triggerActionOption,
) => ({
  type: ActionTypes.UPDATE_TRIGGER_ACTION_OPTION,
  actionGroupId: actionGroupId,
  payload: triggerActionOption,
});
export const deleteAllActionGroups = () => ({
  type: ActionTypes.DELETE_ALL_ACTION_GROUPS,
});
