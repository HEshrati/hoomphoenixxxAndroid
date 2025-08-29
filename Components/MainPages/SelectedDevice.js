import React, {useEffect, useRef, useState} from 'react';
import {Text, View, Image, StyleSheet, ActivityIndicator} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {RSA} from 'react-native-rsa-native';
import {
  GetDeviceInfoByMacId,
  GetTokenAPI,
  SetupDeviceAPI,
} from '../utils/PhoenixServer';
import {addDevice} from '../Redux/Actions/DeviceActions';
import {Utils, B64} from '../utils/BleLayers/BleUtils';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import Toast from 'react-native-toast-message';
import {NeuMorphButton, Blur_Modal_New, CircularWrapper} from '../Common';
import {
  MacIdFormatter,
  StringRandomGenerator,
  PhoenixMessageHandler,
} from '../utils/tools';
import BleProtocol from '../utils/BleProtocol3.js';
import * as PhoenixBleTypes from '../utils/PhoenixTypes';
import * as LegacyBleTypes from '../utils/BleLayers/BleTypes';
let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();
let ownerInfo = {};
let timer;
const SelectedDevice = props => {
  // console.log('inside selected device props:', props.route.params);
  const [source, setSource] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [deviceModelTitle, setDeviceModelTitle] = useState('');
  const [modalMsgState, setModalMsgState] = useState(0);
  const [deviceType, setDeviceType] = useState('');
  const [isInstalled, setIsInstalled] = useState(false);
  const [lockingDeviceModal, setLockingDeviceModal] = useState(false);
  const [waitingForData, setWaitingForData] = useState(true);
  const macId = useRef(props.route.params.macId);
  const protocolType = useRef();
  const firmwareVersion = useRef();
  const deviceModelId = useRef();
  const deviceId = useRef();
  const deviceTypeId = useRef();
  const [second, setSecond] = useState(30);
  const [isHood, setIsHood] = useState(false);

  useEffect(() => {
    if (macId.current.includes(':')) {
      macId.current = MacIdFormatter.MacToString(macId.current);
      // console.log('inside mac formater:', macId.current);
    }
    // console.log('selected dev mac id:', macId.current);
    getDeviceInfo();
    return () => {
      clearInterval(timer);
    };
  }, []);
  // useEffect(() => {
  //   const timer = second > 0 && setInterval(() => setSecond(second - 1), 1000);
  //   if (second == 0) {
  //     setLockingDeviceModal(false);
  //     Toast.show({
  //       type: 'HoomError',
  //       text1: Constants.ERRORS[props.language].timeoutError,
  //       props: {
  //         rtl: props.language == 0 ? true : false,
  //         font: props.language,
  //       },
  //     });
  //   }
  //   return () => {
  //     clearInterval(timer);
  //   };
  // }, [second]);
  const setTimer = () => {
    // timer = second > 0 && setInterval(() => setSecond(second - 1), 1000);
    // console.log('inside set timer', timer);
    // if (second == 0) {
    //   setLockingDeviceModal(false);
    //   Toast.show({
    //     type: 'HoomError',
    //     text1: Constants.ERRORS[props.language].timeoutError,
    //     props: {
    //       rtl: props.language == 0 ? true : false,
    //       font: props.language,
    //     },
    //   });
    // } else {
    //   setTimer();
    // }
  };
  const getDeviceInfo = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetDeviceInfoByMacId(token, macId.current)
      .then(response => {
        // console.log('get device info by mac:', response);
        if (response.statusCode == '200') {
          // console.log(
          //   'is installed=====:',
          //   response.data.device_info.device_id,
          // );
          deviceId.current = response.data.device_info.device_id;
          firmwareVersion.current = response.data.device_info.firmware_version;
          // console.log('deviceId.current:', deviceId.current);
          // console.log('firmwareVersion.current:', firmwareVersion.current);
          // console.log(
          //   'firmware version and protocol type:',
          //   response.data.device_info.firmware_version,
          //   response.data.device_info.protocol_type.protocol_id,
          // );
          protocolType.current =
            response.data.device_info.protocol_type.protocol_id;
          // console.log('protocolType.current:', protocolType.current);
          setSource(response.data.device_info.model_info.pic);
          // console.log('pic:', response.data.device_info.model_info.pic);
          setDeviceModelTitle(
            props.language == 0
              ? response.data.device_info.protocol_type.protocol_title.fa
              : response.data.device_info.protocol_type.protocol_title.en,
          );
          // console.log('model title:', response.data.device_info.protocol_type.protocol_title);
          setDeviceModel(
            props.language == 0
              ? response.data.device_info.model_info.model_name.fa
              : response.data.device_info.model_info.model_name.en,
          );
          // console.log('device model id:', response.data.device_info.model_info.model_id);
          deviceModelId.current = response.data.device_info.model_info.model_id;
          setDeviceType(
            props.language == 0
              ? response.data.device_info.device_type_info.device_type_name.fa
              : response.data.device_info.device_type_info.device_type_name.en,
          );
          // console.log('device TYPE name:', response.data.device_info.device_type_info.device_type_name);
          deviceTypeId.current =
            response.data.device_info.device_type_info.device_type_id;
          // console.log('device TYPE id:', response.data.device_info.device_type_info.device_type_id);
          if (deviceTypeId.current === 2) {
            setIsHood(true);
            setTimer();
          }
          setIsInstalled(response.data.device_info.status.is_installed);
          // console.log('is installed', response.data.device_info.status.is_installed);
          ownerInfo = {
            firstName: response.data.device_info.owner_info.first_name,
            lastName: response.data.device_info.owner_info.last_name,
            displayName: response.data.device_info.owner_info.display_name,
            phoneNumber: response.data.device_info.owner_info.phone_number,
            email: response.data.device_info.owner_info.email_address,
            pic: response.data.device_info.model_info.pic,
            actionGroupsArr: response.data.action_groups,
          };
          // console.log('owner info obj=====:', ownerInfo);
          setWaitingForData(false);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getDeviceInfo(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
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
          setTimeout(() => {
            props.navigation.pop();
          }, 2000);
        }
      })
      .catch(error => {
        // console.log('get device info by mac error:', err);
      });
  };
  const legacyBluetoothProcedure = () => {
    // console.log('legacy sending procedure');
    let password = StringRandomGenerator.alphaNumericalRandomGenerator(7);
    let byteArrayPassword = Utils.stringToByteArray(password, 7);
    let byteArrayUId = Utils.unsignedIntegerToByteArray(props.legacyUserId, 3);
    bleProtocol
      .doTheJobPro(
        null,
        null,
        {timeout: 8 * 1000},
        macId.current,
        byteArrayPassword,
        byteArrayUId,
        LegacyBleTypes.BLE_COMMANDS.SetPassword,
      )
      .then(res => {
        // console.log('add device legacy success: %', res);
        // console.log('stingified: %', LegacyBleTypes.DEVICE_RESPS_STRING[res]);
        if (res != LegacyBleTypes.DEVICE_RESPS.PassHasBeenSet) {
          //this device added before
          setModalMsgState(3);
          let timer = setTimeout(() => {
            clearTimeout(timer);
            setLockingDeviceModal(false);
            setModalMsgState(0);
          }, 1000);
        } else {
          bleProtocol
            .doTheJobPro(
              null,
              null,
              {timeout: 10 * 1000},
              macId.current,
              byteArrayPassword,
              byteArrayUId,
              LegacyBleTypes.BLE_COMMANDS.LockDevice,
            )
            .then(res => {
              // console.log('device lock shod?! --> %', res);
              if (res == LegacyBleTypes.DEVICE_RESPS.OK) {
                let b64tmpSharedKey = new B64().byteArrayToBase64(
                  byteArrayPassword,
                );
                RSA.encrypt(b64tmpSharedKey, props.publicKey)
                  .then(encryptedSharedKey => {
                    createDeviceOnServer(
                      null,
                      encryptedSharedKey,
                      b64tmpSharedKey,
                      password,
                      null,
                    );
                  })
                  .catch();
              }
            })
            .catch(error => {
              // console.log('add device legacy failed: %', error);
              setModalMsgState(2);
              let timer = setTimeout(() => {
                clearTimeout(timer);
                setLockingDeviceModal(false);
                setModalMsgState(0);
              }, 1000);
            });
        }
      })
      .catch(error => {
        // console.log('to catch activation procedure: %', err);
        setModalMsgState(2);
        let timer = setTimeout(() => {
          clearTimeout(timer);
          setLockingDeviceModal(false);
          setModalMsgState(0);
        }, 1000);
      });
  };
  const phoenixBluetoothProcedure = () => {
    let authId = props.legacyUserId;
    // console.log('main page btn');
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      PhoenixBleTypes.COMMAND_ID.PUBLICKEY,
      2,
    );
    bleProtocol
      .phoenixDoTheJob(
        macId.current,
        null,
        PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        PhoenixBleTypes.COMMAND_ID.REQUESTDATA,
        payload,
        null,
        PhoenixBleTypes.PROCEDURE_ID.SETUP,
        null,
        null,
      )
      .then(res => {
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        // console.log('add device success:', res);
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              let b64tmpSharedKey = new B64().byteArrayToBase64(res.sharedKey);
              let tmpDeviceToken = new B64().byteArrayToBase64(
                res.tmpRandromArray,
              );
              RSA.encrypt(b64tmpSharedKey, props.publicKey)
                .then(encryptedSharedKey => {
                  createDeviceOnServer(
                    null,
                    encryptedSharedKey,
                    b64tmpSharedKey,
                    '',
                    tmpDeviceToken,
                  );
                })
                .catch();
            } else {
              setModalMsgState(2);
              let timer = setTimeout(() => {
                clearTimeout(timer);
                setLockingDeviceModal(false);
                setModalMsgState(0);
                Toast.show({
                  type: messageObj.type,
                  text1: messageObj.message,
                  props: {
                    rtl: !props.language ? true : false,
                    font: props.language,
                  },
                });
              }, 1000);
            }
          })
          .catch(error => {
            setModalMsgState(2);
            let timer = setTimeout(() => {
              clearTimeout(timer);
              setLockingDeviceModal(false);
              setModalMsgState(0);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].somethingWrong,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            }, 1000);
          });
        // if (res.status == PhoenixBleTypes.STATUS_CODE.CONFIRM) {
        //   let b64tmpSharedKey = new B64().byteArrayToBase64(res.sharedKey);
        //   let tmpDeviceToken = new B64().byteArrayToBase64(res.tmpRandromArray);
        //   RSA.encrypt(b64tmpSharedKey, props.publicKey)
        //     .then(encryptedSharedKey => {
        //       createDeviceOnServer(
        //         null,
        //         encryptedSharedKey,
        //         b64tmpSharedKey,
        //         '',
        //         tmpDeviceToken,
        //       );
        //     })
        //     .catch();
        // } else {
        //   setModalMsgState(2);
        //   let timer = setTimeout(() => {
        //     clearTimeout(timer);
        //     setLockingDeviceModal(false);
        //     setModalMsgState(0);
        //   }, 1000);
        // }
      })
      .catch(error => {
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        // console.log('add device failed:', error);
        setModalMsgState(2);
        let timer = setTimeout(() => {
          clearTimeout(timer);
          setLockingDeviceModal(false);
          setModalMsgState(0);
        }, 1000);
      });
  };
  const createDeviceOnServer = (
    newAccessToken,
    encryptedSharedKey,
    b64tmpSharedKey,
    legacyPassword,
    deviceToken,
  ) => {
    // console.log('server encryptedSharedKey:', encryptedSharedKey);
    // console.log('server b64tmpSharedKey:', b64tmpSharedKey);
    // console.log('server legacyPassword:', legacyPassword);
    // console.log('server deviceToken:', deviceToken);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    SetupDeviceAPI(
      token,
      deviceId.current,
      encryptedSharedKey,
      1,
      legacyPassword,
      deviceToken,
    )
      .then(response => {
        // console.log('setup device:', response);
        // console.log('device redux ble mac:', macId.current);
        // console.log('device redux device id:', deviceId.current);
        // console.log('firmware version:', 10);
        // console.log('shared key:', tmpSharedKey);
        let deviceObj = {
          peripheral: macId.current,
          firmwareVersion: firmwareVersion.current,
          sharedKey: b64tmpSharedKey,
          deviceId: deviceId.current,
          renewSharedKey: 0,
          recoverSharedKey: 0,
          deviceModelId: deviceModelId.current,
        };
        // console.log('dsevice obj:', deviceObj);
        if (response.statusCode == '200') {
          props.addDevice(deviceObj);
          setModalMsgState(1);
          let timer = setTimeout(() => {
            clearTimeout(timer);
            setLockingDeviceModal(false);
            setModalMsgState(0);
            // props.navigation.navigate('CreateZone', {
            //   deviceId: deviceId.current,
            // });
            props.navigation.navigate('CreateOrSelectZone', {
              deviceId: deviceId.current,
              protocolType: protocolType.current,
              deviceTypeId: deviceTypeId.current,
            });
          }, 1000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                createDeviceOnServer(
                  response.data.access_token,
                  encryptedSharedKey,
                  b64tmpSharedKey,
                  legacyPassword,
                  deviceToken,
                );
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setModalMsgState(2);
              let timer = setTimeout(() => {
                clearTimeout(timer);
                setLockingDeviceModal(false);
                setModalMsgState(0);
              }, 1000);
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
        // console.log('get device info by mac error:', err);
        setModalMsgState(2);
        let timer = setTimeout(() => {
          clearTimeout(timer);
          setLockingDeviceModal(false);
          setModalMsgState(0);
        }, 1000);
      });
  };
  const setupDevice = () => {
    setSecond(30);
    setLockingDeviceModal(true);
    if (protocolType.current == 2) {
      // legacy devices (1Relay, 3Relay, roma)
      legacyBluetoothProcedure();
    } else if (protocolType.current == 3) {
      // phoenix devices
      if (deviceTypeId.current !== 2) {
        phoenixBluetoothProcedure();
      } else if (deviceTypeId.current === 2) {
        // counterHandler();
        syncHoodProcedure();
      }
    }
  };
  const counterHandler = () => {
    if (second > 0) {
      setSecond(second - 1);
    }
  };
  const syncHoodProcedure = () => {
    let authId = props.legacyUserId;
    // console.log('main page btn');
    // console.log('inside sync hood');
    // console.log('macId.current', macId.current);
    // console.log('authId', authId);
    bleProtocol
      .phoenixDoTheJob(
        macId.current,
        null,
        PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        PhoenixBleTypes.COMMAND_ID.SYNC_REQUEST,
        [],
        [],
        null,
        null,
        null,
      )
      .then(res => {
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        // console.log('sync success:', res);
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              setIsHood(false);
              phoenixBluetoothProcedure();
            } else {
              bleProtocol.disconnect(() => {
                // console.log('disconnected!');
              });
              setModalMsgState(2);
              let timer = setTimeout(() => {
                clearTimeout(timer);
                setLockingDeviceModal(false);
                setModalMsgState(0);
                Toast.show({
                  type: messageObj.type,
                  text1: messageObj.message,
                  props: {
                    rtl: !props.language ? true : false,
                    font: props.language,
                  },
                });
              }, 1000);
            }
          })
          .catch(error => {
            bleProtocol.disconnect(() => {
              // console.log('disconnected!');
            });
            setModalMsgState(2);
            let timer = setTimeout(() => {
              clearTimeout(timer);
              setLockingDeviceModal(false);
              setModalMsgState(0);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].somethingWrong,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            }, 1000);
          });
        // if (res.status == PhoenixBleTypes.STATUS_CODE.CONFIRM_SYNC) {
        //   setIsHood(false);
        //   phoenixBluetoothProcedure();
        // } else {
        //   setModalMsgState(2);
        //   let timer = setTimeout(() => {
        //     clearTimeout(timer);
        //     setLockingDeviceModal(false);
        //     setModalMsgState(0);
        //   }, 1000);
        // }
      })
      .catch(error => {
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        // console.log('add device failed:', err);
        setModalMsgState(2);
        let timer = setTimeout(() => {
          clearTimeout(timer);
          setLockingDeviceModal(false);
          setModalMsgState(0);
        }, 1000);
      });
  };
  const handleConfirm = () => {
    // console.log('ownerInfo.phoneNumber:', ownerInfo.phoneNumber);
    // console.log('props.phoneNumber:', props.phoneNumber);
    // console.log('ownerInfo.email:', ownerInfo.email);
    // console.log('ownerInfo.email:', props.email);
    // console.log('isInstalled:', isInstalled);
    // console.log('props.route.params.isLocked:', props.route.params.isLocked);
    // console.log('deviceTypeId.current:', deviceTypeId.current);
    if (
      isInstalled &&
      props.route.params.isLocked &&
      deviceTypeId.current !== 2
    ) {
      if (
        (ownerInfo.phoneNumber != '' &&
          ownerInfo.phoneNumber == props.phoneNumber) ||
        (ownerInfo.email != '' && ownerInfo.email == props.email)
      ) {
        props.navigation.navigate('Devices');
      } else {
        props.navigation.navigate('SelectedDeviceLocked', ownerInfo);
      }
    } else {
      setupDevice();
    }
  };
  const lockingDevice = () => {
    return (
      <Blur_Modal_New
        visible={lockingDeviceModal}
        onClcoseClick={() => {
          setLockingDeviceModal(false);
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
          !isHood && modalMsgState == 0 ? (
            <View style={styles.lockingdeviceWrappr}>
              <Text
                style={[
                  styles.lockingDevTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].activationProcedure}
              </Text>
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center', paddingTop: wp(4)}}
                color={Types.COLORS.hexDarkBlue}
              />
            </View>
          ) : !isHood && modalMsgState == 1 ? (
            <View style={styles.lockingdeviceWrappr}>
              <Text
                style={[
                  styles.lockingDevTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].addingDevSucc}
              </Text>
            </View>
          ) : !isHood && modalMsgState == 2 ? (
            <View style={styles.lockingdeviceWrappr}>
              <Text
                style={[
                  styles.lockingDevTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].errorOcc}
              </Text>
            </View>
          ) : !isHood && modalMsgState == 3 ? (
            <View style={styles.lockingdeviceWrappr}>
              <Text
                style={[
                  styles.lockingDevTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.ERRORS[props.language].deviceAddedBefore}
              </Text>
            </View>
          ) : (
            isHood && (
              <View style={styles.userApprovalWrapper}>
                <View style={styles.userApprovalTitle}>
                  <Text
                    style={[
                      styles.lockingDevTxtHeader,
                      {fontFamily: Types.FONTS[props.language]},
                    ]}>
                    {Constants.TXTS[props.language].userApprovalTxt}
                  </Text>
                </View>
                <View style={styles.userApprovalImgWrapper}>
                  <Image
                    style={styles.img}
                    source={Constants.GIF.hoodPairing}
                    resizeMode={'contain'}
                  />
                </View>
                {/* <TouchableOpacity
                  style={styles.cantconnectWrapper}
                  onPress={onCantConnectClickHandler}>
                  <Text style={styles.cantconnect}>Can't Connect?</Text>
                </TouchableOpacity> */}
                <View style={styles.counterWrapper}>
                  <Text
                    style={[
                      styles.lockingDevTxtHeader,
                      {fontFamily: Types.FONTS[props.language]},
                    ]}>
                    {'00 : ' + (second < 10 ? '0' : '') + second}
                  </Text>
                </View>
                <View style={styles.progressbarWrapper}>
                  <View
                    style={[
                      styles.greenProgress,
                      {width: greenProgressMaker()},
                    ]}
                  />
                </View>
              </View>
            )
          )
        }
      />
    );
  };
  const greenProgressMaker = () => {
    return wp((second * 60) / 30);
  };
  return (
    <View style={styles.container}>
      <View style={styles.imgWrapper}>
        <CircularWrapper
          canvasStyle={styles.inner}
          cx={wp(50)}
          cy={wp(50)}
          r={wp(70) / 2}
          circleColor={Types.COLORS.hexWhiteNeuBg}
          gradientArray={[Types.COLORS.hexLightGrey2, Types.COLORS.hexWhite2]}
        />
        {source != '' ? (
          <Image style={styles.imgStyle} source={{uri: source}} />
        ) : null}
      </View>
      <View style={styles.txtWrapper}>
        <Text
          style={[
            styles.firstTxtStyle,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {Constants.TXTS[props.language].selectedDeviceTxt}
        </Text>
        <Text
          style={[
            styles.SecondTxtStyle,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {`${deviceModel} (${deviceModelTitle})`}
        </Text>
        <Text
          style={[
            styles.thirdTxtStyle,
            {
              fontFamily: Types.FONTS[props.language],
            },
          ]}>
          {`(${deviceType})`}
        </Text>
      </View>
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        onPress={handleConfirm}
        text={Constants.TXTS[props.language].pair}
        text2={''}
        customTxtStyle={{
          // color: Types.COLORS.black,
          size: wp(4),
          x: wp(30),
          y: wp(6),
        }}
        itemSelected={true}
        loadingStyle={styles.loadingStyle}
        // textstyle={{
        //   fontSize: wp(4),
        //   color: Types.COLORS.hexWhite2,
        //   fontFamily: Types.FONTS[props.language],
        // }}
        // buttonText={Constants.TXTS[props.language].pair}
        loading={waitingForData}
      />
      {lockingDevice()}
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {
    accessToken,
    refreshToken,
    publicKey,
    legacyUserId,
    phoneNumber,
    email,
  } = state.ProfileReducer;
  return {
    theme,
    language,
    accessToken,
    refreshToken,
    publicKey,
    legacyUserId,
    phoneNumber,
    email,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
  addDevice,
};
export default connect(mapStateToProps, mapDispatchToProps)(SelectedDevice);
const styles = StyleSheet.create({
  SecondTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    paddingVertical: wp(2),
  },
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
  },
  counterWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: wp(5),
  },
  firstTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  greenProgress: {
    backgroundColor: Types.COLORS.hexDarkGreen,
    height: wp(1),
    position: 'absolute',
  },
  img: {
    height: wp(75),
    width: wp(75),
  },
  imgStyle: {
    borderRadius: wp(60) / 2,
    height: wp(60),
    position: 'absolute',
    resizeMode: 'contain',
    width: wp(60),
  },
  imgWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  inner: {
    height: wp(100)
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
  progressbarWrapper: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexLightGrey,
    borderRadius: 100,
    height: wp(1),
    marginBottom: wp(10),
    overflow: 'hidden',
    width: wp(60),
  },
  thirdTxtStyle: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(5),
    // paddingTop: wp(2),
  },
  txtWrapper: {
    alignItems: 'center',
    flex: 0.6,
    justifyContent: 'center',
    // backgroundColor: 'red'
  },
  userApprovalImgWrapper: {
    alignItems: 'center',
    height: wp(65),
    justifyContent: 'center',
    marginBottom: wp(3),
    width: wp(85),
    // backgroundColor: 'red'
  },
  userApprovalTitle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: wp(9),
    paddingHorizontal: wp(4),
  },
  userApprovalWrapper: {
    alignItems: 'center',
    height: wp(140),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
});
