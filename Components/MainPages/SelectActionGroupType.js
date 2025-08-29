import React, {useState, useEffect, useRef} from 'react';
import {Text, View, StyleSheet} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {ListButtons, Waiting_Modal} from '../Common';
import Toast from 'react-native-toast-message';
import * as BlueTypes from '../utils/PhoenixTypes';
import {
  GetTokenAPI,
  PingAPI,
  GetLatestFirmwareFilePath,
} from '../utils/PhoenixServer';
import {usefulStuffChecker} from '../utils/tools';
import RNFetchBlob from 'rn-fetch-blob';
import {Utils, B64} from '../utils/BleLayers/BleUtils';
import BleProtocol from '../utils/BleProtocol3.js';
import * as LegacyBleTypes from '../utils/BleLayers/BleTypes';
let bleProtocol = new BleProtocol();
let B64Utils = new B64();
const SelectActionGroupType = props => {
  // console.log('action grp type props:', props.route.params);
  // console.log('zone redux:', props.zoneArray);
  // console.log('devices array redux:', props.devicesArray);
  const [checkFrimwareVersionModal, setCheckFrimwareVersionModal] =
    useState(true);
  let checkBluetoothState = new usefulStuffChecker();
  const deviceFirmwareVersion = useRef();
  useEffect(() => {
    //TODO: should we check firmware version from redux?
    checkFirmwareVersion()
      .then(DFUFileObj => {
        // console.log('final DFUFileObj:', DFUFileObj);
        if (DFUFileObj.updatable) {
          setCheckFrimwareVersionModal(false);
          //TODO:  navigate
          props.navigation.navigate('DeviceFirmwareUpdate', {
            deviceId: props.route.params.deviceId,
            protocolType: props.route.params.protocolType,
            firmwareVersion: deviceFirmwareVersion.current,
            serverFirmwareVersion: DFUFileObj.serverFirmwareVersion,
            fileName: DFUFileObj.fileName,
            firmwarePath: DFUFileObj.firmwarePath,
          });
        } else {
          setCheckFrimwareVersionModal(false);
        }
      })
      .catch(error => {
        // console.log('firmware version error:', error);
        setCheckFrimwareVersionModal(false);
        Toast.show({
          type: 'HoomError',
          text1: error,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        setTimeout(() => {
          props.navigation.pop(1);
        }, 2000);
      });
  }, []);
  const checkFirmwareVersion = () => {
    return new Promise((resolve, reject) => {
      checkBluetoothState.checkBluetoothState(res => {
        if (res) {
          PingAPI()
            .then(() => {
              // console.log('props.route.params.protocolType:', props.route.params.protocolType);
              if (props.route.params.protocolType != 3) {
                checkFirmwareVersionWithBluetoothLegacy()
                  .then(DFUFileObj => {
                    resolve(DFUFileObj);
                  })
                  .catch(error => {
                    reject(error);
                  });
              } else {
                checkFirmwareVersionWithBluetoothPhoenix()
                  .then(DFUFileObj => {
                    resolve(DFUFileObj);
                  })
                  .catch(error => {
                    reject(error);
                  });
              }
            })
            .catch(() => {
              reject(Constants.ERRORS[props.language].networkError);
            });
        } else {
          reject(Constants.ERRORS[props.language].blueError);
        }
      });
    });
  };
  const checkFirmwareVersionWithBluetoothLegacy = () => {
    return new Promise((resolve, reject) => {
      const idx = props.devicesArray
        .map(item => item.deviceId)
        .indexOf(props.route.params.deviceId);
      let byteArrayUId = Utils.unsignedIntegerToByteArray(
        props.legacyUserId,
        3,
      );
      // console.log('device array:', props.devicesArray);
      // console.log('founded device is:', props.devicesArray[idx]);
      let sharedKey = props.devicesArray[idx].sharedKey;
      let peripheral = props.devicesArray[idx].peripheral;
      let byteArrayPassword = B64Utils.base64ToByteArray(sharedKey);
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
          // console.log('blue check frimware version:', result);
          if (result == LegacyBleTypes.DEVICE_RESPS.Version) {
            // console.log('miay to confirm!!!!!');
            deviceFirmwareVersion.current = result[2];
            result = bleProtocol.responseByteArray;
            bleProtocol.disconnect(() => {
              // console.log('disconnected!');
            });
            getFirmwareVersionAndDownloadFile(null, result[2])
              .then(DFUFileObj => {
                resolve(DFUFileObj);
              })
              .catch(error => {
                reject(error);
              });
          } else {
            reject(Constants.ERRORS[props.language].somethingWrong);
          }
        })
        .catch(error => {
          // console.log('get firmware version errort:', error);
          reject(Constants.ERRORS[props.language].notInRange);
        });
    });
  };
  const checkFirmwareVersionWithBluetoothPhoenix = () => {
    return new Promise((resolve, reject) => {
      const idx = props.devicesArray
        .map(item => item.deviceId)
        .indexOf(props.route.params.deviceId);
      let authId = props.legacyUserId;
      bleProtocol
        .phoenixDoTheJob(
          props.devicesArray[idx].peripheral,
          props.devicesArray[idx].sharedKey,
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
          // console.log('check version phoenix! --> %', result);
          if (result.firmwareVersion) {
            bleProtocol.disconnect(() => {
              // console.log('disconnected!');
            });
            deviceFirmwareVersion.current = result.firmwareVersion;
            getFirmwareVersionAndDownloadFile(null, result.firmwareVersion)
              .then(DFUFileObj => {
                resolve(DFUFileObj);
              })
              .catch(error => {
                reject(error);
              });
          } else {
            reject(Constants.ERRORS[props.language].somethingWrong);
          }
        })
        .catch(error => {
          // console.log('phoenix BLE error:', error);
          reject(Constants.ERRORS[props.language].notInRange);
        });
    });
  };
  const getFirmwareVersionAndDownloadFile = (
    newAccessToken,
    deviceFirmwareVersion,
  ) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    return new Promise((resolve, reject) => {
      // console.log('deviceFirmwareVersion:', deviceFirmwareVersion);
      // console.log('props.route.params.deviceId:', props.route.params.deviceId);
      GetLatestFirmwareFilePath(
        token,
        props.route.params.deviceId,
        deviceFirmwareVersion,
      )
        .then(response => {
          // console.log('GetLatestFirmwareFilePath:', response);
          if (response.statusCode == '200') {
            //TODO:
            let fileName = response.data.name;
            let serverFirmwareVersion = response.data.firmware_version;
            let path = response.data.path;
            // removeAnimation(interval);
            if (response.data.updatable) {
              //TODO: check is auth true and sync shared key
              RNFetchBlob.config({
                fileCache: true,
                appendExt: 'bin',
              })
                .fetch('GET', path, {
                  Authorization: 'Bearer ' + token,
                })
                .then(res => {
                  if (res.respInfo.status == '200') {
                    // console.log('RESPONSE: The file saved to ', res.path());
                    let firmwarePath = res.path();
                    let DFUFileObj = {
                      fileName: fileName,
                      serverFirmwareVersion: serverFirmwareVersion,
                      firmwarePath: firmwarePath,
                      updatable: true,
                    };
                    // console.log('DFUFileObj is', DFUFileObj);
                    resolve(DFUFileObj);
                  } else {
                    reject(Constants.TXTS[props.language].somethingWrong);
                  }
                })
                .catch((errorMessage, statusCode) => {
                  reject(Constants.TXTS[props.language].somethingWrong);
                });
            } else {
              // console.log('not updateable:', response.data.is_auth);
              if (response.data.is_auth) {
                //TODO: sync shared key
                let DFUFileObj = {
                  fileName: fileName,
                  serverFirmwareVersion: serverFirmwareVersion,
                  firmwarePath: '',
                  updatable: false,
                };
                // console.log('is auth false resolve it', DFUFileObj);
                resolve(DFUFileObj);
              } else {
                //show buttons
                let DFUFileObj = {
                  fileName: fileName,
                  serverFirmwareVersion: serverFirmwareVersion,
                  firmwarePath: '',
                  updatable: true,
                };
                // console.log('is auth false resolve it', DFUFileObj);
                resolve(DFUFileObj);
              }
            }
          } else if (response.statusCode == '401') {
            GetTokenAPI(props.refreshToken)
              .then(response => {
                // console.log('response in get token', response);
                // loadingModuleRef.current.makeInvisible();
                if (response.statusCode == '200') {
                  props.updateAccessToken(response.data.access_token);
                  return getFirmwareVersionAndDownloadFile(
                    response.data.access_token,
                    deviceFirmwareVersion,
                  );
                }
              })
              .catch(_ => {
                reject(Constants.TXTS[props.language].DFUError);
                // console.log('err in get token', err);
              });
          } else {
            let DFUFileObj = {
              fileName: '',
              serverFirmwareVersion: '',
              firmwarePath: '',
              updatable: false,
            };
            // console.log('is auth false resolve it', DFUFileObj);
            resolve(DFUFileObj);
          }
        })
        .catch(_ => {
          reject(Constants.TXTS[props.language].DFUError);
        });
    });
  };
  const continueHandle = idx => {
    if (idx == 0) {
      // add remote
      props.navigation.navigate('RemoteButtonSelection', props.route.params);
    } else {
      //add relay
      props.navigation.navigate('RelayTutorial', props.route.params);
    }
  };
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.headerContainer,
          {alignItems: props.language ? 'flex-start' : 'flex-end'},
        ]}>
        <Text
          style={[
            styles.capStyle,
            {
              fontFamily: Types.FONTS[props.language],
              color: Types.COLORS.hexDarkBlue,
            },
          ]}>
          {Constants.TXTS[props.language].connectionTypeTxt}
        </Text>
      </View>
      <ListButtons
        style={styles.btnStyle}
        textstyle={{
          fontSize: wp(4),
          color: Types.COLORS.hexDarkBlue,
          fontFamily: Types.FONTS[props.language],
        }}
        rtl={props.language == 0 ? true : false}
        packageName={'Material'}
        iconname={'key-wireless'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkGreen}
        buttonText={Constants.TXTS[props.language].addRemoteTxt}
        onbuttonclick={() => continueHandle(0)}
      />
      <ListButtons
        style={styles.btnStyle}
        textstyle={{
          fontSize: wp(4),
          color: Types.COLORS.hexDarkBlue,
          fontFamily: Types.FONTS[props.language],
        }}
        rtl={props.language == 0 ? true : false}
        packageName={'Material'}
        iconname={'connection'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkGreen}
        buttonText={Constants.TXTS[props.language].addRelayTxt}
        onbuttonclick={() => continueHandle(1)}
      />
      <Waiting_Modal
        visible={checkFrimwareVersionModal}
        title={Constants.TXTS[props.language].pleaseWait}
        language={props.language}
      />
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {devicesArray} = state.DeviceReducer;
  const {accessToken, refreshToken, legacyUserId} = state.ProfileReducer;
  const {zoneArray} = state.ZoneReducer;
  return {
    theme,
    language,
    accessToken,
    refreshToken,
    zoneArray,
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
)(SelectActionGroupType);
const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  capStyle: {
    color: Types.COLORS.hexgrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    textAlign: 'center',
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'flex-start',
  },
  headerContainer: {
    alignItems: 'flex-end',
    height: wp(15),
    justifyContent: 'center',
    marginVertical: wp(5),
    width: wp(90),
  },
});
