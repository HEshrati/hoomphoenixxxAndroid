import React, {
  useEffect,
  useState,
  useCallback,
  useRef,
  useContext,
} from 'react';
import {
  PermissionsAndroid,
  StyleSheet,
  AppState,
  DeviceEventEmitter,
  ScrollView,
  RefreshControl,
  View,
  Text,
  Linking,
  ActivityIndicator,
  Platform,
  Image,
} from 'react-native';
import {JSHmac, CONSTANTS} from 'react-native-hash';
let secretKey = 'WMZ5yfUtEjnzpFXoZZvTzGeSaSyUOeMb';
import Aes from 'react-native-aes-crypto';
import moment from 'jalali-moment';
import JailMonkey from 'jail-monkey';
import {wp} from '../Common/styles/CustomStyle';
import {LocalSecureCache, PhoenixMessageHandler} from '../utils/tools';
import * as Constants from '../utils/Constants';
import Toast from 'react-native-toast-message';
import {WebView} from 'react-native-webview';
import {
  GetZoneAndActionGroups,
  GetTokenAPI,
  UpdateInvitedUser,
  PingAPI,
  SiteRegister,
  WriteLogsOnServer,
  CreateIssue,
  GetBanner,
  GetSecurityLvl,
  UpdateSharedKey,
  GetRecoverInfo,
  AuthPassphrase,
  LogOut,
  ChangeDeviceSession,
  GetBrokerUrl,
  GetAdmins,
  GetParentLegacyId,
  UpdateSmartLockStates,
} from '../utils/PhoenixServer';
import IconE from 'react-native-vector-icons/EvilIcons';
import {
  updateAccessToken,
  updateHash,
  updateCurrentTime,
  updateCipherPassword,
  logout,
  updateBroker,
} from '../Redux/Actions/ProfileActions';
import {
  updateHasPermission,
  updateNotificationCount,
} from '../Redux/Actions/UserSettingsActions';
import {
  addActionGroup,
  updateIsAuth,
  deleteAllActionGroups,
  updateTriggerActionOption,
} from '../Redux/Actions/ActionGroupActions';
const issueDetailsObj = {
  locationPermission: '',
  scanPermission: '',
  connectPermission: '',
  bluetoothState: '',
  locationState: '',
};
import {
  BLE_COMMANDS,
  BLE_STATES,
  DEVICE_RESPS,
  HOOPARK_RESPS,
  BLUETOOTH_ERRORS,
  MQTT_ERRORS,
} from '../utils/BleLayers/BleTypes';
import {addDevice} from '../Redux/Actions/DeviceActions';
import {useFocusEffect} from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';
import {addZone, deleteAllZones} from '../Redux/Actions/ZoneActions';
import * as Types from '../utils/Types';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  MacIdFormatter,
  CheckRemainingTime,
  usefulStuffChecker,
} from '../utils/tools';
import {connect} from 'react-redux';
import {
  updateSharedKey,
  deleteAllDevices,
} from '../Redux/Actions/DeviceActions';
import {
  Zone_Wrapper,
  Action_Group_Wrapper,
  NeuMorphButton,
  Blur_Modal_New,
  Permission_Dialog,
  Banner,
  Waiting_Modal,
  Input,
  InitialAppButtons,
} from '../Common';
import AuthContext from './AppContext';
import {Utils, B64} from '../utils/BleLayers/BleUtils';
import * as BlueTypes from '../utils/PhoenixTypes';
import {RSA} from 'react-native-rsa-native';
import {MQTTSendCommand} from '../utils/WifiLayers/MQTTLayer';
import BleProtocol from '../utils/BleProtocol3.js';
let bleProtocol = new BleProtocol();
let mqttSendCommand = new MQTTSendCommand();
let checkTime = new CheckRemainingTime();
let enableBLE = new usefulStuffChecker();
let MessageHandler = new PhoenixMessageHandler();
let _onDeviceDisconnected = null;
// let lockStateListener = null;
let isBusy = false;
const Main = props => {
  const calculatedTime = useRef({
    fromDate: '',
    toDate: '',
    fromTime: '',
    toTime: '',
  });
  const actionGrpArr = useRef(props.actionGroupArray);
  const [actionGrpArrUI, setActionGrpArrUI] = useState([]);
  const [hasData, setHasData] = useState(true);
  const [hoodLoadingAction, setHoodLoadingAction] = useState(false);
  const [haveBanner, setHaveBanner] = useState(false);
  const [getAccess, setGetAccess] = useState(false);
  const [getAccessStates, setGetAccessStates] = useState(0);
  const bannerContents = useRef();
  const updateInvitedUserOnServerState = useRef(false);
  const hash = useRef(props.hash);
  const tmpAes = useRef(null);
  const saveCipherPass = useRef(false);
  const [waitForData, setWaitForData] = useState(false);
  const [cubeStatesAfterConnection, setCubeStatesAfterConnection] = useState({
    errorCode: 0,
    lightColor: 0,
    lightDimmer: 10,
    lightState: 0,
    motorSpeed: 0,
    scheduleState: 0,
    status: 255,
  });
  const [selectedActionGroupeId, setSelectedActionGroupeId] = useState('');
  const [selectedZoneId, setSelectedZoneId] = useState('');
  const [isfetching, setIsfetching] = useState(false);
  const [userAccessError, setUserAccessError] = useState(false);
  const [linkLoading, setLinkLoading] = useState(false);
  const [adminListModal, setAdminListModal] = useState(false);
  const adminListTmp = useRef();
  const [accessForLocation, setAccessForLocation] = useState(false);
  const [transferOwnerModal, setTransferOwnerModal] = useState(false);
  const [transferModalStates, setTransferModalStates] = useState(0);
  const transferOwnerUtilsObj = useRef();
  const [serverTicket, setServerTicket] = useState(false);
  const [securityLvloneModal, setSecurityLvloneModal] = useState(false);
  const [passphraseModal, setPassphraseModal] = useState(false);
  const [enterPassphraseStates, setEnterPassphraseStates] = useState(0);
  const [newPassphrase, setNewPassphrase] = useState('');
  const [ref, setRef] = useState(null);
  const [smartLockStatesFromBlue, setSmartLockStatesFromBlue] = useState({
    switchStatus: 1,
    errorCode: 255,
    batteryPercentage: ' ',
  });
  // const [lockDisconnected, setLockDisconnected] = useState(true);
  // const [tryToConnect, setTryToConnect] = useState(true);
  // const tryToConnectCount = useRef(0);
  const connectedDevice = useRef();
  const connectingToLock = useRef(false);
  const tmpRecoverObj = useRef();
  const tmpDeviceId = useRef();
  const tmpActionGrpForRecover = useRef();
  const firstTimeUpdate = useRef(true);
  const getPermissionState = useRef();
  const issueInfo = useRef();
  const {SignOut} = useContext(AuthContext);
  const requestAccessLocationPermission = () => {
    return new Promise((resolve, reject) => {
      PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message:
            'Hoom app collects location data to enable Bluetooth features even when the app is closed or not in use.',
          buttonPositive: 'ACCEPT',
          buttonNegative: 'DENY',
        },
      )
        .then(granted => {
          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            resolve(true);
          } else {
            reject(false);
          }
        })
        .catch(err => {
          reject(err);
        });
    });
  };
  const requestCoarseLocationPermission = () => {
    return new Promise((resolve, reject) => {
      PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        {
          title: 'Location Permission',
          message:
            'Hoom app collects location data to enable Bluetooth features even when the app is closed or not in use.',
          buttonPositive: 'ACCEPT',
          buttonNegative: 'DENY',
        },
      )
        .then(granted => {
          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            resolve(true);
          } else {
            reject(false);
          }
        })
        .catch(err => {
          reject(err);
        });
    });
  };
  const checkAccessLocationPermission = () => {
    return new Promise((resolve, reject) => {
      PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      )
        .then(granted => {
          if (granted) {
            resolve(true);
          } else {
            reject(false);
          }
        })
        .catch(err => {
          reject(err);
        });
    });
  };
  const checkCoarseLocationPermission = () => {
    return new Promise((resolve, reject) => {
      PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      )
        .then(granted => {
          if (granted) {
            resolve(true);
          } else {
            reject(false);
          }
        })
        .catch(err => {
          reject(err);
        });
    });
  };
  const requestConnectAndScanPermission = () => {
    return new Promise((resolve, reject) => {
      PermissionsAndroid.requestMultiple(
        [
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        ],
        {
          title: 'Bluetooth Permission',
          message:
            'The app needs access to your Bluetooth to scan and connect Hoom devices.',
          buttonPositive: 'ACCEPT',
          buttonNegative: 'DENY',
        },
      )
        .then(granted => {
          if (
            granted['android.permission.BLUETOOTH_CONNECT'] ===
              PermissionsAndroid.RESULTS.GRANTED &&
            granted['android.permission.BLUETOOTH_SCAN'] ===
              PermissionsAndroid.RESULTS.GRANTED
          ) {
            resolve(true);
          } else {
            reject(false);
          }
        })
        .catch(err => {
          reject(err);
        });
    });
  };
  const checkConnectPermission = () => {
    return new Promise((resolve, reject) => {
      PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT)
        .then(granted => {
          if (granted) {
            resolve(true);
          } else {
            reject(false);
          }
        })
        .catch(err => {
          reject(err);
        });
    });
  };
  const checkScanPermission = () => {
    return new Promise((resolve, reject) => {
      PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN)
        .then(granted => {
          if (granted) {
            resolve(true);
          } else {
            reject(false);
          }
        })
        .catch(err => {
          reject(err);
        });
    });
  };
  const checkSuspiciousDevice = () => {
    return new Promise((resolve, reject) => {
      // console.log('is jail broken:', JailMonkey.isJailBroken());
      if (JailMonkey.isJailBroken()) {
        throw Constants.TXTS[props.language].suspiciousTxts[0];
      }
      // console.log('is adb enabled:', JailMonkey.AdbEnabled());
      if (JailMonkey.AdbEnabled()) {
        throw Constants.TXTS[props.language].suspiciousTxts[1];
      }
      JailMonkey.isDebuggedMode()
        .then(value => {
          // console.log('is debugging mode:', value);
          if (!value) {
            return JailMonkey.isDevelopmentSettingsMode();
          } else {
            throw Constants.TXTS[props.language].suspiciousTxts[2];
          }
        })
        .then(value => {
          // console.log('is development settings:', value);
          if (!value) {
            return DeviceInfo.isEmulator();
          } else {
            throw Constants.TXTS[props.language].suspiciousTxts[3];
          }
        })
        .then(value => {
          // console.log('is emulator:', value);
          if (!value) {
            resolve(true);
          } else {
            reject(Constants.TXTS[props.language].suspiciousTxts[4]);
          }
        })
        .catch(err => {
          // console.log('err in jail broken:', err);
          reject(err);
        });
    });
  };
  const grantAccess = () => {
    return (
      <Blur_Modal_New
        visible={accessForLocation}
        onClcoseClick={() => {
          setAccessForLocation(false);
        }}
        onOutsideClickHandler={() => {
          setAccessForLocation(false);
        }}
        iconName={'map-marker-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <Permission_Dialog
            language={props.language}
            txtState={getPermissionState.current}
            onGrantAccessClick={() => {
              setAccessForLocation(false);
              getPermissions();
            }}
            onCancelAccessClick={() => {
              props.updateHasPermission(true);
              setAccessForLocation(false);
            }}
          />
        }
      />
    );
  };
  const transferDeviceSession = (
    newAccessToken,
    cipherSharedKey,
    cipherKey,
  ) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    return new Promise((resolve, reject) => {
      // console.log('cipher key obj inside change session:', cipherKey);
      ChangeDeviceSession(
        token,
        transferOwnerUtilsObj.current.deviceId,
        cipherSharedKey,
        cipherKey,
      )
        .then(response => {
          // console.log('response change device owner:', response);
          if (response.statusCode == '200') {
            resolve(
              props.language == 0 ? response.message.fa : response.message.en,
            );
          } else if (response.statusCode == '401') {
            GetTokenAPI(props.refreshToken)
              .then(response => {
                if (response.statusCode == '200') {
                  props.updateAccessToken(response.data.access_token);
                  return transferDeviceSession(
                    response.data.access_token,
                    cipherSharedKey,
                    cipherKey,
                  );
                }
              })
              .catch(_ => {
                // console.log('err in get token', err);
                reject(Constants.ERRORS[props.language].somethingWrong);
              });
          } else {
            reject(
              props.language == 0 ? response.message.fa : response.message.en,
            );
          }
        })
        .catch(error => {
          reject(Constants.ERRORS[props.language].somethingWrong);
        });
    });
  };
  const transferOwnerModalHandler = () => {
    // console.log('transfer owner handler:', transferOwnerUtilsObj.current);
    setTransferModalStates(1);
    if (transferOwnerUtilsObj.current.protocolType == 3) {
      //TODO: phoenix procedure
      getRecoverInfoFromServer(
        transferOwnerUtilsObj.current.deviceId,
        props.accessToken,
      )
        .then(recoverObj => {
          // console.log('recoverObj response API:', recoverObj);
          createSharedKey(recoverObj, null)
            .then(b64tmpSharedKey => {
              // console.log('b64tmpSharedKey:', b64tmpSharedKey);
              RSA.encrypt(b64tmpSharedKey, props.publicKey)
                .then(encryptedSharedKey => {
                  props.updateSharedKey(
                    transferOwnerUtilsObj.current.deviceId,
                    b64tmpSharedKey,
                  );
                  transferDeviceSession(null, encryptedSharedKey, null)
                    .then(response => {
                      setTransferModalStates(2);
                      setTimeout(() => {
                        setTransferOwnerModal(false);
                        setTransferModalStates(0);
                        refreshingList();
                        Toast.show({
                          type: 'HoomSuccess',
                          text1: response,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                      }, 2000);
                    })
                    .catch(error => {
                      setTransferModalStates(3);
                      setTimeout(() => {
                        setTransferOwnerModal(false);
                        setTransferModalStates(0);
                        Toast.show({
                          type: 'HoomError',
                          text1: error,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                      }, 2000);
                    });
                })
                .catch(_ => {
                  setTransferModalStates(3);
                  setTimeout(() => {
                    setTransferOwnerModal(false);
                    setTransferModalStates(0);
                    Toast.show({
                      type: 'HoomError',
                      text1: Constants.ERRORS[props.language].encryptionError,
                      props: {
                        rtl: props.language == 0 ? true : false,
                        font: props.language,
                      },
                    });
                  }, 2000);
                });
            })
            .catch(errorTxt => {
              if (errorTxt !== 'BAD_DECRYPT') {
                setTransferModalStates(3);
                setTimeout(() => {
                  setTransferOwnerModal(false);
                  setTransferModalStates(0);
                  Toast.show({
                    type: 'HoomError',
                    text1:
                      errorTxt == 'get_passphrase'
                        ? Constants.ERRORS[props.language].enterNewPass
                        : errorTxt,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                  if (errorTxt === 'get_passphrase') {
                    tmpActionGrpForRecover.current =
                      transferOwnerUtilsObj.current.actionGrpId;
                    tmpRecoverObj.current = recoverObj;
                    tmpDeviceId.current =
                      transferOwnerUtilsObj.current.deviceId;
                    setPassphraseModal(true);
                  }
                }, 2000);
              }
            });
        })
        .catch(errorTxt => {
          setTransferModalStates(3);
          setTimeout(() => {
            setTransferOwnerModal(false);
            setTransferModalStates(0);
            Toast.show({
              type: 'HoomError',
              text1: errorTxt,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          }, 2000);
        });
    } else {
      //TODO: legacy procedure
      PingAPI()
        .then(() => {
          transferDeviceSession(null, null, null)
            .then(response => {
              setTransferModalStates(2);
              setTimeout(() => {
                setTransferOwnerModal(false);
                setTransferModalStates(0);
                refreshingList();
                Toast.show({
                  type: 'HoomSuccess',
                  text1: response,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              }, 2000);
            })
            .cath(error => {
              setTransferModalStates(3);
              setTimeout(() => {
                setTransferOwnerModal(false);
                setTransferModalStates(0);
                Toast.show({
                  type: 'HoomError',
                  text1: error,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              }, 2000);
            });
        })
        .catch(_ => {
          // console.log('err in ping:', err);
          setTransferModalStates(3);
          setTimeout(() => {
            setTransferOwnerModal(false);
            setTransferModalStates(0);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].networkError,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          }, 2000);
        });
    }
  };
  const transferOwnerDescription = () => {
    return (
      <Blur_Modal_New
        visible={transferOwnerModal}
        onClcoseClick={() => {
          setTransferOwnerModal(false);
        }}
        onOutsideClickHandler={() => {
          setTransferOwnerModal(false);
        }}
        iconName={'key-arrow-right'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        modalViewStyle={{alignItems: 'center'}}
        content={
          transferModalStates == 0 ? (
            <View style={styles.trannsferModalContainer}>
              <View style={styles.transferModalDescContainer}>
                <Image
                  source={Constants.IMAGES.backgrounds.transferOwner}
                  style={styles.transferImg}
                  resizeMode={'contain'}
                />
                <Text
                  style={[
                    styles.headerTxt,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].transferOwnerDesc}
                </Text>
                <Text
                  style={[
                    styles.headerTxt,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].transferOwnerDesc1}
                </Text>
                <Text
                  style={[
                    styles.headerTxt,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].transferOwnerDesc2}
                </Text>
                <View style={styles.tabFotter}>
                  <NeuMorphButton
                    innerStyle={{
                      width: wp(38),
                      height: wp(16),
                      marginBottom: wp(3),
                      backgroundColor: Types.COLORS.hexWhite,
                    }}
                    onPress={() => {
                      setTransferOwnerModal(false);
                    }}
                    gradientArray={[
                      Types.COLORS.hexWhiteNeuBgGradient1,
                      Types.COLORS.hexWhiteNeuBgGradient2,
                    ]}
                    text={Constants.TXTS[props.language].cancel}
                    text2={''}
                    customTxtStyle={{
                      // color: Types.COLORS.black,
                      size: wp(3.5),
                      x: wp(9),
                      y: wp(6),
                    }}
                    itemSelected={false}
                    // textstyle={{
                    //   fontSize: wp(3.3),
                    //   color: Types.COLORS.hexDarkBlue,
                    //   paddingBottom: wp(2),
                    //   fontFamily: Types.FONTS[props.language],
                    // }}
                    // buttonText={Constants.TXTS[props.language].cancel}
                  />
                  <NeuMorphButton
                    gradientArray={[
                      Types.COLORS.hexLightGreenGradient3,
                      Types.COLORS.hexLightGreenGradient4,
                    ]}
                    innerStyle={{
                      width: wp(38),
                      height: wp(16),
                      marginBottom: wp(3),
                      backgroundColor: Types.COLORS.hexWhite,
                    }}
                    onPress={transferOwnerModalHandler}
                    text={Constants.TXTS[props.language].transferOwnerAccept}
                    text2={''}
                    customTxtStyle={{
                      // color: Types.COLORS.black,
                      size: wp(3.5),
                      x: wp(9),
                      y: wp(6),
                    }}
                    itemSelected={true}
                    // textstyle={{
                    //   fontSize: wp(3.1),
                    //   color: Types.COLORS.hexWhite2,
                    //   paddingBottom: wp(2),
                    //   fontFamily: Types.FONTS[props.language],
                    // }}
                    // buttonText={
                    //   Constants.TXTS[props.language].transferOwnerAccept
                    // }
                  />
                </View>
              </View>
            </View>
          ) : transferModalStates == 1 ? (
            <View style={styles.enterPassLoadingContainer}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].transferOwnerLoading}
              </Text>
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center', paddingTop: wp(4)}}
                color={Types.COLORS.hexDarkBlue}
              />
            </View>
          ) : transferModalStates == 2 ? (
            <View style={styles.enterPassLoadingContainer}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {
                    color: Types.COLORS.hexLightGreen,
                    fontFamily: Types.FONTS[props.language],
                  },
                ]}>
                {Constants.TXTS[props.language].transferOwnerSuccess}
              </Text>
            </View>
          ) : (
            <View style={styles.enterPassLoadingContainer}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {
                    color: Types.COLORS.hexRedBadge,
                    fontFamily: Types.FONTS[props.language],
                  },
                ]}>
                {Constants.TXTS[props.language].transferOwnerError}
              </Text>
            </View>
          )
        }
      />
    );
  };
  const getAccessTutorial = () => {
    const {language} = props;
    const accessStyles = {
      alignment: {
        alignItems: language ? 'flex-start' : 'flex-end',
      },
    };
    return (
      <Blur_Modal_New
        visible={getAccess}
        onClcoseClick={() => {
          setGetAccess(false);
        }}
        onOutsideClickHandler={() => {
          setGetAccess(false);
        }}
        iconName={'account-group'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          getAccessStates == 0 ? (
            <View style={{paddingVertical: wp(10)}}>
              <View style={styles.issueWrapper}>
                <IconM
                  name="account-group"
                  size={wp(12)}
                  color={Types.COLORS.black}
                />
                <Text
                  style={[
                    styles.issueText,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].grantAccessTutorialHeader}
                </Text>
              </View>
              <View
                style={[
                  styles.accessDescWrapper,
                  accessStyles.alignment,
                  // {alignItems: props.language ? 'flex-start' : 'flex-end'},
                ]}>
                <Text
                  style={[
                    styles.accessDesc,
                    {
                      fontFamily: Types.FONTS[props.language],
                      marginBottom: wp(2),
                    },
                  ]}>
                  {Constants.TXTS[props.language].grantAccessTutorialDesc}
                </Text>
                <Text
                  style={[
                    styles.accessDesc,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].grantAccessTutorialDesc2}
                </Text>
              </View>
              <View style={{padding: wp(5)}}>
                <NeuMorphButton
                  innerStyle={styles.getAccessBtnStyle}
                  gradientArray={[
                    Types.COLORS.hexLightGreenGradient3,
                    Types.COLORS.hexLightGreenGradient4,
                  ]}
                  onPress={() => setGetAccessStates(1)}
                  text={Constants.TXTS[props.language].next}
                  text2={''}
                  customTxtStyle={{
                    // color: Types.COLORS.black,
                    size: wp(3.5),
                    x: wp(30),
                    y: wp(6),
                  }}
                  itemSelected={true}
                  // textstyle={{
                  //   fontSize: wp(4),
                  //   fontFamily: Types.FONTS[props.language],
                  //   color: Types.COLORS.hexWhite2,
                  // }}
                  // buttonText={Constants.TXTS[props.language].next}
                />
              </View>
            </View>
          ) : getAccessStates == 1 ? (
            <View style={{paddingVertical: wp(10)}}>
              <View style={styles.issueWrapper}>
                <IconM
                  name="account-group"
                  size={wp(12)}
                  color={Types.COLORS.black}
                />
                <Text
                  style={[
                    styles.issueText,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].grantAccessFirstStateHeader}
                </Text>
              </View>
              <View
                style={[
                  styles.accessDescWrapper,
                  accessStyles.alignment,
                  // {alignItems: props.language ? 'flex-start' : 'flex-end'},
                ]}>
                <Text
                  style={[
                    styles.accessDesc,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].grantAccessFirstStateDesc}
                </Text>
              </View>
              <View style={{padding: wp(5)}}>
                <NeuMorphButton
                  innerStyle={styles.getAccessBtnStyle}
                  gradientArray={[
                    Types.COLORS.hexLightGreenGradient3,
                    Types.COLORS.hexLightGreenGradient4,
                  ]}
                  onPress={() => setGetAccessStates(2)}
                  text={Constants.TXTS[props.language].next}
                  text2={''}
                  customTxtStyle={{
                    // color: Types.COLORS.black,
                    size: wp(3.5),
                    x: wp(30),
                    y: wp(6),
                  }}
                  itemSelected={true}
                  // buttonText={Constants.TXTS[props.language].next}
                  // textstyle={{
                  //   fontSize: wp(4),
                  //   fontFamily: Types.FONTS[props.language],
                  //   color: Types.COLORS.hexWhite2,
                  // }}
                />
              </View>
            </View>
          ) : (
            <View style={{paddingVertical: wp(10)}}>
              <View style={styles.issueWrapper}>
                <IconM
                  name="account-group"
                  size={wp(12)}
                  color={Types.COLORS.black}
                />
                <Text
                  style={[
                    styles.issueText,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].grantAccessSecondStateHeader}
                </Text>
              </View>
              <View style={[styles.accessDescWebView]}>
                <WebView
                  mediaPlaybackRequiresUserAction={true}
                  androidLayerType="hardware"
                  mixedContentMode="always"
                  style={styles.webViewWrapper}
                  javaScriptEnabled={true}
                  originWhitelist={['*']}
                  source={{
                    html: '<style>.h_iframe-aparat_embed_frame{position:relative;}.h_iframe-aparat_embed_frame .ratio{display:block;width:100%;height:auto;}.h_iframe-aparat_embed_frame iframe{position:absolute;top:0;left:0;width:100%;height:100%;}</style><div class="h_iframe-aparat_embed_frame"><span style="display: block;padding-top: 57%"></span><iframe src="https://www.aparat.com/video/video/embed/videohash/J3H0s/vt/frame"  allowFullScreen="true" webkitallowfullscreen="true" mozallowfullscreen="true"></iframe></div>',
                  }}
                />
              </View>
              <View style={{padding: wp(5)}}>
                <NeuMorphButton
                  innerStyle={styles.getAccessBtnStyle}
                  gradientArray={[
                    Types.COLORS.hexLightGreenGradient3,
                    Types.COLORS.hexLightGreenGradient4,
                  ]}
                  onPress={() => {
                    setGetAccess(false);
                    setGetAccessStates(0);
                  }}
                  text={Constants.TXTS[props.language].gotIt}
                  text2={''}
                  customTxtStyle={{
                    // color: Types.COLORS.black,
                    size: wp(3.5),
                    x: wp(30),
                    y: wp(6),
                  }}
                  itemSelected={true}
                  // textstyle={{
                  //   fontSize: wp(4),
                  //   fontFamily: Types.FONTS[props.language],
                  //   color: Types.COLORS.hexWhite2,
                  // }}
                  // buttonText={Constants.TXTS[props.language].gotIt}
                />
              </View>
            </View>
          )
        }
      />
    );
  };
  const sendTicketToServer = () => {
    const {language} = props;
    const ticketStyles = {
      viewWrapper: {
        borderBottomWidth: 1,
        flexDirection: language ? 'row' : 'row-reverse',
      },
    };
    return (
      <Blur_Modal_New
        visible={serverTicket}
        onClcoseClick={() => {
          setServerTicket(false);
        }}
        onOutsideClickHandler={() => {
          setServerTicket(false);
        }}
        iconName={'tooltip-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={{paddingVertical: wp(20)}}>
            <View style={styles.descWrapper}>
              <Text
                style={[
                  styles.desc,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].notInRangeReasonTxt}
              </Text>
            </View>
            <View style={styles.guideLineLists}>
              <View style={[styles.glistWrapper, ticketStyles.viewWrapper]}>
                <Text
                  style={[
                    styles.glistText,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].blueErrorTxt[0]}
                </Text>
              </View>
            </View>
            <View style={styles.guideLineLists}>
              <View style={[styles.glistWrapper, ticketStyles.viewWrapper]}>
                <Text
                  style={[
                    styles.glistText,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].blueErrorTxt[1]}
                </Text>
              </View>
            </View>
            <View style={styles.guideLineLists}>
              <View style={[styles.glistWrapper, ticketStyles.viewWrapper]}>
                <Text
                  style={[
                    styles.glistText,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].blueErrorTxt[2]}
                </Text>
              </View>
            </View>
            <View style={styles.guideLineLists}>
              <View style={[styles.glistWrapper, ticketStyles.viewWrapper]}>
                <Text
                  style={[
                    styles.glistText,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].blueErrorTxt[3]}
                </Text>
              </View>
            </View>
            <View style={{padding: wp(5)}}>
              <NeuMorphButton
                innerStyle={styles.getAccessBtnStyle}
                gradientArray={[
                  Types.COLORS.hexLightGreenGradient3,
                  Types.COLORS.hexLightGreenGradient4,
                ]}
                onPress={() => setServerTicket(false)}
                text={Constants.TXTS[props.language].gotIt}
                text2={''}
                customTxtStyle={{
                  // color: Types.COLORS.black,
                  size: wp(3.5),
                  x: wp(30),
                  y: wp(6),
                }}
                itemSelected={true}
                // textstyle={{
                //   fontSize: wp(4),
                //   fontFamily: Types.FONTS[props.language],
                //   color: Types.COLORS.hexWhite2,
                // }}
                // buttonText={Constants.TXTS[props.language].gotIt}
              />
            </View>
            <View
              style={{padding: wp(5), paddingTop: wp(1), paddingBottom: wp(1)}}>
              <NeuMorphButton
                innerStyle={styles.getAccessBtnStyle}
                gradientArray={[
                  Types.COLORS.hexDarkBlueGradient2,
                  Types.COLORS.hexDarkBlueGradient1,
                ]}
                onPress={checkDependenciesAndSendToServer}
                text={Constants.TXTS[props.language].submitProblem}
                text2={''}
                customTxtStyle={{
                  // color: Types.COLORS.black,
                  width: wp(50),
                  size: wp(3.5),
                  x: wp(16),
                  y: wp(6),
                }}
                itemSelected={true}
                // textstyle={{
                //   fontSize: wp(4),
                //   fontFamily: Types.FONTS[props.language],
                //   color: Types.COLORS.hexWhite2,
                // }}
                // buttonText={Constants.TXTS[props.language].submitProblem}
              />
            </View>
          </View>
        }
      />
    );
  };
  const showSecurityLvlOneModal = () => {
    const {language} = props;
    const ticketStyles = {
      viewWrapper: {
        borderBottomWidth: 1,
        flexDirection: language ? 'row' : 'row-reverse',
      },
    };
    return (
      <Blur_Modal_New
        visible={securityLvloneModal}
        onClcoseClick={() => {
          setSecurityLvloneModal(false);
        }}
        iconName={'key-link'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={{paddingVertical: wp(20)}}>
            <View style={styles.descWrapper}>
              <Text
                style={[
                  styles.desc,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].securityLvlOneDesc}
              </Text>
            </View>
            <View style={styles.smartLockImageContainer}>
              <Image
                style={styles.smartLockImg}
                source={Constants.IMAGES.smartLock[1]}
                resizeMode={'contain'}
              />
            </View>
          </View>
        }
      />
    );
  };
  const checkLocationPermission = () => {
    return new Promise((resolve, reject) => {
      PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      )
        .then(granted => {
          resolve(granted);
        })
        .catch(err => {
          reject(err);
        });
    });
  };
  const checkBlueScanPermission = () => {
    return new Promise((resolve, reject) => {
      PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN)
        .then(granted => {
          resolve(granted);
        })
        .catch(err => {
          reject(err);
        });
    });
  };
  const checkBlueConnectPermission = () => {
    return new Promise((resolve, reject) => {
      PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT)
        .then(granted => {
          resolve(granted);
        })
        .catch(err => {
          reject(err);
        });
    });
  };
  const checkBlueState = () => {
    return new Promise((resolve, reject) => {
      enableBLE.checkBluetoothState(res => {
        resolve(res);
      });
    });
  };
  const checkDependenciesAndSendToServer = () => {
    if (Platform.Version >= 31) {
      let tmpIssueObj = {...issueDetailsObj};
      checkLocationPermission()
        .then(res1 => {
          // console.log('res1:', res1);
          tmpIssueObj.locationPermission = res1;
          return checkBlueScanPermission();
        })
        .then(res2 => {
          // console.log('res2:', res2);
          tmpIssueObj.scanPermission = res2;
          return checkBlueConnectPermission();
        })
        .then(res3 => {
          // console.log('res3:', res3);
          tmpIssueObj.connectPermission = res3;
          return checkBlueState();
        })
        .then(res4 => {
          tmpIssueObj.bluetoothState = res4;
          // console.log('res4:', res4);
          submitMsgOnServer(null, tmpIssueObj);
        })
        .catch(() => {
          setServerTicket(false);
        });
    } else if (Platform.Version < 31 && Platform.Version >= 23) {
      let tmpIssueObj = {...issueDetailsObj};
      checkLocationPermission()
        .then(res1 => {
          // console.log('res1:', res1);
          tmpIssueObj.locationPermission = res1;
          return checkBlueState();
        })
        .then(res4 => {
          tmpIssueObj.bluetoothState = res4;
          // console.log('res4:', res4);
          submitMsgOnServer(null, tmpIssueObj);
        })
        .catch(() => {
          setServerTicket(false);
        });
    } else {
      let tmpIssueObj = {...issueDetailsObj};
      checkBlueState()
        .then(res => {
          tmpIssueObj.bluetoothState = res;
          // console.log('res4:', res);
          submitMsgOnServer(null, tmpIssueObj);
        })
        .catch(() => {
          setServerTicket(false);
        });
    }
  };
  const submitMsgOnServer = (newAccessToken, tmpIssueObj) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    PingAPI()
      .then(res => {
        CreateIssue(token, 0, issueInfo.current, tmpIssueObj)
          .then(response => {
            if (response.statusCode == '200') {
              setServerTicket(false);
              issueInfo.current = null;
            } else if (response.statusCode == '401') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    submitMsgOnServer(response.data.access_token, tmpIssueObj);
                  }
                })
                .catch(_ => {
                  // console.log('err in get token', err);
                  issueInfo.current = null;
                  setServerTicket(false);
                });
            } else {
              setServerTicket(false);
              issueInfo.current = null;
              Toast.show({
                type: 'HoomError',
                text1:
                  props.language == 0
                    ? response.message.fa
                    : response.message.en,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            }
          })
          .catch(() => {
            setServerTicket(false);
          });
      })
      .catch(_ => {
        // console.log('err in ping:', err);
        setServerTicket(false);
        issueInfo.current = null;
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const getPermissions = () => {
    // console.log('inside get permission', getPermissionState.current);
    if (getPermissionState.current == 0) {
      // `BLUETOOTH_SCAN` and `BLUETOOTH_CONNECT` on Android 12 and newer
      requestAccessLocationPermission()
        .then(() => requestConnectAndScanPermission())
        .then(() => {
          props.updateHasPermission(true);
          checkSuspiciousAndBlueState();
        })
        .catch();
    } else if (getPermissionState.current == 1) {
      // `ACCESS_FINE_LOCATION` and `ACCESS_BACKGROUND_LOCATION` on Android 10..<12
      requestAccessLocationPermission()
        .then(() => {
          props.updateHasPermission(true);
          checkSuspiciousAndBlueState();
        })
        .catch();
    } else if (getPermissionState.current == 2) {
      // `ACCESS_COARSE_LOCATION` and `ACCESS_FINE_LOCATION` on Android 7..<10
      requestAccessLocationPermission()
        .then(() => requestCoarseLocationPermission())
        .then(() => {
          props.updateHasPermission(true);
          checkSuspiciousAndBlueState();
        })
        .catch();
    } else if (getPermissionState.current == 3) {
      // `ACCESS_COARSE_LOCATION` on Android 6
      requestCoarseLocationPermission()
        .then(() => {
          props.updateHasPermission(true);
          checkSuspiciousAndBlueState();
        })
        .catch();
    } else {
      checkSuspiciousAndBlueState();
      // None for previous versions
    }
  };
  const checkSuspiciousAndBlueState = () => {
    checkSuspiciousDevice()
      .then(response => {
        // console.log('dariii call mishi?');
      })
      .catch(error => {
        // console.log('resp:', err);
        props.navigation.navigate('SuspiciousDevice', {
          guiltyEvidence: error,
        });
      });
  };
  useEffect(() => {
    enableBLE.checkBluetoothState(res => {
      // console.log('blue is on %', res);
      if (!res) {
        Toast.show({
          type: 'HoomInfo',
          text1: Constants.ERRORS[props.language].turnOnBlue,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      }
    });
    if (
      props.zoneArray.length != 0 &&
      props.actionGroupArray.length != 0 &&
      firstTimeUpdate.current
    ) {
      // console.log('with device~~~~~~~~~');
      // console.log('miay inja??', props.zoneArray);
      actionGrpArr.current = props.actionGroupArray;
      // console.log('zoneArr[0].zoneId+++:', tmpZones[0].zoneId);

      fillActionGroupArray(props.zoneArray[0].zoneId);
      // console.log('selectedZoneId+++:', selectedZoneId);
      let selectedActionGrp = props.actionGroupArray[0].actionGroupId;
      handlePage(selectedActionGrp);
    } else if (props.zoneArray.length == 0 && firstTimeUpdate.current) {
      // console.log('without device++++++++++');
      setWaitForData(true);
      setHasData(false);
    }
    // setTimeout(() => {
    getBannerFromServer();
    getBrokerUrlFromServer();

    firstTimeUpdate.current = false;
    refreshingList();
    // }, 2000);
  }, []);
  const getBannerFromServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetBanner(token)
      .then(response => {
        // console.log('response qr match:', response);
        if (response.statusCode == '200') {
          bannerContents.current = response.data;
          setHaveBanner(response.data.has_banner);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getBannerFromServer(response.data.access_token);
              }
            })
            .catch(_ => {
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].networkError,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            });
        } else {
          Toast.show({
            type: 'HoomError',
            text1:
              props.language == 0 ? response.message.fa : response.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const getBrokerUrlFromServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetBrokerUrl(token)
      .then(response => {
        // console.log('response get broker:', response);
        if (response.statusCode == '200') {
          let brokerURL = 'mqtts://' + response.data.ip + ':8883';
          props.updateBroker(brokerURL);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getBrokerUrlFromServer(response.data.access_token);
              }
            })
            .catch(_ => {
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].networkError,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            });
        } else {
          Toast.show({
            type: 'HoomError',
            text1:
              props.language == 0 ? response.message.fa : response.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  useEffect(() => {
    // console.log('has permisssion?????', props.hasPermission);
    if (!props.hasPermission && !waitForData) {
      // console.log('we dont have permission');
      if (Platform.Version >= 31) {
        // `BLUETOOTH_SCAN` and `BLUETOOTH_CONNECT` on Android 12 and newer
        checkAccessLocationPermission()
          .then(() => checkScanPermission())
          .then(() => checkConnectPermission())
          .then(() => {
            checkSuspiciousAndBlueState();
          })
          .catch(() => {
            //TODO: pass enable permission
            // console.log('go for grant permission');
            getPermissionState.current = 0;
            setAccessForLocation(true);
          });
      } else if (Platform.Version >= 29 && Platform.Version < 31) {
        // `ACCESS_FINE_LOCATION` and `ACCESS_BACKGROUND_LOCATION` on Android 10..<12
        checkAccessLocationPermission()
          .then(() => {
            checkSuspiciousAndBlueState();
          })
          .catch(() => {
            //TODO: pass enable permission
            getPermissionState.current = 1;
            setAccessForLocation(true);
          });
      } else if (Platform.Version >= 24 && Platform.Version < 29) {
        // `ACCESS_COARSE_LOCATION` and `ACCESS_FINE_LOCATION` on Android 7..<10
        checkCoarseLocationPermission()
          .then(() => checkAccessLocationPermission())
          .then(() => {
            checkSuspiciousAndBlueState();
          })
          .catch(() => {
            //TODO: pass enable permission
            getPermissionState.current = 2;
            setAccessForLocation(true);
          });
      } else if (Platform.Version == 23) {
        // `ACCESS_COARSE_LOCATION` on Android 6
        checkCoarseLocationPermission()
          .then(() => {
            checkSuspiciousAndBlueState();
          })
          .catch(() => {
            //TODO: pass enable permission
            getPermissionState.current = 3;
            setAccessForLocation(true);
          });
      } else {
        // None for previous versions
        checkSuspiciousAndBlueState();
      }
    } else {
      // console.log('we have permission');
      checkSuspiciousAndBlueState();
    }
  }, [waitForData]);
  const nextActionGroupHandler = () => {
    const idx = actionGrpArrUI
      .map(item => item.actionGroupId)
      .indexOf(selectedActionGroupeId);
    if (actionGrpArrUI[idx + 1] != undefined) {
      handlePage(actionGrpArrUI[idx + 1].actionGroupId);
    } else {
      handlePage(actionGrpArrUI[0].actionGroupId);
    }
  };
  const handlePage = id => {
    let idx;
    if (id) {
      idx = actionGrpArrUI.map(item => item.actionGroupId).indexOf(id);
    }
    if (idx != -1 && actionGrpArrUI.length != 0) {
      ref.scrollToIndex({
        animated: true,
        index: idx ? idx : 0,
        viewPosition: 0,
      });
    }
  };
  //TODO:
  useEffect(() => {
    if (
      props.actionGroupArray.length != 0 &&
      props.zoneArray.length != 0 &&
      !isBusy
    ) {
      fillActionGroupArray(props.zoneArray[0].zoneId);
    }
  }, []);
  // useEffect(() => {
  //   // console.log('inside lock try to connect!');
  //   // console.log('props.actionGroupArray:', props.actionGroupArray);
  //   // console.log('props.devicesArray:', props.devicesArray);
  //   // console.log('props.zones:', props.zoneArray);
  //   // console.log('selectedActionGroupeId:', selectedActionGroupeId);
  //   // console.log('tryToConnect:', tryToConnect);
  //   if (props.actionGroupArray != null && selectedActionGroupeId) {
  //     // console.log('props.actionGroupArray!', props.actionGroupArray);
  //     let idx = props.actionGroupArray
  //       .map(item => item.actionGroupId)
  //       .indexOf(selectedActionGroupeId);
  //     // console.log('action group is changing idx!', idx);
  //     // console.log('props.actionGroupArray[idx]!', props.actionGroupArray[idx]);
  //     // console.log(
  //     //   'props.actionGroupArray[idx].UITypeId!',
  //     //   props.actionGroupArray[idx].UITypeId,
  //     // );
  //     // console.log(
  //     //   'action group is changing value!',
  //     //   props.actionGroupArray[idx],
  //     // );
  //     // console.log('ble state:', bleProtocol.checkBLEState());
  //     if (
  //       props.actionGroupArray[idx] &&
  //       props.actionGroupArray[idx].UITypeId == 5
  //     ) {
  //       // if (bleProtocol.checkBLEState() === BLE_STATES.Connected) {
  //       //   if (_onDeviceDisconnected != null) {
  //       //     _onDeviceDisconnected.remove();
  //       //     _onDeviceDisconnected = null;
  //       //   }
  //       //   bleProtocol.disconnect(() => {
  //       //     // console.log('disconnected!');
  //       //   });
  //       //   // if (lockStateListener != null) {
  //       //   //   lockStateListener.remove();
  //       //   //   lockStateListener = null;
  //       //   // }
  //       //   tryToConnectCount.current = 0;
  //       // }
  //       console.log('get state from lock!');
  //       let deviceId = props.actionGroupArray[idx].deviceId;
  //       smartLockReadStatus(deviceId);
  //     }
  //     // else {
  //     //   if (bleProtocol.checkBLEState() === BLE_STATES.Connected) {
  //     //     console.log('go for dc!');
  //     //     if (_onDeviceDisconnected != null) {
  //     //       _onDeviceDisconnected.remove();
  //     //       _onDeviceDisconnected = null;
  //     //     }
  //     //     bleProtocol.disconnect(() => {
  //     //       // console.log('disconnected!');
  //     //     });
  //     //     // if (lockStateListener != null) {
  //     //     //   lockStateListener.remove();
  //     //     //   lockStateListener = null;
  //     //     // }
  //     //     tryToConnectCount.current = 0;
  //     //   }
  //     // }
  //   }
  // }, [selectedActionGroupeId]);
  const smartLockReadStatus = devID => {
    if (connectingToLock.current) return;
    connectingToLock.current = true;
    // tryToConnectCount.current += 1;
    const idx = props.devicesArray.map(item => item.deviceId).indexOf(devID);
    let sharedKey = props.devicesArray[idx].sharedKey;
    let peripheral = props.devicesArray[idx].peripheral;
    connectedDevice.current = MacIdFormatter.returnMacFormat(peripheral);
    let authId = props.legacyUserId;
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      BlueTypes.COMMAND_ID.SMART_LOCK_STATES,
      2,
    );
    // lockStateListener = DeviceEventEmitter.addListener(
    //   'persistedData',
    //   updateLockUI,
    // );
    bleProtocol
      .phoenixDoTheJob(
        peripheral,
        sharedKey,
        BlueTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        BlueTypes.COMMAND_ID.REQUESTDATA,
        payload,
        null,
        null,
        null,
        null,
      )
      .then(res => {
        // console.log('smart lock read status:', res);
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        connectingToLock.current = false;
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              let tmpStates = {...smartLockStatesFromBlue};
              tmpStates.switchStatus = res.switchStatus;
              tmpStates.errorCode = res.errorCode;
              tmpStates.batteryPercentage = res.batteryPercentage;
              setSmartLockStatesFromBlue(tmpStates);
            }
          })
          .catch(error => {
            // Toast.show({
            //   type: 'HoomError',
            //   text1: Constants.ERRORS[props.language].somethingWrong,
            //   props: {
            //     rtl: props.language == 0 ? true : false,
            //     font: props.language,
            //   },
            // });
          });
      })
      .catch(error => {
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        connectingToLock.current = false;
        // console.log('smart lock read status error:', error);
        // Toast.show({
        //   type: 'HoomError',
        //   text1: Constants.ERRORS[props.language].somethingWrong,
        //   props: {
        //     rtl: props.language == 0 ? true : false,
        //     font: props.language,
        //   },
        // });
      });

    // return () => {
    //   lockStateListener.remove();
    // };
  };
  const cubeHoodReadStatus = devID => {
    setHoodLoadingAction(true);
    // let initialStartDate = new Date();
    // let timeInMs = initialStartDate.getTime();
    // let localTimeOffset = initialStartDate.getTimezoneOffset() * 60000;
    // let timeWithoutOffset = timeInMs - localTimeOffset;
    let dateObjWithoutOffset = new Date();
    // console.log('dateObjWithoutOffset:', dateObjWithoutOffset);
    let fromMinutes = dateObjWithoutOffset.getMinutes();
    let fromHours = dateObjWithoutOffset.getHours();
    let fromDay = dateObjWithoutOffset.getDate();
    let fromMonth = dateObjWithoutOffset.getMonth() + 1;
    let fromYear = dateObjWithoutOffset.getFullYear();

    let startYear = Utils.unsignedIntegerToByteArrayWithoutReverse(fromYear, 2);
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      BlueTypes.COMMAND_ID.CUBE_STATES,
      2,
    );
    let extraPayload = new Uint8Array([
      ...payload,
      0,
      fromMinutes,
      fromHours,
      fromDay,
      fromMonth,
      ...startYear,
    ]);
    // console.log('time:', extraPayload);
    const idx = props.devicesArray.map(item => item.deviceId).indexOf(devID);
    let sharedKey = props.devicesArray[idx].sharedKey;
    let peripheral = props.devicesArray[idx].peripheral;
    // connectedDevice.current = MacIdFormatter.returnMacFormat(peripheral);
    let authId = props.legacyUserId;
    bleProtocol
      .phoenixDoTheJob(
        peripheral,
        sharedKey,
        BlueTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        BlueTypes.COMMAND_ID.REQUESTDATA,
        extraPayload,
        null,
        null,
        null,
        null,
      )
      .then(res => {
        // console.log('cube hood status:', res);
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        setHoodLoadingAction(false);
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            Toast.show({
              type: messageObj.type,
              text1: messageObj.message,
              props: {
                rtl: !props.language ? true : false,
                font: props.language,
              },
            });
            if (messageObj.status) {
              memoizedHoodStates(res);
            }
          })
          .catch(error => {
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].somethingWrong,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          });
      })
      .catch(error => {
        // console.log('cube hood err:', error);
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        setHoodLoadingAction(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const memoizedHoodStates = useCallback(states => {
    setCubeStatesAfterConnection(states);
  }, []);
  // const updateLockUI = event => {
  //   console.log('lock state:', event);
  //   tryToConnectCount.current = 0;
  //   setTryToConnect(false);
  //   setLockDisconnected(false);
  //   setSmartLockStatesFromBlue(event);
  //   setMonitorForLock();
  // };
  // const setMonitorForLock = () => {
  //   if (!_onDeviceDisconnected) {
  //     let bleMonitor = bleProtocol.monitorLockIsDisconnected();
  //     // console.log('oomadi?????????????', connectedDevice.current);
  //     // console.log('oomadi?????????????', bleMonitor);
  //     _onDeviceDisconnected = bleMonitor.onDeviceDisconnected(
  //       connectedDevice.current,
  //       () => {
  //         // console.log('[%] is disconnected in main!', connectedDevice.current);
  //         if (_onDeviceDisconnected && 'remove' in _onDeviceDisconnected) {
  //           // console.log(
  //           //   'going to remove the subscription of in main%',
  //           //   connectedDevice.current,
  //           // );
  //           _onDeviceDisconnected.remove();
  //           _onDeviceDisconnected = null;
  //           setLockDisconnected(true);
  //           setTryToConnect(true);
  //         }
  //       },
  //     );
  //   } else {
  //     // console.log('raftiiiiiiiiii???????????');
  //   }
  // };
  // useEffect(() => {
  //   const subscription = AppState.addEventListener('change', nextAppState => {
  //     if (nextAppState === 'background' && selectedActionGroupeId) {
  //       // console.log('App has come to the background!');
  //       // console.log('App has come to the background!');
  //       // console.log('selected action grp:', selectedActionGroupeId);
  //       // console.log('action grp array:', props.actionGroupArray);
  //       let idx = props.actionGroupArray
  //         .map(item => item.actionGroupId)
  //         .indexOf(selectedActionGroupeId);
  //       if (
  //         props.actionGroupArray[idx] &&
  //         props.actionGroupArray[idx].UITypeId == 5 &&
  //         bleProtocol.checkBLEState() == BLE_STATES.Connected
  //       ) {
  //         //TODO: try to disconnect
  //         bleProtocol.disconnect(() => {
  //           // console.log('disconnected!');
  //         });
  //       }
  //     }
  //   });

  //   return () => {
  //     subscription.remove();
  //   };
  // }, []);
  const autoLogin = (siteURL, token) => {
    let url =
      'https://www.smarthoom.com/' +
      '?rest_route=' +
      '/simple-jwt-login/v1/autologin' +
      '&JWT=' +
      token +
      '&redirectUrl=' +
      siteURL +
      '&phoenix_id=' +
      props.legacyUserId;
    // console.log('url:', url);
    PingAPI()
      .then(res => {
        // console.log('ping:', res);
        Linking.canOpenURL(url).then(supported => {
          // console.log('supported:', supported);
          if (supported) {
            setLinkLoading(false);
            Linking.openURL(url);
          } else {
            setLinkLoading(false);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].errorInCommunication,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          }
        });
      })
      .catch(_ => {
        setLinkLoading(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const register = () => {
    setLinkLoading(true);
    GetTokenAPI(props.refreshToken)
      .then(response => {
        // console.log('response in get token', response);
        // loadingModuleRef.current.makeInvisible();
        if (response.statusCode == '200') {
          let tmpToken = response.data.access_token;
          props.updateAccessToken(response.data.access_token);
          SiteRegister(props.email, props.phoneNumber, props.displayName)
            .then(response => {
              // console.log('res site register:', response);
              if (response.status == '201') {
                autoLogin(Constants.HOOM_WEB_URL.moreInfo, tmpToken);
              } else if (
                response.status == '400' &&
                response.data.code.toString().includes('exists')
              ) {
                autoLogin(Constants.HOOM_WEB_URL.moreInfo, tmpToken);
              } else {
                setLinkLoading(false);
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].somethingWrong,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              }
            })
            .catch(_ => {
              setLinkLoading(false);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].networkError,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
              // console.log('err:', err);
            });
        } else {
          setLinkLoading(false);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].networkError,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(_ => {
        setLinkLoading(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        // console.log('err in get token', err);
      });
  };
  const saveLocalLogs = obj => {
    LocalSecureCache.storeItemSecure('Logs', JSON.stringify(obj))
      .then(response => {
        // console.log('save:', response);
      })
      .catch(error => {
        // console.log('err is save:', err);
      });
  };
  const collectDeviceLogs = (obj, newAccessToken) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    let arrayLogs = [];
    // console.log('incoming obj:', obj);
    LocalSecureCache.getItemSecure('Logs')
      .then(response => {
        // console.log('retrieve logs:', JSON.parse(response));
        if (response !== undefined && response !== null) {
          // console.log('we have logs from local:', response);
          arrayLogs = JSON.parse(response);
          arrayLogs.push(obj);
        } else {
          // console.log('we dont have any local log');
          arrayLogs.push(obj);
        }
        PingAPI()
          .then(res => {
            // console.log('ping response:', res);
            // console.log('logs array:', arrayLogs);
            WriteLogsOnServer(token, arrayLogs)
              .then(response1 => {
                // console.log('write logs on server:', res);
                if (response1.statusCode == '200') {
                  LocalSecureCache.deleteItemSecure('Logs')
                    .then(response => {
                      // console.log('delete:', response);
                    })
                    .catch(error => {
                      // console.log('err in delete:', err);
                      saveLocalLogs(arrayLogs);
                    });
                } else if (response1.statusCode == '401') {
                  GetTokenAPI(props.refreshToken)
                    .then(response2 => {
                      if (response2.statusCode == '200') {
                        props.updateAccessToken(response2.data.access_token);
                        collectDeviceLogs(obj, response2.data.access_token);
                      }
                    })
                    .catch(error => {
                      // console.log('err in get token', err);
                      saveLocalLogs(arrayLogs);
                    });
                }
              })
              .catch(error => {
                // console.log('err in write logs on server:', error);
                saveLocalLogs(arrayLogs);
              });
          })
          .catch(error => {
            // console.log('err in ping', err);
            saveLocalLogs(arrayLogs);
          });
      })
      .catch(() => {});
  };
  const userAccessModal = () => {
    const {language} = props;
    const outOfAccessStyles = {
      viewWrapper: {flexDirection: language ? 'row' : 'row-reverse'},
      listWrapper: {
        borderBottomWidth: 1,
        flexDirection: language ? 'row' : 'row-reverse',
      },
    };
    return (
      <Blur_Modal_New
        visible={userAccessError}
        onClcoseClick={() => {
          setUserAccessError(false);
        }}
        onOutsideClickHandler={() => {
          setUserAccessError(false);
        }}
        iconName={'account-clock-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={{paddingVertical: wp(20)}}>
            <View style={styles.descWrapper}>
              <Text
                style={[
                  styles.desc,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.ERRORS[props.language].invalidTime}
              </Text>
            </View>
            <View
              style={[styles.guideLineHeader, outOfAccessStyles.viewWrapper]}>
              <Text
                style={[
                  styles.glistText,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].accessDate}
              </Text>
            </View>
            <View style={styles.guideLineLists}>
              <View
                style={[styles.glistWrapper, outOfAccessStyles.listWrapper]}>
                <Text
                  style={[
                    styles.glistText,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].fromDate +
                    ' ' +
                    calculatedTime.current.fromDate +
                    ' ' +
                    Constants.TXTS[props.language].toDate +
                    ' ' +
                    calculatedTime.current.toDate}
                </Text>
              </View>
            </View>
            <View
              style={[styles.guideLineHeader, outOfAccessStyles.viewWrapper]}>
              <Text
                style={[
                  styles.glistText,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].accessTime}
              </Text>
            </View>
            <View style={styles.guideLineLists}>
              <View
                style={[styles.glistWrapper, outOfAccessStyles.listWrapper]}>
                <Text
                  style={[
                    styles.glistText,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].fromDate +
                    ' ' +
                    calculatedTime.current.fromTime +
                    ' ' +
                    Constants.TXTS[props.language].toDate +
                    ' ' +
                    calculatedTime.current.toTime}
                </Text>
              </View>
            </View>
            <View style={{padding: wp(5)}}>
              <NeuMorphButton
                innerStyle={styles.getAccessBtnStyle}
                gradientArray={[
                  Types.COLORS.hexLightGreenGradient3,
                  Types.COLORS.hexLightGreenGradient4,
                ]}
                onPress={() => setUserAccessError(false)}
                text={Constants.TXTS[props.language].gotIt}
                text2={''}
                customTxtStyle={{
                  // color: Types.COLORS.black,
                  size: wp(3.5),
                  x: wp(30),
                  y: wp(6),
                }}
                itemSelected={true}
                // textstyle={{
                //   fontSize: wp(4),
                //   fontFamily: Types.FONTS[props.language],
                //   color: Types.COLORS.hexWhite2,
                // }}
                // buttonText={Constants.TXTS[props.language].gotIt}
              />
            </View>
          </View>
        }
      />
    );
  };
  const decryptPassphrase = passphrase => {
    // console.log('props.cipherPassword:', props.cipherPassword);
    // console.log('props.privateKey:', props.privateKey);
    return new Promise((resolve, reject) => {
      if (passphrase) {
        resolve(passphrase);
      } else {
        RSA.decrypt(props.cipherPassword, props.privateKey)
          .then(invitationToken => {
            resolve(invitationToken);
          })
          .catch(error => {
            reject(error);
          });
      }
    });
  };
  const decryptSharedKey = async (
    decryptedPrivateKey,
    cipherSharedKeyPrime,
  ) => {
    // eslint-disable-next-line no-useless-catch
    try {
      const invitationToken = await RSA.decrypt(
        cipherSharedKeyPrime,
        decryptedPrivateKey,
      );
      return invitationToken;
    } catch (error) {
      throw error;
    }
  };
  const createCipherPassword = () => {
    return new Promise((resolve, reject) => {
      RSA.encrypt(newPassphrase, props.publicKey)
        .then(encryptedPassphrase => {
          resolve(encryptedPassphrase);
        })
        .catch();
    });
  };
  const confirmNewPassHandler = () => {
    setEnterPassphraseStates(1);
    if (saveCipherPass.current) {
      // console.log('we dont have cipher pass in redux');
      setEnterPassphraseStates(2);
      createCipherPassword()
        .then(cipherPass => {
          props.updateCipherPassword(cipherPass);
          saveCipherPass.current = false;
          setNewPassphrase('');
          setPassphraseModal(false);
          setEnterPassphraseStates(0);
          Toast.show({
            type: 'HoomSuccess',
            text1: Constants.TXTS[props.language].recoverPass,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        })
        .catch();
    } else {
      // console.log('we have cipher pass in redux:');
      createSharedKey(tmpRecoverObj.current, newPassphrase)
        .then(b64tmpSharedKey => {
          // console.log('b64tmpSharedKey:', b64tmpSharedKey);
          if (updateInvitedUserOnServerState.current) {
            updateInvitedUserOnServer(
              tmpActionGrpForRecover.current,
              b64tmpSharedKey,
              tmpDeviceId.current,
            )
              .then(() => {
                setEnterPassphraseStates(2);
                createCipherPassword()
                  .then(cipherPass => {
                    updateInvitedUserOnServerState.current = false;
                    props.updateCipherPassword(cipherPass);
                    tmpActionGrpForRecover.current = null;
                    tmpRecoverObj.current = null;
                    tmpDeviceId.current = null;
                    setNewPassphrase('');
                    setPassphraseModal(false);
                    setEnterPassphraseStates(0);
                    Toast.show({
                      type: 'HoomSuccess',
                      text1: Constants.TXTS[props.language].newPassSuccess,
                      props: {
                        rtl: props.language == 0 ? true : false,
                        font: props.language,
                      },
                    });
                  })
                  .catch();
              })
              .catch(() => {
                setEnterPassphraseStates(3);
                setTimeout(() => {
                  updateInvitedUserOnServerState.current = false;
                  tmpActionGrpForRecover.current = null;
                  tmpRecoverObj.current = null;
                  tmpDeviceId.current = null;
                  setNewPassphrase('');
                  setPassphraseModal(false);
                  setEnterPassphraseStates(0);
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.TXTS[props.language].newPassError,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                }, 2000);
              });
          } else {
            // tmpAes.current
            encryptPrivateKey()
              .then(response => {
                // console.log('encrypted cipher key:', response);
                let cipherKey = {
                  cipher_data: response.cipher,
                  iv: response.iv,
                };
                RSA.encrypt(b64tmpSharedKey, props.publicKey)
                  .then(encryptedSharedKey => {
                    transferDeviceSession(null, encryptedSharedKey, cipherKey)
                      .then(response => {
                        setEnterPassphraseStates(2);
                        createCipherPassword()
                          .then(cipherPass => {
                            refreshingList();
                            props.updateCipherPassword(cipherPass);
                            tmpActionGrpForRecover.current = null;
                            tmpRecoverObj.current = null;
                            tmpDeviceId.current = null;
                            setNewPassphrase('');
                            setPassphraseModal(false);
                            setEnterPassphraseStates(0);
                            Toast.show({
                              type: 'HoomSuccess',
                              text1:
                                Constants.TXTS[props.language].newPassSuccess,
                              props: {
                                rtl: props.language == 0 ? true : false,
                                font: props.language,
                              },
                            });
                          })
                          .catch();
                      })
                      .catch(error => {
                        setEnterPassphraseStates(3);
                        setTimeout(() => {
                          tmpActionGrpForRecover.current = null;
                          tmpRecoverObj.current = null;
                          tmpDeviceId.current = null;
                          setNewPassphrase('');
                          setPassphraseModal(false);
                          setEnterPassphraseStates(0);
                          Toast.show({
                            type: 'HoomError',
                            text1: error,
                            props: {
                              rtl: props.language == 0 ? true : false,
                              font: props.language,
                            },
                          });
                        }, 2000);
                      });
                  })
                  .catch(_ => {
                    setEnterPassphraseStates(3);
                    setTimeout(() => {
                      tmpActionGrpForRecover.current = null;
                      tmpRecoverObj.current = null;
                      tmpDeviceId.current = null;
                      setNewPassphrase('');
                      setPassphraseModal(false);
                      setEnterPassphraseStates(0);
                      Toast.show({
                        type: 'HoomError',
                        text1: Constants.ERRORS[props.language].encryptionError,
                        props: {
                          rtl: props.language == 0 ? true : false,
                          font: props.language,
                        },
                      });
                    }, 2000);
                  });
              })
              .catch(error => {
                setEnterPassphraseStates(3);
                setTimeout(() => {
                  tmpActionGrpForRecover.current = null;
                  tmpRecoverObj.current = null;
                  tmpDeviceId.current = null;
                  setNewPassphrase('');
                  setPassphraseModal(false);
                  setEnterPassphraseStates(0);
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].encryptingError,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                }, 2000);
              });
          }
        })
        .catch(errorTxt => {
          setEnterPassphraseStates(3);
          setTimeout(() => {
            tmpActionGrpForRecover.current = null;
            tmpRecoverObj.current = null;
            tmpDeviceId.current = null;
            setNewPassphrase('');
            setPassphraseModal(false);
            setEnterPassphraseStates(0);
            Toast.show({
              type: 'HoomError',
              text1:
                errorTxt == 'get_passphrase'
                  ? Constants.ERRORS[props.language].enterNewPass
                  : errorTxt,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          }, 2000);
        });
    }
  };
  const encryptPrivateKey = () => {
    return Aes.randomKey(16).then(iv => {
      return Aes.encrypt(
        props.privateKey,
        tmpAes.current,
        iv,
        'aes-256-cbc',
      ).then(cipher => ({
        cipher,
        iv,
      }));
    });
  };
  const logoutHandler = newAccessToken => {
    let token = !newAccessToken ? props.accessToken : newAccessToken;
    PingAPI()
      .then(res => {
        LogOut(token, props.userId, props.publicKey, props.refreshToken)
          .then(response => {
            if (response.statusCode == '200') {
              LocalSecureCache.deleteItemSecure('Logs')
                .then(response => {
                  // console.log('delete:', response);
                })
                .catch(error => {
                  // console.log('err in delete:', err);
                });
              setPassphraseModal(false);
              props.logout('logout');
              SignOut();
            } else if (response.statusCode == '401') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    logoutHandler(response.data.access_token);
                  }
                })
                .catch(error => {
                  // console.log('err in get token', err);
                });
            } else {
              setPassphraseModal(false);
              Toast.show({
                type: 'HoomError',
                text1:
                  props.language == 0
                    ? response.message.fa
                    : response.message.en,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            }
          })
          .catch(error => {
            setPassphraseModal(false);
            // console.log('err in logout:', err);
          });
      })
      .catch(error => {
        setPassphraseModal(false);
        // console.log('err in ping:', err);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const enterPassphrase = () => {
    return (
      <Blur_Modal_New
        visible={passphraseModal}
        onClcoseClick={() => {
          setPassphraseModal(false);
        }}
        iconName={'shield-alert-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexLightGreen}
        modalViewStyle={{alignItems: 'center'}}
        content={
          enterPassphraseStates == 0 ? (
            <View style={styles.enterPassphraseModalContainer}>
              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Text
                    style={[
                      styles.headerTxt,
                      {
                        fontFamily: Types.FONTS[props.language],
                      },
                    ]}>
                    {Constants.TXTS[props.language].enterPass}
                  </Text>
                  <Input
                    autoComplete={'name-family'}
                    // type={'password'}
                    importantAuto={'yes'}
                    rtl={props.language == 0 ? true : false}
                    canvaStyle={{width: wp(75), height: wp(18)}}
                    style={styles.inputStyle}
                    // iconStyle={{right: props.language == 0 ? wp(75) : wp(68)}}
                    iconWrapper={{left: wp(63)}}
                    textInputStyle={{
                      fontSize: wp(4),
                      paddingHorizontal: wp(6),
                      color: Types.COLORS.hexDarkBlue,
                    }}
                    gradientArray={[
                      Types.COLORS.hexWhiteNeuBgGradient1,
                      Types.COLORS.hexWhiteNeuBgGradient2,
                    ]}
                    placeholderTextColor={Types.COLORS.hexLightGrey}
                    placeholder={Constants.TXTS[props.language].enterPassphrase}
                    editableInput={true}
                    txtFocus={true}
                    keyboardType="default"
                    font={Types.FONTS[props.language]}
                    returnKeyType="done"
                    selectionColor={Types.COLORS.hexDarkBlue}
                    onChangeText={pass => {
                      setNewPassphrase(pass);
                    }}
                    value={newPassphrase}
                    iconName="shield"
                    iconSize={wp(7)}
                    iconColor={Types.COLORS.hexDarkGreen}
                  />
                </View>
                <View style={styles.tabFotter}>
                  <NeuMorphButton
                    gradientArray={[
                      Types.COLORS.hexRedGradient1,
                      Types.COLORS.hexRedBadge,
                    ]}
                    innerStyle={{
                      width: wp(38),
                      height: wp(16),
                      // marginBottom: wp(3),
                      backgroundColor: Types.COLORS.hexWhite,
                    }}
                    onPress={() => {
                      logoutHandler();
                    }}
                    text={Constants.TXTS[props.language].exit}
                    text2={''}
                    customTxtStyle={{
                      // color: Types.COLORS.black,
                      size: wp(3.5),
                      x: wp(9),
                      y: wp(6),
                    }}
                    itemSelected={true}
                    // textstyle={{
                    //   fontSize: wp(3.3),
                    //   color: Types.COLORS.hexWhite2,
                    //   paddingBottom: wp(2),
                    //   fontFamily: Types.FONTS[props.language],
                    // }}
                    // buttonText={Constants.TXTS[props.language].exit}
                  />
                  <NeuMorphButton
                    gradientArray={[
                      Types.COLORS.hexLightGreenGradient3,
                      Types.COLORS.hexLightGreenGradient4,
                    ]}
                    innerStyle={{
                      width: wp(38),
                      height: wp(16),
                      // marginBottom: wp(3),
                      backgroundColor: Types.COLORS.hexWhite,
                    }}
                    onPress={() => {
                      if (newPassphrase) {
                        // console.log('newPassphrase is:', newPassphrase);
                        confirmNewPassHandler();
                      }
                    }}
                    text={Constants.TXTS[props.language].continueTxt}
                    text2={''}
                    customTxtStyle={{
                      // color: Types.COLORS.black,
                      size: wp(3.5),
                      x: wp(9),
                      y: wp(6),
                    }}
                    itemSelected={true}
                    // textstyle={{
                    //   fontSize: wp(4),
                    //   color: Types.COLORS.hexWhite2,
                    //   paddingBottom: wp(2),
                    //   fontFamily: Types.FONTS[props.language],
                    // }}
                    // buttonText={Constants.TXTS[props.language].continueTxt}
                  />
                </View>
              </View>
            </View>
          ) : enterPassphraseStates == 1 ? (
            <View style={styles.enterPassLoadingContainer}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].checkPassLoading}
              </Text>
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center', paddingTop: wp(4)}}
                color={Types.COLORS.hexDarkBlue}
              />
            </View>
          ) : enterPassphraseStates == 2 ? (
            <View style={styles.enterPassLoadingContainer}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {
                    color: Types.COLORS.hexLightGreen,
                    fontFamily: Types.FONTS[props.language],
                  },
                ]}>
                {Constants.TXTS[props.language].newPassSuccess}
              </Text>
            </View>
          ) : (
            <View style={styles.enterPassLoadingContainer}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {
                    color: Types.COLORS.hexRedBadge,
                    fontFamily: Types.FONTS[props.language],
                  },
                ]}>
                {Constants.TXTS[props.language].newPassError}
              </Text>
            </View>
          )
        }
      />
    );
  };
  const createSharedKey = (recoverObj, decryptedPass) => {
    return new Promise((resolve, reject) => {
      PingAPI()
        .then(res => {
          if (!decryptedPass && !props.cipherPassword) {
            // console.log(
            //   'we dont have pass!!!',
            //   decryptedPass,
            //   props.cipherPassword,
            // );
            saveCipherPass.current = true;
            setPassphraseModal(true);
            reject(Constants.ERRORS[props.language].somethingWrong);
          } else {
            // cipherPassword
            decryptPassphrase(decryptedPass)
              .then(passphrase => {
                // console.log('decrypted pass:', passphrase);
                JSHmac(passphrase, secretKey, CONSTANTS.HmacAlgorithms.HmacMD5)
                  .then(hashPassphrase => {
                    // console.log('hash:', hashPassphrase);
                    AuthPass(null, hashPassphrase)
                      .then(res => {
                        // console.log('response in auth pas:', res);
                        if (res) {
                          generateKey(passphrase, secretKey, 5000, 256)
                            .then(aesKey => {
                              // console.log('aes key:', aesKey);
                              tmpAes.current = aesKey;
                              // console.log('recoverObj:', recoverObj);
                              if (recoverObj) {
                                // console.log(
                                //   'inside aes decrypt func:',
                                //   recoverObj,
                                // );
                                // console.log(
                                //   'recoverObj.cipherKeyPrime.cipher_data:',
                                //   recoverObj.cipherKeyPrime.cipher_data,
                                // );
                                // console.log(
                                //   'recoverObj.cipherKeyPrime.iv:',
                                //   recoverObj.cipherKeyPrime.iv,
                                // );
                                Aes.decrypt(
                                  recoverObj.cipherKeyPrime.cipher_data,
                                  aesKey,
                                  recoverObj.cipherKeyPrime.iv,
                                  'aes-256-cbc',
                                )
                                  .then(decryptedPrivateKey => {
                                    // console.log(
                                    //   'decryptedPrivateKey:',
                                    //   decryptedPrivateKey,
                                    // );
                                    decryptSharedKey(
                                      decryptedPrivateKey,
                                      recoverObj.cipherSharedKeyPrime,
                                    )
                                      .then(sharedKey => {
                                        // console.log('sharedKey:', sharedKey);
                                        resolve(sharedKey);
                                      })
                                      .catch(error => {
                                        // console.log(
                                        //   'decrypting shared key err:',
                                        //   error,
                                        // );
                                        reject(
                                          Constants.ERRORS[props.language]
                                            .aesError,
                                        );
                                      });
                                  })
                                  .catch(error => {
                                    // console.log('error:', error);
                                    transferDeviceSession(null, null, null)
                                      .then(response => {
                                        setTransferModalStates(2);
                                        setTimeout(() => {
                                          setTransferOwnerModal(false);
                                          setTransferModalStates(0);
                                          refreshingList();
                                          Toast.show({
                                            type: 'HoomSuccess',
                                            text1: response,
                                            props: {
                                              rtl:
                                                props.language == 0
                                                  ? true
                                                  : false,
                                              font: props.language,
                                            },
                                          });
                                        }, 2000);
                                      })
                                      .catch(error => {
                                        setTransferModalStates(3);
                                        setTimeout(() => {
                                          setTransferOwnerModal(false);
                                          setTransferModalStates(0);
                                          Toast.show({
                                            type: 'HoomError',
                                            text1: error,
                                            props: {
                                              rtl:
                                                props.language == 0
                                                  ? true
                                                  : false,
                                              font: props.language,
                                            },
                                          });
                                        }, 2000);
                                      });
                                    reject('BAD_DECRYPT');
                                  });
                              }
                            })
                            .catch(error => {
                              reject(
                                Constants.ERRORS[props.language]
                                  .generateKeyError,
                              );
                            });
                        }
                      })
                      .catch(error => {
                        //TODO: show modal
                        reject(error);
                      });
                  })
                  .catch(e => {
                    // console.log('JSHmac err:', e);
                    reject(Constants.ERRORS[props.language].somethingWrong);
                  });
              })
              .catch(e => {
                // console.log('decryptPassphrase err:', e);
                reject(Constants.ERRORS[props.language].somethingWrong);
              });
          }
        })
        .catch(error => {
          // console.log('net err:', error);
          reject(Constants.ERRORS[props.language].networkError);
        });
    });
  };
  const AuthPass = (newAccessToken, hashPass) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    return new Promise((resolve, reject) => {
      AuthPassphrase(token, hashPass)
        .then(res => {
          // console.log('res in auth pass:', res);
          if (res.statusCode == '200') {
            resolve(true);
          } else if (res.message == 'jwt expired') {
            GetTokenAPI(props.refreshToken)
              .then(response => {
                // console.log('response in get token', response);
                if (response.statusCode == '200') {
                  props.updateAccessToken(response.data.access_token);
                  return AuthPass(response.data.access_token, hashPass);
                }
              })
              .catch(err => {
                reject(err);
                // console.log('err in get token', err);
              });
          } else if (res.statusCode == '403') {
            reject('get_passphrase');
          } else {
            reject(props.language == 0 ? res.message.fa : res.message.en);
          }
        })
        .catch(error => {
          reject(Constants.ERRORS[props.language].authPassErr);
        });
    });
  };
  const generateKey = async (password, salt, cost, length) => {
    let key = await Aes.pbkdf2(password, salt, cost, length);
    return key;
  };
  const getRecoverInfoFromServer = (deviceId, newAccessToken) => {
    return new Promise((resolve, reject) => {
      let token = newAccessToken == null ? props.accessToken : newAccessToken;
      PingAPI()
        .then(res => {
          GetRecoverInfo(token, deviceId)
            .then(response => {
              if (response.statusCode == '200') {
                // console.log(
                //   'response get recover info:',
                //   JSON.stringify(response.data),
                // );
                resolve({
                  cipherSharedKeyPrime:
                    response.data.recover_info.cipher_shared_key_prime,
                  cipherKeyPrime: response.data.recover_info.cipher_key_prime,
                });
              } else if (response.statusCode == '401') {
                GetTokenAPI(props.refreshToken)
                  .then(response => {
                    if (response.statusCode == '200') {
                      props.updateAccessToken(response.data.access_token);
                      getRecoverInfoFromServer(response.data.access_token);
                    }
                  })
                  .catch(_ => {
                    reject(Constants.ERRORS[props.language].somethingWrong);
                  });
              } else {
                reject(
                  props.language == 0
                    ? response.message.fa
                    : response.message.en,
                );
              }
            })
            .catch(_ => {
              reject(Constants.ERRORS[props.language].somethingWrong);
            });
        })
        .catch(_ => {
          reject(Constants.ERRORS[props.language].networkError);
        });
    });
  };
  const checkSecurityLvl = (deviceId, newAccessToken) => {
    return new Promise((resolve, reject) => {
      let token = newAccessToken == null ? props.accessToken : newAccessToken;
      PingAPI()
        .then(res => {
          GetSecurityLvl(token, deviceId)
            .then(response => {
              if (response.statusCode == '200') {
                // console.log(
                //   'response get security lvls:',
                //   JSON.stringify(response.data),
                // );
                let securityLvl = response.data.levels.filter(
                  item => item.selected === true,
                );
                let tokenByteArray = new B64().base64ToByteArray(
                  response.data.device_token,
                );
                resolve({
                  securityLvl: securityLvl,
                  tokenByteArray: tokenByteArray,
                });
              } else if (response.statusCode == '401') {
                GetTokenAPI(props.refreshToken)
                  .then(response => {
                    if (response.statusCode == '200') {
                      props.updateAccessToken(response.data.access_token);
                      checkSecurityLvl(response.data.access_token);
                    }
                  })
                  .catch(_ => {
                    reject(Constants.ERRORS[props.language].somethingWrong);
                  });
              } else {
                reject(
                  props.language == 0
                    ? response.message.fa
                    : response.message.en,
                );
              }
            })
            .catch(_ => {
              reject(Constants.ERRORS[props.language].somethingWrong);
            });
        })
        .catch(_ => {
          reject(Constants.ERRORS[props.language].networkError);
        });
    });
  };
  const updateSharedkeyOnServer = (
    newAccessToken,
    b64tmpSharedKey,
    deviceId,
  ) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    return new Promise((resolve, reject) => {
      RSA.encrypt(b64tmpSharedKey, props.publicKey)
        .then(encryptedSharedKey => {
          UpdateSharedKey(token, deviceId, encryptedSharedKey)
            .then(response => {
              // console.log('update shared key response:', response);
              if (response.statusCode == '200') {
                props.updateSharedKey(deviceId, b64tmpSharedKey);
                resolve();
              } else if (response.statusCode == '401') {
                GetTokenAPI(props.refreshToken)
                  .then(response => {
                    if (response.statusCode == '200') {
                      props.updateAccessToken(response.data.access_token);
                      return updateSharedkeyOnServer(
                        response.data.access_token,
                        encryptedSharedKey,
                        deviceId,
                      );
                    }
                  })
                  .catch(error => {
                    reject(Constants.ERRORS[props.language].somethingWrong);
                  });
              } else {
                reject(
                  props.language == 0
                    ? response.message.fa
                    : response.message.en,
                );
              }
            })
            .catch(error => {
              // console.log('err in server update shared key:', error);
              reject(Constants.ERRORS[props.language].somethingWrong);
            });
        })
        .catch();
    });
  };
  const renewSharedKeyPhoenixBluetooth = (
    peripheral,
    extraPayload,
    authId,
    deviceId,
  ) => {
    return new Promise((resolve, reject) => {
      let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
        BlueTypes.COMMAND_ID.PUBLICKEY,
        2,
      );
      let extraPayloadByteArray = new Uint8Array([...extraPayload]);
      bleProtocol
        .phoenixDoTheJob(
          peripheral,
          null,
          BlueTypes.MESSAGE_TYPE.PLAINDATA,
          authId,
          BlueTypes.COMMAND_ID.REQUESTDATA,
          payload,
          extraPayloadByteArray,
          BlueTypes.PROCEDURE_ID.RENEW_SHARED_KEY,
          null,
          null,
        )
        .then(res => {
          bleProtocol.disconnect(() => {
            // console.log('disconnected!');
          });
          // console.log('renew shared key success:', res);
          if (res.status == BlueTypes.STATUS_CODE.CONFIRM) {
            let b64tmpSharedKey = new B64().byteArrayToBase64(res.sharedKey);
            updateSharedkeyOnServer(null, b64tmpSharedKey, deviceId)
              .then(() => {
                resolve();
              })
              .catch(error => {
                reject(error);
              });
          } else {
            reject(res.status);
          }
        })
        .catch(error => {
          bleProtocol.disconnect(() => {
            // console.log('disconnected!');
          });
          // console.log('error in renew shared key:', error);
          reject(error);
        });
    });
  };
  const renewSharedKeyPhoenixMQTT = (
    peripheral,
    extraPayload,
    authId,
    deviceId,
    accessToken,
  ) => {
    let newAccessToken = accessToken == null ? props.accessToken : accessToken;
    return new Promise((resolve, reject) => {
      let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
        BlueTypes.COMMAND_ID.PUBLICKEY,
        2,
      );
      let extraPayloadByteArray = new Uint8Array([...extraPayload]);
      mqttSendCommand
        .MQTTPhoenixSendCommand(
          props.legacyUserId.toString(), // userId
          newAccessToken, //access token
          'app-' + props.legacyUserId.toString(), // app-userId
          peripheral,
          'Phoenix',
          null,
          BlueTypes.MESSAGE_TYPE.PLAINDATA,
          authId,
          BlueTypes.COMMAND_ID.REQUESTDATA,
          payload,
          extraPayloadByteArray,
          BlueTypes.PROCEDURE_ID.RENEW_SHARED_KEY,
          null,
          null,
          props.brokerURL,
        )
        .then(response => {
          // console.log('response in main mqtt:', response);
          // console.log('code in main mqtt:', response.code);
          if (response.response.status == BlueTypes.STATUS_CODE.CONFIRM) {
            let b64tmpSharedKey = new B64().byteArrayToBase64(
              response.response.sharedKey,
            );
            updateSharedkeyOnServer(null, b64tmpSharedKey, deviceId)
              .then(() => {
                resolve();
              })
              .catch(error => {
                reject(error);
              });
          } else {
            reject(response.response.status);
          }
        })
        .catch(err => {
          // console.log('mqtt error inside main:', err);
          if (err.includes('(5)')) {
            // console.log('go for update token');
            GetTokenAPI(props.refreshToken)
              .then(response => {
                if (response.statusCode == '200') {
                  props.updateAccessToken(response.data.access_token);
                  return renewSharedKeyPhoenixMQTT(
                    peripheral,
                    extraPayload,
                    authId,
                    deviceId,
                    response.data.access_token,
                  );
                }
              })
              .catch(error => {
                reject(error.status);
              });
          } else {
            reject(err.status);
          }
        });
    });
  };
  const renewPhoenixBluetoothProcedure = (
    levelId,
    peripheral,
    authId,
    tokenByteArray,
    deviceId,
    inviteToken,
    nonce,
    actionGrpId,
    remoteAccess,
    triggerActionOption,
  ) => {
    return new Promise((resolve, reject) => {
      // console.log('authId:', authId);
      // console.log('levelId:', levelId);
      if (levelId === 0) {
        if (remoteAccess && triggerActionOption == 1) {
          renewSharedKeyPhoenixMQTT(
            peripheral,
            tokenByteArray,
            authId,
            deviceId,
            null,
          )
            .then(response => {
              // console.log('blue final response:', response);
              resolve();
            })
            .catch(error => {
              // console.log('blue error:', error);
              reject(error);
            });
        } else {
          renewSharedKeyPhoenixBluetooth(
            peripheral,
            tokenByteArray,
            authId,
            deviceId,
          )
            .then(response => {
              // console.log('blue final response:', response);
              resolve();
            })
            .catch(error => {
              // console.log('blue error:', error);
              reject(error);
            });
        }
      } else if (levelId === 1) {
        renewSharedKeyPhoenixBluetooth(
          peripheral,
          tokenByteArray,
          authId,
          deviceId,
        )
          .then(response => {
            // console.log('blue final response in renew shared key:', response);
            setSecurityLvloneModal(false);
            resolve();
          })
          .catch(error => {
            // console.log('blue error in renew shared key:', error);
            setSecurityLvloneModal(false);
            reject(error);
          });
      } else if (levelId === 2) {
        // console.log('invite token:', inviteToken);
        // console.log('nonce:', nonce);
        if (inviteToken) {
          // console.log('we have invite token!');
          let authData = inviteToken + nonce;
          let byteArrAuthData = new B64().base64ToByteArray(authData);
          getParentId(null, actionGrpId)
            .then(parentId => {
              // console.log('parent id:', parentId);
              if (remoteAccess && triggerActionOption == 1) {
                return renewSharedKeyPhoenixMQTT(
                  peripheral,
                  byteArrAuthData,
                  parentId,
                  deviceId,
                  null,
                );
              } else {
                return renewSharedKeyPhoenixBluetooth(
                  peripheral,
                  byteArrAuthData,
                  parentId,
                  deviceId,
                );
              }
            })
            .then(blueResponse => {
              // console.log('blue final response:', blueResponse);
              resolve();
            })
            .catch(error => {
              // console.log('blue error:', error);
              reject(error);
            });
        } else {
          // console.log('we dont have invite token!');
          getAdminsFromServer(null, deviceId)
            .then(admins => {
              resolve(admins);
            })
            .catch(error => {
              reject(error);
            });
        }
      }
    });
  };
  const adminModal = () => {
    return (
      <Blur_Modal_New
        visible={adminListModal}
        onClcoseClick={() => {
          setAdminListModal(false);
        }}
        onOutsideClickHandler={() => {
          setAdminListModal(false);
        }}
        iconName={'account-multiple'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={{paddingVertical: wp(15)}}>
            <View style={styles.descWrapper}>
              <Text
                style={[
                  styles.desc,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].adminRequestSent}
              </Text>
            </View>
            {adminListTmp.current !== undefined ? (
              <>
                <View style={styles.adminDetails}>
                  <Text
                    style={[
                      styles.glistText,
                      {fontFamily: Types.FONTS[props.language]},
                    ]}>
                    {adminListTmp.current.admins[0].phone_number}
                  </Text>
                  <Text
                    style={[
                      styles.glistText,
                      {fontFamily: Types.FONTS[props.language]},
                    ]}>
                    {adminListTmp.current.admins[0].email_address}
                  </Text>
                  {adminListTmp.current.admins[0].avatar ? (
                    <Image
                      source={{uri: adminListTmp.current.admins[0].avatar}}
                      style={styles.userImgStyle}
                    />
                  ) : (
                    <IconE
                      name={'user'}
                      size={wp(10)}
                      color={Types.COLORS.hexDarkGreen}
                    />
                  )}
                </View>
                {adminListTmp.current &&
                adminListTmp.current.admins_len >= 2 ? (
                  <View style={styles.adminDetails}>
                    <Text
                      style={[
                        styles.glistText,
                        {fontFamily: Types.FONTS[props.language]},
                      ]}>
                      {adminListTmp.current.admins[1].phone_number}
                    </Text>
                    <Text
                      style={[
                        styles.glistText,
                        {fontFamily: Types.FONTS[props.language]},
                      ]}>
                      {adminListTmp.current.admins[1].email_address}
                    </Text>
                    {adminListTmp.current.admins[1].avatar ? (
                      <Image
                        source={{uri: adminListTmp.current.admins[1].avatar}}
                        style={styles.userImgStyle}
                      />
                    ) : (
                      <IconE
                        name={'user'}
                        size={wp(10)}
                        color={Types.COLORS.hexDarkGreen}
                      />
                    )}
                  </View>
                ) : null}
              </>
            ) : null}
            <View>
              <NeuMorphButton
                innerStyle={styles.getAccessBtnStyle}
                gradientArray={[
                  Types.COLORS.hexLightGreenGradient3,
                  Types.COLORS.hexLightGreenGradient4,
                ]}
                onPress={() => setAdminListModal(false)}
                text={Constants.TXTS[props.language].gotIt}
                text2={''}
                customTxtStyle={{
                  // color: Types.COLORS.black,
                  size: wp(3.5),
                  x: wp(30),
                  y: wp(6),
                }}
                itemSelected={true}
                // textstyle={{
                //   fontSize: wp(4),
                //   fontFamily: Types.FONTS[props.language],
                //   color: Types.COLORS.hexWhite2,
                // }}
                // buttonText={Constants.TXTS[props.language].gotIt}
              />
            </View>
          </View>
        }
      />
    );
  };
  const getAdminsFromServer = (newAccessToken, deviceId) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    return new Promise((resolve, reject) => {
      GetAdmins(token, deviceId)
        .then(response => {
          // console.log('update shared key response:', response);
          // console.log('admin list:', response.data.admins);
          if (response.statusCode == '200') {
            resolve(response.data);
          } else if (response.statusCode == '401') {
            GetTokenAPI(props.refreshToken)
              .then(response => {
                if (response.statusCode == '200') {
                  props.updateAccessToken(response.data.access_token);
                  return getAdminsFromServer(
                    response.data.access_token,
                    deviceId,
                  );
                }
              })
              .catch(error => {
                reject(Constants.ERRORS[props.language].somethingWrong);
              });
          } else {
            reject(
              props.language == 0 ? response.message.fa : response.message.en,
            );
          }
        })
        .catch(error => {
          reject(Constants.ERRORS[props.language].somethingWrong);
        });
    });
  };
  const getParentId = (newAccessToken, actionGrpId) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    return new Promise((resolve, reject) => {
      GetParentLegacyId(token, actionGrpId, props.publicKey)
        .then(response => {
          // console.log('respons ein get parent legacy id:', response.data);
          if (response.statusCode == '200') {
            resolve(response.data.admin_legacy_id);
          } else if (response.statusCode == '401') {
            GetTokenAPI(props.refreshToken)
              .then(response => {
                if (response.statusCode == '200') {
                  props.updateAccessToken(response.data.access_token);
                  return getParentId(response.data.access_token, actionGrpId);
                }
              })
              .catch(error => {
                reject(Constants.ERRORS[props.language].somethingWrong);
              });
          } else {
            reject(
              props.language == 0 ? response.message.fa : response.message.en,
            );
          }
        })
        .catch(error => {
          reject(Constants.ERRORS[props.language].somethingWrong);
        });
    });
  };
  const writeLockStatesOnServer = (newAccessToken, states, actionGrpId) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    UpdateSmartLockStates(token, actionGrpId, states)
      .then(response => {
        // console.log('write lock states on server:', response);
        if (response.statusCode == '200') {
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                writeLockStatesOnServer(
                  response.data.access_token,
                  states,
                  actionGrpId,
                );
              }
            })
            .catch(error => {});
        } else {
        }
      })
      .catch(error => {
        // console.log('err write lock state on server:', error);
      });
  };
  const sendCommand = (
    actionGroupId,
    actionItem,
    localId,
    deviceId,
    protocolType,
    sessionEnable,
    remainingTimeObj,
    isLimited,
    timezoneOffset,
    remoteAccess,
    triggerActionOption,
    newAccessToken,
  ) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('props.actionGroupArray:', props.actionGroupArray);
    // console.log('props.devicesArray:', props.devicesArray);
    // console.log('protocol type:', protocolType);
    // console.log('sessionEnable:', sessionEnable);
    let timeObj = new Date();
    let localTime = timeObj.getTime();
    let localTimeOffset = timeObj.getTimezoneOffset();
    let tmpServerOffest = timezoneOffset;
    let newLocalTime = localTime - (localTimeOffset - tmpServerOffest) * 60000;
    // console.log('newLocalTime:', newLocalTime);
    // let timeInMS = newLocalTime - (15 * 60000);
    let tmpDevID = deviceId;
    const idx = props.devicesArray.map(item => item.deviceId).indexOf(tmpDevID);
    const idx1 = props.actionGroupArray
      .map(item => item.actionGroupId)
      .indexOf(actionGroupId);
    let sharedKey = props.devicesArray[idx].sharedKey;
    let renewSharedKey = props.devicesArray[idx].renewSharedKey;
    let recoverSharedKey = props.devicesArray[idx].recoverSharedKey;
    let UITypeId = props.actionGroupArray[idx1].UITypeId;
    const actionGrpIdx = props.actionGroupArray
      .map(item => item.actionGroupId)
      .indexOf(actionGroupId);
    // console.log('props.actionGroupArray', props.actionGroupArray);
    return new Promise((resolve, reject) => {
      let diffTime = newLocalTime - props.currentTime;
      if (diffTime > -(15 * 60000) || !isLimited) {
        props.updateCurrentTime(newLocalTime);
        checkTime
          .checkRemainingTime(remainingTimeObj, isLimited)
          .then(response => {
            if (
              bleProtocol.checkBLEState() != BLE_STATES.PoweredOff ||
              triggerActionOption == 1
            ) {
              // console.log(
              //   'connectingToLock.current:',
              //   connectingToLock.current,
              // );
              // if (connectingToLock.current) reject(true);
              if (sessionEnable) {
                if (protocolType == 3) {
                  let isAuth = props.actionGroupArray[actionGrpIdx].isAuth;
                  // console.log('sharedKey:', sharedKey);
                  // console.log('isAuth:', isAuth);
                  // console.log('renewSharedKey:', renewSharedKey);
                  // console.log('recoverSharedKey:', recoverSharedKey);
                  if (sharedKey) {
                    // console.log('we have shared key!');
                    if (isAuth) {
                      // console.log('we have auth');
                      if (UITypeId === 6) {
                        setHoodLoadingAction(true);
                      }
                      let authId = props.legacyUserId;
                      // console.log('props.devicesArray', props.devicesArray);
                      let payload =
                        Utils.unsignedIntegerToByteArrayWithoutReverse(
                          BlueTypes.COMMAND_ID.TRIGGERACTION,
                          2,
                        );

                      let peripheral = props.devicesArray[idx].peripheral;
                      // console.log('redux item', props.devicesArray[idx]);
                      let byteLocal =
                        Utils.unsignedIntegerToByteArrayWithoutReverse(
                          localId,
                          2,
                        );
                      // console.log('local id MQTT:', byteLocal);
                      let extraPayload = new Uint8Array([
                        0,
                        ...byteLocal,
                        actionItem.actionType,
                        actionItem.actionCommandIdx,
                        actionItem.actionTimer,
                      ]);
                      if (remoteAccess && triggerActionOption == 1) {
                        mqttSendCommand
                          .MQTTPhoenixSendCommand(
                            props.legacyUserId.toString(), // userId
                            token, //access token
                            'app-' + props.legacyUserId.toString(), // app-userId
                            peripheral,
                            'Phoenix',
                            sharedKey,
                            BlueTypes.MESSAGE_TYPE.PLAINDATA,
                            authId,
                            BlueTypes.COMMAND_ID.REQUESTDATA,
                            payload,
                            extraPayload,
                            BlueTypes.PROCEDURE_ID.NONE,
                            null,
                            null,
                            props.brokerURL,
                          )
                          .then(response => {
                            // console.log('response in main mqtt:', response);
                            // console.log('code in main mqtt:', response.code);
                            if (UITypeId === 6) {
                              setHoodLoadingAction(false);
                            }
                            collectDeviceLogs({
                              app_version: Types.APP_VERSION[1],
                              err_type: response.response.status,
                              action_group_id: actionGroupId,
                              action_index: actionItem.actionCommandIdx,
                              action_type: actionItem.actionType,
                              time: localTime,
                              is_online: true,
                            });
                            // console.log('ble main res in is auth:', response);
                            MessageHandler.MessageCreator(
                              response.response.status,
                              props.language,
                            )
                              .then(messageObj => {
                                Toast.show({
                                  type: messageObj.type,
                                  text1: messageObj.message,
                                  props: {
                                    rtl: !props.language ? true : false,
                                    font: props.language,
                                  },
                                });
                                if (messageObj.status) {
                                  resolve(true);
                                } else {
                                  reject(true);
                                }
                              })
                              .catch(error => {
                                Toast.show({
                                  type: 'HoomError',
                                  text1:
                                    Constants.ERRORS[props.language]
                                      .somethingWrong,
                                  props: {
                                    rtl: props.language == 0 ? true : false,
                                    font: props.language,
                                  },
                                });
                                reject(true);
                              });
                          })
                          .catch(err => {
                            // console.log('mqtt error inside main:', err);
                            if (err.includes('(5)')) {
                              // console.log('go for update token');
                              GetTokenAPI(props.refreshToken)
                                .then(response => {
                                  // console.log('response in get token', response);
                                  // loadingModuleRef.current.makeInvisible();
                                  if (response.statusCode == '200') {
                                    props.updateAccessToken(
                                      response.data.access_token,
                                    );
                                    sendCommand(
                                      actionGroupId,
                                      actionItem,
                                      localId,
                                      deviceId,
                                      protocolType,
                                      sessionEnable,
                                      remainingTimeObj,
                                      isLimited,
                                      timezoneOffset,
                                      remoteAccess,
                                      triggerActionOption,
                                      response.data.access_token,
                                    );
                                  }
                                })
                                .catch(_ => {
                                  // console.log('err in get token', err);
                                });
                            } else {
                              // console.log('err inside else');
                              if (UITypeId === 6) {
                                setHoodLoadingAction(false);
                              }
                              let errCode = null;
                              let errTxt = null;
                              if (err.includes('Unable to connect to server')) {
                                errTxt =
                                  Constants.ERRORS[props.language].networkError;
                                errCode = MQTT_ERRORS.mqttNetworkError;
                              } else {
                                errTxt =
                                  Constants.ERRORS[props.language]
                                    .deviceNotAlive;
                                errCode = MQTT_ERRORS.deviceNotOnline;
                              }
                              Toast.show({
                                type: 'HoomError',
                                text1: errTxt,
                                props: {
                                  rtl: props.language == 0 ? true : false,
                                  font: props.language,
                                },
                              });
                              collectDeviceLogs({
                                app_version: Types.APP_VERSION[1],
                                err_type: errCode,
                                action_group_id: actionGroupId,
                                action_index: actionItem.actionCommandIdx,
                                action_type: actionItem.actionType,
                                time: localTime,
                                is_online: true,
                              });
                              // console.log('ble main err222222:', err);
                              reject(true);
                            }
                          });
                      } else {
                        // console.log('blue extra payload:', extraPayload);
                        bleProtocol
                          .phoenixDoTheJob(
                            peripheral,
                            sharedKey,
                            BlueTypes.MESSAGE_TYPE.PLAINDATA,
                            authId,
                            BlueTypes.COMMAND_ID.REQUESTDATA,
                            payload,
                            extraPayload,
                            BlueTypes.PROCEDURE_ID.NONE,
                            null,
                            null,
                          )
                          .then(res => {
                            if (UITypeId === 6) {
                              setHoodLoadingAction(false);
                            }
                            // if (UITypeId !== 5 && UITypeId !== 6) {
                            bleProtocol.disconnect(() => {
                              // console.log('disconnected!');
                            });
                            // }
                            // console.log('ble main res in is auth:', res.status);
                            // console.log('send command res phoenix:', res);
                            if (
                              UITypeId === 5 &&
                              res.status === BlueTypes.STATUS_CODE.CONFIRM_LOCK
                            ) {
                              // console.log('miay tooye if?????');
                              let tmpStates = {...smartLockStatesFromBlue};
                              tmpStates.switchStatus = res.lockStates.switch;
                              tmpStates.errorCode = res.lockStates.error;
                              tmpStates.batteryPercentage =
                                res.lockStates.battery;
                              setSmartLockStatesFromBlue(tmpStates);
                              writeLockStatesOnServer(
                                null,
                                res.lockStates,
                                actionGroupId,
                              );
                            }
                            collectDeviceLogs({
                              app_version: Types.APP_VERSION[1],
                              err_type: res.status,
                              action_group_id: actionGroupId,
                              action_index: actionItem.actionCommandIdx,
                              action_type: actionItem.actionType,
                              time: localTime,
                              is_online: false,
                            });
                            MessageHandler.MessageCreator(
                              res.status,
                              props.language,
                            )
                              .then(messageObj => {
                                Toast.show({
                                  type: messageObj.type,
                                  text1: messageObj.message,
                                  props: {
                                    rtl: !props.language ? true : false,
                                    font: props.language,
                                  },
                                });
                                if (messageObj.status) {
                                  resolve(true);
                                } else {
                                  reject(true);
                                }
                              })
                              .catch(error => {
                                Toast.show({
                                  type: 'HoomError',
                                  text1:
                                    Constants.ERRORS[props.language]
                                      .somethingWrong,
                                  props: {
                                    rtl: props.language == 0 ? true : false,
                                    font: props.language,
                                  },
                                });
                                reject(true);
                              });
                          })
                          .catch(err => {
                            // console.log('BLE error on send command:', err);
                            bleProtocol.disconnect(() => {
                              // console.log('disconnected!');
                            });
                            if (UITypeId === 6) {
                              setHoodLoadingAction(false);
                            }
                            issueInfo.current = {
                              device_id: tmpDevID,
                              action_group_id: actionGroupId,
                              action_cmd_index_byte:
                                actionItem.actionCommandIdx,
                              action_type_id: actionItem.actionType,
                            };
                            if (err === 'BLE_Permission_Denied') {
                              Toast.show({
                                type: 'HoomError',
                                text1:
                                  Constants.ERRORS[props.language]
                                    .locationPermissionDenied,
                                props: {
                                  rtl: props.language == 0 ? true : false,
                                  font: props.language,
                                },
                              });
                            } else {
                              setServerTicket(true);
                            }
                            collectDeviceLogs({
                              app_version: Types.APP_VERSION[1],
                              err_type: BLUETOOTH_ERRORS[err]
                                ? BLUETOOTH_ERRORS[err]
                                : BLUETOOTH_ERRORS['else'],
                              action_group_id: actionGroupId,
                              action_index: actionItem.actionCommandIdx,
                              action_type: actionItem.actionType,
                              time: localTime,
                              is_online: false,
                            });
                            reject(true);
                          });
                      }
                    } else {
                      if (UITypeId === 6) {
                        setHoodLoadingAction(true);
                      }
                      // console.log('is auth false: ', isAuth);
                      let authId = props.actionGroupArray[idx1].ownerId;
                      // console.log('invite token', props.actionGroupArray[idx1].inviteToken);
                      // console.log('nonce', props.actionGroupArray[idx1].inviteToken);
                      let payload =
                        props.actionGroupArray[idx1].inviteToken +
                        props.actionGroupArray[idx1].nonce;
                      let payloadStringToByteArr = new B64().base64ToByteArray(
                        payload,
                      );
                      let peripheral = props.devicesArray[idx].peripheral;
                      // console.log('peripheral:', peripheral);
                      // console.log('sharedKey:', sharedKey);
                      // console.log('authId:', authId);
                      // console.log(
                      //   'payloadStringToByteArr:',
                      //   payloadStringToByteArr,
                      // );
                      // console.log('redux item', props.devicesArray[idx]);
                      // console.log('index', idx);
                      //TODO: handle action with MQTT
                      if (remoteAccess && triggerActionOption == 1) {
                        mqttSendCommand
                          .MQTTPhoenixSendCommand(
                            props.legacyUserId.toString(), // userId
                            token, //access token
                            'app-' + props.legacyUserId.toString(), // app-userId
                            peripheral,
                            'Phoenix',
                            sharedKey,
                            BlueTypes.MESSAGE_TYPE.PLAINDATA,
                            authId,
                            BlueTypes.COMMAND_ID.AUTHINVITE,
                            payloadStringToByteArr,
                            null,
                            null,
                            null,
                            null,
                            props.brokerURL,
                          )
                          .then(response => {
                            // console.log('response in main mqtt:', response);
                            // console.log('code in main mqtt:', response.code);
                            if (UITypeId === 6) {
                              setHoodLoadingAction(false);
                            }
                            collectDeviceLogs({
                              app_version: Types.APP_VERSION[1],
                              err_type: response.response.status,
                              action_group_id: actionGroupId,
                              action_index: actionItem.actionCommandIdx,
                              action_type: actionItem.actionType,
                              time: localTime,
                              is_online: true,
                            });
                            // console.log('ble main res in is auth:', response);
                            if (
                              BlueTypes.STATUS_CODE.CONFIRM ==
                              response.response.status
                            ) {
                              props.updateIsAuth(actionGroupId, true);
                              updateInvitedUserOnServer(
                                actionGroupId,
                                sharedKey,
                                tmpDevID,
                              )
                                .then(() => {
                                  MessageHandler.MessageCreator(
                                    'AUTH_IS_DONE',
                                    props.language,
                                  )
                                    .then(messageObj => {
                                      Toast.show({
                                        type: messageObj.type,
                                        text1: messageObj.message,
                                        props: {
                                          rtl: !props.language ? true : false,
                                          font: props.language,
                                        },
                                      });
                                      if (messageObj.status) {
                                        resolve(true);
                                      } else {
                                        reject(true);
                                      }
                                    })
                                    .catch(error => {
                                      Toast.show({
                                        type: 'HoomError',
                                        text1:
                                          Constants.ERRORS[props.language]
                                            .somethingWrong,
                                        props: {
                                          rtl:
                                            props.language == 0 ? true : false,
                                          font: props.language,
                                        },
                                      });
                                      reject(true);
                                    });
                                })
                                .catch(error => {
                                  MessageHandler.MessageCreator(
                                    error,
                                    props.language,
                                  )
                                    .then(messageObj => {
                                      Toast.show({
                                        type: messageObj.type,
                                        text1: messageObj.message,
                                        props: {
                                          rtl: !props.language ? true : false,
                                          font: props.language,
                                        },
                                      });
                                      if (messageObj.status) {
                                        resolve(true);
                                      } else {
                                        reject(true);
                                      }
                                    })
                                    .catch(error => {
                                      Toast.show({
                                        type: 'HoomError',
                                        text1:
                                          Constants.ERRORS[props.language]
                                            .somethingWrong,
                                        props: {
                                          rtl:
                                            props.language == 0 ? true : false,
                                          font: props.language,
                                        },
                                      });
                                      reject(true);
                                    });
                                });
                            } else {
                              MessageHandler.MessageCreator(
                                response.response.status,
                                props.language,
                              )
                                .then(messageObj => {
                                  Toast.show({
                                    type: messageObj.type,
                                    text1: messageObj.message,
                                    props: {
                                      rtl: !props.language ? true : false,
                                      font: props.language,
                                    },
                                  });
                                  if (messageObj.status) {
                                    resolve(true);
                                  } else {
                                    reject(true);
                                  }
                                })
                                .catch(error => {
                                  Toast.show({
                                    type: 'HoomError',
                                    text1:
                                      Constants.ERRORS[props.language]
                                        .somethingWrong,
                                    props: {
                                      rtl: props.language == 0 ? true : false,
                                      font: props.language,
                                    },
                                  });
                                  reject(true);
                                });
                            }
                          })
                          .catch(err => {
                            // console.log('mqtt error inside main:', err);
                            if (err.includes('(5)')) {
                              // console.log('go for update token');
                              GetTokenAPI(props.refreshToken)
                                .then(response => {
                                  // console.log('response in get token', response);
                                  // loadingModuleRef.current.makeInvisible();
                                  if (response.statusCode == '200') {
                                    props.updateAccessToken(
                                      response.data.access_token,
                                    );
                                    sendCommand(
                                      actionGroupId,
                                      actionItem,
                                      localId,
                                      deviceId,
                                      protocolType,
                                      sessionEnable,
                                      remainingTimeObj,
                                      isLimited,
                                      timezoneOffset,
                                      remoteAccess,
                                      triggerActionOption,
                                      response.data.access_token,
                                    );
                                  }
                                })
                                .catch(_ => {
                                  // console.log('err in get token', err);
                                });
                            } else {
                              // console.log('err inside else');
                              if (UITypeId === 6) {
                                setHoodLoadingAction(false);
                              }
                              let errCode = null;
                              let errTxt = null;
                              if (err.includes('Unable to connect to server')) {
                                errTxt =
                                  Constants.ERRORS[props.language].networkError;
                                errCode = MQTT_ERRORS.mqttNetworkError;
                              } else {
                                errTxt =
                                  Constants.ERRORS[props.language]
                                    .deviceNotAlive;
                                errCode = MQTT_ERRORS.deviceNotOnline;
                              }
                              Toast.show({
                                type: 'HoomError',
                                text1: errTxt,
                                props: {
                                  rtl: props.language == 0 ? true : false,
                                  font: props.language,
                                },
                              });
                              collectDeviceLogs({
                                app_version: Types.APP_VERSION[1],
                                err_type: errCode,
                                action_group_id: actionGroupId,
                                action_index: actionItem.actionCommandIdx,
                                action_type: actionItem.actionType,
                                time: localTime,
                                is_online: true,
                              });
                              // console.log('ble main err222222:', err);
                              reject(true);
                            }
                          });
                      } else {
                        bleProtocol
                          .phoenixDoTheJob(
                            peripheral,
                            sharedKey,
                            BlueTypes.MESSAGE_TYPE.PLAINDATA,
                            authId,
                            BlueTypes.COMMAND_ID.AUTHINVITE,
                            payloadStringToByteArr,
                            null,
                            null,
                            null,
                            null,
                          )
                          .then(res => {
                            bleProtocol.disconnect(() => {
                              // console.log('disconnected!');
                            });
                            if (UITypeId === 6) {
                              setHoodLoadingAction(false);
                            }
                            // console.log('ble main res is not auth', res);
                            // update is auth on server and redux
                            collectDeviceLogs({
                              app_version: Types.APP_VERSION[1],
                              err_type: res.status,
                              action_group_id: actionGroupId,
                              action_index: actionItem.actionCommandIdx,
                              action_type: actionItem.actionType,
                              time: localTime,
                              is_online: false,
                            });
                            if (BlueTypes.STATUS_CODE.CONFIRM == res.status) {
                              props.updateIsAuth(actionGroupId, true);
                              updateInvitedUserOnServer(
                                actionGroupId,
                                sharedKey,
                                tmpDevID,
                              )
                                .then(() => {
                                  MessageHandler.MessageCreator(
                                    'AUTH_IS_DONE',
                                    props.language,
                                  )
                                    .then(messageObj => {
                                      Toast.show({
                                        type: messageObj.type,
                                        text1: messageObj.message,
                                        props: {
                                          rtl: !props.language ? true : false,
                                          font: props.language,
                                        },
                                      });
                                      if (messageObj.status) {
                                        resolve(true);
                                      } else {
                                        reject(true);
                                      }
                                    })
                                    .catch(error => {
                                      Toast.show({
                                        type: 'HoomError',
                                        text1:
                                          Constants.ERRORS[props.language]
                                            .somethingWrong,
                                        props: {
                                          rtl:
                                            props.language == 0 ? true : false,
                                          font: props.language,
                                        },
                                      });
                                      reject(true);
                                    });
                                })
                                .catch(error => {
                                  MessageHandler.MessageCreator(
                                    error,
                                    props.language,
                                  )
                                    .then(messageObj => {
                                      Toast.show({
                                        type: messageObj.type,
                                        text1: messageObj.message,
                                        props: {
                                          rtl: !props.language ? true : false,
                                          font: props.language,
                                        },
                                      });
                                      if (messageObj.status) {
                                        resolve(true);
                                      } else {
                                        reject(true);
                                      }
                                    })
                                    .catch(error => {
                                      Toast.show({
                                        type: 'HoomError',
                                        text1:
                                          Constants.ERRORS[props.language]
                                            .somethingWrong,
                                        props: {
                                          rtl:
                                            props.language == 0 ? true : false,
                                          font: props.language,
                                        },
                                      });
                                      reject(true);
                                    });
                                });
                            } else {
                              MessageHandler.MessageCreator(
                                res.status,
                                props.language,
                              )
                                .then(messageObj => {
                                  Toast.show({
                                    type: messageObj.type,
                                    text1: messageObj.message,
                                    props: {
                                      rtl: !props.language ? true : false,
                                      font: props.language,
                                    },
                                  });
                                  if (messageObj.status) {
                                    resolve(true);
                                  } else {
                                    reject(true);
                                  }
                                })
                                .catch(error => {
                                  Toast.show({
                                    type: 'HoomError',
                                    text1:
                                      Constants.ERRORS[props.language]
                                        .somethingWrong,
                                    props: {
                                      rtl: props.language == 0 ? true : false,
                                      font: props.language,
                                    },
                                  });
                                  reject(true);
                                });
                            }
                          })
                          .catch(err => {
                            bleProtocol.disconnect(() => {
                              // console.log('disconnected!');
                            });
                            // console.log('BLE error:', err);
                            if (UITypeId === 6) {
                              setHoodLoadingAction(false);
                            }
                            // console.log('err in blue:', err);
                            issueInfo.current = {
                              device_id: tmpDevID,
                              action_group_id: actionGroupId,
                              action_cmd_index_byte:
                                actionItem.actionCommandIdx,
                              action_type_id: actionItem.actionType,
                            };
                            if (err === 'BLE_Permission_Denied') {
                              Toast.show({
                                type: 'HoomError',
                                text1:
                                  Constants.ERRORS[props.language]
                                    .locationPermissionDenied,
                                props: {
                                  rtl: props.language == 0 ? true : false,
                                  font: props.language,
                                },
                              });
                            } else {
                              setServerTicket(true);
                            }
                            collectDeviceLogs({
                              app_version: Types.APP_VERSION[1],
                              err_type: BLUETOOTH_ERRORS[err]
                                ? BLUETOOTH_ERRORS[err]
                                : BLUETOOTH_ERRORS['else'],
                              action_group_id: actionGroupId,
                              action_index: actionItem.actionCommandIdx,
                              action_type: actionItem.actionType,
                              time: localTime,
                              is_online: false,
                            });
                            reject(true);
                            // console.log('ble main err222222:', err);
                          });
                      }
                    }
                  } else if (renewSharedKey) {
                    if (UITypeId === 6) {
                      setHoodLoadingAction(true);
                    }
                    // console.log('renew shared key:', renewSharedKey);
                    let peripheral = props.devicesArray[idx].peripheral;
                    let securityObjResponse;
                    checkSecurityLvl(tmpDevID, token)
                      .then(securityObj => {
                        securityObjResponse = securityObj;
                        // console.log('security obj:', securityObjResponse);
                        if (securityObjResponse.securityLvl[0].level_id === 1) {
                          setSecurityLvloneModal(true);
                        }
                        return renewPhoenixBluetoothProcedure(
                          securityObjResponse.securityLvl[0].level_id,
                          peripheral,
                          props.legacyUserId,
                          securityObjResponse.tokenByteArray,
                          tmpDevID,
                          props.actionGroupArray[idx1].inviteToken,
                          props.actionGroupArray[idx1].nonce,
                          actionGroupId,
                          remoteAccess,
                          triggerActionOption,
                        );
                      })
                      .then(renewResponse => {
                        if (UITypeId === 6) {
                          setHoodLoadingAction(false);
                        }
                        // console.log(
                        //   'securityObjResponse.securityLvl[0].level_id:',
                        //   securityObjResponse.securityLvl[0].level_id,
                        // );
                        if (
                          securityObjResponse.securityLvl[0].level_id === 0 ||
                          securityObjResponse.securityLvl[0].level_id === 1
                        ) {
                          MessageHandler.MessageCreator(
                            'AUTH_IS_DONE',
                            props.language,
                          )
                            .then(messageObj => {
                              Toast.show({
                                type: messageObj.type,
                                text1: messageObj.message,
                                props: {
                                  rtl: !props.language ? true : false,
                                  font: props.language,
                                },
                              });
                              if (messageObj.status) {
                                resolve(true);
                              } else {
                                reject(true);
                              }
                            })
                            .catch(error => {
                              Toast.show({
                                type: 'HoomError',
                                text1:
                                  Constants.ERRORS[props.language]
                                    .somethingWrong,
                                props: {
                                  rtl: props.language == 0 ? true : false,
                                  font: props.language,
                                },
                              });
                              reject(true);
                            });
                        } else if (
                          securityObjResponse.securityLvl[0].level_id === 2
                        ) {
                          if (props.actionGroupArray[idx1].inviteToken) {
                            MessageHandler.MessageCreator(
                              'AUTH_IS_DONE',
                              props.language,
                            )
                              .then(messageObj => {
                                Toast.show({
                                  type: messageObj.type,
                                  text1: messageObj.message,
                                  props: {
                                    rtl: !props.language ? true : false,
                                    font: props.language,
                                  },
                                });
                                if (messageObj.status) {
                                  resolve(true);
                                } else {
                                  reject(true);
                                }
                              })
                              .catch(error => {
                                Toast.show({
                                  type: 'HoomError',
                                  text1:
                                    Constants.ERRORS[props.language]
                                      .somethingWrong,
                                  props: {
                                    rtl: props.language == 0 ? true : false,
                                    font: props.language,
                                  },
                                });
                                reject(true);
                              });
                          } else {
                            // console.log('renewResponse: ', renewResponse);
                            adminListTmp.current = renewResponse;
                            // console.log(
                            //   'fill it adminListTmp.current:',
                            //   adminListTmp.current,
                            // );
                            setAdminListModal(true);
                            resolve(true);
                          }
                        } else {
                          reject(true);
                        }
                      })
                      .catch(errorTxt => {
                        if (UITypeId === 6) {
                          setHoodLoadingAction(false);
                        }
                        Toast.show({
                          type: 'HoomError',
                          text1: errorTxt,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                        reject(true);
                      });
                  } else if (recoverSharedKey) {
                    if (UITypeId === 6) {
                      setHoodLoadingAction(true);
                    }
                    // console.log(
                    //   'recoverSharedKey shared key:',
                    //   recoverSharedKey,
                    // );
                    getRecoverInfoFromServer(tmpDevID, token)
                      .then(recoverObj => {
                        // console.log('recover shared obj:', recoverObj);
                        createSharedKey(recoverObj, null)
                          .then(b64tmpSharedKey => {
                            // console.log('b64tmpSharedKey:', b64tmpSharedKey);
                            updateInvitedUserOnServer(
                              actionGroupId,
                              b64tmpSharedKey,
                              tmpDevID,
                            )
                              .then(() => {
                                if (UITypeId === 6) {
                                  setHoodLoadingAction(false);
                                }
                                // console.log(
                                //   'response in updateInvitedUserOnServer',
                                // );
                                MessageHandler.MessageCreator(
                                  'AUTH_IS_DONE',
                                  props.language,
                                )
                                  .then(messageObj => {
                                    Toast.show({
                                      type: messageObj.type,
                                      text1: messageObj.message,
                                      props: {
                                        rtl: !props.language ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    if (messageObj.status) {
                                      resolve(true);
                                    } else {
                                      reject(true);
                                    }
                                  })
                                  .catch(error => {
                                    Toast.show({
                                      type: 'HoomError',
                                      text1:
                                        Constants.ERRORS[props.language]
                                          .somethingWrong,
                                      props: {
                                        rtl: props.language == 0 ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    reject(true);
                                  });
                              })
                              .catch(error => {
                                if (UITypeId === 6) {
                                  setHoodLoadingAction(false);
                                }
                                MessageHandler.MessageCreator(
                                  error,
                                  props.language,
                                )
                                  .then(messageObj => {
                                    Toast.show({
                                      type: messageObj.type,
                                      text1: messageObj.message,
                                      props: {
                                        rtl: !props.language ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    if (messageObj.status) {
                                      resolve(true);
                                    } else {
                                      reject(true);
                                    }
                                  })
                                  .catch(error => {
                                    Toast.show({
                                      type: 'HoomError',
                                      text1:
                                        Constants.ERRORS[props.language]
                                          .somethingWrong,
                                      props: {
                                        rtl: props.language == 0 ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    reject(true);
                                  });
                              });
                          })
                          .catch(errorTxt => {
                            if (UITypeId === 6) {
                              setHoodLoadingAction(false);
                            }
                            Toast.show({
                              type: 'HoomError',
                              text1:
                                errorTxt == 'get_passphrase'
                                  ? Constants.ERRORS[props.language]
                                      .enterNewPass
                                  : errorTxt,
                              props: {
                                rtl: props.language == 0 ? true : false,
                                font: props.language,
                              },
                            });
                            if (errorTxt === 'get_passphrase') {
                              updateInvitedUserOnServerState.current = true;
                              tmpActionGrpForRecover.current = actionGroupId;
                              tmpRecoverObj.current = recoverObj;
                              tmpDeviceId.current = tmpDevID;
                              setPassphraseModal(true);
                            }
                            reject(true);
                          });
                      })
                      .catch(errorTxt => {
                        if (UITypeId === 6) {
                          setHoodLoadingAction(false);
                        }
                        // console.log('error in getRecoverInfoFromServer');
                        Toast.show({
                          type: 'HoomError',
                          text1: errorTxt,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                        reject(true);
                      });
                  } else {
                    if (UITypeId === 6) {
                      setHoodLoadingAction(true);
                    }
                    // console.log('we dont have sharedKey: ', sharedKey);
                    let authId = props.legacyUserId;
                    // console.log('props.devicesArray', props.devicesArray);
                    let payload =
                      Utils.unsignedIntegerToByteArrayWithoutReverse(
                        BlueTypes.COMMAND_ID.PUBLICKEY,
                        2,
                      );
                    let peripheral = props.devicesArray[idx].peripheral;
                    // console.log('redux item', props.devicesArray[idx]);
                    // console.log('index', idx);
                    let authData =
                      props.actionGroupArray[idx1].inviteToken +
                      props.actionGroupArray[idx1].nonce;
                    let byteArrAuthData = new B64().base64ToByteArray(authData);
                    // console.log(
                    //   'invited token:',
                    //   props.actionGroupArray[idx1].inviteToken,
                    // );
                    // console.log('nonce:', props.actionGroupArray[idx1].nonce);
                    // // console.log('parent id:', props.actionGroupArray[idx1].ownerId);
                    // console.log('auth data:', byteArrAuthData);
                    if (remoteAccess && triggerActionOption == 1) {
                      mqttSendCommand
                        .MQTTPhoenixSendCommand(
                          props.legacyUserId.toString(), // userId
                          token, //access token
                          'app-' + props.legacyUserId.toString(), // app-userId
                          peripheral,
                          'Phoenix',
                          null,
                          BlueTypes.MESSAGE_TYPE.PLAINDATA,
                          authId,
                          BlueTypes.COMMAND_ID.REQUESTDATA,
                          payload,
                          null,
                          BlueTypes.PROCEDURE_ID.AUTH_INVITE,
                          props.actionGroupArray[idx1].ownerId,
                          byteArrAuthData,
                          props.brokerURL,
                        )
                        .then(res => {
                          // console.log('response in main mqtt:', res);
                          // console.log('code in main mqtt:', res.code);
                          if (UITypeId === 6) {
                            setHoodLoadingAction(false);
                          }
                          collectDeviceLogs({
                            app_version: Types.APP_VERSION[1],
                            err_type: res.response.status,
                            action_group_id: actionGroupId,
                            action_index: actionItem.actionCommandIdx,
                            action_type: actionItem.actionType,
                            time: localTime,
                            is_online: true,
                          });
                          // console.log('isnide auth!!!!!');
                          if (
                            BlueTypes.STATUS_CODE.CONFIRM == res.response.status
                          ) {
                            // console.log('status is confirm');
                            let b64tmpSharedKey = new B64().byteArrayToBase64(
                              res.response.sharedKey,
                            );
                            props.updateIsAuth(actionGroupId, true);
                            updateInvitedUserOnServer(
                              actionGroupId,
                              b64tmpSharedKey,
                              tmpDevID,
                            )
                              .then(() => {
                                MessageHandler.MessageCreator(
                                  'AUTH_IS_DONE',
                                  props.language,
                                )
                                  .then(messageObj => {
                                    Toast.show({
                                      type: messageObj.type,
                                      text1: messageObj.message,
                                      props: {
                                        rtl: !props.language ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    if (messageObj.status) {
                                      resolve(true);
                                    } else {
                                      reject(true);
                                    }
                                  })
                                  .catch(error => {
                                    Toast.show({
                                      type: 'HoomError',
                                      text1:
                                        Constants.ERRORS[props.language]
                                          .somethingWrong,
                                      props: {
                                        rtl: props.language == 0 ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    reject(true);
                                  });
                              })
                              .catch(error => {
                                MessageHandler.MessageCreator(
                                  error,
                                  props.language,
                                )
                                  .then(messageObj => {
                                    Toast.show({
                                      type: messageObj.type,
                                      text1: messageObj.message,
                                      props: {
                                        rtl: !props.language ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    if (messageObj.status) {
                                      resolve(true);
                                    } else {
                                      reject(true);
                                    }
                                  })
                                  .catch(error => {
                                    Toast.show({
                                      type: 'HoomError',
                                      text1:
                                        Constants.ERRORS[props.language]
                                          .somethingWrong,
                                      props: {
                                        rtl: props.language == 0 ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    reject(true);
                                  });
                              });
                          } else {
                            // console.log('status is: ', res.status);
                            MessageHandler.MessageCreator(
                              res.response.status,
                              props.language,
                            )
                              .then(messageObj => {
                                Toast.show({
                                  type: messageObj.type,
                                  text1: messageObj.message,
                                  props: {
                                    rtl: !props.language ? true : false,
                                    font: props.language,
                                  },
                                });
                                if (messageObj.status) {
                                  resolve(true);
                                } else {
                                  reject(true);
                                }
                              })
                              .catch(error => {
                                Toast.show({
                                  type: 'HoomError',
                                  text1:
                                    Constants.ERRORS[props.language]
                                      .somethingWrong,
                                  props: {
                                    rtl: props.language == 0 ? true : false,
                                    font: props.language,
                                  },
                                });
                                reject(true);
                              });
                          }
                        })
                        .catch(err => {
                          // console.log('mqtt error inside auth user:', err);
                          if (err.includes('(5)')) {
                            // console.log('go for update token');
                            GetTokenAPI(props.refreshToken)
                              .then(response => {
                                // console.log('response in get token', response);
                                // loadingModuleRef.current.makeInvisible();
                                if (response.statusCode == '200') {
                                  props.updateAccessToken(
                                    response.data.access_token,
                                  );
                                  sendCommand(
                                    actionGroupId,
                                    actionItem,
                                    localId,
                                    deviceId,
                                    protocolType,
                                    sessionEnable,
                                    remainingTimeObj,
                                    isLimited,
                                    timezoneOffset,
                                    remoteAccess,
                                    triggerActionOption,
                                    response.data.access_token,
                                  );
                                }
                              })
                              .catch(_ => {
                                // console.log('err in get token', err);
                              });
                          } else {
                            // console.log('err inside else');
                            if (UITypeId === 6) {
                              setHoodLoadingAction(false);
                            }
                            let errCode = null;
                            let errTxt = null;
                            if (err.includes('Unable to connect to server')) {
                              errTxt =
                                Constants.ERRORS[props.language].networkError;
                              errCode = MQTT_ERRORS.mqttNetworkError;
                            } else {
                              errTxt =
                                Constants.ERRORS[props.language].deviceNotAlive;
                              errCode = MQTT_ERRORS.deviceNotOnline;
                            }
                            Toast.show({
                              type: 'HoomError',
                              text1: errTxt,
                              props: {
                                rtl: props.language == 0 ? true : false,
                                font: props.language,
                              },
                            });
                            collectDeviceLogs({
                              app_version: Types.APP_VERSION[1],
                              err_type: errCode,
                              action_group_id: actionGroupId,
                              action_index: actionItem.actionCommandIdx,
                              action_type: actionItem.actionType,
                              time: localTime,
                              is_online: true,
                            });
                            // console.log('ble main err222222:', err);
                            reject(true);
                          }
                        });
                    } else {
                      bleProtocol
                        .phoenixDoTheJob(
                          peripheral,
                          null,
                          BlueTypes.MESSAGE_TYPE.PLAINDATA,
                          authId,
                          BlueTypes.COMMAND_ID.REQUESTDATA,
                          payload,
                          null,
                          BlueTypes.PROCEDURE_ID.AUTH_INVITE,
                          props.actionGroupArray[idx1].ownerId,
                          byteArrAuthData,
                        )
                        .then(res => {
                          bleProtocol.disconnect(() => {
                            // console.log('disconnected!');
                          });
                          if (UITypeId === 6) {
                            setHoodLoadingAction(false);
                          }
                          collectDeviceLogs({
                            app_version: Types.APP_VERSION[1],
                            err_type: res.status,
                            action_group_id: actionGroupId,
                            action_index: actionItem.actionCommandIdx,
                            action_type: actionItem.actionType,
                            time: localTime,
                            is_online: false,
                          });
                          // console.log(
                          //   'ble main res in has not shared key:',
                          //   res,
                          // );
                          // update sharedKey and isAuth
                          if (BlueTypes.STATUS_CODE.CONFIRM == res.status) {
                            let b64tmpSharedKey = new B64().byteArrayToBase64(
                              res.sharedKey,
                            );
                            props.updateIsAuth(actionGroupId, true);
                            updateInvitedUserOnServer(
                              actionGroupId,
                              b64tmpSharedKey,
                              tmpDevID,
                            )
                              .then(() => {
                                MessageHandler.MessageCreator(
                                  'AUTH_IS_DONE',
                                  props.language,
                                )
                                  .then(messageObj => {
                                    Toast.show({
                                      type: messageObj.type,
                                      text1: messageObj.message,
                                      props: {
                                        rtl: !props.language ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    if (messageObj.status) {
                                      resolve(true);
                                    } else {
                                      reject(true);
                                    }
                                  })
                                  .catch(error => {
                                    Toast.show({
                                      type: 'HoomError',
                                      text1:
                                        Constants.ERRORS[props.language]
                                          .somethingWrong,
                                      props: {
                                        rtl: props.language == 0 ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    reject(true);
                                  });
                              })
                              .catch(error => {
                                MessageHandler.MessageCreator(
                                  error,
                                  props.language,
                                )
                                  .then(messageObj => {
                                    Toast.show({
                                      type: messageObj.type,
                                      text1: messageObj.message,
                                      props: {
                                        rtl: !props.language ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    if (messageObj.status) {
                                      resolve(true);
                                    } else {
                                      reject(true);
                                    }
                                  })
                                  .catch(error => {
                                    Toast.show({
                                      type: 'HoomError',
                                      text1:
                                        Constants.ERRORS[props.language]
                                          .somethingWrong,
                                      props: {
                                        rtl: props.language == 0 ? true : false,
                                        font: props.language,
                                      },
                                    });
                                    reject(true);
                                  });
                              });
                          } else {
                            MessageHandler.MessageCreator(
                              res.status,
                              props.language,
                            )
                              .then(messageObj => {
                                Toast.show({
                                  type: messageObj.type,
                                  text1: messageObj.message,
                                  props: {
                                    rtl: !props.language ? true : false,
                                    font: props.language,
                                  },
                                });
                                if (messageObj.status) {
                                  resolve(true);
                                } else {
                                  reject(true);
                                }
                              })
                              .catch(error => {
                                Toast.show({
                                  type: 'HoomError',
                                  text1:
                                    Constants.ERRORS[props.language]
                                      .somethingWrong,
                                  props: {
                                    rtl: props.language == 0 ? true : false,
                                    font: props.language,
                                  },
                                });
                                reject(true);
                              });
                          }
                        })
                        .catch(err => {
                          if (UITypeId === 6) {
                            setHoodLoadingAction(false);
                          }
                          // console.log('BLE error:', err);
                          bleProtocol.disconnect(() => {
                            // console.log('disconnected!');
                          });
                          issueInfo.current = {
                            device_id: tmpDevID,
                            action_group_id: actionGroupId,
                            action_cmd_index_byte: actionItem.actionCommandIdx,
                            action_type_id: actionItem.actionType,
                          };
                          if (err === 'BLE_Permission_Denied') {
                            Toast.show({
                              type: 'HoomError',
                              text1:
                                Constants.ERRORS[props.language]
                                  .locationPermissionDenied,
                              props: {
                                rtl: props.language == 0 ? true : false,
                                font: props.language,
                              },
                            });
                          } else {
                            setServerTicket(true);
                          }
                          collectDeviceLogs({
                            app_version: Types.APP_VERSION[1],
                            err_type: BLUETOOTH_ERRORS[err]
                              ? BLUETOOTH_ERRORS[err]
                              : BLUETOOTH_ERRORS['else'],
                            action_group_id: actionGroupId,
                            action_index: actionItem.actionCommandIdx,
                            action_type: actionItem.actionType,
                            time: localTime,
                            is_online: false,
                          });
                          reject(true);
                        });
                    }
                  }
                } else if (protocolType == 2) {
                  let peripheral = props.devicesArray[idx].peripheral;
                  let passToByteArray = new B64().base64ToByteArray(sharedKey);
                  // console.log('pass:~~~~~~~~~~', passToByteArray);
                  // console.log('sharedKey:~~~~~~~~~~', sharedKey);
                  let byteArrayUId = Utils.unsignedIntegerToByteArray(
                    props.legacyUserId,
                    3,
                  );
                  // console.log('actionItem:', actionItem);
                  let bleCommand =
                    actionItem.actionType == 8
                      ? BLE_COMMANDS.RelayFunction
                      : BLE_COMMANDS.RemoteSend;
                  let option = actionItem.actionCommandIdx;
                  // console.log('options:', option);
                  // console.log('ble command:', bleCommand);
                  bleProtocol
                    .doTheJobPro(
                      null,
                      null,
                      {
                        timeout: 8 * 1000,
                      },
                      peripheral,
                      passToByteArray,
                      byteArrayUId,
                      bleCommand,
                      [option],
                    )
                    .then(res => {
                      // console.log('resolved ble response:', res);
                      bleProtocol.disconnect(() => {
                        // console.log('disconnected!');
                      });
                      collectDeviceLogs({
                        app_version: Types.APP_VERSION[1],
                        err_type: res,
                        action_group_id: actionGroupId,
                        action_index: actionItem.actionCommandIdx,
                        action_type: actionItem.actionType,
                        time: localTime,
                        is_online: false,
                      });
                      // console.log('res in legacy version:', res);
                      if (res == DEVICE_RESPS.OK) {
                        Toast.show({
                          type: 'HoomSuccess',
                          text1: Constants.TXTS[props.language].successOpen,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                        resolve(true);
                      } else if (res == DEVICE_RESPS.PermissionDenied) {
                        Toast.show({
                          type: 'HoomError',
                          text1:
                            Constants.ERRORS[props.language].restrictedAccess,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                        reject(true);
                      } else if (res == DEVICE_RESPS.Timeout) {
                        Toast.show({
                          type: 'HoomError',
                          text1: Constants.ERRORS[props.language].notInRange,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                        reject(true);
                      } else if (res == DEVICE_RESPS.BlackList) {
                        Toast.show({
                          type: 'HoomError',
                          text1:
                            Constants.ERRORS[props.language].accessDisabled,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                        reject(true);
                      } else if (res == DEVICE_RESPS.InvalidCommand) {
                        Toast.show({
                          type: 'HoomError',
                          text1: Constants.ERRORS[props.language].deletedDevice,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                        reject(true);
                      } else {
                        Toast.show({
                          type: 'HoomError',
                          text1: Constants.ERRORS[props.language].connectionErr,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                        reject(true);
                      }
                    })
                    .catch(err => {
                      bleProtocol.disconnect(() => {
                        // console.log('disconnected!');
                      });
                      // console.log('err in blue:', err);
                      issueInfo.current = {
                        device_id: tmpDevID,
                        action_group_id: actionGroupId,
                        action_cmd_index_byte: actionItem.actionCommandIdx,
                        action_type_id: actionItem.actionType,
                      };
                      setServerTicket(true);
                      collectDeviceLogs({
                        app_version: Types.APP_VERSION[1],
                        err_type: BLUETOOTH_ERRORS[err]
                          ? BLUETOOTH_ERRORS[err]
                          : BLUETOOTH_ERRORS['else'],
                        action_group_id: actionGroupId,
                        action_index: actionItem.actionCommandIdx,
                        action_type: actionItem.actionType,
                        time: localTime,
                        is_online: false,
                      });
                      reject(true);
                      // console.log('err in legacy version:', err);
                    });
                } else if (protocolType == 1) {
                  // console.log('actionItem:', actionItem);
                  // console.log('sharedKey:++++++++++', sharedKey);
                  let peripheral = props.devicesArray[idx].peripheral;
                  let command = null;
                  if (actionItem.actionType == 10) {
                    command = Types.COMMAND_TYPES.relay;
                  } else if (actionItem.actionType == 11) {
                    command = Types.COMMAND_TYPES[actionItem.actionCommandIdx];
                  } else {
                    reject(true);
                  }
                  // console.log('command:', command);
                  let password = new B64().base64ToString(sharedKey);
                  let writeCmd = password + '1234' + command + '12345678';
                  // console.log('writeCmd: %', writeCmd);
                  bleProtocol
                    .sendHooparkCommand({
                      deviceId: peripheral,
                      command: writeCmd,
                      timeout: 8 * 1000,
                    })
                    .then(res => {
                      bleProtocol.disconnect(() => {
                        // console.log('disconnected!');
                      });
                      Toast.show({
                        type: 'HoomSuccess',
                        text1: Constants.TXTS[props.language].successOpen,
                        props: {
                          rtl: props.language == 0 ? true : false,
                          font: props.language,
                        },
                      });
                      collectDeviceLogs({
                        app_version: Types.APP_VERSION[1],
                        err_type: res,
                        action_group_id: actionGroupId,
                        action_index: actionItem.actionCommandIdx,
                        action_type: actionItem.actionType,
                        time: localTime,
                        is_online: false,
                      });
                      // console.log('res in legacy version:', res);
                      resolve(true);
                    })
                    .catch(err => {
                      bleProtocol.disconnect(() => {
                        // console.log('disconnected!');
                      });
                      if (err == HOOPARK_RESPS.IncorrectPassword) {
                        Toast.show({
                          type: 'HoomError',
                          text1: Constants.ERRORS[props.language].checkNetwork,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                      } else {
                        Toast.show({
                          type: 'HoomError',
                          text1: Constants.ERRORS[props.language].notInRange,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                      }
                      collectDeviceLogs({
                        app_version: Types.APP_VERSION[1],
                        err_type: HOOPARK_RESPS[err]
                          ? HOOPARK_RESPS[err]
                          : BLUETOOTH_ERRORS[err]
                          ? BLUETOOTH_ERRORS[err]
                          : BLUETOOTH_ERRORS['else'],
                        action_group_id: actionGroupId,
                        action_index: actionItem.actionCommandIdx,
                        action_type: actionItem.actionType,
                        time: localTime,
                        is_online: false,
                      });
                      reject(true);
                      // console.log('err in hoopark version:', err);
                    });
                } else {
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].wrongProtocol,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                }
              } else {
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].wrongSession,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
                // console.log('miay injaaaa+++++++++');
                resolve(true);
              }
            } else {
              reject(true);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].blueError,
                props: {
                  rtl: false,
                  font: props.language,
                },
              });
            }
          })
          .catch(_ => {
            reject(true);
            // console.log('remaining time:', remainingTimeObj);
            calculateAccessTime(remainingTimeObj)
              .then(() => {
                setUserAccessError(true);
              })
              .catch(() => {
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].invalidTime,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              });
            // console.log('check time error:', err);
          });
      } else {
        reject(true);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].incorrectTime,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      }
    });
  };
  const calculateAccessTime = accessTimeObj => {
    return new Promise((resolve, reject) => {
      let fromDate =
        props.language == 0
          ? moment(
              accessTimeObj.from_date
                .substring(0, accessTimeObj.from_date.indexOf('T'))
                .replace(/-/g, '/'),
              'YYYY/MM/DD',
            )
              .locale('fa')
              .format('YYYY/MM/DD')
          : accessTimeObj.from_date.substring(
              0,
              accessTimeObj.from_date.indexOf('T'),
            );
      let toDate =
        props.language == 0
          ? moment(
              accessTimeObj.to_date
                .substring(0, accessTimeObj.to_date.indexOf('T'))
                .replace(/-/g, '/'),
              'YYYY/MM/DD',
            )
              .locale('fa')
              .format('YYYY/MM/DD')
          : accessTimeObj.to_date.substring(
              0,
              accessTimeObj.to_date.indexOf('T'),
            );
      let fromHour = Math.floor(accessTimeObj.from_day_time / 60);
      let fromMinutes = accessTimeObj.from_day_time % 60;
      let fromTime = `${fromHour}:${fromMinutes}`;

      let toHour = Math.floor(accessTimeObj.to_day_time / 60);
      let toMinutes = accessTimeObj.to_day_time % 60;
      let toTime = `${toHour}:${toMinutes}`;
      calculatedTime.current = {
        ...calculatedTime.current,
        fromDate: fromDate,
        toDate: toDate,
        fromTime: fromTime,
        toTime: toTime,
      };
      // console.log('calculated time obj is:', calculatedTime.current);
      resolve(true);
    });
  };
  const updateInvitedUserOnServer = (actionGrpId, sharedKey, deviceId) => {
    // let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('updated shared key:', sharedKey);
    return new Promise((resolve, reject) => {
      GetTokenAPI(props.refreshToken)
        .then(response => {
          if (response.statusCode == '200') {
            props.updateAccessToken(response.data.access_token);
            RSA.encrypt(sharedKey, props.publicKey)
              .then(encryptedSharedKey => {
                // console.log('encryptedSharedKey', encryptedSharedKey);
                // console.log('props.publicKey', props.publicKey);
                // console.log('actionGrpId', actionGrpId);
                UpdateInvitedUser(
                  response.data.access_token,
                  actionGrpId,
                  '',
                  encryptedSharedKey,
                  props.publicKey,
                )
                  .then(response => {
                    // console.log('UpdateInvitedUser response:', response);
                    if (response.statusCode == '200') {
                      // console.log('update shared key on redux:', sharedKey);
                      // console.log('update deviceId on redux:', deviceId);
                      props.updateSharedKey(deviceId, sharedKey);
                      refreshingList();
                      resolve();
                    } else {
                      reject();
                      Toast.show({
                        type: 'HoomError',
                        text1:
                          props.language == 0
                            ? response.message.fa
                            : response.message.en,
                        props: {
                          rtl: props.language == 0 ? true : false,
                          font: props.language,
                        },
                      });
                    }
                  })
                  .catch(error => {
                    // console.log('UpdateInvitedUser error:', error);
                    reject();
                    Toast.show({
                      type: 'HoomError',
                      text1:
                        Constants.ERRORS[props.language].updateInvitedUserError,
                      props: {
                        rtl: props.language == 0 ? true : false,
                        font: props.language,
                      },
                    });
                    // console.log('err in updated invited user:', err);
                  });
              })
              .catch(_ => {
                reject();
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].encryptionError,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
                // console.log('err in encryptedSharedKey:', err);
              });
          }
        })
        .catch(error => {
          reject();
          // console.log('err in get token', err);
        });
    });
  };
  useFocusEffect(
    useCallback(() => {
      // console.log('use focus effect inside main page', props.language);
      props.navigation.setOptions({
        title: Constants.TXTS[props.language].atAGlance,
        tabBarLabelStyle: {fontFamily: Types.FONTS[props.language]},
        headerTitleStyle: {fontFamily: Types.FONTS[props.language]},
      });
      if (hash.current && !firstTimeUpdate.current) {
        // console.log('inside focus+++++++++');
        refreshingList();
      }

      return () => {};
    }, [props.language]),
  );
  useEffect(() => {
    // console.log('hash--------------------------------', props.hash);
    hash.current = props.hash;
  }, [props.hash]);
  const refreshingList = newAccessToken => {
    // console.log('isnide refreshing list action grps:', props.actionGroupArray);
    // console.log('isnide refreshing list devices array:', props.devicesArray);
    // console.log(
    //   'inside refresh``````````````````````````````````````````````',
    //   isBusy,
    // );
    if (isBusy) return;
    isBusy = true;
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetZoneAndActionGroups(token, props.publicKey, Types.APP_VERSION[1])
      .then(async response => {
        // console.log(
        //   'get zones and action grps:',
        //   JSON.stringify(response.data),
        // );
        if (response.statusCode == '200') {
          // console.log('current devices arr:', props.devicesArray);
          props.updateNotificationCount(response.data.notifications);
          props.updateCurrentTime(response.data.server_time);
          // if (bleProtocol.checkBLEState() === BLE_STATES.Connected) {
          //   if (_onDeviceDisconnected != null) {
          //     _onDeviceDisconnected.remove();
          //     _onDeviceDisconnected = null;
          //   }
          //   bleProtocol.disconnect(() => {
          //     // console.log('disconnected!');
          //   });
          //   if (lockStateListener != null) {
          //     lockStateListener.remove();
          //     lockStateListener = null;
          //   }
          //   // tryToConnectCount.current = 0;
          //   setTryToConnect(true);
          //   setLockDisconnected(true);
          // }
          // setWaitForData(false);
          // setHasData(true);
          if (response.data.own_devices && response.data.zones.length == 0) {
            props.deleteAllDevices();
            for (let i of response.data.own_devices) {
              // console.log('i:', i);
              let sharedKeyFromCipherOwnDevices = '';
              // console.log('j.cipher_shared_key:', i.cipher_shared_key);
              // console.log('props.privateKey:', props.privateKey);
              if (i.cipher_shared_key) {
                // console.log('second RSA');
                try {
                  sharedKeyFromCipherOwnDevices = await RSA.decrypt(
                    i.cipher_shared_key,
                    props.privateKey,
                  );
                } catch (err) {}
                // console.log(
                //   'second shared key:',
                //   sharedKeyFromCipherOwnDevices,
                // );
              }
              // for (let j of props.devicesArray) {
              //   console.log('i obj inside devices:', j);
              //   tmpDevices.push(j.device_id);
              // }
              // if (!props.devicesArray.includes(i.device_id)) {
              // console.log(
              //   'we dont have this shit:',
              //   props.devicesArray.includes(i.device_id),
              // );
              // console.log('we dont have this shit:', i.device_id);
              // console.log(
              //   'we dont have this shit:',
              //   sharedKeyFromCipherOwnDevices,
              // );
              let deviceObj = {
                peripheral: i.ble_mac,
                firmwareVersion: i.firmware_version,
                sharedKey: sharedKeyFromCipherOwnDevices,
                deviceId: i.device_id,
                renewSharedKey: false, //DC
                recoverSharedKey: false, //DC
                deviceModelId: i.model_id,
              };
              // tmpDevices.push(i.device_id);
              props.addDevice(deviceObj);
              // }
            }
          }
          if (response.data.zones.length == 0) {
            // console.log('we dont have any device');
            isBusy = false;
            setHasData(false);
            setWaitForData(false);
            return;
          }
          // console.log('old hash:', hash.current);
          // console.log('server hash:', response.data.obj_hash);
          if (
            response.data.obj_hash &&
            hash.current != response.data.obj_hash
          ) {
            // setTryToConnect(true);
            // console.log('diff hash:', hash.current, response.data.obj_hash);
            setIsfetching(true);
            setWaitForData(false);
            setHasData(true);
            // console.log('boro baraye update');

            props.deleteAllActionGroups();
            props.deleteAllDevices();
            props.deleteAllZones();
            props.updateHash(response.data.obj_hash);
            // console.log(
            //   'redux action grp after delete:',
            //   JSON.stringify(props.actionGroupArray),
            // );
            let tmpZones = [];
            let tmpActionGrp = [];
            let tmpDevices = [];
            let tmpTimezoneOffset = response.data.time_offset;
            for (let i of response.data.zones) {
              // console.log('i+++++++:', i);
              // let zoneNotExisted = props.zoneArray
              //   .map(item => item.zoneId)
              //   .indexOf(i._id);
              // if (zoneNotExisted == -1) {
              // console.log('we dont have this shit:', i._id);
              let zoneObj = {
                zoneId: i._id,
                zoneName: i.zone_name,
                zoneImgPath: i.zone_type.pic,
                zoneHasImg: i.has_icon,
                zoneIconPackage: i.zone_type.icon.icon_package,
                zoneIconName: i.zone_type.icon.icon_name,
                zoneLoc: {lat: i.lat, long: i.long},
              };
              tmpZones.push(zoneObj);
              props.addZone(zoneObj);
              // }
              for (let j of i.action_groups) {
                // if (j.action_group_name == 'Aa') {
                //   console.log(
                //     '++++++++++++++++++++++++++++++action group:',
                //     JSON.stringify(j),
                //   );
                // }
                let createdActions = [];
                for (let x of j.actions) {
                  // console.log(
                  //   'x.custom_icon.icon_img.active:',
                  //   x.custom_icon.icon_image,
                  // );
                  createdActions.push({
                    actionType: x.action_type_id,
                    actionTimer: x.action_cmd_time_byte,
                    actionCommandIdx: x.action_cmd_index_byte,
                    actionImgActive: x.custom_icon.icon_image,
                  });
                }
                // console.log('cipher_invite_token:', j.cipher_invite_token);
                // console.log('props.privateKey:', props.privateKey);
                let invitationToken = '';
                if (j.cipher_invite_token) {
                  try {
                    invitationToken = await RSA.decrypt(
                      j.cipher_invite_token,
                      props.privateKey,
                    );
                  } catch (err) {
                    // console.log('err in decrypt invite token:', err);
                  }
                }
                // console.log('invitation token:', invitationToken);
                let actionGrpObj = {
                  actionGroupId: j.action_group_id,
                  actionGroupName: j.action_group_name,
                  zoneId: i._id,
                  deviceId: j.device_info._id,
                  actions: createdActions,
                  localId: j.local_id,
                  UITypeId: j.ui_type.ui_type_id,
                  inviteToken: invitationToken,
                  nonce: j.nonce,
                  ownerId: j.parent_legacy_id,
                  isAuth: j.is_auth,
                  sessionEnable: j.session_enable,
                  isLimited: j.access_time.is_limited,
                  remainingTime: j.access_time.is_limited ? j.access_time : {},
                  protocolType: j.protocol_type.protocol_id,
                  timezoneOffset: tmpTimezoneOffset,
                  remoteAccess: j.remote_access,
                  triggerActionOption: 0,
                  updatable: j.updatable,
                  paymentStatusId: j.payment_status_id,
                };
                // console.log('actionGrpObj:', actionGrpObj);
                tmpActionGrp.push(actionGrpObj);
                props.addActionGroup(actionGrpObj);
                let sharedKeyFromCipher = '';
                // console.log('j.cipher_shared_key:', j.cipher_shared_key);
                if (j.cipher_shared_key) {
                  try {
                    sharedKeyFromCipher = await RSA.decrypt(
                      j.cipher_shared_key,
                      props.privateKey,
                    );
                  } catch (err) {
                    // console.log('decrypte cipher shared key error:', err);
                  }
                }
                // if (j.action_group_name == 'Aa') {
                //   console.log('sharedKeyFromCipher:', sharedKeyFromCipher);
                // }
                // console.log('j.recover_sk:', j.recover_sk);
                // console.log('j.renew_sk:', j.renew_sk);
                // console.log('model id:', j.device_info.model_id);
                let deviceObj = {
                  peripheral: j.device_info.ble_mac,
                  firmwareVersion: 50,
                  sharedKey: sharedKeyFromCipher,
                  deviceId: j.device_info._id,
                  renewSharedKey: j.renew_sk,
                  recoverSharedKey: j.recover_sk,
                  deviceModelId: j.device_info.model_id,
                };
                // console.log('deviceObj:', deviceObj);
                if (!tmpDevices.includes(deviceObj.deviceId)) {
                  tmpDevices.push(deviceObj.deviceId);
                  props.addDevice(deviceObj);
                }
                // console.log('actionGrpObj:', JSON.stringify(actionGrpObj));
                // }
              }
            }
            // console.log(
            //   'response.data.own_devices',
            //   response.data.own_devices,
            // );
            // console.log('devices+++:', props.devicesArray);
            for (let i of response.data.own_devices) {
              // console.log('i:', i);
              let sharedKeyFromCipherOwnDevices = '';
              // console.log('j.cipher_shared_key:', i.cipher_shared_key);
              // console.log('props.privateKey:', props.privateKey);
              if (i.cipher_shared_key) {
                // console.log('second RSA');
                try {
                  sharedKeyFromCipherOwnDevices = await RSA.decrypt(
                    i.cipher_shared_key,
                    props.privateKey,
                  );
                } catch (err) {}
                // console.log(
                //   'second shared key:',
                //   sharedKeyFromCipherOwnDevices,
                // );
              }
              if (!tmpDevices.includes(i.device_id)) {
                let deviceObj = {
                  peripheral: i.ble_mac,
                  firmwareVersion: i.firmware_version,
                  sharedKey: sharedKeyFromCipherOwnDevices,
                  deviceId: i.device_id,
                  renewSharedKey: false, //DC
                  recoverSharedKey: false, //DC
                  deviceModelId: i.model_id,
                };
                tmpDevices.push(i.device_id);
                props.addDevice(deviceObj);
              }
            }
            // console.log(
            //   'inside fetch props.actionGroupArray:',
            //   props.actionGroupArray,
            // );
            // setZoneArr(tmpZones);
            if (tmpZones.length != 0) {
              // console.log('miay inja??');
              actionGrpArr.current = tmpActionGrp;
              // console.log('zoneArr[0].zoneId+++:', tmpZones[0].zoneId);

              fillActionGroupArray(tmpZones[0].zoneId);
              // console.log('selectedZoneId+++:', selectedZoneId);
              let selectedActionGrp = tmpActionGrp[0].actionGroupId;
              handlePage(selectedActionGrp);
            }
          }
          getBannerFromServer();
          getBrokerUrlFromServer();
          setIsfetching(false);
          isBusy = false;
          // console.log('tmp devices ater update:', tmpDevices);
          // console.log('redux deices ater update:', props.devicesArray);
          // let selectedZone = zoneArr[0].zoneId;
        } else if (response.statusCode == '401') {
          isBusy = false;
          GetTokenAPI(props.refreshToken)
            .then(tokenResponse => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (tokenResponse.statusCode == '200') {
                props.updateAccessToken(tokenResponse.data.access_token);
                refreshingList(tokenResponse.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
            });
        } else {
          // console.log('oomad error neshoon bede');
          isBusy = false;
          if (props.zoneArray.length == 0) {
            setHasData(false);
          }
          setWaitForData(false);
          setIsfetching(false);
          Toast.show({
            type: 'HoomError',
            text1:
              props.language == 0 ? response.message.fa : response.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(error => {
        // console.log('eeror in fetching data:', err);
        isBusy = false;
        // console.log(
        //   'err in fetch zones and action grps:',
        //   props.zoneArray.length,
        // );
        setWaitForData(false);
        if (props.zoneArray.length != 0) {
          // console.log('nemiay into');
          setHasData(true);
        }
        setIsfetching(false);
        Toast.show({
          type: 'HoomInfo',
          text1: Constants.ERRORS[props.language].updatePage,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const goToAccessList = (actionGrpId, protocolType, deviceId) => {
    const idx = props.devicesArray.map(item => item.deviceId).indexOf(deviceId);
    // console.log('model id:', props.devicesArray[idx].deviceModelId);
    props.navigation.navigate('AccessList', {
      actionGrpId: actionGrpId,
      protocolType: protocolType,
      deviceId: deviceId,
      modelId: props.devicesArray[idx].deviceModelId,
    });
  };
  const goToActionGrpSettings = (
    actionGrpId,
    protocolType,
    deviceId,
    sessionEnable,
    paymentStatusId,
  ) => {
    props.navigation.navigate('ActionGroupSettings', {
      actionGrpId: actionGrpId,
      protocolType: protocolType,
      deviceId: deviceId,
      sessionEnable: sessionEnable,
      paymentStatusId: paymentStatusId,
    });
  };
  const fillActionGroupArray = zoneId => {
    let tmp = [];
    // console.log('actionGrpArr--------:', actionGrpArr.current);
    // console.log('zoneId indside fill action grp--------:', zoneId);
    for (let i of actionGrpArr.current) {
      if (i.zoneId == zoneId) {
        // if (tmp.length != 0) {
        // console.log('miay inja:', i.zoneId);
        let foundId = tmp.find(item => {
          return item.actionGroupId == i.actionGroupId;
        });
        if (!foundId) {
          // console.log('ino nadari:', i.zoneId, zoneId);
          tmp.push(i);
        }
        // } else tmp.push(i);
      }
    }
    // console.log('tmp:', JSON.stringify(tmp));
    if (tmp.length != 0) {
      memoizedSetActionGrpId(tmp[0].actionGroupId);
      // setSelectedActionGroupeId(
      //   !selectedActionGroupeId ? tmp[0].actionGroupId : selectedActionGroupeId,
      // );
    }
    // console.log('update action grp and extra data:', tmp);
    // console.log('zone array extra data:', props.zoneArray);
    memoizedSetActionGrps(tmp, zoneId);
  };
  const memoizedSetActionGrpId = useCallback(actionGrpId => {
    setSelectedActionGroupeId(actionGrpId);
  }, []);
  const memoizedSetActionGrps = useCallback((tmp, zoneId) => {
    setActionGrpArrUI(tmp);
    setSelectedZoneId(zoneId);
  }, []);
  const addDeviceHandler = () => {
    props.navigation.navigate('SelectProductType');
  };
  const goToAvailableUpdates = (deviceId, protocolType) => {
    props.navigation.navigate('AvailableUpdates', {
      deviceId: deviceId,
      protocolType: protocolType,
    });
  };
  const fetchInitialStateMQTT = (deviceId, newAccessToken) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    const idx = props.devicesArray.map(item => item.deviceId).indexOf(deviceId);
    let peripheral = props.devicesArray[idx].peripheral;
    let sharedKey = props.devicesArray[idx].sharedKey;
    let authId = props.legacyUserId;
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      BlueTypes.COMMAND_ID.CUBE_STATES,
      2,
    );
    mqttSendCommand
      .MQTTPhoenixSendCommand(
        props.legacyUserId.toString(), // userId
        token, //access token
        'app-' + props.legacyUserId.toString(), // app-userId
        peripheral,
        'Phoenix',
        sharedKey,
        BlueTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        BlueTypes.COMMAND_ID.REQUESTDATA,
        payload,
        null,
        null,
        null,
        null,
        props.brokerURL,
      )
      .then(response => {
        // console.log('response in main hood cube:', response);
        setHoodLoadingAction(false);
        // if (response.code == 64) {
        //   setCubeStatesAfterConnection(response.response);
        // }
        // console.log('ble main res in is auth:', res);
        MessageHandler.MessageCreator(response.code, props.language)
          .then(messageObj => {
            Toast.show({
              type: messageObj.type,
              text1: messageObj.message,
              props: {
                rtl: !props.language ? true : false,
                font: props.language,
              },
            });
            if (messageObj.status) {
              memoizedHoodStates(response.response);
            }
          })
          .catch(error => {
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].somethingWrong,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          });
      })
      .catch(err => {
        // console.log('mqtt error inside main:', err);
        if (err.includes('(5)')) {
          // console.log('go for update token');
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                fetchInitialStateMQTT(deviceId, response.data.access_token);
              }
            })
            .catch(_ => {
              // console.log('err in get token', err);
            });
        } else {
          // console.log('err inside else');
          setHoodLoadingAction(false);
          let errTxt = null;
          if (err.includes('Unable to connect to server')) {
            errTxt = Constants.ERRORS[props.language].networkError;
          } else {
            errTxt = Constants.ERRORS[props.language].deviceNotAlive;
          }
          Toast.show({
            type: 'HoomError',
            text1: errTxt,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      });
  };
  const handleTriggerActionOption = (
    actionGroupId,
    triggerMode,
    disableRemoteAccess,
    UITypeId,
    deviceId,
  ) => {
    if (UITypeId === 6 && disableRemoteAccess) {
      fetchInitialStateMQTT(deviceId, null);
    }
    if (disableRemoteAccess) {
      props.updateTriggerActionOption(actionGroupId, triggerMode);
    } else {
      Toast.show({
        type: 'HoomInfo',
        text1: Constants.TXTS[props.language].remoteAccessDisabled,
        props: {
          rtl: props.language == 0 ? true : false,
          font: props.language,
        },
      });
    }
  };
  const openLink = () => {
    PingAPI()
      .then(res => {
        register();
      })
      .catch(_ => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const handleBannerOnClicked = () => {
    if (bannerContents.current.is_local) {
      props.navigation.navigate(bannerContents.current.internal_path);
    } else {
      PingAPI()
        .then(res => {
          Linking.canOpenURL(bannerContents.current.link).then(supported => {
            if (supported) {
              setHaveBanner(false);
              Linking.openURL(bannerContents.current.link);
            } else {
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].errorInCommunication,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            }
          });
        })
        .catch(_ => {
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].networkError,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        });
    }
  };
  const handleTransferOwner = (deviceId, protocolType, actionGrpId) => {
    transferOwnerUtilsObj.current = {
      deviceId: deviceId,
      protocolType: protocolType,
      actionGrpId: actionGrpId,
    };
    // console.log('transfer owner obj:', transferOwnerUtilsObj.current);
    setTransferOwnerModal(true);
  };
  const billPayment = actionGrpId => {
    // console.log('action grp:', actionGrpId);
    GetTokenAPI(props.refreshToken)
      .then(response => {
        if (response.statusCode == '200') {
          props.updateAccessToken(response.data.access_token);
          let url =
            'https://phoenix.smarthoom.com/#/userPendingPayments' +
            '?token=' +
            response.data.access_token +
            '&action_group_id=' +
            actionGrpId;
          // console.log('ping:', res);
          // console.log('payments url:', url);
          Linking.canOpenURL(url).then(supported => {
            // console.log('supported:', supported);
            if (supported) {
              Linking.openURL(url);
            } else {
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].errorInCommunication,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            }
          });
        }
      })
      .catch(error => {
        // console.log('err in get token', err);
      });
  };
  if (waitForData) {
    return (
      <View style={styles.container}>
        <Text
          style={[
            styles.noDevicesFound,
            {
              fontFamily: Types.FONTS[props.language],
            },
          ]}>
          {Constants.TXTS[props.language].thirdPArtyActivation}
        </Text>
        <View style={styles.line} />
        <ActivityIndicator
          size="large"
          style={styles.activityIndStyle}
          color={Types.COLORS.hexDarkBlue}
        />
      </View>
    );
  } else if (props.zoneArray.length != 0 && hasData && !waitForData) {
    return (
      <ScrollView
        style={{backgroundColor: Types.COLORS.hexWhiteNeuBg}}
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={isfetching} onRefresh={refreshingList} />
        }>
        {haveBanner ? (
          <Banner
            headerText={
              props.language
                ? bannerContents.current.title.en
                : bannerContents.current.title.fa
            }
            descTxt={
              props.language
                ? bannerContents.current.description.en
                : bannerContents.current.description.fa
            }
            gradient={bannerContents.current.gradient_color}
            image={bannerContents.current.content_image}
            txtStyle={{color: bannerContents.current.text_color, padding: 0}}
            rtl={props.language ? false : true}
            font={Types.FONTS[props.language]}
            onBtnClick={() => handleBannerOnClicked()}
          />
        ) : (
          <Banner
            headerText={
              Constants.TXTS[props.language].hello + props.displayName
            }
            imageWrapper={{borderRadius: wp(11) / 2}}
            descTxt={Constants.TXTS[props.language].confirmCodeWelcome}
            gradient={[Types.COLORS.hexLightGrey2, Types.COLORS.hexWhite2]}
            image={props.picture}
            txtStyle={{color: Types.COLORS.black, padding: 0}}
            rtl={props.language ? false : true}
            font={Types.FONTS[props.language]}
          />
        )}
        <Zone_Wrapper
          // zoneArray={zoneArr}
          zoneArray={props.zoneArray}
          totalActiongrpArray={props.actionGroupArray}
          language={props.language}
          // initialActionId={selectedActionGroupeId}
          onZoneClick={id => {
            // console.log('main UI zone:', id);
            // setSelectedZoneId(id);
            // setSelectedActionGroupeId(id);
            fillActionGroupArray(id);
            handlePage(null);
          }}
          onActionClick={id => {
            // console.log('salam action', id);
            handlePage(id);
          }}
          zoneTxtStyle={{fontFamily: Types.FONTS[props.language]}}
          actionTxtStyle={{fontFamily: Types.FONTS[props.language]}}
          nextAtionGroup={selectedActionGroupeId}
        />
        <Action_Group_Wrapper
          // lockDisconnected={lockDisconnected}
          smartLockStates={smartLockStatesFromBlue}
          cubeHoodStates={cubeStatesAfterConnection}
          language={props.language}
          actionGroupArr={actionGrpArrUI}
          extraData={selectedZoneId}
          selectedIdx={selectedActionGroupeId}
          actionGroupTxtStyle={{fontFamily: Types.FONTS[props.language]}}
          btnTxtStyle={{fontFamily: Types.FONTS[props.language]}}
          nextPage={nextActionGroupHandler}
          listRef={listRef => setRef(listRef)}
          keyPayment={actionGrpId => billPayment(actionGrpId)}
          transferOwner={(deviceId, protocolType, actionGrpId) =>
            handleTransferOwner(deviceId, protocolType, actionGrpId)
          }
          nextPageTouchHandle={id => {
            memoizedSetActionGrpId(id);
          }}
          actionOnPress={(
            actionGroupId,
            actionItems,
            localId,
            deviceId,
            protocolType,
            sessionEnable,
            remainingTimeObj,
            isLimited,
            timezoneOffset,
            remoteAccess,
            triggerActionOption,
            callback = null,
          ) => {
            sendCommand(
              actionGroupId,
              actionItems,
              localId,
              deviceId,
              protocolType,
              sessionEnable,
              remainingTimeObj,
              isLimited,
              timezoneOffset,
              remoteAccess,
              triggerActionOption,
              null,
            )
              .then(response => {
                // console.log('promise response:', response);
                callback(response);
              })
              .catch(err => {
                callback(err);
              });
            // sendMQTTCommand(
            //   actionItems,
            //   localId,
            //   deviceId,
            //   protocolType,
            //   sessionEnable,
            //   remainingTimeObj,
            //   isLimited,
            //   timezoneOffset,
            // )
            //   .then(response => {
            //     // console.log('promise response:', response);
            //     callback(response);
            //   })
            //   .catch(err => {
            //     callback(err);
            //   });
          }}
          switchOnPress={(
            actionGroupId,
            actionItems,
            localId,
            deviceId,
            protocolType,
            sessionEnable,
            remainingTimeObj,
            isLimited,
            timezoneOffset,
            remoteAccess,
            triggerActionOption,
            callback = null,
          ) => {
            sendCommand(
              actionGroupId,
              actionItems,
              localId,
              deviceId,
              protocolType,
              sessionEnable,
              remainingTimeObj,
              isLimited,
              timezoneOffset,
              remoteAccess,
              triggerActionOption,
              null,
            )
              .then(response => {
                // console.log('promise response:', response);
                callback(response);
              })
              .catch(err => {
                // console.log('err');
                callback(err);
              });
            // sendMQTTCommand(
            //   actionItems,
            //   localId,
            //   deviceId,
            //   protocolType,
            //   sessionEnable,
            //   remainingTimeObj,
            //   isLimited,
            //   timezoneOffset,
            // )
            //   .then(response => {
            //     // console.log('promise response:', response);
            //   })
            //   .catch();
          }}
          cubeHoodAction={(
            actionGroupId,
            actionItems,
            localId,
            deviceId,
            protocolType,
            sessionEnable,
            remainingTimeObj,
            isLimited,
            timezoneOffset,
            remoteAccess,
            triggerActionOption,
            callback = null,
          ) => {
            // console.log('inside cube action!');
            sendCommand(
              actionGroupId,
              actionItems,
              localId,
              deviceId,
              protocolType,
              true,
              remainingTimeObj,
              isLimited,
              timezoneOffset,
              remoteAccess,
              triggerActionOption,
              null,
            )
              .then(response => {
                // console.log('promise response:', response);
                callback(response);
              })
              .catch(error => {
                // console.log()
                callback(false);
              });
          }}
          accessList={(actionGroupId, protocolType, deviceId) =>
            goToAccessList(actionGroupId, protocolType, deviceId)
          }
          settings={(
            actionGroupId,
            protocolType,
            deviceId,
            sessionEnable,
            paymentStatusId,
          ) =>
            goToActionGrpSettings(
              actionGroupId,
              protocolType,
              deviceId,
              sessionEnable,
              paymentStatusId,
            )
          }
          updates={(deviceId, protocolType) =>
            goToAvailableUpdates(deviceId, protocolType)
          }
          connectToCubeHood={deviceId => cubeHoodReadStatus(deviceId)}
          changeTriggerMode={(
            actionGroupId,
            triggerMode,
            disableRemoteAccess,
            UITypeId,
            deviceId,
          ) =>
            handleTriggerActionOption(
              actionGroupId,
              triggerMode,
              disableRemoteAccess,
              UITypeId,
              deviceId,
            )
          }
        />
        <Waiting_Modal
          visible={hoodLoadingAction}
          title={Constants.TXTS[props.language].pleaseWait}
          language={props.language}
        />
        {enterPassphrase()}
        {grantAccess()}
        {transferOwnerDescription()}
        {sendTicketToServer()}
        {userAccessModal()}
        {adminModal()}
        {showSecurityLvlOneModal()}
        {/* </View> */}
      </ScrollView>
    );
  } else if (!hasData && !waitForData) {
    return (
      <ScrollView
        style={{backgroundColor: Types.COLORS.hexWhiteNeuBg}}
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={isfetching} onRefresh={refreshingList} />
        }>
        <View style={styles.firstTimeContainer}>
          <InitialAppButtons
            x={wp(2)}
            y={wp(2)}
            width={wp(86)}
            height={wp(51)}
            r={wp(2)}
            gradientArray={[
              Types.COLORS.initialBtnGradient1,
              Types.COLORS.initialBtnGradient2,
            ]}
            language={props.language}
            headerTxt={Constants.TXTS[props.language].firstTimeGetAccessHeader}
            image={Constants.IMAGES.backgrounds.getAccessCharachter}
            descriptionTxt={
              Constants.TXTS[props.language].firstTimeGetAccessDesc
            }
            onPresHandler={() => setGetAccess(true)}
            continueTxt={Constants.TXTS[props.language].continueTxt}
          />
          <InitialAppButtons
            wrapperStyle={styles.setupTutorialWrapper}
            x={wp(2)}
            y={wp(2)}
            width={wp(86)}
            height={wp(51)}
            r={wp(2)}
            gradientArray={[
              Types.COLORS.initialBtnGradient3,
              Types.COLORS.initialBtnGradient4,
            ]}
            language={props.language}
            headerTxt={Constants.TXTS[props.language].firstTimesetupHeader}
            image={Constants.IMAGES.backgrounds.setupCharachter}
            descriptionTxt={Constants.TXTS[props.language].firstTimesetupDesc}
            onPresHandler={addDeviceHandler}
            continueTxt={Constants.TXTS[props.language].continueTxt}
          />
          <NeuMorphButton
            innerStyle={styles.hoomLinkBtnStyle}
            gradientArray={[
              Types.COLORS.hexDarkBlueGradient2,
              Types.COLORS.hexDarkBlueGradient1,
            ]}
            loading={linkLoading}
            loadingStyle={styles.loadingStyle}
            onPress={openLink}
            text={Constants.TXTS[props.language].hoomLink}
            text2={''}
            customTxtStyle={{
              // color: Types.COLORS.black,
              size: wp(3.5),
              x: wp(30),
              y: wp(6),
            }}
            itemSelected={true}
            // textstyle={{
            //   fontSize: wp(4),
            //   fontFamily: Types.FONTS[props.language],
            //   color: Types.COLORS.hexWhite2,
            // }}
            // buttonText={Constants.TXTS[props.language].hoomLink}
          />
          {grantAccess()}
          {getAccessTutorial()}
        </View>
      </ScrollView>
    );
  }
};
const mapStateToProps = state => {
  const {theme, language, hasPermission, notificationCount} =
    state.UserSettingsReducer;
  const {
    accessToken,
    refreshToken,
    publicKey,
    privateKey,
    userId,
    picture,
    firstName,
    displayName,
    phoneNumber,
    email,
    legacyUserId,
    hash,
    currentTime,
    cipherPassword,
    brokerURL,
  } = state.ProfileReducer;
  const {devicesArray} = state.DeviceReducer;
  const {actionGroupArray, inviteToken, nonce, ownerId, triggerActionOption} =
    state.ActionGroupReducer;
  const {zoneArray} = state.ZoneReducer;

  return {
    cipherPassword,
    notificationCount,
    triggerActionOption,
    hasPermission,
    displayName,
    phoneNumber,
    email,
    currentTime,
    userId,
    hash,
    inviteToken,
    nonce,
    ownerId,
    legacyUserId,
    theme,
    language,
    picture,
    firstName,
    devicesArray,
    actionGroupArray,
    zoneArray,
    refreshToken,
    accessToken,
    publicKey,
    privateKey,
    brokerURL,
  };
};
const mapDispatchToProps = {
  updateBroker,
  updateCipherPassword,
  updateNotificationCount,
  updateTriggerActionOption,
  updateHasPermission,
  updateAccessToken,
  addZone,
  addActionGroup,
  addDevice,
  updateSharedKey,
  updateIsAuth,
  updateCurrentTime,
  updateHash,
  deleteAllActionGroups,
  deleteAllZones,
  deleteAllDevices,
  logout,
};
export default connect(mapStateToProps, mapDispatchToProps)(Main);
const styles = StyleSheet.create({
  accessDesc: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
    // lineHeight: wp(6),
  },
  accessDescWebView: {
    alignItems: 'center',
    alignSelf: 'center',
    height: wp(55),
    justifyContent: 'center',
    margin: wp(5),
    width: '100%',
    // backgroundColor: 'red',
  },
  accessDescWrapper: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginBottom: wp(10),
    paddingHorizontal: wp(10),
  },
  activityIndStyle: {
    alignSelf: 'center',
    paddingTop: wp(4),
  },
  adminDetails: {
    alignItems: 'center',
    borderColor: Types.COLORS.hexSuperLightGray,
    borderRadius: wp(3),
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: wp(4),
    marginVertical: wp(1),
    paddingHorizontal: wp(3),
    paddingVertical: wp(3),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
    marginVertical: wp(5),
  },
  desc: {
    color: Types.COLORS.hexLightGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
    lineHeight: wp(6),
    textAlign: 'center',
  },
  descWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: wp(5),
    paddingHorizontal: wp(10),
  },
  enterPassLoadingContainer: {
    alignItems: 'center',
    height: wp(45),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  enterPassphraseModalContainer: {
    alignItems: 'center',
    height: wp(110),
    justifyContent: 'center',
    // paddingVertical: wp(5),
    width: wp(95),
  },
  firstTimeContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'flex-start',
    marginVertical: wp(5),
    // paddingHorizontal: wp(10),
  },
  getAccessBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(80),
  },
  glistText: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
    marginHorizontal: wp(2),
  },
  glistWrapper: {
    alignItems: 'center',
    borderColor: Types.COLORS.hexSuperLightGray,
    flexDirection: 'row',
    paddingVertical: wp(4),
  },
  guideLineHeader: {
    // marginHorizontal: wp(4),
    flexDirection: 'row-reverse',
    marginTop: wp(2),
    paddingHorizontal: wp(5),
    // backgroundColor: 'red',
  },
  guideLineLists: {
    borderColor: Types.COLORS.hexSuperLightGray,
    borderRadius: wp(3),
    borderWidth: 1,
    marginHorizontal: wp(4),
    marginVertical: wp(1),
    paddingHorizontal: wp(3),
  },
  headerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.6),
    textAlign: 'center',
  },
  hoomLinkBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  inputContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    borderWidth: 1,
    elevation: wp(1.5),
    height: '80%',
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: wp(3),
    width: '85%',
    // backgroundColor: 'red',
  },
  inputStyle: {
    // alignSelf: 'center',
    height: wp(18),
    // marginBottom: wp(5),
    width: wp(75),
  },
  inputWrapper: {
    alignItems: 'center',
    height: '75%',
    justifyContent: 'space-around',
    width: '100%',
  },
  loadingStyle: {
    color: Types.COLORS.hexWhite2,
    mx: wp(38),
    ox: wp(42),
    r1: 30,
    r2: 80,
    x: wp(46),
    y: wp(9),
  },
  issueText: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.3),
    marginTop: wp(4),
  },
  issueWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: wp(5),
  },
  line: {
    flex: 0.1,
  },
  modalHeaderTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.3),
  },
  noDevicesFound: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(4),
  },
  scrollContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    // flex: 1,
    justifyContent: 'flex-start',
    marginVertical: wp(3),
    // marginBottom: wp(20),
  },
  setupTutorialWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    height: wp(50),
    justifyContent: 'center',
    width: wp(90),
    margin: wp(10),
  },
  smartLockImageContainer: {
    marginHorizontal: wp(3),
    marginVertical: wp(1),
    paddingHorizontal: wp(3),
  },
  smartLockImg: {
    height: wp(30),
    width: wp(70),
  },
  tabFotter: {
    alignItems: 'center',
    borderBottomLeftRadius: wp(3),
    borderBottomRightRadius: wp(3),
    flexDirection: 'row',
    height: '27%',
    justifyContent: 'space-around',
    width: '100%',
    // backgroundColor: 'red'
  },
  trannsferModalContainer: {
    alignItems: 'center',
    height: wp(140),
    justifyContent: 'center',
    // paddingVertical: wp(5),
    width: wp(95),
  },
  transferImg: {
    height: wp(15),
    marginBottom: wp(5),
    tintColor: Types.COLORS.hexLightGreen,
    width: wp(15),
  },
  transferModalDescContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderColor: Types.COLORS.hexLightGreen,
    borderRadius: wp(3),
    borderWidth: 1,
    elevation: wp(1.5),
    height: '80%',
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: wp(3),
    width: '85%',
    // backgroundColor: 'red',
  },
  userImgStyle: {
    alignItems: 'center',
    borderColor: Types.COLORS.hexDarkGreen,
    borderRadius: wp(8) / 2,
    borderWidth: 1.5,
    height: wp(8),
    justifyContent: 'center',
    width: wp(8),
  },
  webViewWrapper: {
    alignContent: 'center',
    alignSelf: 'center',
    height: wp(55),
    width: wp(85),
  },
});
