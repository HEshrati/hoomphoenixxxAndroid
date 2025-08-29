import * as ActionTypes from './types';

export const updateLoginState = loginState => ({
  type: ActionTypes.UPDATE_LOGIN_STATE,
  payload: loginState,
});
export const updateTheme = theme => ({
  type: ActionTypes.UPDATE_THEME,
  payload: theme,
});
export const updateLanguage = language => ({
  type: ActionTypes.UPDATE_LANGUAGE,
  payload: language,
});
export const updateSmsState = smsState => ({
  type: ActionTypes.UPDATE_SMS_STATE,
  payload: smsState,
});
export const updateEmailState = emailState => ({
  type: ActionTypes.UPDATE_EMAIL_STATE,
  payload: emailState,
});
export const updateNotifState = notifState => ({
  type: ActionTypes.UPDATE_NOTIF_STATE,
  payload: notifState,
});
export const updateHasPermission = hasPermission => ({
  type: ActionTypes.UPDATE_HAS_PERMISSION,
  payload: hasPermission,
});
export const updateNotificationCount = count => ({
  type: ActionTypes.UPDATE_NOTIFICATION_COUNT,
  payload: count,
});
export const updateShowModal = modalState => ({
  type: ActionTypes.UPDATE_SHOW_MODAL,
  payload: modalState,
});
