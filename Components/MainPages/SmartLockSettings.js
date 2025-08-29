import React, {useEffect, useRef, useState} from 'react';
import {
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import IconI from 'react-native-vector-icons/Ionicons';
import {PhoenixMessageHandler} from '../utils/tools';
import Toast from 'react-native-toast-message';
import {
  CubeSlider,
  Blur_Modal_New,
  ListButtons,
  AnimatedButton,
  SwitchButton,
  NeuMorphButton,
} from '../Common';
import {UpdateSmartLockSettings, GetTokenAPI} from '../utils/PhoenixServer';
import {Utils} from '../utils/BleLayers/BleUtils';
import * as BlueTypes from '../utils/PhoenixTypes';
import BleProtocol from '../utils/BleProtocol3.js';
let bleProtocol = new BleProtocol();
let backData = null;
let hasUnsavedChanges = false;
let MessageHandler = new PhoenixMessageHandler();
const SmartLockSettings = props => {
  // console.log('smart lock settings:', props.route.params);
  const [autoRotateState, setAutoRotateState] = useState();
  const tmpRotate = useRef();
  const tmpTimer = useRef();
  const tmpDirection = useRef();
  const tmpLatch = useRef();
  const [updatedBlue, setUpdatedBlue] = useState(false);
  const [direction, setDirection] = useState(0);
  const [latchTime, setLatchTime] = useState(1);
  const [lockTimer, setLockTimer] = useState(0);
  const [updateChanges, setUpdateChanges] = useState(false);
  const [modalMsgState, setModalMsgState] = useState(0);
  const [calibrationModal, setCalibrationModal] = useState(false);
  const [calibrationState, setCalibrationState] = useState(0);
  useEffect(() => {
    getSmartLockSettings();
  }, []);
  const getSmartLockSettings = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let sharedKey = props.devicesArray[idx].sharedKey;
    let peripheral = props.devicesArray[idx].peripheral;
    let authId = props.legacyUserId;
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      BlueTypes.COMMAND_ID.SMART_LOCK_SETTINGS,
      2,
    );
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
        // console.log('smart lock status:', res);
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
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
              setAutoRotateState(res.autoRotate);
              setLockTimer(res.autoLock);
              setDirection(res.openDirection);
              setLatchTime(res.latchTime);
              tmpTimer.current = res.autoLock;
              tmpRotate.current = res.autoRotate;
              tmpDirection.current = res.openDirection;
              tmpLatch.current = res.latchTime;
              setUpdatedBlue(true);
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
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        // console.log('ble main err222222:', error);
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
  useEffect(
    () => props.navigation.addListener('beforeRemove', handleBackBtn),
    [props.navigation, hasUnsavedChanges],
  );
  const handleBackBtn = e => {
    if (!hasUnsavedChanges) {
      return;
    }
    setModalMsgState(1);
    e.preventDefault();
    backData = e.data;
    setUpdateChanges(true);
    updateSettingsOnDevice();
  };
  const updateModal = () => {
    return (
      <Blur_Modal_New
        visible={updateChanges}
        onClcoseClick={() => {
          setUpdateChanges(false);
        }}
        iconName={'check-bold'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexLightGreen}
        // innerCircleStyle={Types.COLORS.hexLightGreen}
        content={
          modalMsgState == 0 ? (
            <View style={styles.modalStateWrapper}>
              <Text
                style={[
                  styles.modalStateTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].pleaseWait}
              </Text>
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center', paddingTop: wp(4)}}
                color={Types.COLORS.hexDarkBlue}
              />
            </View>
          ) : (
            <View style={styles.modalStateWrapper}>
              <Text
                style={[
                  styles.modalStateTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].userUpdated}
              </Text>
            </View>
          )
        }
      />
    );
  };
  const updateSettingsOnDevice = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let sharedKey = props.devicesArray[idx].sharedKey;
    let peripheral = props.devicesArray[idx].peripheral;
    let authId = props.legacyUserId;
    // console.log('timerSelected:', tmpTimer.current);
    // console.log('tmpRotate.current:', tmpRotate.current);
    let payload = [
      tmpTimer.current,
      tmpRotate.current ? 1 : 0,
      tmpDirection.current,
      tmpLatch.current,
    ];
    bleProtocol
      .phoenixDoTheJob(
        peripheral,
        sharedKey,
        BlueTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        BlueTypes.COMMAND_ID.SMART_LOCK_SETTINGS,
        payload,
        null,
        null,
        null,
        null,
      )
      .then(res => {
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        // console.log('smart lock status:', res);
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
              updateSettingsOnServer();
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
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        // console.log('ble main err222222:', err);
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
  const updateSettingsOnServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    let deviceSettings = {
      auto_lock: tmpTimer.current,
      auto_rotate: tmpRotate.current,
      open_direction: tmpDirection.current,
      latch_time: tmpLatch.current,
    };
    UpdateSmartLockSettings(token, props.route.params.deviceId, deviceSettings)
      .then(response => {
        // console.log('update action group server:', response);
        if (response.statusCode == '200') {
          setModalMsgState(2);
          setTimeout(() => {
            setUpdatedBlue(false);
            setUpdateChanges(false);
            setModalMsgState(0);
            hasUnsavedChanges = false;
            props.navigation.dispatch(backData.action);
          }, 1000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                updateSettingsOnServer(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setUpdateChanges(false);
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
        // console.log('update error:', error);
        setUpdateChanges(false);
      });
  };
  const deviceCalibration = () => {
    setCalibrationState(1);
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let sharedKey = props.devicesArray[idx].sharedKey;
    let peripheral = props.devicesArray[idx].peripheral;
    let authId = props.legacyUserId;
    // console.log('timerSelected:', tmpTimer.current);
    // console.log('tmpRotate.current:', tmpRotate.current);
    bleProtocol
      .phoenixDoTheJob(
        peripheral,
        sharedKey,
        BlueTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        BlueTypes.COMMAND_ID.RESET_LOCK_CALIBRATION,
        [0],
        null,
        null,
        null,
        null,
      )
      .then(res => {
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        // console.log('smart lock status:', res);
        setCalibrationState(2);
        setTimeout(() => {
          setCalibrationModal(false);
          setCalibrationState(0);
        }, 2000);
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
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        // console.log('ble main err222222:', err);
        setCalibrationModal(false);
        setCalibrationState(0);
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
  const calibration = () => {
    return (
      <Blur_Modal_New
        visible={calibrationModal}
        onClcoseClick={() => {
          setCalibrationModal(false);
        }}
        iconName={'target'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          calibrationState == 0 ? (
            <View style={styles.calibrationWrapper}>
              <Text
                style={[
                  styles.modalStateTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].calibrationModalMsg}
              </Text>
              <View style={styles.modalBtnWrapper}>
                <NeuMorphButton
                  innerStyle={{
                    width: wp(40),
                    height: wp(18),
                    // alignSelf: 'center',
                    backgroundColor: Types.COLORS.hexWhite,
                  }}
                  onPress={() => setCalibrationModal(false)}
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
                  // textstyle={{
                  //   fontSize: wp(4),
                  //   color: Types.COLORS.hexRedBadge,
                  //   fontFamily: Types.FONTS[props.language],
                  // }}
                  // buttonText={Constants.TXTS[props.language].no}
                />
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexLightGreenGradient3,
                    Types.COLORS.hexLightGreenGradient4,
                  ]}
                  innerStyle={{
                    width: wp(40),
                    height: wp(18),
                    backgroundColor: Types.COLORS.hexWhite,
                  }}
                  onPress={deviceCalibration}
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
                  //   fontFamily: Types.FONTS[props.language],
                  // }}
                  // buttonText={Constants.TXTS[props.language].yes}
                />
              </View>
            </View>
          ) : calibrationState == 1 ? (
            <View style={styles.calibrationStateWrapper}>
              <Text
                style={[
                  styles.calibrationTxtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].deviceActivationLoading}
              </Text>
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center', paddingTop: wp(4)}}
                color={Types.COLORS.hexDarkBlue}
              />
            </View>
          ) : (
            <View style={styles.calibrationStateWrapper}>
              <Text
                style={[
                  styles.calibrationTxtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].calibarionSuccess}
              </Text>
            </View>
          )
        }
      />
    );
  };
  if (updatedBlue) {
    return (
      <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
        <SwitchButton
          viewWrapper={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          switchValue={autoRotateState}
          packageName={'Material'}
          iconname={'lock-reset'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          rtl={props.language == 0 ? true : false}
          buttonText={Constants.TXTS[props.language].autoRotate}
          switchState={switchState => {
            hasUnsavedChanges = true;
            tmpRotate.current = switchState;
          }}
        />
        <AnimatedButton
          canvaStyle={styles.animatedBtnStyle}
          style={{
            marginHorizontal: wp(9),
          }}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          dataLen={3}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'lock-clock'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].autoLock}>
          <View style={styles.autoLockWrapper}>
            <View style={styles.sliderNumberWrapper}>
              <Text style={styles.sliderTxt}>
                {Constants.TXTS[props.language].minLockTimer}
              </Text>
              {props.language == 1 ? (
                <Text style={styles.sliderTxt}>{`${lockTimer}S`}</Text>
              ) : (
                <Text style={styles.sliderTxt}>{`${lockTimer} ثانیه`}</Text>
              )}
              <Text style={styles.sliderTxt}>
                {Constants.TXTS[props.language].maxLockTimer}
              </Text>
            </View>
            <CubeSlider
              gradient
              step={1}
              style={{marginVertical: wp(2)}}
              minValue={0}
              maxValue={240}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient4,
                Types.COLORS.hexLightGreenGradient3,
              ]}
              onValueChange={value => {
                hasUnsavedChanges = true;
                tmpTimer.current = value;
                setLockTimer(Math.round(value));
              }}
              value={lockTimer}
            />
          </View>
        </AnimatedButton>
        <AnimatedButton
          canvaStyle={styles.animatedBtnStyle}
          style={{
            marginHorizontal: wp(9),
          }}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          dataLen={3}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'door-closed'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].latchTime}>
          <View style={styles.latchTimerWrapper}>
            <View style={styles.sliderNumberWrapper}>
              <Text style={styles.sliderTxt}>
                {Constants.TXTS[props.language].minLatchTime}
              </Text>
              {props.language == 1 ? (
                <Text style={styles.sliderTxt}>{`${latchTime}S`}</Text>
              ) : (
                <Text style={styles.sliderTxt}>{`${latchTime} ثانیه`}</Text>
              )}
              <Text style={styles.sliderTxt}>
                {Constants.TXTS[props.language].maxLatchTime}
              </Text>
            </View>
            <CubeSlider
              gradient
              step={1}
              style={{marginVertical: wp(2)}}
              minValue={1}
              maxValue={10}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient4,
                Types.COLORS.hexLightGreenGradient3,
              ]}
              onValueChange={value => {
                hasUnsavedChanges = true;
                tmpLatch.current = value;
                setLatchTime(Math.round(value));
              }}
              value={latchTime}
            />
          </View>
        </AnimatedButton>
        <AnimatedButton
          canvaStyle={styles.animatedBtnStyle}
          style={{
            marginHorizontal: wp(9),
            // backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          dataLen={3}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'restart-alert'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].openingDirection}>
          <View style={styles.directionContainer}>
            {/* <NeuMorphButton
              onPress={() => {
                hasUnsavedChanges = true;
                setDirection(1);
                tmpDirection.current = 1;
              }}
              gradientArray={[
                Types.COLORS.hexWhiteNeuBgGradient1,
                Types.COLORS.hexWhiteNeuBgGradient2,
              ]}
              isDisable={false}
              pressableView={true}
              innerStyle={{
                width: wp(70),
                height: wp(14),
                backgroundColor: Types.COLORS.hexWhiteNeuBg,
                alignItems: 'center',
                flexDirection: props.language == 1 ? 'row' : 'row-reverse',
              }}> */}
            <TouchableOpacity
              onPress={() => {
                hasUnsavedChanges = true;
                setDirection(1);
                tmpDirection.current = 1;
              }}
              style={[
                styles.btnContainer,
                {flexDirection: props.language ? 'row' : 'row-reverse'},
              ]}>
              <View
                style={[
                  styles.radioBtnWrapper,
                  {
                    alignItems: props.language ? 'flex-start' : 'flex-end',
                  },
                ]}>
                <Text
                  style={[
                    styles.timerTxt,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].left}
                </Text>
              </View>
              {direction == 1 ? (
                <IconI
                  name={'radio-button-on'}
                  size={wp(6)}
                  color={Types.COLORS.hexDarkBlue}
                />
              ) : (
                <IconI
                  name={'radio-button-off'}
                  size={wp(6)}
                  color={Types.COLORS.hexLightGrey}
                />
              )}
              {/* </NeuMorphButton> */}
            </TouchableOpacity>
            {/* <NeuMorphButton
              onPress={() => {
                hasUnsavedChanges = true;
                setDirection(0);
                tmpDirection.current = 0;
              }}
              gradientArray={[
                Types.COLORS.hexWhiteNeuBgGradient1,
                Types.COLORS.hexWhiteNeuBgGradient2,
              ]}
              isDisable={false}
              pressableView={true}
              innerStyle={{
                width: wp(70),
                height: wp(14),
                backgroundColor: Types.COLORS.hexWhiteNeuBg,
                alignItems: 'center',
                flexDirection: props.language == 1 ? 'row' : 'row-reverse',
              }}> */}
            <TouchableOpacity
              onPress={() => {
                hasUnsavedChanges = true;
                setDirection(0);
                tmpDirection.current = 0;
              }}
              style={[
                styles.btnContainer,
                {flexDirection: props.language ? 'row' : 'row-reverse'},
              ]}>
              <View
                style={[
                  styles.radioBtnWrapper,
                  {
                    alignItems: props.language ? 'flex-start' : 'flex-end',
                  },
                ]}>
                <Text
                  style={[
                    styles.timerTxt,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].right}
                </Text>
              </View>
              {direction == 0 ? (
                <IconI
                  name={'radio-button-on'}
                  size={wp(6)}
                  color={Types.COLORS.hexDarkBlue}
                />
              ) : (
                <IconI
                  name={'radio-button-off'}
                  size={wp(6)}
                  color={Types.COLORS.hexLightGrey}
                />
              )}
              {/* </NeuMorphButton> */}
            </TouchableOpacity>
          </View>
        </AnimatedButton>
        <ListButtons
          style={styles.animatedBtnStyle}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          hasTxt={true}
          selectedTxt={''}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'target'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].calibration}
          onbuttonclick={() => setCalibrationModal(true)}
        />
        {updateModal()}
        {calibration()}
      </ScrollView>
    );
  } else {
    return (
      <View style={styles.connectionErrWrapper}>
        <Text
          style={[
            styles.connectionErrTxt,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {Constants.TXTS[props.language].fetching}
        </Text>
        <ActivityIndicator
          size="large"
          style={{alignSelf: 'center'}}
          color={Types.COLORS.hexDarkBlue}
        />
      </View>
    );
  }
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, legacyUserId} = state.ProfileReducer;
  const {devicesArray} = state.DeviceReducer;

  return {
    theme,
    language,
    accessToken,
    refreshToken,
    legacyUserId,
    devicesArray,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(mapStateToProps, mapDispatchToProps)(SmartLockSettings);
const styles = StyleSheet.create({
  animatedBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  autoLockWrapper: {
    alignItems: 'center',
    height: wp(28),
    justifyContent: 'center',
    width: wp(78),
  },
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  calibrationStateWrapper: {
    alignItems: 'center',
    height: wp(55),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  calibrationTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  calibrationWrapper: {
    alignItems: 'center',
    height: wp(70),
    justifyContent: 'space-around',
    padding: wp(8),
    width: wp(90),
  },
  connectionErrTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
    paddingVertical: wp(5),
  },
  connectionErrWrapper: {
    alignItems: 'center',
    height: wp(50),
    justifyContent: 'center',
    width: wp(100),
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
  },
  directionContainer: {
    alignItems: 'center',
    height: wp(28),
    justifyContent: 'center',
    width: wp(78),
  },
  latchTimerWrapper: {
    alignItems: 'center',
    height: wp(28),
    justifyContent: 'center',
    width: wp(78),
  },
  modalBtnWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(14),
    justifyContent: 'space-around',
    width: wp(90),
    // backgroundColor: 'red'
  },
  modalStateTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  modalStateWrapper: {
    alignItems: 'center',
    height: wp(45),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  radioBtnWrapper: {
    width: '80%',
  },
  btnContainer: {
    width: wp(70),
    justifyContent: 'space-around',
    height: wp(14),
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    alignItems: 'center',
  },
  sliderNumberWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(7),
    justifyContent: 'space-between',
    width: wp(65),
  },
  sliderTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
  },
  timerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
});
