import * as ActionTypes from '../Actions/types';

const INITIAL_STATE = {
  userId: '',
  legacyUserId: '',
  firstName: '',
  lastName: '',
  displayName: '',
  password: '',
  regionId: 0,
  currencyId: 0,
  email: '',
  phoneNumber: '',
  accessToken: '',
  refreshToken: '',
  uniqueUserId: '',
  genderId: 0,
  birthday: 0, //ms
  picture: '', //URL string
  privateKey: '',
  publicKey: '',
  hash: '',
  currentTime: 0,
  cipherPassword: '',
  brokerURL: '',
};

export default (state = INITIAL_STATE, action) => {
  switch (action.type) {
    case ActionTypes.UPDATE_USER_ID:
      return {...state, userId: action.payload};
    case ActionTypes.UPDATE_LEGACY_USER_ID:
      return {...state, legacyUserId: action.payload};
    case ActionTypes.UPDATE_FIRST_NAME:
      return {...state, firstName: action.payload};
    case ActionTypes.UPDATE_LAST_NAME:
      return {...state, lastName: action.payload};
    case ActionTypes.UPDATE_DISPLAY_NAME:
      return {...state, displayName: action.payload};
    case ActionTypes.UPDATE_PASSWORD:
      return {...state, password: action.payload};
    case ActionTypes.UPDATE_EMAIL:
      return {...state, email: action.payload};
    case ActionTypes.UPDATE_PHONE_NUMBER:
      return {...state, phoneNumber: action.payload};
    case ActionTypes.UPDATE_ACCESS_TOKEN:
      return {...state, accessToken: action.payload};
    case ActionTypes.UPDATE_REFRESH_TOKEN:
      return {...state, refreshToken: action.payload};
    case ActionTypes.UPDATE_CURRENCY_ID:
      return {...state, currencyId: action.payload};
    case ActionTypes.UPDATE_REGION_ID:
      return {...state, regionId: action.payload};
    case ActionTypes.UPDATE_UNIQUE_USER_ID:
      return {...state, uniqueUserId: action.payload};
    case ActionTypes.UPDATE_GENDER_ID:
      return {...state, genderId: action.payload};
    case ActionTypes.UPDATE_BIRTHDAY:
      return {...state, birthday: action.payload};
    case ActionTypes.UPDATE_PICTURE:
      return {...state, picture: action.payload};
    case ActionTypes.UPDATE_PRIVATE_KEY:
      return {...state, privateKey: action.payload};
    case ActionTypes.UPDATE_PUBLIC_KEY:
      return {...state, publicKey: action.payload};
    case ActionTypes.UPDATE_HASH:
      return {...state, hash: action.payload};
    case ActionTypes.UPDATE_CURRENT_TIME:
      return {...state, currentTime: action.payload};
    case ActionTypes.UPDATE_CIPHER_PASSWORD:
      return {...state, cipherPassword: action.payload};
    case ActionTypes.UPDATE_BROKER_URL:
      return {...state, brokerURL: action.payload};
    case ActionTypes.LOG_OUT:
      return 'userLogOut';
    default:
      return state;
  }
};
