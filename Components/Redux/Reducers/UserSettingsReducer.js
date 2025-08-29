import * as ActionTypes from '../Actions/types';

const INITIAL_STATE = {
  loginState: false,
  theme: 0,
  language: 0,
  smsState: true,
  emailState: false,
  notifState: false,
  hasPermission: false,
  notificationCount: 0,
  showModal: false,
};

export default (state = INITIAL_STATE, action) => {
  switch (action.type) {
    case ActionTypes.UPDATE_LOGIN_STATE:
      return {...state, loginState: action.payload};
    case ActionTypes.UPDATE_THEME:
      return {...state, theme: action.payload};
    case ActionTypes.UPDATE_LANGUAGE:
      return {...state, language: action.payload};
    case ActionTypes.UPDATE_SMS_STATE:
      return {...state, smsState: action.payload};
    case ActionTypes.UPDATE_EMAIL_STATE:
      return {...state, emailState: action.payload};
    case ActionTypes.UPDATE_NOTIF_STATE:
      return {...state, notifState: action.payload};
    case ActionTypes.UPDATE_HAS_PERMISSION:
      return {...state, hasPermission: action.payload};
    case ActionTypes.UPDATE_NOTIFICATION_COUNT:
      return {...state, notificationCount: action.payload};
    case ActionTypes.UPDATE_SHOW_MODAL:
      return {...state, showModal: action.payload};
    default:
      return state;
  }
};
