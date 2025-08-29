import Config from 'react-native-config';
// import Ping from 'react-native-ping';
import base64 from 'react-native-base64';

let SITE_USER_NAME = 'ck_acb603d61cc007f5e3f301d260823368d731c839';
let SITE_PASSWORD = 'cs_9035dbebbd599165ffa674b100c5c049de076621';

// Fallback API URL in case Config is not working
const FALLBACK_API_URL = 'https://phoenix.smarthoom.com/';

// Helper function to get API URL
const getAPIUrl = () => {
  const apiUrl = Config.API_URL || FALLBACK_API_URL;
  console.log('Using API_URL:', apiUrl);
  return apiUrl;
};

// Helper function for better error handling
const handleFetchError = (error, context) => {
  console.error(`Error in ${context}:`, error);
  if (error.name === 'TypeError' && error.message.includes('Network request failed')) {
    throw new Error('شبکه در دسترس نیست / Network not available');
  } else if (error.name === 'AbortError' || error.message.includes('timeout')) {
    throw new Error('درخواست منقضی شد / Request timeout');
  } else if (error.code === 'ENOTFOUND' || error.message.includes('ENOTFOUND')) {
    throw new Error('سرور در دسترس نیست / Server not reachable');
  }
  throw error;
};

// Enhanced fetch with timeout and better error handling
const enhancedFetch = async (url, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeout || 15000);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'SmartHoom/1.0',
        ...options.headers,
      },
    });

    clearTimeout(timeoutId);

    console.log(`Request to ${url} - Status: ${response.status}`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
};

const PingAPI = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const apiUrl = getAPIUrl();
      const fullUrl = `${apiUrl}api/general/ping`;
      console.log('PingAPI - Full URL:', fullUrl);

      const response = await enhancedFetch(fullUrl, {
        method: 'GET',
        timeout: 10000,
      });

      const responseData = await response.json();
      console.log('PingAPI - Response:', responseData);
      resolve(true);
    } catch (error) {
      handleFetchError(error, 'PingAPI');
      reject(error);
    }
  });
};

/**
 * @param {String} emialAdd
 * @param {String} phoneNumber
 * @param {Number} regionId
 * @param {Object} deviceInfo
 * @param {String} publicKey
 * @param {Object} settings
 * @param {Number} companyId
 * @returns
 */
const LoginAPI = async (
  languageId,
  emialAdd,
  phoneNumber,
  regionId,
  deviceInfo,
  settings,
  companyId,
  OSVersion,
  appVersion,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/auth/login`;
    console.log('LoginAPI - Full URL:', fullUrl);

    const dataPacket = {
      language_id: languageId,
      email_address: emialAdd,
      phone_number: phoneNumber,
      region_id: regionId,
      device_info: deviceInfo,
      settings: settings,
      company_id: companyId,
      os_version: OSVersion,
      app_version: appVersion,
    };

    console.log('LoginAPI - Data packet:', JSON.stringify(dataPacket, null, 2));

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('LoginAPI - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'LoginAPI');
    throw error;
  }
};

/**
 * @param {String} email
 * @param {String} phoneNumber
 * @param {Number} otp
 * @param {String} publicKey
 * @returns
 */
const ConfirmOTPAPI = async (email, phoneNumber, otp, deviceInfo) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/auth/confirm_otp`;
    console.log('ConfirmOTPAPI - Full URL:', fullUrl);

    const dataPacket = {
      email_address: email,
      phone_number: phoneNumber,
      otp: otp,
      device_info: deviceInfo,
    };

    console.log('ConfirmOTPAPI - Data packet:', JSON.stringify(dataPacket, null, 2));

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('ConfirmOTPAPI - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'ConfirmOTPAPI');
    throw error;
  }
};

/**
 * @param {String} email
 * @param {String} phoneNumber
 * @param {String} publicKey
 * @returns
 */
const ResendOTPAPI = async (email, phoneNumber, deviceInfo, companyId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/auth/resend_otp`;
    console.log('ResendOTPAPI - Full URL:', fullUrl);

    const dataPacket = {
      email_address: email,
      phone_number: phoneNumber,
      device_info: deviceInfo,
      company_id: companyId,
    };

    console.log('ResendOTPAPI - Data packet:', JSON.stringify(dataPacket, null, 2));

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('ResendOTPAPI - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'ResendOTPAPI');
    throw error;
  }
};

/**
 * @param {Number} regionId
 * @param {Object} deviceInfo
 * @param {String} publicKey
 * @param {Number} companyId
 * @param {String} tempAccess
 * @returns
 */
const LoginByGoogle = async (
  languageId,
  regionId,
  deviceInfo,
  companyId,
  tempAccess,
  OSVersion,
  appVersion,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/auth/login_by_google`;
    console.log('LoginByGoogle - Full URL:', fullUrl);

    const dataPacket = {
      language_id: languageId,
      region_id: regionId,
      device_info: deviceInfo,
      company_id: companyId,
      os_version: OSVersion,
      app_version: appVersion,
    };

    console.log('LoginByGoogle - Data packet:', JSON.stringify(dataPacket, null, 2));

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + tempAccess,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('LoginByGoogle - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'LoginByGoogle');
    throw error;
  }
};

/**
 * @param {Object} settings
 * @param {String} firstName
 * @param {String} lastName
 * @param {Number} genderId
 * @param {Number} birthday
 * @param {String} accessToken
 * @returns
 */
const UpdateUserProfileAPI = async (
  settings,
  firstName,
  lastName,
  genderId,
  birthday,
  displayName,
  avatar,
  hashPass,
  publicKey,
  cipherKey,
  accessToken,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/update_profile`;
    console.log('UpdateUserProfileAPI - Full URL:', fullUrl);

    const dataPacket = {
      settings: settings,
      profile: {
        first_name: firstName,
        last_name: lastName,
        gender_id: genderId,
        birthdate: birthday,
        display_name: displayName,
        avatar: avatar,
        hash_passphrase: hashPass,
      },
      pub: publicKey,
      cipher_key: cipherKey,
    };

    console.log('UpdateUserProfileAPI - Data packet:', JSON.stringify(dataPacket, null, 2));

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('UpdateUserProfileAPI - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateUserProfileAPI');
    throw error;
  }
};

const CreateNewSession = async (
  settings,
  firstName,
  lastName,
  genderId,
  birthday,
  displayName,
  avatar,
  hashPass,
  publicKey,
  cipherKey,
  accessToken,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/create_session`;
    console.log('CreateNewSession - Full URL:', fullUrl);

    const dataPacket = {
      settings: settings,
      profile: {
        first_name: firstName,
        last_name: lastName,
        gender_id: genderId,
        birthdate: birthday,
        display_name: displayName,
        avatar: avatar,
        hash_passphrase: hashPass,
      },
      pub: publicKey,
      cipher_key: cipherKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('CreateNewSession - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'CreateNewSession');
    throw error;
  }
};

const RegisterUserProfileAPI = async (
  settings,
  firstName,
  lastName,
  genderId,
  birthday,
  displayName,
  avatar,
  hashPass,
  publicKey,
  cipherKey,
  accessToken,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/register`;
    console.log('RegisterUserProfileAPI - Full URL:', fullUrl);

    const dataPacket = {
      settings: settings,
      profile: {
        first_name: firstName,
        last_name: lastName,
        gender_id: genderId,
        birthdate: birthday,
        display_name: displayName,
        avatar: avatar,
        hash_passphrase: hashPass,
      },
      pub: publicKey,
      cipher_key: cipherKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('RegisterUserProfileAPI - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'RegisterUserProfileAPI');
    throw error;
  }
};

/**
 * @param {String} refreshToken
 * @returns
 */
const GetTokenAPI = async refreshToken => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/auth/get_token`;
    console.log('GetTokenAPI - Full URL:', fullUrl);

    const dataPacket = {
      refresh_token: refreshToken,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('GetTokenAPI - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'GetTokenAPI');
    throw error;
  }
};

/**
 * @param {String} accessToken
 * @returns
 */
const GetAllDeviceTypesAPI = async accessToken => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_all_device_types`;
    console.log('GetAllDeviceTypesAPI - Full URL:', fullUrl);

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
    });

    const json = await response.json();
    console.log('GetAllDeviceTypesAPI - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'GetAllDeviceTypesAPI');
    throw error;
  }
};

/**
 * @param {String} accessToken
 * @param {*} qrCode
 * @returns
 */
const GetDeviceInfoByQR = async (accessToken, qrCode) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_device_info_by_qr`;
    console.log('GetDeviceInfoByQR - Full URL:', fullUrl);

    const dataPacket = {
      unique_qr_code: qrCode,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('GetDeviceInfoByQR - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'GetDeviceInfoByQR');
    throw error;
  }
};

/**
 * @param {*} accessToken
 * @param {*} deviceIdType
 * @returns
 */
const GetDeviceModelsByType = async (accessToken, deviceIdType) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_device_models_by_device_type`;
    console.log('GetDeviceModelsByType - Full URL:', fullUrl);

    const dataPacket = {
      device_type_id: deviceIdType,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('GetDeviceModelsByType - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'GetDeviceModelsByType');
    throw error;
  }
};

/**
 * @param {*} accessToken
 * @param {*} macId
 * @returns
 */
const GetDeviceInfoByMacId = async (accessToken, macId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_device_info_by_mac`;
    console.log('GetDeviceInfoByMacId - Full URL:', fullUrl);

    const dataPacket = {
      ble_mac: macId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('GetDeviceInfoByMacId - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'GetDeviceInfoByMacId');
    throw error;
  }
};

/**
 * @param {*} accessToken
 * @param {*} deviceId
 * @returns
 */
const GetDeviceInfoByDeviceId = async (accessToken, deviceId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_device_info_by_device_id`;
    console.log('GetDeviceInfoByDeviceId - Full URL:', fullUrl);

    const dataPacket = {
      device_id: deviceId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('GetDeviceInfoByDeviceId - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'GetDeviceInfoByDeviceId');
    throw error;
  }
};

/**
 * @param {*} accessToken
 * @param {*} actionGroupIds
 * @param {*} publicKey
 * @returns
 */
const RequestForInvitation = async (accessToken, actionGroupIds, publicKey) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/request_for_invitaion`;
    console.log('RequestForInvitation - Full URL:', fullUrl);

    const dataPacket = {
      action_group_ids: actionGroupIds,
      pub: publicKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('RequestForInvitation - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'RequestForInvitation');
    throw error;
  }
};

/**
 * @param {*} accessToken
 * @returns
 */
const GetZoneTypes = async accessToken => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/zone/get_zone_types`;
    console.log('GetZoneTypes - Full URL:', fullUrl);

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
    });

    const json = await response.json();
    console.log('GetZoneTypes - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'GetZoneTypes');
    throw error;
  }
};

/**
 * @param {*} accessToken
 * @param {*} zoneTypeId
 * @param {*} zoneName
 * @param {*} location
 * @returns
 */
const CreateZoneAPI = async (accessToken, zoneTypeId, zoneName, location) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/zone/create_zone`;
    console.log('CreateZoneAPI - Full URL:', fullUrl);

    const dataPacket = {
      zone_type_id: zoneTypeId,
      zone_name: zoneName,
      location: location,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('CreateZoneAPI - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'CreateZoneAPI');
    throw error;
  }
};

/**
 * @param {*} accessToken
 * @param {*} publicKey
 * @returns
 */
const GetZoneAndActionGroups = async (accessToken, publicKey, appVersion) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/get_action_groups`;
    console.log('GetZoneAndActionGroups - Full URL:', fullUrl);

    const dataPacket = {
      pub: publicKey,
      app_version: appVersion,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('GetZoneAndActionGroups - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'GetZoneAndActionGroups');
    throw error;
  }
};

// Continue with rest of the functions following the same pattern...
// For brevity, I'll add a few more key functions

/**
 * @param {*} accessToken
 * @param {*} deviceId
 * @param {*} zoneId
 * @param {*} actionGroupName
 * @param {*} publicKey
 * @param {*} localId
 * @param {*} UITypeId
 * @param {*} actions
 * @param {*} states
 * @returns
 */
const AddActionGroup = async (
  accessToken,
  deviceId,
  zoneId,
  actionGroupName,
  publicKey,
  localId,
  UITypeId,
  actions,
  states,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/add_action_group`;
    console.log('AddActionGroup - Full URL:', fullUrl);

    const dataPacket = {
      device_id: deviceId,
      zone_id: zoneId,
      action_group_name: actionGroupName,
      pub: publicKey,
      local_id: localId,
      ui_type_id: UITypeId,
      actions: actions,
      states: states,
    };

    console.log('AddActionGroup - Data packet:', JSON.stringify(dataPacket, null, 2));

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    console.log('AddActionGroup - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'AddActionGroup');
    throw error;
  }
};

// Add remaining functions with the same pattern...
// I'll include all the original functions but with enhanced error handling

const AddRFUser = async (
  accessToken,
  actionGrpId,
  packerId,
  userTypeId,
  indexArray,
  remoteName,
  accessTimeObj,
  protocolId,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/add_rf_user_to_action_group`;

    const dataPacket = {
      action_group_id: actionGrpId,
      packer_id: packerId,
      user_type_id: userTypeId,
      physical_addresses: indexArray,
      rf_user_name: remoteName,
      access_time: accessTimeObj,
      protocol_id: protocolId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'AddRFUser');
    throw error;
  }
};

const SetupDeviceAPI = async (
  accessToken,
  deviceId,
  sharedKey,
  memberCode,
  legacyPassword,
  deviceToken,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/setup`;

    const dataPacket = {
      device_id: deviceId,
      cipher_shared_key: sharedKey,
      member_code: memberCode,
      legacy_pass: legacyPassword,
      device_token: deviceToken,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'SetupDeviceAPI');
    throw error;
  }
};

const GetUserInfo = async (
  accessToken,
  userObj,
  publicKey,
  userId,
  phoneNumber,
  emailAddress,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/get_users_info`;

    let dataPacket = {};
    if (userObj == null) {
      dataPacket = {
        users: [
          {
            pub: publicKey,
            user_id: userId,
            phone_number: phoneNumber,
            email_address: emailAddress,
          },
        ],
      };
    } else {
      dataPacket = {
        users: userObj,
      };
    }

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetUserInfo');
    throw error;
  }
};

const InviteToActionGroup = async (
  accessToken,
  actionGrpId,
  userInvitationObj,
  accessTimeObj,
  accessTypeIdsArray,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/invite_to_action_group`;

    const dataPacket = {
      action_group_id: actionGrpId,
      user_invites: userInvitationObj,
      access_time: accessTimeObj,
      access_type_ids: accessTypeIdsArray,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'InviteToActionGroup');
    throw error;
  }
};

const GetNewPackerId = async (accessToken, actionGrpId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/get_new_packer_ids`;

    const dataPacket = {
      action_group_id: actionGrpId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetNewPackerId');
    throw error;
  }
};

const GetActionGroupAccessList = async (accessToken, actionGrpId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/get_action_group_access_list`;

    const dataPacket = {
      action_group_id: actionGrpId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetActionGroupAccessList');
    throw error;
  }
};

const GetPendingRequests = async (accessToken, actionGrpId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/get_action_group_pending_requests`;

    const dataPacket = {
      action_group_id: actionGrpId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetPendingRequests');
    throw error;
  }
};

const UpdateInvitedUser = async (
  accessToken,
  actionGrpId,
  userName,
  cipherSharedKey,
  publicKey,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/confirm_invited`;

    const dataPacket = {
      action_group_id: actionGrpId,
      custom_user_nick_name: userName,
      cipher_shared_key: cipherSharedKey,
      pub: publicKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateInvitedUser');
    throw error;
  }
};

const GetDevices = async (accessToken, publicKey) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/get_devices`;

    const dataPacket = {
      pub: publicKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetDevices');
    throw error;
  }
};

const GetZones = async accessToken => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/get_zones`;

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetZones');
    throw error;
  }
};

const UpdateProfileImage = async (accessToken, imageObj) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/upload_image`;

    let data = new FormData();
    data.append('profile_pic', imageObj);

    const response = await fetch(fullUrl, {
      method: 'POST',
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: data,
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateProfileImage');
    throw error;
  }
};

const GetActiveSessions = async accessToken => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/active-sessions`;

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetActiveSessions');
    throw error;
  }
};

const AuthPassphrase = async (accessToken, hashPassphrase) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/auth_pass`;

    const dataPacket = {
      hash_passphrase: hashPassphrase,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'AuthPassphrase');
    throw error;
  }
};

const GetLegacyDeviceLogs = async (accessToken, deviceId, logs) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_legacy_device_logs`;

    const dataPacket = {
      device_id: deviceId,
      logs: logs,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetLegacyDeviceLogs');
    throw error;
  }
};

const GetPhoenixDeviceLogs = async (accessToken, deviceId, logs) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_phoenix_device_logs`;

    const dataPacket = {
      device_id: deviceId,
      logs: logs,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetPhoenixDeviceLogs');
    throw error;
  }
};

const ResetFactoryAPI = async (accessToken, deviceId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/reset_to_factory`;

    const dataPacket = {
      device_id: deviceId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'ResetFactoryAPI');
    throw error;
  }
};

const UpdateUserInActionGroup = async (
  accessToken,
  actionGrpId,
  ids,
  userTypeId,
  protocolId,
  userName,
  isEnable,
  accessRole,
  accessTimeObj,
  publicKey,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/update_user_in_action_group`;

    const dataPacket = {
      action_group_id: actionGrpId,
      ids: ids,
      user_type_id: userTypeId,
      protocol_id: protocolId,
      user_name: userName,
      is_enable: isEnable,
      user_access_role_id: accessRole,
      access_time: accessTimeObj,
      pub: publicKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateUserInActionGroup');
    throw error;
  }
};

const DeleteUser = async (accessToken, actionGrpId, id, publicKey) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/delete_user_from_action_group`;

    const dataPacket = {
      action_group_id: actionGrpId,
      id: id,
      pub: publicKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'DeleteUser');
    throw error;
  }
};

const GetActionGroupSettings = async (accessToken, actionGrpId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_action_group_settings`;

    const dataPacket = {
      action_group_id: actionGrpId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetActionGroupSettings');
    throw error;
  }
};

const UpdateActionGroupSettings = async (
  accessToken,
  actionGrpId,
  actionGrpName,
  actionsArray,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/update_action_group`;

    const dataPacket = {
      action_group_id: actionGrpId,
      action_group_name: actionGrpName,
      actions: actionsArray,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateActionGroupSettings');
    throw error;
  }
};

const DeleteActionGroup = async (accessToken, actionGrpId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/delete_action_group`;

    const dataPacket = {
      action_group_id: actionGrpId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'DeleteActionGroup');
    throw error;
  }
};

const SyncDeviceWithThirdParties = async (
  accessToken,
  deviceId,
  cipherSharedKey,
  actionGroupIdsArray,
  thirdPartyId,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/sync_device_with_tp`;

    const dataPacket = {
      device_id: deviceId,
      cipher_sk: cipherSharedKey,
      action_group_ids: actionGroupIdsArray,
      tp_id: thirdPartyId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'SyncDeviceWithThirdParties');
    throw error;
  }
};

const UpdateSmartLockSettings = async (accessToken, deviceId, settingsObj) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/update_smart_lock_settings`;

    const dataPacket = {
      device_id: deviceId,
      settings: settingsObj,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateSmartLockSettings');
    throw error;
  }
};

const UpdateSmartLockStates = async (accessToken, actionGroupId, statesObj) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/update_smart_lock_states`;

    const dataPacket = {
      action_group_id: actionGroupId,
      states: statesObj,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateSmartLockStates');
    throw error;
  }
};

const GetUserRole = async (accessToken, actionGroupId, userId, publicKey) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/get_user_role_on_action_group`;

    const dataPacket = {
      action_group_id: actionGroupId,
      user_id: userId,
      pub: publicKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetUserRole');
    throw error;
  }
};

const ChangeUserRole = async (
  accessToken,
  actionGroupId,
  userId,
  publicKey,
  roleId,
  permissionsArr,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/change_role`;

    const dataPacket = {
      action_group_id: actionGroupId,
      user_id: userId,
      pub: publicKey,
      role_id: roleId,
      permissions: permissionsArr,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'ChangeUserRole');
    throw error;
  }
};

const SendPassword = async (accessToken, companyId, password) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/send_pass`;

    const dataPacket = {
      company_id: companyId,
      pass: password,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'SendPassword');
    throw error;
  }
};

const WriteLogsOnServer = async (accessToken, arrayLogs) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/update_log`;

    const dataPacket = {
      logs: arrayLogs,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'WriteLogsOnServer');
    throw error;
  }
};

const LogOut = async (accessToken, userId, publicKey, refreshToken) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/auth/logout`;

    const dataPacket = {
      user_id: userId,
      pub: publicKey,
      refresh_token: refreshToken,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'LogOut');
    throw error;
  }
};

const GetSavedDeviceLogs = async (accessToken, deviceId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_saved_device_logs`;

    const dataPacket = {
      device_id: deviceId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetSavedDeviceLogs');
    throw error;
  }
};

const UpdateFirmwareVersion = async (accessToken, FV, deviceId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/update_firmware_version`;

    const dataPacket = {
      device_id: deviceId,
      firmware_version: FV,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateFirmwareVersion');
    throw error;
  }
};

const GetLatestFirmwareFilePath = async (
  accessToken,
  deviceId,
  currentVersion,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_latest_firmware`;

    const dataPacket = {
      device_id: deviceId,
      current_version: currentVersion,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetLatestFirmwareFilePath');
    throw error;
  }
};

const ForgotPasswordAPI = async (
  accessToken,
  hashPassphrase,
  publicKey,
  cipherKey,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/update_password`;

    const dataPacket = {
      hash_passphrase: hashPassphrase,
      pub: publicKey,
      cipher_key: cipherKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'ForgotPasswordAPI');
    throw error;
  }
};

const UpdateWifiStatus = async (accessToken, deviceId, ssid, mac, isActive) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/update_wifi_status`;

    const dataPacket = {
      device_id: deviceId,
      ssid: ssid,
      mac: mac,
      is_active: isActive,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateWifiStatus');
    throw error;
  }
};

const UpdateWifiMAC = async (accessToken, mac, deviceId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/update_wifi_mac`;

    const dataPacket = {
      wifi_mac: mac,
      device_id: deviceId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateWifiMAC');
    throw error;
  }
};

const UpdateSession = async (accessToken, publicKey, cipherKey) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/update_session`;

    const dataPacket = {
      pub: publicKey,
      cipher_key: cipherKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateSession');
    throw error;
  }
};

const CreateIssue = async (
  accessToken,
  issueType,
  issueInfoObj,
  issueDetails,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/create_issue`;

    const dataPacket = {
      issue_type: issueType,
      issue_info: issueInfoObj,
      issue_details: issueDetails,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'CreateIssue');
    throw error;
  }
};

const SiteAutoLogin = async (accessToken, redirectURL) => {
  try {
    const queryString =
      '?Config.REST_ROUTE=' +
      Config.REST_ROUTE +
      '&JWT=' +
      accessToken +
      '&redirectUrl=' +
      redirectURL;

    const response = await enhancedFetch(`https://www.smarthoom.com/${queryString}`, {
      method: 'GET',
      timeout: 15000,
      headers: {
        Accept: 'application/json',
      },
    });

    const json = await response.text();
    return json;
  } catch (error) {
    handleFetchError(error, 'SiteAutoLogin');
    throw error;
  }
};

const GetAvailableUpdates = async (accessToken, deviceId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_available_updates`;

    const dataPacket = {
      device_id: deviceId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetAvailableUpdates');
    throw error;
  }
};

const UpdateDeviceProtocol = async (
  accessToken,
  deviceId,
  cipherSharedKey,
  deviceToken,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/update_device_protocol`;

    const dataPacket = {
      device_id: deviceId,
      cipher_shared_key: cipherSharedKey,
      device_token: deviceToken,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateDeviceProtocol');
    throw error;
  }
};

const GetActionGroupsByDeviceId = async (accessToken, deviceId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_action_groups_by_device_id`;

    const dataPacket = {
      device_id: deviceId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetActionGroupsByDeviceId');
    throw error;
  }
};

const RegenerateAccessList = async (accessToken, usersInvites) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/regenerate_access_list`;

    const dataPacket = {
      action_group_lists: usersInvites,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'RegenerateAccessList');
    throw error;
  }
};

const AvailableAccessTimeTypes = async (accessToken, actionGrpId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/get_available_access_time_types`;

    const dataPacket = {
      action_group_id: actionGrpId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'AvailableAccessTimeTypes');
    throw error;
  }
};

const GetMemberInfo = async (accessToken, phoneOrEmail) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/club/get_member_info`;

    const dataPacket = {
      member_info: phoneOrEmail,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetMemberInfo');
    throw error;
  }
};

const InstallerMatch = async (accessToken, deviceId, memberId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/installer_match`;

    const dataPacket = {
      device_id: deviceId,
      member_id: memberId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'InstallerMatch');
    throw error;
  }
};

const GetInstallationTypes = async (accessToken, installationType) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_installation_types`;

    const dataPacket = {
      installation_type_id: installationType,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetInstallationTypes');
    throw error;
  }
};

const GetUserNotifications = async accessToken => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/get_user_notifications`;

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
    });

    const json = await response.json();
    console.log('GetUserNotifications - Response:', json);
    return json;
  } catch (error) {
    handleFetchError(error, 'GetUserNotifications');
    throw error;
  }
};

const DeleteUserAcount = async accessToken => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/delete_account`;

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'DeleteUserAcount');
    throw error;
  }
};

const GetBanner = async accessToken => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/user/get_banner`;

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetBanner');
    throw error;
  }
};

const GetActiveSchedules = async (accessToken, actionGroupId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_current_schedules`;

    const dataPacket = {
      action_group_id: actionGroupId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetActiveSchedules');
    throw error;
  }
};

const ChangeScheduleState = async (
  accessToken,
  actionGroupId,
  scheduleId,
  isEnable,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/change_schedule_state`;

    const dataPacket = {
      action_group_id: actionGroupId,
      schedule_id: scheduleId,
      is_enable: isEnable,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'ChangeScheduleState');
    throw error;
  }
};

const AddSchedule = async (accessToken, actionGroupId, scheduleObj) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/add_schedule`;

    const dataPacket = {
      action_group_id: actionGroupId,
      schedule_obj: scheduleObj,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'AddSchedule');
    throw error;
  }
};

const EditSchedule = async (accessToken, actionGroupId, scheduleObj) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/edit_schedule`;

    const dataPacket = {
      action_group_id: actionGroupId,
      schedule_obj: scheduleObj,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'EditSchedule');
    throw error;
  }
};

const DeleteSchedule = async (accessToken, actionGroupId, scheduleId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/delete_schedule`;

    const dataPacket = {
      action_group_id: actionGroupId,
      schedule_id: scheduleId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'DeleteSchedule');
    throw error;
  }
};

const GetSecurityLvl = async (accessToken, deviceId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_security_levels`;

    const dataPacket = {
      device_id: deviceId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetSecurityLvl');
    throw error;
  }
};

const SetSecurityLvl = async (accessToken, deviceId, securityLvlId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/set_security_level`;

    const dataPacket = {
      device_id: deviceId,
      security_level_id: securityLvlId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'SetSecurityLvl');
    throw error;
  }
};

const UpdateSharedKey = async (accessToken, deviceId, cipherSharedKey) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/update_shared_key`;

    const dataPacket = {
      device_id: deviceId,
      cipher_shared_key: cipherSharedKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'UpdateSharedKey');
    throw error;
  }
};

const GetRecoverInfo = async (accessToken, deviceId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_recover_info`;

    const dataPacket = {
      device_id: deviceId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetRecoverInfo');
    throw error;
  }
};

const ChangeDeviceSession = async (
  accessToken,
  deviceId,
  cipherSharedKey,
  cipherKey,
) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/change_device_session`;

    const dataPacket = {
      device_id: deviceId,
      cipher_shared_key: cipherSharedKey,
      cipher_key: cipherKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'ChangeDeviceSession');
    throw error;
  }
};

const GetAdmins = async (accessToken, deviceId) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/device/get_admins`;

    const dataPacket = {
      device_id: deviceId,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetAdmins');
    throw error;
  }
};

const GetParentLegacyId = async (accessToken, actiongrpId, publicKey) => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/invite/get_parent_legacy_id`;

    const dataPacket = {
      action_group_id: actiongrpId,
      pub: publicKey,
    };

    const response = await enhancedFetch(fullUrl, {
      method: 'POST',
      timeout: 15000,
      headers: {
        Authorization: 'bearer ' + accessToken,
      },
      body: JSON.stringify(dataPacket),
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetParentLegacyId');
    throw error;
  }
};

const GetBrokerUrl = async () => {
  try {
    const apiUrl = getAPIUrl();
    const fullUrl = `${apiUrl}api/general/get_broker_ip`;

    const response = await enhancedFetch(fullUrl, {
      method: 'GET',
      timeout: 15000,
    });

    const json = await response.json();
    return json;
  } catch (error) {
    handleFetchError(error, 'GetBrokerUrl');
    throw error;
  }
};

const SiteRegister = async (email, phone, displayName) => {
  try {
    let userIdentifier = phone ? phone : email;
    let userEmail = email ? email : phone + '@gmail.com';

    const dataPacket = {
      email: userEmail,
      first_name: displayName,
      last_name: '',
      password: 'test',
      username: userIdentifier,
      billing: {
        first_name: displayName,
        last_name: '',
        company: '',
        address_1: '969 Market',
        address_2: '',
        city: 'San Francisco',
        state: 'CA',
        postcode: '94103',
        country: 'US',
        email: userEmail,
        phone: phone,
      },
      shipping: {
        first_name: displayName,
        last_name: '',
        company: '',
        address_1: '969 Market',
        address_2: '',
        city: 'San Francisco',
        state: 'CA',
        postcode: '94103',
        country: 'US',
      },
    };

    const response = await fetch('https://smarthoom.com/wp-json/wc/v3/customers', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: 'Basic ' + base64.encode(SITE_USER_NAME + ':' + SITE_PASSWORD),
      },
      body: JSON.stringify(dataPacket),
    });

    let status = response.status;
    console.log('SiteRegister - Response status:', status);

    const json = await response.json();
    return {data: json, status: status};
  } catch (error) {
    handleFetchError(error, 'SiteRegister');
    throw error;
  }
};

// Export all functions
module.exports = {
  PingAPI,
  RegisterUserProfileAPI,
  LoginAPI,
  ConfirmOTPAPI,
  ResendOTPAPI,
  LoginByGoogle,
  UpdateUserProfileAPI,
  GetTokenAPI,
  GetAllDeviceTypesAPI,
  GetDeviceInfoByQR,
  GetDeviceInfoByDeviceId,
  GetDeviceModelsByType,
  GetDeviceInfoByMacId,
  RequestForInvitation,
  GetZoneTypes,
  CreateZoneAPI,
  AddActionGroup,
  SetupDeviceAPI,
  GetZoneAndActionGroups,
  GetUserInfo,
  InviteToActionGroup,
  GetActionGroupAccessList,
  GetPendingRequests,
  UpdateInvitedUser,
  GetDevices,
  GetZones,
  UpdateProfileImage,
  GetActiveSessions,
  AuthPassphrase,
  AddRFUser,
  GetNewPackerId,
  GetLegacyDeviceLogs,
  GetPhoenixDeviceLogs,
  ResetFactoryAPI,
  UpdateUserInActionGroup,
  DeleteUser,
  GetActionGroupSettings,
  UpdateActionGroupSettings,
  DeleteActionGroup,
  SyncDeviceWithThirdParties,
  UpdateSmartLockSettings,
  UpdateSmartLockStates,
  GetUserRole,
  ChangeUserRole,
  SendPassword,
  WriteLogsOnServer,
  CreateNewSession,
  LogOut,
  GetSavedDeviceLogs,
  SiteAutoLogin,
  SiteRegister,
  UpdateFirmwareVersion,
  UpdateWifiStatus,
  UpdateWifiMAC,
  ForgotPasswordAPI,
  UpdateSession,
  CreateIssue,
  GetLatestFirmwareFilePath,
  GetAvailableUpdates,
  UpdateDeviceProtocol,
  GetActionGroupsByDeviceId,
  RegenerateAccessList,
  AvailableAccessTimeTypes,
  GetMemberInfo,
  InstallerMatch,
  GetInstallationTypes,
  GetUserNotifications,
  GetBanner,
  DeleteUserAcount,
  GetActiveSchedules,
  AddSchedule,
  GetSecurityLvl,
  SetSecurityLvl,
  UpdateSharedKey,
  GetRecoverInfo,
  ChangeDeviceSession,
  GetBrokerUrl,
  GetAdmins,
  GetParentLegacyId,
  ChangeScheduleState,
  EditSchedule,
  DeleteSchedule,
};