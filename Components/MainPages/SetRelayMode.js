import React, {useRef, useState, useEffect} from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import Toast from 'react-native-toast-message';
import {Switch} from '../Common/Switch/Switch';
import * as Types from '../utils/Types';
import {usefulStuffChecker, PhoenixMessageHandler} from '../utils/tools';
import {connect} from 'react-redux';
import {CommonActions} from '@react-navigation/native';
import {addActionGroup} from '../Redux/Actions/ActionGroupActions';
import * as Constants from '../utils/Constants';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {AddActionGroup, GetTokenAPI, PingAPI} from '../utils/PhoenixServer';
import BleProtocol from '../utils/BleProtocol3.js';
import {
  CubeSlider,
  NeuMorphButton,
  Blur_Modal_New,
  Input,
  RelayButtons,
} from '../Common';
// import Slider from '@react-native-community/slider';
import {Utils} from '../utils/BleLayers/BleUtils';
import * as BlueTypes from '../utils/PhoenixTypes';
let enableBLE = new usefulStuffChecker();
let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();
const SetRelayMode = props => {
  // console.log('set relay mode props:', props.route.params);
  const [timerModal, openTimerModal] = useState(false);
  const totalKeys = useRef(0);
  const [customUI, setCustomUI] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [actionGrpName, setActionGrpName] = useState('');
  const [congratulationContent, setCongratulationContent] = useState(0);
  const localId = useRef(0);
  const [btnArr, setBtnArr] = useState(
    props.route.params.modelId == 0
      ? [
          {
            id: 0,
            title: Constants.TXTS[props.language].setRelayA,
            relayState: false,
            timer: Constants.TXTS[props.language].relayTimer[0],
          },
        ]
      : [
          {
            id: 0,
            title: Constants.TXTS[props.language].setRelayA,
            relayState: false,
            timer: Constants.TXTS[props.language].relayTimer[0],
          },
          {
            id: 1,
            title: Constants.TXTS[props.language].setRelayB,
            relayState: false,
            timer: Constants.TXTS[props.language].relayTimer[0],
          },
          {
            id: 2,
            title: Constants.TXTS[props.language].setRelayC,
            relayState: false,
            timer: Constants.TXTS[props.language].relayTimer[0],
          },
        ],
  );
  const [customValue, setCustomValue] = useState(0);
  const selectedItem = useRef(0);
  const firstRelayTimer = useRef(null);
  const secondRelayTimer = useRef(null);
  const thirdRelayTimer = useRef(null);

  const firstRelayType = useRef(null);
  const secondRelayType = useRef(null);
  const thirdRelayType = useRef(null);
  const deviceActionGrps = useRef([]);
  const serverActionGrps = useRef([]);

  const setRelays = value => {
    let temp_state = [...btnArr];
    let temp_element = {...temp_state[selectedItem.current]};
    if (value != 0) {
      temp_element.timer = `${value} ${
        value == 2
          ? Constants.TXTS[props.language].seconds
          : Constants.TXTS[props.language].second
      }`;
    } else {
      temp_element.timer = Constants.TXTS[
        props.language
      ].relayTimer[3].substring(
        0,
        Constants.TXTS[props.language].relayTimer[3].indexOf(' '),
      );
    }
    temp_state[selectedItem.current] = temp_element;
    if (selectedItem.current == 0) {
      firstRelayType.current = value == 0 ? 1 : 0;
      firstRelayTimer.current =
        props.route.params.protocolType == 3
          ? value & 0xff
          : Types.RELAY_TYPE_A[value];
    } else if (selectedItem.current == 1) {
      secondRelayType.current = value == 0 ? 1 : 0;
      secondRelayTimer.current =
        props.route.params.protocolType == 3
          ? value & 0xff
          : Types.RELAY_TYPE_B[value];
    } else if (selectedItem.current == 2) {
      thirdRelayType.current = value == 0 ? 1 : 0;
      thirdRelayTimer.current =
        props.route.params.protocolType == 3
          ? value & 0xff
          : Types.RELAY_TYPE_C[value];
    }
    setBtnArr(temp_state);
    openTimerModal(false);
    setCustomValue(0);
  };

  const setTimerModal = () => {
    return (
      <Blur_Modal_New
        visible={timerModal}
        onClcoseClick={() => {
          openTimerModal(false);
        }}
        iconName={'timer-cog-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          !customUI ? (
            <View style={styles.timeModalHeader}>
              <Text
                style={[
                  styles.timerModalTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].relayModalTxt}
              </Text>
              <View style={[styles.modalTouchWrapper]}>
                <TouchableOpacity
                  onPress={() => {
                    setRelays(1);
                  }}
                  style={[styles.modalTouch]}>
                  <Text
                    style={[
                      styles.modalTxtStyle,
                      {
                        fontFamily: Types.FONTS[props.language],
                      },
                    ]}>
                    {Constants.TXTS[props.language].relayTimer[1]}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setRelays(2);
                  }}
                  style={styles.modalTouch}>
                  <Text
                    style={[
                      styles.modalTxtStyle,
                      {
                        fontFamily: Types.FONTS[props.language],
                      },
                    ]}>
                    {Constants.TXTS[props.language].relayTimer[2]}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setRelays(0)}
                  style={styles.modalTouch}>
                  <Text
                    style={[
                      styles.modalTxtStyle,
                      {
                        fontFamily: Types.FONTS[props.language],
                      },
                    ]}>
                    {Constants.TXTS[props.language].relayTimer[3]}
                  </Text>
                </TouchableOpacity>
                {props.route.params.protocolType == 3 ? (
                  <TouchableOpacity
                    onPress={() => showCustomUI(true)}
                    style={styles.modalTouch}>
                    <Text
                      style={[
                        styles.modalTxtStyle,
                        {
                          fontFamily: Types.FONTS[props.language],
                        },
                      ]}>
                      {Constants.TXTS[props.language].relayTimer[4]}
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          ) : (
            <View style={styles.timeModalHeader}>
              <Text
                style={[
                  styles.timerModalTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].relayModalTxt}
              </Text>
              <View style={[styles.modalTouchWrapper]}>
                <Text
                  style={[
                    styles.timerModalTxtHeader,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {`${customValue} ${Constants.TXTS[props.language].second}`}
                </Text>
                <CubeSlider
                  gradient
                  step={1}
                  style={{marginVertical: wp(2)}}
                  minValue={1}
                  maxValue={120}
                  gradientArray={[
                    Types.COLORS.hexLightGreenGradient4,
                    Types.COLORS.hexLightGreenGradient3,
                  ]}
                  onValueChange={value => {
                    setCustomValue(value);
                  }}
                  value={customValue}
                />
                <NeuMorphButton
                  innerStyle={styles.btnStyle}
                  gradientArray={[
                    Types.COLORS.hexLightGreenGradient3,
                    Types.COLORS.hexLightGreenGradient4,
                  ]}
                  text={Constants.TXTS[props.language].confirm}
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
                  //   color: Types.COLORS.hexWhiteNeuBg,
                  //   fontFamily: Types.FONTS[props.language],
                  // }}
                  // buttonText={Constants.TXTS[props.language].confirm}
                  onPress={() => {
                    showCustomUI(false);
                    setRelays(customValue);
                  }}
                />
              </View>
            </View>
          )
        }
      />
    );
  };
  const showCustomUI = value => {
    setCustomUI(value);
  };
  const createRelayObj = () => {
    if (
      firstRelayTimer.current != null ||
      secondRelayTimer.current != null ||
      thirdRelayTimer.current != null
    ) {
      PingAPI()
        .then(res => {
          let actionGrpForDevice = [];
          let actionGrpForServer = [];
          if (firstRelayTimer.current != null) {
            // console.log('miay inja?');
            if (props.route.params.protocolType == 3) {
              actionGrpForServer.push({
                action_type_id: firstRelayType.current,
                action_cmd_index_byte: 1,
                action_cmd_time_byte: firstRelayTimer.current,
              });
              actionGrpForDevice.push(
                firstRelayType.current,
                1,
                firstRelayTimer.current,
              );
            } else {
              actionGrpForServer.push({
                action_type_id: 8,
                action_cmd_index_byte: firstRelayTimer.current,
                action_cmd_time_byte: 1,
              });
            }
          }
          if (secondRelayTimer.current != null) {
            if (props.route.params.protocolType == 3) {
              actionGrpForServer.push({
                action_type_id: secondRelayType.current,
                action_cmd_index_byte: 2,
                action_cmd_time_byte: secondRelayTimer.current,
              });
              actionGrpForDevice.push(
                secondRelayType.current,
                2,
                secondRelayTimer.current,
              );
            } else {
              actionGrpForServer.push({
                action_type_id: 8,
                action_cmd_index_byte: secondRelayTimer.current,
                action_cmd_time_byte: 1,
              });
            }
          }
          if (thirdRelayTimer.current != null) {
            if (props.route.params.protocolType == 3) {
              actionGrpForServer.push({
                action_type_id: thirdRelayType.current,
                action_cmd_index_byte: 3,
                action_cmd_time_byte: thirdRelayTimer.current,
              });
              actionGrpForDevice.push(
                thirdRelayType.current,
                3,
                thirdRelayTimer.current,
              );
            } else {
              actionGrpForServer.push({
                action_type_id: 8,
                action_cmd_index_byte: thirdRelayTimer.current,
                action_cmd_time_byte: 1,
              });
            }
          }
          // console.log('actionGrpForDevice:', actionGrpForDevice);
          // console.log('actionGrpForServer:', actionGrpForServer);
          deviceActionGrps.current = actionGrpForDevice;
          serverActionGrps.current = actionGrpForServer;
          addActionGroupOnDevice();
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
    } else {
      setBtnLoading(false);
      Toast.show({
        type: 'HoomInfo',
        text1: Constants.TXTS[props.language].turnSwitchOn,
        props: {
          rtl: props.language == 0 ? true : false,
          font: props.language,
        },
      });
    }
  };
  const phoenixMsgHandler = txt => {
    setBtnLoading(false);
    Toast.show({
      type: 'HoomError',
      text1: txt,
      props: {
        rtl: props.language == 0 ? true : false,
        font: props.language,
      },
    });
  };
  const addActionGroupOnDevice = () => {
    setBtnLoading(true);
    if (props.route.params.protocolType == 3) {
      enableBLE.checkBluetoothState(blueState => {
        // console.log('BLE state:', blueState);
        if (!blueState) {
          setBtnLoading(false);
          Toast.show({
            type: 'HoomInfo',
            text1: Constants.ERRORS[props.language].turnOnBlue,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        } else {
          let authId = props.legacyUserId;
          // console.log('auth id:', authId);
          let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
            BlueTypes.COMMAND_ID.ADDACTIONGROUP,
            2,
          );
          // console.log('payload:', payload);
          // console.log('props.devicesArray:', props.devicesArray);
          const idx = props.devicesArray
            .map(item => item.deviceId)
            .indexOf(props.route.params.deviceId);
          // console.log('index', idx);
          // console.log('redux item', props.devicesArray[idx]);
          // console.log('devices array:', props.devicesArray);
          // console.log('shared key:', props.devicesArray[idx].sharedKey);
          let extraPayload = new Uint8Array([0, ...deviceActionGrps.current]);
          bleProtocol
            .phoenixDoTheJob(
              props.devicesArray[idx].peripheral,
              props.devicesArray[idx].sharedKey,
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
              // console.log('response add relay phoenix:', res);
              bleProtocol.disconnect(() => {
                // console.log('disconnected!');
              });
              MessageHandler.MessageCreator(res.status, props.language)
                .then(messageObj => {
                  if (messageObj.status) {
                    localId.current = res.localId;
                    setBtnLoading(false);
                    setCreateLoading(true);
                  } else {
                    setBtnLoading(false);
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
                  setBtnLoading(false);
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
              //   // console.log('add action group success:', res);
              //   localId.current = res.localId;
              //   setBtnLoading(false);
              //   setCreateLoading(true);
              // } else if (
              //   BlueTypes.STATUS_CODE.INVALID_SHARED_KEY == res.status
              // ) {
              //   phoenixMsgHandler(
              //     Constants.ERRORS[props.language]
              //       .invalidSharedKeyAfterAddDevice,
              //   );
              // } else if (res.status == BlueTypes.STATUS_CODE.NO_SPACE) {
              //   phoenixMsgHandler(Constants.ERRORS[props.language].noSpace);
              // } else {
              //   phoenixMsgHandler(
              //     Constants.ERRORS[props.language].somethingWrong,
              //   );
              // }
              // addActionGroupOnServer(null, 0);
            })
            .catch(error => {
              // console.log('add action group failed:', error);
              bleProtocol.disconnect(() => {
                // console.log('disconnected!');
              });
              phoenixMsgHandler(
                Constants.ERRORS[props.language].resetFactoryTimeout,
              );
            });
        }
      });
    } else {
      // console.log('oomadi baraye legacy');
      setBtnLoading(false);
      setCreateLoading(true);
      // addActionGroupOnServer(null, 0);
    }
  };
  const addActionGroupOnServer = (newAccessToken, iterate) => {
    let arrLen = serverActionGrps.current.length;
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    if (iterate < arrLen) {
      // let tmpArr = [];
      // for (let i in props.route.params.actionGrpForServer[iterate]) {
      //   console.log('i:', props.route.params.actionGrpForServer[iterate][i]);
      //   tmpArr.push(props.route.params.actionGrpForServer[iterate][i]);
      //   // tmpArr.push({
      //   //   action_type_id: 0,
      //   //   action_cmd_index_byte: props.route.params.array[iterate][i],
      //   // });
      // }
      AddActionGroup(
        token,
        props.route.params.deviceId,
        props.route.params.zoneId,
        actionGrpName,
        props.publicKey,
        localId.current,
        totalKeys.current - 1,
        serverActionGrps.current,
      )
        .then(response => {
          // console.log('response add action group:', response);
          if (response.statusCode == '200') {
            // addActionGroup(null, iterate + 1);
            // console.log('action group:', response.data.actions);
            let createdActions = [];
            for (let i of response.data.actions) {
              createdActions.push({
                actionType: i.action_type_id,
                actionTimer: i.action_cmd_time_byte,
                actionCommandIdx: i.action_cmd_index_byte,
                actionImgActive: i.custom_icon.icon_image,
              });
            }
            // console.log('redux actions:', createdActions);
            let actionGrpObj = {
              actionGroupId: response.data.action_group_id,
              actionGroupName: response.data.action_group_name,
              zoneId: props.route.params.zoneId,
              deviceId: props.route.params.deviceId,
              actions: createdActions,
              localId: response.data.local_id,
              UITypeId: totalKeys.current - 1,
              inviteToken: '',
              nonce: '',
              ownerId: '',
              isAuth: true,
              sessionEnable: true,
              isLimited: false,
              remainingTime: {},
              protocolType: props.route.params.protocolType,
              timezoneOffset: 0,
              remoteAccess: true,
              triggerActionOption: 0,
              updatable: false,
              paymentStatusId: 1,
            };
            props.addActionGroup(actionGrpObj);
            let timer = setTimeout(() => {
              clearTimeout(timer);
              setCongratulationContent(2);
            }, 1000);
          } else if (response.statusCode == '401') {
            GetTokenAPI(props.refreshToken)
              .then(response => {
                // console.log('response in get token', response);
                // loadingModuleRef.current.makeInvisible();
                if (response.statusCode == '200') {
                  props.updateAccessToken(response.data.access_token);
                  addActionGroup(response.data.access_token, 0);
                }
              })
              .catch(error => {
                // console.log('err in get token', err);
                setCongratulationContent(0);
                setCreateLoading(false);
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
            setCongratulationContent(0);
            setCreateLoading(false);
          }
        })
        .catch(error => {
          // console.log('err in qr match:', error);
          setCongratulationContent(0);
          setCreateLoading(false);
        });
    } else {
      setCongratulationContent(0);
      setCreateLoading(false);
    }
  };
  useEffect(() => {
    let timer;
    if (congratulationContent == 2) {
      timer = setTimeout(() => {
        goToHome();
      }, 3000);
    }
    return () => {
      clearTimeout(timer);
    };
  }, [congratulationContent]);
  const createActionGroupLoading = () => {
    return (
      <Blur_Modal_New
        visible={createLoading}
        onClcoseClick={() => {
          setCreateLoading(false);
        }}
        onOutsideClickHandler={() => {
          setCreateLoading(false);
        }}
        iconName={
          congratulationContent == 0
            ? 'rename-box'
            : congratulationContent == 1
            ? 'timer-sand'
            : 'check-bold'
        }
        iconSize={wp(9)}
        iconColor={
          congratulationContent == 2
            ? Types.COLORS.hexLightGreen
            : Types.COLORS.hexDarkBlue
        }
        // innerCircleStyle={
        //   !congratulationContent
        //     ? Types.COLORS.hexDarkBlue
        //     : Types.COLORS.hexLightGreen
        // }
        content={
          congratulationContent == 0 ? (
            <View style={styles.activationModal}>
              <View style={styles.activationContainer}>
                <View style={styles.activationTopWrapper}>
                  <Text
                    style={[
                      styles.headerTxt,
                      {
                        fontFamily: Types.FONTS[props.language],
                      },
                    ]}>
                    {Constants.TXTS[props.language].setNameForActionGrp}
                  </Text>
                  <Input
                    autoComplete={'name-family'}
                    rtl={props.language == 0 ? true : false}
                    canvaStyle={{width: wp(65), height: wp(18)}}
                    style={{
                      // alignSelf: 'center',
                      width: wp(65),
                      // marginBottom: wp(5),
                      height: wp(18),
                    }}
                    gradientArray={[
                      Types.COLORS.hexWhiteNeuBgGradient1,
                      Types.COLORS.hexWhiteNeuBgGradient2,
                    ]}
                    textInputStyle={{fontSize: wp(3.5)}}
                    editableInput={true}
                    txtFocus={true}
                    placeholderTextColor={Types.COLORS.hexLightGrey}
                    placeholder={Constants.TXTS[props.language].home}
                    keyboardType={'default'}
                    font={Types.FONTS[props.language]}
                    returnKeyType="done"
                    selectionColor={Types.COLORS.hexDarkBlue}
                    onChangeText={name => {
                      setActionGrpName(name);
                    }}
                    value={actionGrpName}
                  />
                </View>
                <View style={styles.tabFotter}>
                  <NeuMorphButton
                    gradientArray={[
                      Types.COLORS.hexLightGreenGradient3,
                      Types.COLORS.hexLightGreenGradient4,
                    ]}
                    innerStyle={{
                      width: wp(38),
                      height: wp(16),
                      // marginBottom: wp(3),
                      // alignSelf: 'center',
                      backgroundColor: Types.COLORS.hexWhite,
                    }}
                    onPress={() => {
                      if (actionGrpName) {
                        confirmHandler();
                      }
                    }}
                    text={Constants.TXTS[props.language].confirm}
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
                    //   paddingBottom: wp(2),
                    //   fontFamily: Types.FONTS[props.language],
                    // }}
                    // buttonText={Constants.TXTS[props.language].confirm}
                  />
                </View>
              </View>
            </View>
          ) : congratulationContent == 1 ? (
            <View style={styles.contentWrapper}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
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
            <View style={styles.contentWrapper}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {
                    color: Types.COLORS.hexLightGreen,
                    fontFamily: Types.FONTS[props.language],
                  },
                ]}>
                {Constants.TXTS[props.language].keyAdded}
              </Text>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {
                    color: Types.COLORS.hexLightGreen,
                    fontFamily: Types.FONTS[props.language],
                  },
                ]}>
                {Constants.TXTS[props.language].actionGrpAdded}
              </Text>
            </View>
          )
        }
      />
    );
  };
  const confirmHandler = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    if (!props.devicesArray[idx].sharedKey) {
      setCreateLoading(false);
      setCongratulationContent(0);
      Toast.show({
        type: 'HoomError',
        text1: Constants.ERRORS[props.language].invalidSharedKey,
        props: {
          rtl: props.language == 0 ? true : false,
          font: props.language,
        },
      });
      setTimeout(() => {
        props.navigation.pop(1);
      }, 2000);
    } else {
      setCongratulationContent(1);
      addActionGroupOnServer(null, 0);
    }
  };
  const goToHome = () => {
    props.navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{name: 'Main'}],
      }),
    );
    setCreateLoading(false);
    setCongratulationContent(0);
    props.navigation.navigate('Main');
  };
  return (
    <View style={styles.container}>
      <View style={styles.headerTextWrapper}>
        <Text
          style={[
            styles.headerText,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {props.route.params.modelId == 0
            ? Constants.TXTS[props.language].setOneRelayMode
            : Constants.TXTS[props.language].setRelayMode}
        </Text>
      </View>
      <View style={styles.listStyle}>
        <FlatList
          showsVerticalScrollIndicator={false}
          data={btnArr}
          renderItem={({item}) => (
            <View
              style={[
                styles.relayContainer,
                // {
                //   backgroundColor: item.relayState
                //     ? '#fff'
                //     : Types.COLORS.hexSuperLightGray,
                // },
              ]}>
              <RelayButtons
                gradientArray={[
                  Types.COLORS.hexWhiteNeuBgGradient2,
                  Types.COLORS.hexWhiteNeuBgGradient1,
                ]}
                isDisable={false}
                pressableView={false}
                innerStyle={styles.wrapperBtnStyle}
              />
              <View style={[styles.relayTextWrapper]}>
                <Text
                  style={[
                    styles.relayTextStyle,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {item.title}
                </Text>
                <Switch
                  isOn={item.relayState}
                  reverse={false}
                  onSwitchClick={() => {
                    // console.log('switch', value, item.id);
                    let temp_state = [...btnArr];
                    let temp_element = {...temp_state[item.id]};
                    temp_element.relayState = !temp_element.relayState;
                    if (!temp_element.relayState) {
                      totalKeys.current -= 1;
                      temp_element.timer =
                        Constants.TXTS[props.language].relayTimer[0];
                      if (item.id == 0) {
                        firstRelayTimer.current = Types.RELAY_TYPE_A[3];
                      } else if (item.id == 1) {
                        secondRelayTimer.current = Types.RELAY_TYPE_B[3];
                      } else if (item.id == 2) {
                        thirdRelayTimer.current = Types.RELAY_TYPE_C[3];
                      }
                    } else {
                      totalKeys.current += 1;
                      selectedItem.current = item.id;
                      openTimerModal(true);
                    }
                    temp_state[item.id] = temp_element;
                    setBtnArr(temp_state);
                  }}
                  size="large"
                />
              </View>
              <View
                style={[
                  styles.changeTimerWrapper,
                  {flexDirection: props.language == 0 ? 'row-reverse' : 'row'},
                ]}>
                <Text
                  style={[
                    styles.performanceTxtStyle,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].performanceTime}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.btnStateStyle,
                    {
                      backgroundColor: item.relayState
                        ? Types.COLORS.hexDarkGreen
                        : Types.COLORS.hexWhiteNeuBg,
                    },
                  ]}
                  // gradientArray={
                  //   item.relayState
                  //     ? [
                  //         Types.COLORS.hexLightGreenGradient3,
                  //         Types.COLORS.hexLightGreenGradient4,
                  //       ]
                  //     : [
                  //         Types.COLORS.hexWhiteNeuBgGradient1,
                  //         Types.COLORS.hexWhiteNeuBgGradient2,
                  //       ]
                  // }
                  // textstyle={{
                  //   fontSize: wp(4),
                  //   color: item.relayState
                  //     ? Types.COLORS.hexWhite2
                  //     : Types.COLORS.hexDarkBlue,
                  //   fontFamily: Types.FONTS[props.language],
                  // }}
                  // buttonText={item.timer}
                  // text={item.timer}
                  // text2={''}
                  // customTxtStyle={{
                  //   size: wp(4),
                  //   x: wp(7),
                  //   y: wp(4.5),
                  // }}
                  // itemSelected={item.relayState}
                  onPress={() => {
                    if (item.relayState) {
                      selectedItem.current = item.id;
                      openTimerModal(true);
                    } else {
                      Toast.show({
                        type: 'HoomInfo',
                        text1: Constants.TXTS[props.language].turnSwitchOn,
                        props: {
                          rtl: props.language == 0 ? true : false,
                          font: props.language,
                        },
                      });
                    }
                  }}>
                  <Text
                    style={[
                      styles.timerContainerTxt,
                      {
                        color: item.relayState
                          ? Types.COLORS.hexWhite2
                          : Types.COLORS.hexDarkBlue,
                      },
                    ]}>
                    {item.timer}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          keyExtractor={item => item.id}
        />
      </View>
      <NeuMorphButton
        innerStyle={styles.confirmBtnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        text={Constants.TXTS[props.language].confirm}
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
        // buttonText={Constants.TXTS[props.language].confirm}
        loadingStyle={styles.loadingStyle}
        loading={btnLoading}
        onPress={createRelayObj}
      />
      {setTimerModal()}
      {createActionGroupLoading()}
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
    legacyUserId,
    devicesArray,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
  addActionGroup,
};
export default connect(mapStateToProps, mapDispatchToProps)(SetRelayMode);
const styles = StyleSheet.create({
  activationContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    borderWidth: 1,
    elevation: wp(1.5),
    height: '80%',
    justifyContent: 'space-between',
    overflow: 'hidden',
    width: '80%',
    // backgroundColor: 'red',
  },
  activationModal: {
    alignItems: 'center',
    height: wp(90),
    justifyContent: 'center',
    paddingVertical: wp(5),
    width: wp(90),
  },
  activationTopWrapper: {
    alignItems: 'center',
    height: '70%',
    justifyContent: 'space-around',
    width: '100%',
  },
  btnStateStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    // alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    elevation: wp(1),
    height: wp(12),
    width: wp(30),
  },
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(75),
  },
  changeTimerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '50%',
    justifyContent: 'space-around',
    width: '90%',
  },
  confirmBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'flex-start',
    // alignItems: 'center',
  },
  contentWrapper: {
    alignItems: 'center',
    height: wp(45),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  headerText: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(4),
    textAlign: 'center',
  },
  headerTextWrapper: {
    alignItems: 'center',
    flex: 0.15,
    justifyContent: 'center',
    paddingHorizontal: 10,
    // backgroundColor: 'transparent',
  },
  headerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.7),
    textAlign: 'center',
  },
  listStyle: {
    flex: 0.8,
    marginVertical: wp(8),
    // marginHorizontal: wp(8),
    // backgroundColor: 'blue',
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
  modalHeaderTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.3),
  },
  modalTouch: {
    alignItems: 'center',
    borderColor: Types.COLORS.hexgrey,
    borderTopWidth: 0.5,
    height: 54,
    justifyContent: 'center',
    width: '100%',
  },
  modalTouchWrapper: {
    alignItems: 'center',
    height: wp(50),
    justifyContent: 'center',
    width: '80%',
    // backgroundColor: 'red'
  },
  modalTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.4),
  },
  performanceTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.5),
  },
  relayContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    height: wp(35),
    justifyContent: 'center',
    marginBottom: wp(3),
    width: wp(80),
  },
  relayTextStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(5.5),
  },
  relayTextWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '50%',
    justifyContent: 'space-around',
    width: '100%',
  },
  tabFotter: {
    alignItems: 'center',
    borderBottomLeftRadius: wp(3),
    borderBottomRightRadius: wp(3),
    flexDirection: 'row',
    height: '20%',
    justifyContent: 'flex-end',
    width: '100%',
  },
  timeModalHeader: {
    alignItems: 'center',
    height: wp(95),
    justifyContent: 'center',
    paddingVertical: wp(5),
    width: wp(90),
  },
  timerModalTxtHeader: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.2),
    marginVertical: wp(10),
  },
  timerContainerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    // marginVertical: wp(10),
  },
  wrapperBtnStyle: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(38),
    position: 'absolute',
    width: wp(90),
  },
});
