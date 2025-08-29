import React, {useState, useRef} from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Text,
  ActivityIndicator,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import moment from 'jalali-moment';
import {PhoenixMessageHandler} from '../utils/tools';
import {
  ListButtons,
  Blur_Modal_New,
  NeuMorphButton,
  AnimatedButton,
} from '../Common';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {deleteActionGroupWithDeviceId} from '../Redux/Actions/ActionGroupActions';
import {deleteDevice} from '../Redux/Actions/DeviceActions';
import {GetTokenAPI, ResetFactoryAPI, PingAPI} from '../utils/PhoenixServer';
import {Utils} from '../utils/BleLayers/BleUtils';
import BleProtocol from '../utils/BleProtocol3.js';
import * as LegacyBleTypes from '../utils/BleLayers/BleTypes';
import * as PhoenixBleTypes from '../utils/PhoenixTypes';
import Toast from 'react-native-toast-message';

let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();
let waitingForResponse = false;
const DeviceSettings = props => {
  // console.log(
  //   'item in device settings:',
  //   JSON.stringify(props.route.params.device),
  // );
  const [resetModal, setResetModal] = useState(false);
  const [modalMsgState, setModalMsgState] = useState(0);
  const deviceTypeId = useRef(
    props.route.params.device.device_info.model_info.device_type_id,
  );
  const protocolType = useRef(
    props.route.params.device.device_info.protocol_type.protocol_id,
  );
  const addActionGroupHandler = () => {
    props.navigation.navigate('CreateOrSelectZone', {
      deviceId: props.route.params.device.device_info._id,
      protocolType:
        props.route.params.device.device_info.protocol_type.protocol_id,
      modelId: props.route.params.device.device_info.model_info.model_id,
    });
  };
  const smartLockSettingsHandler = () => {
    props.navigation.navigate('SmartLockSettings', {
      deviceId: props.route.params.device.device_info._id,
      protocolType:
        props.route.params.device.device_info.protocol_type.protocol_id,
    });
  };
  const securityLvlHandler = () => {
    props.navigation.navigate('SecurityLevel', {
      deviceId: props.route.params.device.device_info._id,
      protocolType:
        props.route.params.device.device_info.protocol_type.protocol_id,
    });
  };
  const DFUHandler = () => {
    props.navigation.navigate('DeviceFirmwareUpdate', {
      deviceId: props.route.params.device.device_info._id,
      protocolType:
        props.route.params.device.device_info.protocol_type.protocol_id,
      firmwareVersion: '',
      serverFirmwareVersion:
        props.route.params.device.device_info.firmware_version,
      fileName: '',
      firmwarePath: '',
    });
  };
  const wifiStatusPage = () => {
    props.navigation.navigate('WifiStatus', {
      device: props.route.params.device,
    });
  };
  const logPageHandler = () => {
    props.navigation.navigate('Logs', {
      deviceId: props.route.params.device.device_info._id,
      protocolType:
        props.route.params.device.device_info.protocol_type.protocol_id,
      firmwareVersion: props.route.params.device.device_info.firmware_version,
      modelId: props.route.params.device.device_info.model_info.model_id,
    });
  };
  const thirdPartyHandler = () => {
    props.navigation.navigate('ThirdParties', {
      deviceId: props.route.params.device.device_info._id,
      protocolType:
        props.route.params.device.device_info.protocol_type.protocol_id,
    });
  };
  const resetFactoryHandler = () => {
    // console.log('props.route.params.device.device_info._id:', props.route.params.device.device_info._id);
    // console.log('props.devicesArray:', props.devicesArray);
    if (waitingForResponse) return;
    waitingForResponse = true;
    setModalMsgState(1);
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.device.device_info._id);
    // console.log('idx', idx);
    // console.log('props.devicesArray', props.devicesArray);
    // console.log('props.devicesArray[idx]', props.devicesArray[idx]);
    let peripheral = props.devicesArray[idx].peripheral;
    if (props.route.params.device.device_info.protocol_type.protocol_id == 3) {
      let sharedKey = props.devicesArray[idx].sharedKey;
      // console.log('shared key:', sharedKey);
      let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
        PhoenixBleTypes.COMMAND_ID.RESET_FACTORY,
        2,
      );
      bleProtocol
        .phoenixDoTheJob(
          peripheral,
          sharedKey,
          PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
          props.legacyUserId,
          PhoenixBleTypes.COMMAND_ID.REQUESTDATA,
          payload,
          null,
          null,
          null,
          null,
        )
        .then(res => {
          // console.log('phoenix resetfactory success:', res);
          bleProtocol.disconnect();
          MessageHandler.MessageCreator(res.status, props.language)
            .then(messageObj => {
              if (messageObj.status) {
                waitingForResponse = false;
                dropFromServer(null);
              } else {
                setModalMsgState(2);
                setModalMsgState(4);
                waitingForResponse = false;
                setTimeout(() => {
                  setResetModal(false);
                  setModalMsgState(0);
                }, 2000);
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
              waitingForResponse = false;
              setTimeout(() => {
                setResetModal(false);
                setModalMsgState(0);
              }, 2000);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].somethingWrong,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            });
          // if (PhoenixBleTypes.STATUS_CODE.CONFIRM == res.status) {
          //   bleProtocol.disconnect();
          //   waitingForResponse = false;
          //   dropFromServer(null);
          // } else if (PhoenixBleTypes.STATUS_CODE.USER_NOT_FOUND == res.status) {
          //   setModalMsgState(4);
          //   waitingForResponse = false;
          //   setTimeout(() => {
          //     setResetModal(false);
          //     setModalMsgState(0);
          //   }, 2000);
          // } else {
          //   setModalMsgState(2);
          //   waitingForResponse = false;
          //   setTimeout(() => {
          //     setResetModal(false);
          //     setModalMsgState(0);
          //   }, 2000);
          // }
        })
        .catch(error => {
          // console.log('phoenix reset factory failed:', error);
          bleProtocol.disconnect();
          setModalMsgState(2);
          waitingForResponse = false;
          setTimeout(() => {
            setResetModal(false);
            setModalMsgState(0);
          }, 2000);
        });
    } else {
      let byteArrayUId = Utils.unsignedIntegerToByteArray(
        props.legacyUserId,
        3,
      );
      bleProtocol
        .doTheJobPro(
          null,
          null,
          {},
          peripheral,
          [0xaf, 0xaf, 0xaf, 0xaf, 0xaf, 0xaf, 0xaf],
          byteArrayUId,
          LegacyBleTypes.BLE_COMMANDS.ResetFactory,
        )
        .then(res => {
          if (res == LegacyBleTypes.DEVICE_RESPS.Timeout) {
            bleProtocol.disconnect();
            setModalMsgState(2);
            waitingForResponse = false;
            setTimeout(() => {
              setResetModal(false);
              setModalMsgState(0);
            }, 2000);
            // console.log('~~~~error occured: %', res);
          } else if (res == LegacyBleTypes.DEVICE_RESPS.PermissionDenied) {
            // console.log('~~~~error occured: %', res);
            bleProtocol.disconnect();
            setModalMsgState(3);
            waitingForResponse = false;
            setTimeout(() => {
              setResetModal(false);
              setModalMsgState(0);
            }, 2000);
          } else if (res == LegacyBleTypes.DEVICE_RESPS.OK) {
            // console.log('successfully erased the device: %', res);
            waitingForResponse = false;
            bleProtocol.disconnect();
            dropFromServer(null);
          } else {
            bleProtocol.disconnect();
            setModalMsgState(2);
            waitingForResponse = false;
            setTimeout(() => {
              setResetModal(false);
              setModalMsgState(0);
            }, 2000);
          }
        })
        .catch(err => {
          // console.log('++error occured: %', err);
          bleProtocol.disconnect();
          waitingForResponse = false;
          if (err == LegacyBleTypes.RESP_TYPES.Timeout) {
            // console.log('~~~~error occured: %', err);
            setModalMsgState(2);
          } else {
            setModalMsgState(2);
          }
          setTimeout(() => {
            setResetModal(false);
            setModalMsgState(0);
          }, 2000);
        });
    }
  };
  const dropFromServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    ResetFactoryAPI(token, props.route.params.device.device_info._id)
      .then(response => {
        // console.log('reset factory from server:', response);
        if (response.statusCode == '200') {
          setModalMsgState(5);
          // console.log(
          //   'props.route.params.device.device_info._id',
          //   props.route.params.device.device_info._id,
          // );
          props.deleteActionGroupWithDeviceId(
            props.route.params.device.device_info._id,
          );
          // console.log('action grp redux:', props.actionGroupArray);
          props.deleteDevice(props.route.params.device.device_info._id);
          // console.log('devices redux:', props.devicesArray);
          setTimeout(() => {
            setResetModal(false);
            setModalMsgState(0);
            props.navigation.pop(2);
          }, 1000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                dropFromServer(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setResetModal(false);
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
        // console.log('reset factory error:', err);
        setResetModal(false);
      });
  };
  const resetFactory = () => {
    return (
      <Blur_Modal_New
        visible={resetModal}
        onClcoseClick={() => {
          setResetModal(false);
        }}
        onOutsideClickHandler={() => {
          setResetModal(false);
        }}
        iconName={'replay'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexRedBadge}
        content={
          modalMsgState == 0 ? (
            <View style={styles.resetWrapper}>
              <Text
                style={[
                  styles.resetTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].resetModal}
              </Text>
              <View style={styles.modalBtnWrapper}>
                <NeuMorphButton
                  innerStyle={{
                    width: wp(40),
                    height: wp(18),
                    backgroundColor: Types.COLORS.hexWhite,
                  }}
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  text={Constants.TXTS[props.language].no}
                  text2={''}
                  customTxtStyle={{
                    // color: Types.COLORS.black,
                    size: wp(4),
                    x: wp(9),
                    y: wp(6),
                  }}
                  itemSelected={false}
                  onPress={() => setResetModal(false)}
                  // textstyle={{
                  //   fontSize: wp(4),
                  //   color: Types.COLORS.hexRedBadge,
                  //   // padding: wp(0.5),
                  //   fontFamily: Types.FONTS[props.language],
                  // }}
                  // buttonText={Constants.TXTS[props.language].no}
                />
                <NeuMorphButton
                  innerStyle={{
                    width: wp(40),
                    height: wp(18),
                    // alignSelf: 'center',
                    backgroundColor: Types.COLORS.hexWhite,
                  }}
                  gradientArray={[
                    Types.COLORS.hexLightGreenGradient3,
                    Types.COLORS.hexLightGreenGradient4,
                  ]}
                  onPress={resetFactoryHandler}
                  text={Constants.TXTS[props.language].yes}
                  text2={''}
                  customTxtStyle={{
                    // color: Types.COLORS.black,
                    size: wp(4),
                    x: wp(9),
                    y: wp(6),
                  }}
                  itemSelected={true}
                  // textstyle={{
                  //   fontSize: wp(4),
                  //   color: Types.COLORS.hexWhite2,
                  //   // padding: wp(0.5),
                  //   fontFamily: Types.FONTS[props.language],
                  // }}
                  // buttonText={Constants.TXTS[props.language].yes}
                />
              </View>
            </View>
          ) : modalMsgState == 1 ? (
            <View style={styles.deletingdeviceWrappr}>
              <Text
                style={[
                  styles.deletingDevTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].resetFactory}
              </Text>
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center', paddingTop: wp(4)}}
                color={Types.COLORS.hexDarkBlue}
              />
            </View>
          ) : modalMsgState == 2 ? (
            <View style={styles.deletingdeviceWrappr}>
              <Text
                style={[
                  styles.deletingDevTxtHeader,
                  {
                    fontFamily: Types.FONTS[props.language],
                    color: Types.COLORS.hexRedBadge,
                  },
                ]}>
                {Constants.ERRORS[props.language].resetFactoryTimeout}
              </Text>
            </View>
          ) : modalMsgState == 3 ? (
            <View style={styles.deletingdeviceWrappr}>
              <Text
                style={[
                  styles.deletingDevTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.ERRORS[props.language].resetPermissionDeny}
              </Text>
            </View>
          ) : modalMsgState == 4 ? (
            <View style={styles.deletingdeviceWrappr}>
              <Text
                style={[
                  styles.deletingDevTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.ERRORS[props.language].userNotFound}
              </Text>
            </View>
          ) : (
            <View style={styles.deletingdeviceWrappr}>
              <Text
                style={[
                  styles.deletingDevTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].deletingDevSucc}
              </Text>
            </View>
          )
        }
      />
    );
  };
  const handleResetFactory = () => {
    PingAPI()
      .then(res => {
        setResetModal(true);
      })
      .catch(_ => {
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
  const assignInstaller = () => {
    props.navigation.navigate('AddInstaller', {
      deviceId: props.route.params.device.device_info._id,
      protocolType:
        props.route.params.device.device_info.protocol_type.protocol_id,
    });
  };
  return (
    <ScrollView style={styles.container}>
      {deviceTypeId.current === 0 ? (
        <ListButtons
          style={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            // padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'card-plus-outline'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].addActionGroup}
          onbuttonclick={addActionGroupHandler}
        />
      ) : deviceTypeId.current == 1 ? (
        <ListButtons
          style={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            // padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'lock-outline'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].smartLockSettings}
          onbuttonclick={smartLockSettingsHandler}
        />
      ) : null}
      {deviceTypeId.current !== 2 ? (
        <ListButtons
          style={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            // padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'text-account'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].logPage}
          onbuttonclick={logPageHandler}
        />
      ) : null}
      {protocolType.current === 3 ? (
        <ListButtons
          style={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'security'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].securityLvl}
          onbuttonclick={securityLvlHandler}
        />
      ) : null}
      <ListButtons
        style={styles.btnStyle}
        textstyle={{
          fontSize: wp(4),
          // padding: wp(0.5),
          color: Types.COLORS.hexDarkBlue,
          fontFamily: Types.FONTS[props.language],
        }}
        rtl={props.language == 0 ? true : false}
        packageName={'Feather'}
        iconname={'cpu'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkGreen}
        buttonText={Constants.TXTS[props.language].deviceFirmwareUpdate}
        onbuttonclick={DFUHandler}
      />
      {deviceTypeId.current !== 2 ? (
        <ListButtons
          style={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            // padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'puzzle-plus-outline'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].thirdPartyIntegration}
          onbuttonclick={thirdPartyHandler}
        />
      ) : null}
      {props.route.params.device.device_info.wifi_info.supports ? (
        <ListButtons
          style={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            // padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          isDisabled={
            props.route.params.device.device_info.wifi_info.access
              ? false
              : true
          }
          rtl={props.language == 0 ? true : false}
          packageName={'Feather'}
          iconname={'wifi'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={
            Constants.TXTS[props.language].internetConnectionActivation
          }
          onbuttonclick={wifiStatusPage}
        />
      ) : null}
      {deviceTypeId.current !== 2 &&
      props.route.params.device.device_info.installation_info ? (
        <AnimatedButton
          canvaStyle={styles.btnStyle}
          style={{
            marginHorizontal: wp(9),
            // backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          dataLen={5}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'account-star-outline'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].installerInfo}>
          <View style={styles.deviceInfoWrapper}>
            <View
              style={[
                styles.installerInfoWrapper,
                {flexDirection: props.language == 0 ? 'row-reverse' : 'row'},
              ]}>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].installerName}
              </Text>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {
                  props.route.params.device.device_info.installation_info
                    .installer_info.profile.display_name
                }
              </Text>
            </View>
            <View
              style={[
                styles.installerInfoWrapper,
                {flexDirection: props.language == 0 ? 'row-reverse' : 'row'},
              ]}>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].installerNumber}
              </Text>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {
                  props.route.params.device.device_info.installation_info
                    .installer_info.profile.phone_number
                }
              </Text>
            </View>
            <View
              style={[
                styles.installerInfoWrapper,
                {flexDirection: props.language == 0 ? 'row-reverse' : 'row'},
              ]}>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].installerEmail}
              </Text>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {props.route.params.device.device_info.installation_info
                  .installer_info.profile.email_address
                  ? props.route.params.device.device_info.installation_info
                      .installer_info.profile.email_address
                  : '_'}
              </Text>
            </View>
            <View
              style={[
                styles.installerInfoWrapper,
                {flexDirection: props.language == 0 ? 'row-reverse' : 'row'},
              ]}>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].instalationDate}
              </Text>
              {!props.language ? (
                <Text
                  style={[
                    styles.txtSyle,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {props.route.params.device.device_info.installation_info
                    .installation_date
                    ? moment(
                        props.route.params.device.device_info.installation_info.installation_date
                          .substring(
                            0,
                            props.route.params.device.device_info.installation_info.installation_date.indexOf(
                              'T',
                            ),
                          )
                          .replace(/-/g, '/'),
                        'YYYY/MM/DD',
                      )
                        .locale('fa')
                        .format('YYYY/MM/DD')
                    : ''}
                </Text>
              ) : (
                <Text
                  style={[
                    styles.txtSyle,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {props.route.params.device.device_info.installation_info
                    .installation_date
                    ? props.route.params.device.device_info.installation_info.installation_date.substring(
                        0,
                        props.route.params.device.device_info.installation_info.installation_date.indexOf(
                          'T',
                        ),
                      )
                    : ''}
                </Text>
              )}
            </View>
          </View>
        </AnimatedButton>
      ) : deviceTypeId.current !== 2 ? (
        <ListButtons
          style={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'account-star-outline'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].assignInstaller}
          onbuttonclick={assignInstaller}
        />
      ) : null}
      <ListButtons
        style={styles.btnStyle}
        textstyle={{
          fontSize: wp(4),
          // padding: wp(0.5),
          color: Types.COLORS.hexRedBadge,
          fontFamily: Types.FONTS[props.language],
        }}
        hasTxt={true}
        selectedTxt={''}
        rtl={props.language == 0 ? true : false}
        packageName={'Feather'}
        iconname={'rotate-ccw'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexRedBadge}
        buttonText={Constants.TXTS[props.language].reset}
        onbuttonclick={handleResetFactory}
      />
      {resetFactory()}
    </ScrollView>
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
  deleteActionGroupWithDeviceId,
  deleteDevice,
};
export default connect(mapStateToProps, mapDispatchToProps)(DeviceSettings);
const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
  },
  deletingDevTxtHeader: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  deletingdeviceWrappr: {
    alignItems: 'center',
    height: wp(55),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  deviceInfoWrapper: {
    alignItems: 'center',
    height: wp(47),
    justifyContent: 'flex-start',
    paddingVertical: wp(7),
    width: wp(78),
    // backgroundColor: 'red',
  },
  installerInfoWrapper: {
    alignItems: 'center',
    borderTopColor: Types.COLORS.hexSuperLightGray,
    borderTopWidth: 1,
    flexDirection: 'row',
    height: '30%',
    justifyContent: 'space-between',
    width: '90%',
    // backgroundColor: 'red',
  },
  modalBtnWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(14),
    justifyContent: 'space-around',
    width: wp(90),
    // backgroundColor: 'red'
  },
  resetTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(3.5),
    marginBottom: wp(2),
    textAlign: 'center',
  },
  resetWrapper: {
    alignItems: 'center',
    height: wp(70),
    justifyContent: 'space-around',
    padding: wp(8),
    width: wp(90),
  },
  txtSyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
});
