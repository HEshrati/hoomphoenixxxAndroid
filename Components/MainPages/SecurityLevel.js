import React, {useEffect, useRef, useState} from 'react';
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import {wp, hp} from '../Common/styles/CustomStyle';
import IconI from 'react-native-vector-icons/Ionicons';
import * as Types from '../utils/Types';
import {PhoenixMessageHandler} from '../utils/tools';
import {connect} from 'react-redux';
import {NeuMorphButton, Blur_Modal_New, Filter_Modal} from '../Common';
import Toast from 'react-native-toast-message';
import {
  GetSecurityLvl,
  GetTokenAPI,
  SetSecurityLvl,
  PingAPI,
} from '../utils/PhoenixServer';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import * as Constants from '../utils/Constants';
import IconF from 'react-native-vector-icons/Feather';
import {Utils} from '../utils/BleLayers/BleUtils';
import BleProtocol from '../utils/BleProtocol3.js';
import * as PhoenixBleTypes from '../utils/PhoenixTypes';
let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();
const SecurityLevel = props => {
  const defaultSecurityLvls = useRef();
  const [btnSelected, setBtnSelected] = useState();
  const [waiting, setWaiting] = useState(true);
  const [modalMsgState, setModalMsgState] = useState(0);
  const [conditionAccepted, setConditionAccepted] = useState(false);
  const [adminConditionModal, setAdminConditionModal] = useState(false);
  const [changeSecurityLvlModal, setChangeSecurityLvlModal] = useState(false);
  const conditionsDesc = useRef({desc1: '', desc2: ''});
  useEffect(() => {
    getLvls(null);
  }, []);
  const securityModal = () => {
    return (
      <Blur_Modal_New
        visible={changeSecurityLvlModal}
        onClcoseClick={() => {
          setChangeSecurityLvlModal(false);
        }}
        iconName={'security'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexLightGreen}
        content={
          modalMsgState == 0 ? (
            <View style={styles.securityLvlModalWrapper}>
              <Text
                style={[
                  styles.securityModalTxts,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].securityLvlLoading}
              </Text>
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center', paddingTop: wp(4)}}
                color={Types.COLORS.hexDarkBlue}
              />
            </View>
          ) : modalMsgState == 1 ? (
            <View style={styles.securityLvlModalWrapper}>
              <Text
                style={[
                  styles.securityModalTxts,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].securityLvlSuc}
              </Text>
            </View>
          ) : (
            <View style={styles.securityLvlModalWrapper}>
              <Text
                style={[
                  styles.securityModalTxts,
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
  const getLvls = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetSecurityLvl(token, props.route.params.deviceId)
      .then(response => {
        if (response.statusCode == '200') {
          // console.log(
          //   'response get security lvls:',
          //   JSON.stringify(response.data),
          // );
          defaultSecurityLvls.current = response.data.levels;
          let selectedLvl = defaultSecurityLvls.current.filter(
            item => item.selected === true,
          );
          // console.log('selected item after filter', selectedLvl);
          setBtnSelected(selectedLvl[0]);
          setWaiting(false);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getLvls(response.data.access_token);
              }
            })
            .catch(_ => {
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].somethingWrong,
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
      .catch(_ => {
        // console.log('err in qr match:', error);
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
  const setLvls = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    SetSecurityLvl(token, props.route.params.deviceId, btnSelected.level_id)
      .then(response => {
        if (response.statusCode == '200') {
          // console.log('response set security lvls:', response);
          setModalMsgState(1);
          setTimeout(() => {
            setChangeSecurityLvlModal(false);
            setModalMsgState(0);
            props.navigation.pop(1);
          }, 2000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getLvls(response.data.access_token);
              }
            })
            .catch(_ => {
              setModalMsgState(1);
              setTimeout(() => {
                setChangeSecurityLvlModal(false);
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
        } else {
          setModalMsgState(1);
          setTimeout(() => {
            setChangeSecurityLvlModal(false);
            setModalMsgState(0);
          }, 2000);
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
      .catch(_ => {
        // console.log('err in qr match:', error);
        setModalMsgState(1);
        setTimeout(() => {
          setChangeSecurityLvlModal(false);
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
  };

  const btnSelectedHandler = selectedItem => {
    // console.log('selected item:', selectedItem);
    let tmpArray = defaultSecurityLvls.current.map(obj => {
      if (obj.level_id != selectedItem.level_id) {
        return {
          ...obj,
          selected: false,
        };
      } else {
        return {
          ...obj,
          selected: true,
        };
      }
    });
    defaultSecurityLvls.current = tmpArray;
    setBtnSelected(selectedItem);
  };
  const conditionModal = () => {
    return (
      <Filter_Modal
        visible={adminConditionModal}
        onClcoseClick={() => {
          setAdminConditionModal(false);
        }}
        onOutsideClickHandler={() => {
          setAdminConditionModal(false);
        }}
        wrapperStyle={{height: wp(140)}}
        content={
          <View style={styles.conditionModalWrapper}>
            <View style={styles.closeIconWrapper}>
              <TouchableOpacity
                onPress={() => {
                  setAdminConditionModal(false);
                  setConditionAccepted(false);
                }}>
                <IconF
                  size={wp(6)}
                  color={Types.COLORS.hexRedBadge}
                  name={'x-circle'}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.conditionModalHeaderWrapper}>
              <Text
                style={[
                  styles.infoHeaderTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {props.language ? btnSelected.title.en : btnSelected.title.fa}
              </Text>
            </View>
            <View
              style={[
                styles.conditionModalDescWrapper1,
                {alignItems: props.language ? 'flex-start' : 'flex-end'},
              ]}>
              <Text
                style={[
                  styles.infoDescTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    textAlign: props.language ? 'left' : 'right',
                  },
                ]}>
                {conditionsDesc.current.desc1}
              </Text>
            </View>
            <View
              style={[
                styles.conditionModalDescWrapper2,
                {alignItems: props.language ? 'flex-start' : 'flex-end'},
              ]}>
              <Text
                style={[
                  styles.infoDescTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    textAlign: props.language ? 'left' : 'right',
                  },
                ]}>
                {conditionsDesc.current.desc2}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleAcceptCondition}
              activeOpacity={1}
              style={[
                styles.acceptConditionBtn,
                {flexDirection: props.language ? 'row' : 'row-reverse'},
              ]}>
              <Text
                style={[
                  styles.infoDescTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    textAlign: props.language ? 'left' : 'right',
                  },
                ]}>
                {Constants.TXTS[props.language].acceptConditions}
              </Text>
              {conditionAccepted ? (
                <IconF
                  name={'check-square'}
                  size={wp(7)}
                  color={Types.COLORS.hexDarkGreen}
                />
              ) : (
                <IconF
                  name={'square'}
                  size={wp(7)}
                  color={Types.COLORS.hexDarkGreen}
                />
              )}
            </TouchableOpacity>
            <NeuMorphButton
              loading={!conditionAccepted}
              loadingStyle={styles.loadingStyle}
              innerStyle={styles.confirmBtnStyle}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              onPress={startSetSecurityLvl}
              text={Constants.TXTS[props.language].continueTxt}
              text2={''}
              customTxtStyle={{
                // color: Types.COLORS.black,
                size: wp(4),
                x: wp(27),
                y: wp(5),
              }}
              itemSelected={true}
              // textstyle={{
              //   fontSize: wp(4),
              //   color: Types.COLORS.hexWhite2,
              //   fontFamily: Types.FONTS[props.language],
              // }}
              // buttonText={Constants.TXTS[props.language].continueTxt}
            />
          </View>
        }
      />
    );
  };
  const handleAcceptCondition = () => {
    setConditionAccepted(true);
  };
  const startSetSecurityLvl = () => {
    setAdminConditionModal(false);
    setConditionAccepted(false);
    setChangeSecurityLvlModal(true);
    PingAPI()
      .then(res => {
        changeSecurityLvlOnDevice();
      })
      .catch(_ => {
        setChangeSecurityLvlModal(false);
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
  const continueHandler = () => {
    // console.log('btn selected:', btnSelected);
    if (btnSelected.level_id === 0) {
      conditionsDesc.current = {
        ...conditionsDesc.current,
        desc1: Constants.TXTS[props.language].securityLvloneConditionDesc1,
        desc2: Constants.TXTS[props.language].securityLvloneConditionDesc2,
      };
      setAdminConditionModal(true);
    } else if (btnSelected.level_id === 1) {
      conditionsDesc.current = {
        ...conditionsDesc.current,
        desc1: Constants.TXTS[props.language].securityLvltwoConditionDesc1,
        desc2: '',
      };
      setAdminConditionModal(true);
    } else {
      conditionsDesc.current = {
        ...conditionsDesc.current,
        desc1: Constants.TXTS[props.language].securityLvlthreeConditionDesc1,
        desc2: Constants.TXTS[props.language].securityLvlthreeConditionDesc2,
      };
      setAdminConditionModal(true);
    }
  };
  const changeSecurityLvlOnDevice = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let peripheral = props.devicesArray[idx].peripheral;
    let sharedKey = props.devicesArray[idx].sharedKey;
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      PhoenixBleTypes.COMMAND_ID.CHANGE_SECURITY_LEVEL,
      2,
    );
    let extraPayload = new Uint8Array([btnSelected.level_id]);
    // console.log('peripheral: ', peripheral);
    // console.log('sharedKey: ', sharedKey);
    // console.log('payload: ', payload);
    // console.log('extraPayload: ', extraPayload);
    bleProtocol
      .phoenixDoTheJob(
        peripheral,
        sharedKey,
        PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
        props.legacyUserId,
        PhoenixBleTypes.COMMAND_ID.REQUESTDATA,
        payload,
        extraPayload,
        PhoenixBleTypes.PROCEDURE_ID.NONE,
        null,
        null,
      )
      .then(res => {
        // console.log('phoenix change security lvl success:', res);
        bleProtocol.disconnect();
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              setLvls();
            } else {
              setModalMsgState(2);
              setTimeout(() => {
                setChangeSecurityLvlModal(false);
                setModalMsgState(0);
                Toast.show({
                  type: messageObj.type,
                  text1: messageObj.message,
                  props: {
                    rtl: !props.language ? true : false,
                    font: props.language,
                  },
                });
              }, 2000);
            }
          })
          .catch(error => {
            setModalMsgState(2);
            setTimeout(() => {
              setChangeSecurityLvlModal(false);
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
      })
      .catch(error => {
        // console.log('phoenix change security lvl failed:', error);
        bleProtocol.disconnect();
        setModalMsgState(2);
        setTimeout(() => {
          setChangeSecurityLvlModal(false);
          setModalMsgState(0);
        }, 2000);
      });
  };
  if (waiting) {
    return (
      <View style={styles.waitingContainer}>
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
  } else {
    return (
      <View style={styles.container}>
        <View
          style={[
            styles.txtWrapper,
            {justifyContent: !props.language ? 'flex-end' : 'flex-start'},
          ]}>
          <Text
            style={[
              styles.headerTxtStyle,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].securityLvlDesc}
          </Text>
        </View>
        <ScrollView>
          <View style={styles.radioBtnWrapper}>
            {defaultSecurityLvls.current.map(item => {
              const isBtnSelected = item.selected;
              return (
                // <NeuMorphButton
                //   key={item.level_id}
                //   onPress={() => btnSelectedHandler(item)}
                //   gradientArray={[
                //     Types.COLORS.hexWhiteNeuBgGradient1,
                //     Types.COLORS.hexWhiteNeuBgGradient2,
                //   ]}
                //   isDisable={false}
                //   pressableView={true}
                //   innerStyle={{
                //     width: wp(85),
                //     height: wp(23),
                //     backgroundColor: Types.COLORS.hexWhiteNeuBg,
                //     alignItems: 'center',
                //     flexDirection: props.language ? 'row' : 'row-reverse',
                //   }}>
                <TouchableOpacity
                  style={[
                    styles.btnContainer,
                    {flexDirection: props.language ? 'row' : 'row-reverse'},
                  ]}
                  key={item.level_id}
                  onPress={() => btnSelectedHandler(item)}>
                  <View
                    style={[
                      styles.timeSelectionTxtWr5apper,
                      {
                        alignItems: props.language ? 'flex-start' : 'flex-end',
                      },
                    ]}>
                    <Text
                      style={[
                        styles.radioBtnTxt,
                        {fontFamily: Types.FONTS[props.language]},
                      ]}>
                      {props.language == 0 ? item.title.fa : item.title.en}
                    </Text>
                    <Text
                      style={[
                        styles.radioDescBtnTxt,
                        {fontFamily: Types.FONTS[props.language]},
                      ]}>
                      {props.language == 0
                        ? item.description.fa
                        : item.description.en}
                    </Text>
                  </View>
                  {isBtnSelected ? (
                    <IconI
                      name={'radio-button-on'}
                      size={wp(7)}
                      color={Types.COLORS.hexDarkGreen}
                    />
                  ) : (
                    <IconI
                      name={'radio-button-off'}
                      size={wp(7)}
                      color={Types.COLORS.hexDarkGreen}
                    />
                  )}
                </TouchableOpacity>
                // </NeuMorphButton>
              );
            })}
          </View>
          <NeuMorphButton
            innerStyle={styles.btnStyle}
            gradientArray={[
              Types.COLORS.hexLightGreenGradient3,
              Types.COLORS.hexLightGreenGradient4,
            ]}
            onPress={continueHandler}
            text={Constants.TXTS[props.language].continueTxt}
            text2={''}
            customTxtStyle={{
              // color: Types.COLORS.black,
              size: wp(4),
              x: wp(30),
              y: wp(6),
            }}
            itemSelected={true}
            // textstyle={{
            //   fontSize: wp(4),
            //   color: Types.COLORS.hexWhite2,
            //   fontFamily: Types.FONTS[props.language],
            // }}
            // buttonText={Constants.TXTS[props.language].continueTxt}
          />
        </ScrollView>
        {securityModal()}
        {conditionModal()}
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
    devicesArray,
    legacyUserId,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(mapStateToProps, mapDispatchToProps)(SecurityLevel);
const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  connectionErrTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
    paddingVertical: wp(5),
  },
  container: {
    // alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    // justifyContent: 'center',
  },
  headerTxtStyle: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  radioBtnTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.6),
  },
  radioDescBtnTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
  radioBtnWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    height: wp(110),
    justifyContent: 'center',
    marginHorizontal: wp(3),
    width: wp(100),
    // backgroundColor: 'red',
    // paddingVertical: wp(4),
  },
  btnContainer: {
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(21),
    width: wp(85),
    borderRadius: wp(3),
    elevation: wp(1),
    marginBottom: wp(3),
  },
  scrollStyle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityLvlModalWrapper: {
    alignItems: 'center',
    height: wp(55),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  securityModalTxts: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  timeSelectionTxtWr5apper: {
    width: '80%',
  },
  txtWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    // backgroundColor: 'red',
    flexDirection: 'row',
    height: hp(15),
    width: wp(85),
  },
  waitingContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
  },
  conditionModalWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: wp(3),
    // backgroundColor: 'red',
  },
  closeIconWrapper: {
    alignItems: 'flex-start',
    height: '6%',
    justifyContent: 'center',
    width: '95%',
    // backgroundColor: 'blue',
  },
  conditionModalHeaderWrapper: {
    alignItems: 'center',
    height: '7%',
    justifyContent: 'center',
    width: '95%',
    // backgroundColor: 'blue'
  },
  loadingStyle: {
    color: Types.COLORS.hexWhite2,
    mx: wp(33),
    ox: wp(37),
    r1: 30,
    r2: 80,
    x: wp(41),
    y: wp(7.5),
  },
  infoHeaderTxt: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  conditionModalDescWrapper1: {
    alignItems: 'center',
    height: '39%',
    justifyContent: 'flex-start',
    width: '85%',
    // backgroundColor: 'red',
  },
  conditionModalDescWrapper2: {
    alignItems: 'center',
    height: '27%',
    justifyContent: 'flex-start',
    width: '85%',
    // backgroundColor: 'blue',
  },
  infoDescTxt: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  acceptConditionBtn: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '10%',
    justifyContent: 'space-around',
    width: '80%',
    // backgroundColor: 'blue',
  },
  confirmBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(15),
    width: wp(75),
  },
});
