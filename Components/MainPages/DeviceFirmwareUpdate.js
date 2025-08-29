import React, {useEffect, useRef, useState} from 'react';
import {View, StyleSheet, Text, ActivityIndicator} from 'react-native';
import crc from 'crc';
import nacl from 'tweetnacl';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import LinearGradient from 'react-native-linear-gradient';
import {connect} from 'react-redux';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
// import Svg, {Circle} from 'react-native-svg';
import IconF from 'react-native-vector-icons/Feather';
import {NeuMorphButton, Blur_Modal_New, CircularWrapper} from '../Common';
import IconA from 'react-native-vector-icons/AntDesign';
import {AnimatedCircularProgress} from 'react-native-circular-progress';
import {
  OTA,
  disconnect,
  wifiConnection,
  forceUsageWithoutNetwork,
} from '../utils/WifiLayers/WifiLayer';
import {CommonActions} from '@react-navigation/native';
import {Utils, B64} from '../utils/BleLayers/BleUtils';
import Config from 'react-native-config';
import {RSA} from 'react-native-rsa-native';
import * as BlueTypes from '../utils/PhoenixTypes';
import {
  usefulStuffChecker,
  StringRandomGenerator,
  PhoenixMessageHandler,
} from '../utils/tools';
import * as Constants from '../utils/Constants';
import Toast from 'react-native-toast-message';
import RNFetchBlob from 'rn-fetch-blob';
import {
  GetLatestFirmwareFilePath,
  UpdateFirmwareVersion,
  PingAPI,
  GetTokenAPI,
  UpdateDeviceProtocol,
  GetActionGroupsByDeviceId,
  RegenerateAccessList,
} from '../utils/PhoenixServer';
import {
  useSharedValue,
  withRepeat,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
let B64Utils = new B64();
import BleProtocol from '../utils/BleProtocol3.js';
import * as LegacyBleTypes from '../utils/BleLayers/BleTypes';
let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();
const DeviceFirmwareUpdate = props => {
  // console.log(
  //   'item in DeviceFirmwareUpdate:',
  //   props.route.params.firmwareVersion,
  // );
  const r = useSharedValue(wp(75) / 2);
  const countOfTry = useRef(0);
  let checkBluetoothState = new usefulStuffChecker();
  const deviceFirmwareVersion = useRef(props.route.params.firmwareVersion);
  const serverFirmwareVersion = useRef(
    props.route.params.serverFirmwareVersion,
  );
  const firmwarePath = useRef('');
  const fileName = useRef('');
  const [modalMsgState, setModalMsgState] = useState(0);
  const tmpIsAuth = useRef();
  const path = useRef();
  const [updateSharedKeyProcedure, setUpdateSharedKeyProcedure] =
    useState(false);
  const [state, setState] = useState(0);
  const [installingFill, setInstallingFill] = useState(0);
  const [getPermission, setGetPermission] = useState(false);
  const actionGroupsArray = useRef();
  const actionGrpsCount = useRef(1);
  const sharedKey = useRef();
  const finalUserArray = useRef([]);
  const checkFirmwareVersionWithBluetoothLegacy = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let peripheral = props.devicesArray[idx].peripheral;
    let byteArrayPassword = B64Utils.base64ToByteArray(sharedKey.current);
    // console.log('props.legacyUserId', props.legacyUserId);
    let byteArrayUId = Utils.unsignedIntegerToByteArray(props.legacyUserId, 3);
    bleProtocol
      .doTheJobPro(
        null,
        null,
        {},
        peripheral,
        byteArrayPassword,
        byteArrayUId,
        LegacyBleTypes.BLE_COMMANDS.GetVersion,
      )
      .then(result => {
        // console.log('SUCCESSFULLY SENT! --> %', result);
        // console.log(
        //   'bleProtocol.responseByteArray! --> %',
        //   bleProtocol.responseByteArray,
        // );
        if (result == LegacyBleTypes.DEVICE_RESPS.Version) {
          result = bleProtocol.responseByteArray;
          // this.pcbVersion = res[3];
          deviceFirmwareVersion.current = result[2];
          bleProtocol.disconnect(() => {
            // console.log('disconnected!');
          });
          getFirmwareVersionAndDownloadFile(null);
          // this.sdkVersion = res[1];
          // this.moduleVersion = res[0];
        } else {
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].somethingWrong,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
          getBack();
        }
      })
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].notInRange,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        getBack();
        // console.log('ENCOUNTERED AN ERROR --> %', err);
      });
  };
  const checkFirmwareVersionWithBluetoothPhoenix = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let peripheral = props.devicesArray[idx].peripheral;
    let authId = props.legacyUserId;
    bleProtocol
      .phoenixDoTheJob(
        peripheral,
        sharedKey.current,
        BlueTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        BlueTypes.COMMAND_ID.GET_VERSION,
        [],
        null,
        null,
        null,
        null,
      )
      .then(result => {
        // console.log('SUCCESSFULLY SENT! --> %', result);
        if (result.firmwareVersion) {
          // this.pcbVersion = res[3];
          deviceFirmwareVersion.current = result.firmwareVersion;
          bleProtocol.disconnect(() => {
            // console.log('disconnected!');
          });
          getFirmwareVersionAndDownloadFile(null);
          // this.sdkVersion = res[1];
          // this.moduleVersion = res[0];
        } else {
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].somethingWrong,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
          getBack();
        }
      })
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].notInRange,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        getBack();
        // console.log('ENCOUNTERED AN ERROR --> %', err);
      });
  };
  useEffect(() => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    // console.log('item.deviceId:', props.route.params.deviceId);
    // console.log('index:', idx);
    // console.log('props.devicesArray:', props.devicesArray);
    // console.log('props.devicesArray:', props.devicesArray[idx]);
    sharedKey.current = props.devicesArray[idx].sharedKey;
    r.value = withRepeat(
      withTiming((wp(75) / 2) * 1.2, {duration: 1500}),
      -1,
      true,
    );
    if (props.route.params.firmwarePath !== '') {
      // we have firmware file
      // console.log(
      //   'we have firmware path!!!',
      //   props.route.params.firmwareVersion,
      // );
      firmwarePath.current = props.route.params.firmwarePath;
      fileName.current = props.route.params.fileName;
      serverFirmwareVersion.current = props.route.params.serverFirmwareVersion;
      deviceFirmwareVersion.current = props.route.params.firmwareVersion;
      startFirmwareTransfer();
    } else {
      checkBluetoothState.checkBluetoothState(res => {
        if (res) {
          PingAPI()
            .then(() => {
              if (props.route.params.protocolType != 3) {
                checkFirmwareVersionWithBluetoothLegacy();
              } else {
                checkFirmwareVersionWithBluetoothPhoenix();
              }
            })
            .catch(() => {
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].networkError,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
              getBack();
            });
        } else {
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].blueError,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
          getBack();
        }
      });
    }

    return () => {
      cancelAnimation(r);
    };
  }, []);
  const downloadNewFrirmware = newAccessToken => {
    setGetPermission(false);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    RNFetchBlob.config({
      fileCache: true,
      appendExt: 'bin',
    })
      .fetch('GET', path.current, {
        Authorization: 'Bearer ' + token,
      })
      .then(res => {
        // console.log('fetch response:', res);
        if (res.respInfo.status == '200') {
          // console.log('RESPONSE: The file saved to ', res.path());
          firmwarePath.current = res.path();
          startFirmwareTransfer();
        } else if (res.respInfo.status == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                downloadNewFrirmware(response.data.access_token);
              }
            })
            .catch(_ => {
              setState(5);
              // console.log('err in get token', err);
            });
        } else {
          setState(5);
          Toast.show({
            type: 'HoomError',
            text1: Constants.TXTS[props.language].somethingWrong,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
          getBack();
        }
      })
      .catch((errorMessage, statusCode) => {
        // console.log(
        //   'error: ' + errorMessage + ' statusCode: ' + statusCode,
        // );
        setState(5);
        Toast.show({
          type: 'HoomError',
          text1: Constants.TXTS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        getBack();
      });
  };
  const getFirmwareVersionAndDownloadFile = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('current version:', deviceFirmwareVersion.current);
    setState(1);
    GetLatestFirmwareFilePath(
      token,
      props.route.params.deviceId,
      deviceFirmwareVersion.current,
    )
      .then(response => {
        // console.log('res:', response);
        if (response.statusCode == '200') {
          //TODO:
          fileName.current = response.data.name;
          serverFirmwareVersion.current = response.data.firmware_version;
          path.current = response.data.path;
          // console.log('path.current:', path.current);
          // removeAnimation(interval);
          if (response.data.updatable) {
            if (props.route.params.protocolType !== 3) {
              // get permission from user
              setGetPermission(true);
            } else {
              // we have phoenix device
              downloadNewFrirmware();
            }
          } else {
            if (response.data.is_auth) {
              tmpIsAuth.current = response.data.is_auth;
              setState(3);
              Toast.show({
                type: 'HoomInfo',
                text1:
                  props.language == 0
                    ? response.message.fa
                    : response.message.en,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
              getBack();
            } else {
              //show buttons
              setState(4);
            }
          }
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getFirmwareVersionAndDownloadFile(response.data.access_token);
              }
            })
            .catch(_ => {
              setState(5);
              // console.log('err in get token', err);
            });
        } else {
          setState(3);
          Toast.show({
            type: 'HoomInfo',
            text1:
              props.language == 0 ? response.message.fa : response.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
          getBack();
        }
      })
      .catch(_ => {
        setState(5);
        getBack();
        // console.log('err:', err);
      });
  };
  const startFirmwareTransfer = () => {
    // console.log('start file transfer');
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let peripheral = props.devicesArray[idx].peripheral;
    let byteArrayPassword = B64Utils.base64ToByteArray(sharedKey.current);
    let sharedKeyStringFormat = B64Utils.base64ToString(sharedKey.current);
    // console.log('props.legacyUserId', props.legacyUserId);
    let byteArrayUId = Utils.unsignedIntegerToByteArray(props.legacyUserId, 3);

    let randomByteArray =
      StringRandomGenerator.alphaNumericalRandomGenerator(6);
    let byteArrayRandom = Utils.stringToByteArray(randomByteArray, 6);
    setState(2);
    // console.log('sharedKeyStringFormat:', sharedKeyStringFormat);
    // console.log('peripheral:', peripheral);
    // console.log('firmwarePath.current:', firmwarePath.current);
    // console.log('fileName.current:', fileName.current);
    // console.log('byteArrayPassword:', byteArrayPassword);
    // console.log('byteArrayUId:', byteArrayUId);
    // console.log('byteArrayRandom:', byteArrayRandom);
    if (props.route.params.protocolType === 3) {
      // console.log('peripheral: ', peripheral);
      // console.log('sharedKey: ', sharedKey);
      // console.log('props.legacyUserId: ', props.legacyUserId);
      let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
        BlueTypes.COMMAND_ID.INIT_OTA,
        2,
      );
      bleProtocol
        .phoenixDoTheJob(
          peripheral,
          sharedKey.current,
          BlueTypes.MESSAGE_TYPE.PLAINDATA,
          props.legacyUserId,
          BlueTypes.COMMAND_ID.REQUESTDATA,
          payload,
          [],
          BlueTypes.PROCEDURE_ID.NONE,
          null,
          null,
        )
        .then(res => {
          // console.log('phoenix OTA:', res);
          bleProtocol.disconnect();
          MessageHandler.MessageCreator(res.status, props.language)
            .then(messageObj => {
              if (messageObj.status) {
                wifiConnection(peripheral)
                  .then(() => {
                    // console.log('go for OTA!');
                    RNFetchBlob.fetch(
                      'POST',
                      Config.URL_OTA,
                      {
                        'Content-Type': 'multipart/form-data',
                      },
                      [
                        {
                          name: 'upload_form',
                          filename: fileName.current,
                          data: RNFetchBlob.wrap(firmwarePath.current),
                        },
                      ],
                    )
                      .uploadProgress((written, total) => {
                        // console.log('written:', written);
                        // console.log('total:', total);
                        let per = written / total;
                        setInstallingFill(Math.round(per * 100));
                      })
                      .then(resp => {
                        // console.log('OTA RESP done:', resp);
                        goForDisconnectFromHoom();
                      })
                      .catch(error => {
                        // console.log('OTA catch err111:', error);
                        forceUsageWithoutNetwork(false)
                          .then(_ => {
                            setState(5);
                            Toast.show({
                              type: 'HoomError',
                              text1: error,
                              props: {
                                rtl: !props.language ? true : false,
                                font: props.language,
                              },
                            });
                            getBack();
                          })
                          .catch(() => {
                            setState(5);
                            Toast.show({
                              type: 'HoomError',
                              text1:
                                Constants.ERRORS[props.language].somethingWrong,
                              props: {
                                rtl: !props.language ? true : false,
                                font: props.language,
                              },
                            });
                            getBack();
                          });
                      });
                  })
                  .catch(error => {
                    // console.log('cant connect to the Hoom SSID', error);
                    forceUsageWithoutNetwork(false)
                      .then(_ => {
                        setState(5);
                        Toast.show({
                          type: 'HoomError',
                          text1: error,
                          props: {
                            rtl: !props.language ? true : false,
                            font: props.language,
                          },
                        });
                        getBack();
                      })
                      .catch(_ => {
                        setState(5);
                        Toast.show({
                          type: 'HoomError',
                          text1: Constants.ERRORS[props.language].connectionErr,
                          props: {
                            rtl: !props.language ? true : false,
                            font: props.language,
                          },
                        });
                        getBack();
                      });
                  });
              } else {
                setState(5);
                Toast.show({
                  type: messageObj.type,
                  text1: messageObj.message,
                  props: {
                    rtl: !props.language ? true : false,
                    font: props.language,
                  },
                });
                getBack();
              }
            })
            .catch(error => {
              setState(5);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].somethingWrong,
                props: {
                  rtl: !props.language ? true : false,
                  font: props.language,
                },
              });
              getBack();
            });
        })
        .catch(error => {
          // console.log('phoenix OTA failed:', error);
          bleProtocol.disconnect();
          setState(5);
          getBack();
        });
    } else {
      // console.log('byteArrayPassword before OTA:', byteArrayPassword);
      OTA(
        sharedKeyStringFormat,
        peripheral,
        firmwarePath.current,
        byteArrayPassword,
        byteArrayUId,
        byteArrayRandom,
      )
        .then(res => {
          // console.log('OTA response:', res);
          RNFetchBlob.fetch(
            'POST',
            Config.URL_OTA,
            {
              'Content-Type': 'multipart/form-data',
            },
            [
              {
                name: 'upload_form',
                filename: fileName.current,
                data: RNFetchBlob.wrap(firmwarePath.current),
              },
            ],
          )
            .uploadProgress((written, total) => {
              let per = written / total;
              setInstallingFill(Math.round(per * 100));
              // this.setState({bat: Math.round(per * 100)});
            })
            .then(resp => {
              // console.log('OTA RESP done:', resp);
              goForDisconnectFromHoom();
              // this.setState({done: true, bat: 0});
            })
            .catch(error => {
              forceUsageWithoutNetwork(false)
                .then(_ => {
                  Toast.show({
                    type: 'HoomError',
                    text1: error,
                    props: {
                      rtl: !props.language ? true : false,
                      font: props.language,
                    },
                  });
                  // console.log('OTA catch err111:', err);
                  setState(5);
                  getBack();
                })
                .catch(_ => {
                  Toast.show({
                    type: 'HoomError',
                    text1: error,
                    props: {
                      rtl: !props.language ? true : false,
                      font: props.language,
                    },
                  });
                  // console.log('OTA catch err111:', err);
                  setState(5);
                  getBack();
                });
            });
        })
        .catch(error => {
          // console.log('OTA catch err222:', error);
          forceUsageWithoutNetwork(false)
            .then(_ => {
              setState(5);
              Toast.show({
                type: 'HoomError',
                text1: error,
                props: {
                  rtl: !props.language ? true : false,
                  font: props.language,
                },
              });
              getBack();
            })
            .catch(_ => {
              setState(5);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].turnOnWifi,
                props: {
                  rtl: !props.language ? true : false,
                  font: props.language,
                },
              });
              getBack();
            });
        });
    }
  };
  const goForDisconnectFromHoom = () => {
    if (countOfTry.current <= 4) {
      // console.log('try to dcs from hoom dev count:', countOfTry.current);
      disconnect()
        .then(() => {
          // console.log('disconnected from hoom');
          countOfTry.current = 0;
          checkNetworkBeforSendReq();
        })
        .catch(() => {
          //TODO: try for 3 times then get back
          // console.log('can not dc from hoom device');
          countOfTry.current += 1;
          goForDisconnectFromHoom();
        });
    } else {
      // we cant disconnect from hooom device
      // console.log('give up for DC');
      setState(5);
      getBack();
    }
  };
  const checkNetworkBeforSendReq = () => {
    if (countOfTry.current <= 4) {
      // console.log('try to connect to the net:', countOfTry.current);
      setTimeout(() => {
        PingAPI()
          .then(() => {
            // console.log('we have ping go for send');
            countOfTry.current = 0;
            updateFirmwareVersionOnServer();
          })
          .catch(() => {
            // console.log('we dont have ping');
            countOfTry.current += 1;
            checkNetworkBeforSendReq();
          });
      }, 2000);
    } else {
      // we dont have network
      // console.log('give up for connect to the network');
      setState(5);
      getBack();
    }
  };
  const updateFirmwareVersionOnServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('publivk key:', props.publicKey);
    UpdateFirmwareVersion(
      token,
      serverFirmwareVersion.current,
      props.route.params.deviceId,
    )
      .then(response => {
        // console.log('res:', response);
        if (response.statusCode == '200') {
          //TODO:
          if (props.route.params.protocolType !== 3) {
            syncUsersToNewVersion();
          } else {
            setState(3);
            setTimeout(() => {
              cancelAnimation(r);
              props.navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{name: 'Main'}],
                }),
              );
              props.navigation.navigate('Main');
            }, 3000);
          }
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                updateFirmwareVersionOnServer(response.data.access_token);
              }
            })
            .catch(_ => {
              setState(5);
              // console.log('err in get token', err);
            });
        } else {
          setState(5);
          Toast.show({
            type: 'HoomError',
            text1:
              props.language == 0 ? response.message.fa : response.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
          getBack();
        }
      })
      .catch(error => {
        setState(5);
        getBack();
        // console.log('err:', err);
      });
  };
  const getBack = () => {
    setTimeout(() => {
      props.navigation.pop(2);
    }, 3000);
  };
  const syncUsersToNewVersion = () => {
    setUpdateSharedKeyProcedure(true);
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let peripheral = props.devicesArray[idx].peripheral;
    let authId = props.legacyUserId;
    // console.log('main page btn');
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      BlueTypes.COMMAND_ID.PUBLICKEY,
      2,
    );
    bleProtocol
      .phoenixDoTheJob(
        peripheral,
        null,
        BlueTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        BlueTypes.COMMAND_ID.REQUESTDATA,
        payload,
        null,
        BlueTypes.PROCEDURE_ID.SETUP,
        null,
        null,
      )
      .then(res => {
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        // console.log('ble main res shared key:', res);
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              let b64tmpSharedKey = B64Utils.byteArrayToBase64(res.sharedKey);
              let tmpDeviceToken = new B64().byteArrayToBase64(
                res.tmpRandromArray,
              );
              sharedKey.current = b64tmpSharedKey;
              RSA.encrypt(b64tmpSharedKey, props.publicKey)
                .then(encryptedSharedKey => {
                  updateDeviceSharedKey(
                    null,
                    encryptedSharedKey,
                    tmpDeviceToken,
                  );
                })
                .catch();
            } else {
              setModalMsgState(2);
              let timer = setTimeout(() => {
                clearTimeout(timer);
                setUpdateSharedKeyProcedure(false);
                setModalMsgState(0);
              }, 1000);
              Toast.show({
                type: messageObj.type,
                text1: messageObj.message,
                props: {
                  rtl: !props.language ? true : false,
                  font: props.language,
                },
              });
              props.navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{name: 'Main'}],
                }),
              );
              props.navigation.navigate('Main');
            }
          })
          .catch(error => {
            setModalMsgState(2);
            let timer = setTimeout(() => {
              clearTimeout(timer);
              setUpdateSharedKeyProcedure(false);
              setModalMsgState(0);
            }, 1000);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].somethingWrong,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
            props.navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{name: 'Main'}],
              }),
            );
            props.navigation.navigate('Main');
          });
        // let b64tmpSharedKey = B64Utils.byteArrayToBase64(res.sharedKey);
        // sharedKey.current = b64tmpSharedKey;
        // RSA.encrypt(b64tmpSharedKey, props.publicKey)
        //   .then(encryptedSharedKey => {
        //     updateDeviceSharedKey(null, encryptedSharedKey);
        //   })
        //   .catch();
      })
      .catch(error => {
        // console.log('ble main err222222:', error);
        setModalMsgState(2);
        let timer = setTimeout(() => {
          clearTimeout(timer);
          setUpdateSharedKeyProcedure(false);
          setModalMsgState(0);
          props.navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{name: 'Main'}],
            }),
          );
          props.navigation.navigate('Main');
        }, 1000);
      });
  };
  const updateDeviceSharedKey = (
    newAccessToken,
    encryptedSharedKey,
    deviceToken,
  ) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    UpdateDeviceProtocol(
      token,
      props.route.params.deviceId,
      encryptedSharedKey,
      deviceToken,
    )
      .then(response => {
        // console.log('update shared key:', response);
        if (response.statusCode == '200') {
          getActionGrps();
          // setModalMsgState(1);
          // let timer = setTimeout(() => {
          //   clearTimeout(timer);
          //   setUpdateSharedKeyProcedure(false);
          //   setModalMsgState(0);
          //   props.navigation.pop(1);
          // }, 2000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                updateDeviceSharedKey(
                  response.data.access_token,
                  encryptedSharedKey,
                  deviceToken,
                );
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setModalMsgState(2);
              let timer = setTimeout(() => {
                clearTimeout(timer);
                setUpdateSharedKeyProcedure(false);
                setModalMsgState(0);
              }, 1000);
            });
        } else {
          setModalMsgState(2);
          let timer = setTimeout(() => {
            clearTimeout(timer);
            setUpdateSharedKeyProcedure(false);
            setModalMsgState(0);
          }, 1000);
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
        // console.log('update shared key err:', err);
        setModalMsgState(2);
        let timer = setTimeout(() => {
          clearTimeout(timer);
          setUpdateSharedKeyProcedure(false);
          setModalMsgState(0);
        }, 1000);
      });
  };
  const getActionGrps = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetActionGroupsByDeviceId(token, props.route.params.deviceId)
      .then(response => {
        // console.log('action groups response:', JSON.stringify(response));
        if (response.statusCode == '200') {
          actionGroupsArray.current = response.data.action_groups;
          actionGrpHandler();
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getActionGrps(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setModalMsgState(2);
              let timer = setTimeout(() => {
                clearTimeout(timer);
                setUpdateSharedKeyProcedure(false);
                setModalMsgState(0);
              }, 1000);
            });
        } else {
          setModalMsgState(2);
          let timer = setTimeout(() => {
            clearTimeout(timer);
            setUpdateSharedKeyProcedure(false);
            setModalMsgState(0);
          }, 1000);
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
        // console.log('get action froups err:', err);
        setModalMsgState(2);
        let timer = setTimeout(() => {
          clearTimeout(timer);
          setUpdateSharedKeyProcedure(false);
          setModalMsgState(0);
        }, 1000);
      });
  };
  const actionGrpHandler = () => {
    if (actionGrpsCount.current <= actionGroupsArray.current.length) {
      // console.log(
      //   'actions array:',
      //   actionGroupsArray.current[actionGrpsCount.current - 1].actions,
      // );
      createActionGrpOnDevice(
        actionGroupsArray.current[actionGrpsCount.current - 1].actions,
      );
    } else {
      // console.log('done!!!!!!!');
      actionGrpsCount.current = 1;
      createInvitationHandler();
    }
  };
  const createActionGrpOnDevice = async actions => {
    let authId = props.legacyUserId;
    // console.log('auth id:', authId);
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      BlueTypes.COMMAND_ID.ADDACTIONGROUP,
      2,
    );
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    // console.log('mac id:', props.devicesArray[idx].peripheral);
    // console.log('actions:', actions);
    let extraPayload = new Uint8Array([255, ...actions]);
    // console.log('extraPayload inside add action grp:', extraPayload);
    bleProtocol
      .phoenixDoTheJob(
        props.devicesArray[idx].peripheral,
        sharedKey.current,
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
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              actionGrpsCount.current += 1;
              actionGrpHandler();
            } else {
              setModalMsgState(2);
              let timer = setTimeout(() => {
                clearTimeout(timer);
                setUpdateSharedKeyProcedure(false);
                setModalMsgState(0);
              }, 1000);
              Toast.show({
                type: messageObj.type,
                text1: messageObj.message,
                props: {
                  rtl: !props.language ? true : false,
                  font: props.language,
                },
              });
            }
          })
          .catch(error => {
            setModalMsgState(2);
            let timer = setTimeout(() => {
              clearTimeout(timer);
              setUpdateSharedKeyProcedure(false);
              setModalMsgState(0);
            }, 1000);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].somethingWrong,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          });
        // if (BlueTypes.STATUS_CODE.CONFIRMAG == res.status) {
        //   actionGrpsCount.current += 1;
        //   actionGrpHandler();
        // } else {
        //   setModalMsgState(2);
        //   let timer = setTimeout(() => {
        //     clearTimeout(timer);
        //     setUpdateSharedKeyProcedure(false);
        //     setModalMsgState(0);
        //   }, 1000);
        // }
      })
      .catch(error => {
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        setModalMsgState(2);
        let timer = setTimeout(() => {
          clearTimeout(timer);
          setUpdateSharedKeyProcedure(false);
          setModalMsgState(0);
        }, 1000);
        // console.log('add action group failed:', err);
      });
  };
  const createInvitationHandler = () => {
    if (actionGrpsCount.current <= actionGroupsArray.current.length) {
      // console.log('user okbject array:', finalUserArray.current);
      createUserInvitationObj(
        actionGroupsArray.current[actionGrpsCount.current - 1],
      );
    } else {
      // console.log('done!!!!!!!');
      sendUserInvitesToServer();
    }
  };
  const createUserInvitationObj = async actionGroupAndUsersList => {
    let userArray = [];
    // console.log('actionGroupAndUsersList:', actionGroupAndUsersList);
    for (let i of actionGroupAndUsersList.access_list) {
      // console.log('user i:', i);
      let createCipherPacketResponse;
      let cipherToken;
      let nonce;

      createCipherPacketResponse = await createCipherPacket(
        i,
        actionGroupAndUsersList.local_id,
      );
      // console.log(
      //   'final cipher packet:',
      //   createCipherPacketResponse.cipherToken,
      // );
      cipherToken = i.pub != '' ? createCipherPacketResponse.cipherToken : '';
      nonce =
        i.pub != ''
          ? B64Utils.byteArrayToBase64(createCipherPacketResponse.nonce)
          : '';

      let userObj = {
        user_id: i.user_id,
        pub: i.pub,
        cipher_invite_token: cipherToken,
        nonce: nonce,
      };
      userArray.push(userObj);
    }
    let actionGrpObj = {
      action_group_id: actionGroupAndUsersList.action_group_id,
      local_id: actionGroupAndUsersList.local_id,
      user_invites: userArray,
    };
    finalUserArray.current = [...finalUserArray.current, actionGrpObj];
    actionGrpsCount.current += 1;
    createInvitationHandler();
  };
  const createCipherPacket = (user, actionGrpLocalId) => {
    // console.log('create cipher packet inputs:', user, actionGrpLocalId);
    return new Promise((resolve, reject) => {
      let parentId = Utils.unsignedIntegerToByteArrayWithoutReverse(
        props.legacyUserId,
        3,
      );
      let clientType = Utils.unsignedIntegerToByteArrayWithoutReverse(0, 1);
      let invitedUserId = Utils.unsignedIntegerToByteArrayWithoutReverse(
        user.legacy_user_id,
        3,
      );
      let accessRole = Utils.unsignedIntegerToByteArrayWithoutReverse(2, 1);
      let localId = Utils.unsignedIntegerToByteArrayWithoutReverse(
        actionGrpLocalId,
        2,
      );
      let status = Utils.unsignedIntegerToByteArrayWithoutReverse(7, 1);
      let accessType = Utils.unsignedIntegerToByteArrayWithoutReverse(
        user.is_enable ? 1 : 0,
        1,
      );
      // console.log('user.from_date:', user.from_date);
      let initialStartDate = new Date(user.access_time.from_date);

      let fromMinutes = initialStartDate.getMinutes();
      let fromHours = initialStartDate.getHours();
      let fromDay = initialStartDate.getDate();
      let fromMonth = initialStartDate.getMonth() + 1;
      let fromYear = initialStartDate.getFullYear();

      let startYear = Utils.unsignedIntegerToByteArrayWithoutReverse(
        fromYear,
        2,
      );
      let fromDatePacket = new Uint8Array([
        0,
        fromMinutes,
        fromHours,
        fromDay,
        fromMonth,
        ...startYear,
      ]);
      // console.log('fromDatePacket:', fromDatePacket);
      // console.log('user.to_date:', user.to_date);
      let initialEndDate = new Date(user.access_time.to_date);
      let toMinutes = initialEndDate.getMinutes();
      let toHours = initialEndDate.getHours();
      let toDay = initialEndDate.getDate();
      let toMonth = initialEndDate.getMonth() + 1;
      let toYear = initialEndDate.getFullYear();

      let endYear = Utils.unsignedIntegerToByteArrayWithoutReverse(toYear, 2);
      let toDatePacket = new Uint8Array([
        0,
        toMinutes,
        toHours,
        toDay,
        toMonth,
        ...endYear,
      ]);
      // console.log('toDatePacket:', toDatePacket);
      // let initialFromTime = new Date(fromTimeInMs.current);
      // console.log('user.from_day_time:', user.from_day_time);
      let startMinutes = user.access_time.from_day_time % 60;
      let startHours = user.access_time.from_day_time / 60;
      let fromTime = new Uint8Array([startMinutes, startHours]);
      // console.log('fromTime:', fromTime);
      // let initialToTime = new Date(toTimeInMs.current);
      // console.log('user.to_day_time:', user.to_day_time);
      let endMinutes = user.access_time.to_day_time % 60;
      let endHours = user.access_time.to_day_time / 60;
      let toTime = new Uint8Array([endMinutes, endHours]);
      // console.log('toTime:', toTime);
      let weekDays = 0;
      // console.log('week days before convert:', user.week_days);
      for (let i of user.access_time.week_days) {
        // console.log('selected day:', i);
        weekDays = weekDays | (1 << (i - 1));
      }
      // console.log('weekDays:', weekDays);
      let AuthData = new Uint8Array([
        ...parentId,
        ...clientType,
        ...invitedUserId,
        ...accessRole,
        ...localId,
        ...status,
        ...accessType,
        ...fromDatePacket,
        ...toDatePacket,
        ...fromTime,
        ...toTime,
        weekDays,
      ]);
      // console.log('AuthData:', AuthData);
      let crc16 = Utils.unsignedIntegerToByteArrayWithoutReverse(
        crc.crc16ccitt(AuthData),
        2,
      );
      let commandId = [0, 9];
      let PData = new Uint8Array([...commandId, ...AuthData, ...crc16]);
      let nonce = new Uint8Array(24);
      for (let i = 0; i < 24; ++i) {
        nonce[i] = Math.floor(Math.random() * 256);
        // console.log('nonce', nonce);
      }
      // console.log('shared key:', sharedKey.current);
      let sharedKeyByteArray = B64Utils.base64ToByteArray(sharedKey.current);
      // console.log('sharedKeyByteArray:', sharedKeyByteArray);
      let tmpSharedKey = new Uint8Array([...sharedKeyByteArray]);
      let cipherPData = nacl.secretbox(PData, nonce, tmpSharedKey);
      // console.log('cipherPData:', cipherPData);
      let b64tmpcipherPData = B64Utils.byteArrayToBase64(cipherPData);
      // console.log('pub:', publicKey);
      // console.log('b64tmpcipherPData:', b64tmpcipherPData);
      RSA.encrypt(b64tmpcipherPData, user.pub).then(encodedMessage => {
        // console.log(`the encoded message is ${encodedMessage}`);
        let tmpArray = Array.from(nonce);
        let response = {cipherToken: encodedMessage, nonce: tmpArray};
        resolve(response);
      });
    });
  };
  const sendUserInvitesToServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('users final array:', JSON.stringify(finalUserArray.current));
    RegenerateAccessList(token, finalUserArray.current)
      .then(response => {
        // console.log('regenrate access list response:', response);
        if (response.statusCode == '200') {
          setModalMsgState(1);
          let timer = setTimeout(() => {
            clearTimeout(timer);
            setUpdateSharedKeyProcedure(false);
            setModalMsgState(0);
            props.navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{name: 'Main'}],
              }),
            );
            props.navigation.navigate('Main');
            // props.navigation.pop(1);
          }, 2000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getActionGrps(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setModalMsgState(2);
              let timer = setTimeout(() => {
                clearTimeout(timer);
                setUpdateSharedKeyProcedure(false);
                setModalMsgState(0);
              }, 1000);
            });
        } else {
          setModalMsgState(2);
          let timer = setTimeout(() => {
            clearTimeout(timer);
            setUpdateSharedKeyProcedure(false);
            setModalMsgState(0);
          }, 1000);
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
        // console.log('regenrate access list response: err:', err);
        setModalMsgState(2);
        let timer = setTimeout(() => {
          clearTimeout(timer);
          setUpdateSharedKeyProcedure(false);
          setModalMsgState(0);
        }, 1000);
      });
  };
  const updateSharedKeyProcedureModal = () => {
    return (
      <Blur_Modal_New
        visible={updateSharedKeyProcedure}
        onClcoseClick={() => {
          setUpdateSharedKeyProcedure(false);
        }}
        iconName={
          modalMsgState == 0
            ? 'bluetooth-connect'
            : modalMsgState == 1
            ? 'check'
            : 'close'
        }
        iconSize={wp(9)}
        iconColor={
          modalMsgState == 0
            ? Types.COLORS.hexDarkBlue
            : modalMsgState == 1
            ? Types.COLORS.hexLightGreen
            : Types.COLORS.hexRedBadge
        }
        content={
          modalMsgState == 0 ? (
            <View style={styles.lockingdeviceWrappr}>
              <Text
                style={[
                  styles.lockingDevTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].updating}
              </Text>
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center', paddingTop: wp(4)}}
                color={Types.COLORS.hexDarkBlue}
              />
            </View>
          ) : modalMsgState == 1 ? (
            <View style={styles.lockingdeviceWrappr}>
              <Text
                style={[
                  styles.lockingDevTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].updated}
              </Text>
            </View>
          ) : (
            <View style={styles.lockingdeviceWrappr}>
              <Text
                style={[
                  styles.lockingDevTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].errorOcc}
              </Text>
            </View>
          )
        }
      />
    );
  };
  const getPermissionForUpdate = () => {
    return (
      <Blur_Modal_New
        visible={getPermission}
        onClcoseClick={() => {
          setGetPermission(false);
        }}
        iconName={'check'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexLightGreen}
        content={
          <View style={styles.getPermissionContainer}>
            <Text
              style={[
                styles.headerTxt,
                {
                  fontFamily: Types.FONTS[props.language],
                  color: Types.COLORS.black,
                  paddingHorizontal: wp(5),
                },
              ]}>
              {Constants.TXTS[props.language].getPermissionForDFU}
            </Text>
            <View style={styles.tabFotter}>
              <NeuMorphButton
                gradientArray={[
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]}
                innerStyle={{
                  width: wp(38),
                  height: wp(16),
                  // marginBottom: wp(3),
                  backgroundColor: Types.COLORS.hexWhite,
                }}
                onPress={() => {
                  setGetPermission(false);
                  props.navigation.pop(2);
                }}
                text={Constants.TXTS[props.language].cancel}
                text2={''}
                customTxtStyle={{
                  // color: Types.COLORS.black,
                  size: wp(4),
                  x: wp(9),
                  y: wp(5),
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
                  // marginBottom: wp(3),
                  backgroundColor: Types.COLORS.hexWhite,
                }}
                onPress={downloadNewFrirmware}
                text={Constants.TXTS[props.language].continueTxt}
                text2={''}
                customTxtStyle={{
                  // color: Types.COLORS.black,
                  size: wp(4),
                  x: wp(9),
                  y: wp(5),
                }}
                itemSelected={true}
                // textstyle={{
                //   fontSize: wp(3.1),
                //   color: Types.COLORS.hexWhite2,
                //   paddingBottom: wp(2),
                //   fontFamily: Types.FONTS[props.language],
                // }}
                // buttonText={Constants.TXTS[props.language].continueTxt}
              />
            </View>
          </View>
        }
      />
    );
  };
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[
          Types.COLORS.hexGradientGreenStart,
          Types.COLORS.hexGradientGreenMid,
          Types.COLORS.hexGradientGreenEnd,
        ]}
        start={{x: -1, y: 0}}
        end={{x: 1, y: 1}}
        style={[styles.container]}>
        {state != 4 && (
          <View style={styles.headerTxtWrapper}>
            <Text
              style={[
                styles.headerTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].dfuHeader}
            </Text>
          </View>
        )}
        {state == 2 ? (
          <View style={styles.settingsWrapper}>
            <CircularWrapper
              canvasStyle={styles.inner2}
              cx={wp(50)}
              cy={wp(20)}
              r={wp(70) / 2}
              circleColor={Types.COLORS.hexLightGreenGradient1}
              gradientArray={[
                Types.COLORS.welcomeGradient1,
                Types.COLORS.welcomeGradient2,
              ]}
            />
            <AnimatedCircularProgress
              size={wp(59)}
              width={wp(3)}
              fill={installingFill}
              lineCap={'round'}
              tintColor={Types.COLORS.hexDarkGreen}
              backgroundWidth={wp(7)}
              rotation={1}
              backgroundColor={Types.COLORS.hexWhiteNeuBg}>
              {fill => (
                <View style={styles.speedMeterWrapper}>
                  <Text
                    style={[
                      styles.SpeedTxt,
                      {fontFamily: Types.FONTS[props.language]},
                    ]}>
                    {Math.round((100 * fill) / 100)}
                  </Text>
                </View>
              )}
            </AnimatedCircularProgress>
          </View>
        ) : state == 4 ? (
          <View style={styles.settingsWrapper}>
            <Text
              style={[
                styles.syncHeader,
                {
                  marginVertical: wp(0),
                  fontFamily: Types.FONTS[props.language],
                },
              ]}>
              {Constants.TXTS[props.language].updated}
            </Text>
            <Text
              style={[
                styles.syncHeader,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].syncProcedure}
            </Text>
            <View style={styles.syncBtnWrapper}>
              <NeuMorphButton
                activeBottomShadow={'#106f5e'}
                activeTopShadow={'#169680'}
                innerStyle={{
                  width: wp(40),
                  height: wp(18),
                  // alignSelf: 'center',
                  backgroundColor: Types.COLORS.hexWhiteNeuBg,
                }}
                gradientArray={[
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]}
                onPress={() => props.navigation.pop(2)}
                text={Constants.TXTS[props.language].no}
                text2={''}
                customTxtStyle={{
                  // color: Types.COLORS.black,
                  size: wp(4),
                  x: wp(9),
                  y: wp(6),
                }}
                itemSelected={false}
                // textstyle={{
                //   fontSize: wp(4),
                //   // padding: wp(0.5),
                //   color: Types.COLORS.hexRedBadge,
                //   fontFamily: Types.FONTS[props.language],
                // }}
                // buttonText={Constants.TXTS[props.language].no}
              />
              <NeuMorphButton
                innerStyle={{
                  width: wp(40),
                  height: wp(18),
                  // alignSelf: 'center',
                  backgroundColor: Types.COLORS.hexWhiteNeuBg,
                }}
                gradientArray={[
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]}
                activeBottomShadow={'#106f5e'}
                activeTopShadow={'#169680'}
                onPress={syncUsersToNewVersion}
                text={Constants.TXTS[props.language].yes}
                text2={''}
                customTxtStyle={{
                  // color: Types.COLORS.black,
                  size: wp(4),
                  x: wp(9),
                  y: wp(6),
                }}
                itemSelected={false}
                // textstyle={{
                //   fontSize: wp(4),
                //   color: Types.COLORS.hexDarkGreen,
                //   // padding: wp(0.5),
                //   fontFamily: Types.FONTS[props.language],
                // }}
                // buttonText={Constants.TXTS[props.language].yes}
              />
            </View>
          </View>
        ) : (
          <View style={styles.settingsWrapper}>
            <CircularWrapper
              hasGroup={true}
              canvasStyle={styles.inner}
              cx={wp(50)}
              cy={wp(50)}
              r={r}
              circleColor={Types.COLORS.hexLightGreenGradient1}
              gradientArray={[
                Types.COLORS.welcomeGradient1,
                Types.COLORS.welcomeGradient2,
              ]}
              cx2={wp(50)}
              cy2={wp(50)}
              r2={wp(60) / 2}
              gradientArray2={[
                Types.COLORS.welcomeGradient1,
                Types.COLORS.welcomeGradient2,
              ]}
              cx3={wp(50)}
              cy3={wp(50)}
              r3={wp(45) / 2}
              gradientArray3={[
                Types.COLORS.welcomeGradient1,
                Types.COLORS.welcomeGradient2,
              ]}
            />
            {state == 0 ? (
              <IconF
                name={'search'}
                size={wp(16)}
                color={Types.COLORS.hexWhite2}
                style={{position: 'absolute'}}
              />
            ) : state == 1 ? (
              <IconF
                name={'download-cloud'}
                size={wp(16)}
                color={Types.COLORS.hexWhite2}
                style={{position: 'absolute'}}
              />
            ) : state == 3 ? (
              <IconA
                name={'checkcircleo'}
                size={wp(16)}
                color={Types.COLORS.hexWhite2}
                style={{position: 'absolute'}}
              />
            ) : (
              state == 5 && (
                <IconF
                  name={'x-circle'}
                  size={wp(16)}
                  color={Types.COLORS.hexRedBadge}
                  style={{position: 'absolute'}}
                />
              )
            )}
          </View>
        )}
        {state != 4 ? (
          <Text
            style={[
              styles.currVersion,
              {fontFamily: Types.FONTS[props.language]},
            ]}>{`${Constants.TXTS[props.language].currentVersion}${
            deviceFirmwareVersion.current
          }`}</Text>
        ) : null}
        {state == 0 ? (
          <Text
            style={[
              styles.appStateTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].checkUpdate}
          </Text>
        ) : state == 1 ? (
          <Text
            style={[
              styles.appStateTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].downloadNewFirmware}
          </Text>
        ) : state == 2 ? (
          <Text
            style={[
              styles.appStateTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].checkingForUpdate}
          </Text>
        ) : state == 3 ? (
          <Text
            style={[
              styles.appStateTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].updated}
          </Text>
        ) : state == 4 ? (
          <Text style={styles.appStateTxt} />
        ) : (
          <Text
            style={[
              styles.appStateTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].DFUError}
          </Text>
        )}
        {updateSharedKeyProcedureModal()}
        {getPermissionForUpdate()}
      </LinearGradient>
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, publicKey, legacyUserId} =
    state.ProfileReducer;
  const {devicesArray} = state.DeviceReducer;
  return {
    theme,
    language,
    accessToken,
    refreshToken,
    publicKey,
    devicesArray,
    legacyUserId,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DeviceFirmwareUpdate);
const styles = StyleSheet.create({
  SpeedTxt: {
    alignSelf: 'center',
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: wp(12),
  },
  appStateTxt: {
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    padding: wp(3),
    textAlign: 'center',
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    // alignItems: 'center',
    justifyContent: 'center',
  },
  currVersion: {
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    textAlign: 'center',
  },
  headerTxt: {
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
    textAlign: 'center',
  },
  headerTxtWrapper: {
    alignItems: 'center',
    flex: 0.1,
    justifyContent: 'center',
    // backgroundColor: 'grey',
  },
  inner: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    height: wp(100),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(100),
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
  },
  inner2: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    height: wp(100),
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'absolute',
    width: wp(100),
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
  },
  getPermissionContainer: {
    alignItems: 'center',
    height: wp(70),
    justifyContent: 'center',
    width: wp(95),
  },
  tabFotter: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    // marginTop: wp(5),
    height: '37%',
    justifyContent: 'space-around',
    width: '85%',
    // backgroundColor: 'red'
  },
  lockingDevTxtHeader: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  lockingdeviceWrappr: {
    alignItems: 'center',
    height: wp(55),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  settingsWrapper: {
    alignItems: 'center',
    flex: 0.6,
    justifyContent: 'center',
    // backgroundColor: 'grey',
  },
  speedMeterWrapper: {
    // backgroundColor: 'white',
    height: wp(32),
    justifyContent: 'center',
    width: wp(32),
  },
  syncBtnWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(14),
    justifyContent: 'space-around',
    width: wp(90),
    // backgroundColor: 'red'
  },
  syncHeader: {
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    marginVertical: wp(20),
    paddingHorizontal: wp(10),
    textAlign: 'center',
  },
});
