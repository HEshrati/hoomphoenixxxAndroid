import * as ActionTypes from './types';

export const updateUserId = userId => ({
  type: ActionTypes.UPDATE_USER_ID,
  payload: userId,
});
export const updateLegacyUserId = legacyUserId => ({
  type: ActionTypes.UPDATE_LEGACY_USER_ID,
  payload: legacyUserId,
});
export const updateFirstName = firstName => ({
  type: ActionTypes.UPDATE_FIRST_NAME,
  payload: firstName,
});
export const updateLastName = lastName => ({
  type: ActionTypes.UPDATE_LAST_NAME,
  payload: lastName,
});
export const updateDisplayName = displayName => ({
  type: ActionTypes.UPDATE_DISPLAY_NAME,
  payload: displayName,
});
export const updatePassword = password => ({
  type: ActionTypes.UPDATE_PASSWORD,
  payload: password,
});
export const updateEmail = email => ({
  type: ActionTypes.UPDATE_EMAIL,
  payload: email,
});
export const updatePhoneNumber = phoneNumber => ({
  type: ActionTypes.UPDATE_PHONE_NUMBER,
  payload: phoneNumber,
});
export const updateAccessToken = accessToken => ({
  type: ActionTypes.UPDATE_ACCESS_TOKEN,
  payload: accessToken,
});
export const updateRefreshToken = refreshToken => ({
  type: ActionTypes.UPDATE_REFRESH_TOKEN,
  payload: refreshToken,
});
export const updateRegionId = regionId => ({
  type: ActionTypes.UPDATE_REGION_ID,
  payload: regionId,
});
export const updateCurrencyId = currencyId => ({
  type: ActionTypes.UPDATE_CURRENCY_ID,
  payload: currencyId,
});
export const updateUniqueUserId = uniqueUserId => ({
  type: ActionTypes.UPDATE_UNIQUE_USER_ID,
  payload: uniqueUserId,
});
export const updateGenderId = genderId => ({
  type: ActionTypes.UPDATE_GENDER_ID,
  payload: genderId,
});
export const updateBirthday = birthday => ({
  type: ActionTypes.UPDATE_BIRTHDAY,
  payload: birthday,
});
export const updatePicture = picture => ({
  type: ActionTypes.UPDATE_PICTURE,
  payload: picture,
});
export const updatePrivateKey = privateKey => ({
  type: ActionTypes.UPDATE_PRIVATE_KEY,
  payload: privateKey,
});
export const updatePublicKey = publicKey => ({
  type: ActionTypes.UPDATE_PUBLIC_KEY,
  payload: publicKey,
});
export const updateHash = hash => ({
  type: ActionTypes.UPDATE_HASH,
  payload: hash,
});
export const updateCurrentTime = currentTime => ({
  type: ActionTypes.UPDATE_CURRENT_TIME,
  payload: currentTime,
});
export const updateCipherPassword = cipherPassword => ({
  type: ActionTypes.UPDATE_CIPHER_PASSWORD,
  payload: cipherPassword,
});
export const updateBroker = brokerURL => ({
  type: ActionTypes.UPDATE_BROKER_URL,
  payload: brokerURL,
});
export const logout = txt => ({
  type: ActionTypes.LOG_OUT,
  payload: txt,
});
