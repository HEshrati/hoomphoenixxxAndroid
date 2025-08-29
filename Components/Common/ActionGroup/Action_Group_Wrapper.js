import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  FlatList,
  Image,
} from 'react-native';
import {languageDetector} from '../../utils/tools';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import * as Constants from '../../utils/Constants';
import Icon from 'react-native-vector-icons/Feather';
import IconF from 'react-native-vector-icons/Fontisto';
import IconI from 'react-native-vector-icons/Ionicons';
// import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
import {CubeSlider} from '../Cube_Slider/CubeSlider';
import {NeuMorphButton} from '../Button/NeuMorphButton';
import {
  OneButton,
  TwoButton,
  ThreeButton,
  FourButton,
  SmartLockButton,
} from '../../Common';
const Action_Group_Wrapper = props => {
  const {
    actionGroupTxtStyle,
    // lockDisconnected,
    actionGroupArr,
    nextPageTouchHandle,
    listRef,
    extraData,
    accessList,
    keyPayment,
    transferOwner,
    smartLockStates,
    actionOnPress,
    settings,
    cubeHoodAction,
    updates,
    connectToCubeHood,
    cubeHoodStates,
    language,
    switchOnPress,
    changeTriggerMode,
  } = props;
  // console.log('actionGroupArr:', actionGroupArr);
  // console.log('smartLockInitialState~~~~~~~~~~~~~~~', smartLockStates);
  // console.log('batteryPercent~~~~~~~~~~~~~~~', batteryPercent);
  // console.log('lockDisconnected~~~~~~~~~~~~~~~', lockDisconnected);
  // const [isEnabled, setIsEnabled] = useState(smartLockInitialState);
  const [selectedHoodLevel, setSelectedHoodLevel] = useState(
    cubeHoodStates.motorSpeed,
  );
  const [selectedLightLevel, setSelectedLightLevel] = useState(
    cubeHoodStates.lightState,
  );
  const [hoodColorLevelValue, setHoodColorLevelValue] = useState(
    cubeHoodStates.lightColor,
  );
  const [hoodDimmerValue, setHoodDimmerValue] = useState(
    cubeHoodStates.lightDimmer,
  );
  // const toggleSwitch = () => setIsEnabled(previousState => !previousState);
  // useEffect(() => {
  //   setIsEnabled(smartLockInitialState);
  // }, [smartLockInitialState]);
  useEffect(() => {
    setMemoizedHoodStates();
  }, [cubeHoodStates]);
  const setMemoizedHoodStates = useCallback(() => {
    setSelectedHoodLevel(cubeHoodStates.motorSpeed);
    setSelectedLightLevel(cubeHoodStates.lightState);
    setHoodColorLevelValue(cubeHoodStates.lightColor);
    setHoodDimmerValue(cubeHoodStates.lightDimmer);
  }, []);
  const listEmptyComponent = () => {
    return (
      <View>
        <ActivityIndicator
          size="large"
          style={styles.emptyListIndicator}
          color={Types.COLORS.hexDarkBlue}
        />
      </View>
    );
  };
  const onViewRef = React.useRef(viewableItems => {
    nextPageTouchHandle(viewableItems.changed[0].item.actionGroupId);
  });
  const viewConfigRef = React.useRef({
    viewAreaCoveragePercentThreshold: 100,
  });
  const returnBatteryIconName = battery => {
    if (battery >= 90) {
      return 'battery-full';
    } else if (battery < 90 && battery >= 60) {
      return 'battery-three-quarters';
    } else if (battery < 60 && battery >= 50) {
      return 'battery-half';
    } else if (battery < 50 && battery >= 20) {
      return 'battery-quarter';
    } else if (battery < 20) {
      return 'battery-empty';
    }
  };
  const returnBatteryIconColor = battery => {
    if (battery >= 70) {
      return Types.COLORS.hexDarkGreen;
    } else if (battery < 70 && battery >= 45) {
      return Types.COLORS.hexYellow;
    } else if (battery < 45 && battery >= 20) {
      return 'orange';
    } else {
      return Types.COLORS.hexRedBadge;
    }
  };
  const changeTriggerActionOption = (
    actionGroupId,
    optionIndex,
    remoteAccess,
    UITypeId,
    deviceId,
  ) => {
    changeTriggerMode(
      actionGroupId,
      optionIndex,
      remoteAccess,
      UITypeId,
      deviceId,
    );
  };
  const handleHoodSpeed = (motorItem, actionGrpItems) => {
    let actionObj = {
      actionCommandIdx: motorItem,
      actionTimer: 0,
      actionType: 5,
    };
    // console.log('actionGrpItems.localId:', actionGrpItems.localId);
    cubeHoodAction(
      actionGrpItems.actionGroupId,
      actionObj,
      actionGrpItems.localId,
      actionGrpItems.deviceId,
      actionGrpItems.protocolType,
      actionGrpItems.sessionEnable,
      actionGrpItems.remainingTime,
      actionGrpItems.isLimited,
      actionGrpItems.timezoneOffset,
      actionGrpItems.remoteAccess,
      actionGrpItems.triggerActionOption,
      resp => {
        // console.log('resp callback:', resp);
        if (resp) {
          setSpeedMemo(motorItem);
        }
      },
    );
  };
  const setSpeedMemo = useCallback(motorItem => {
    setSelectedHoodLevel(motorItem);
  }, []);
  const handleLight = (lightItem, actionGrpItems) => {
    let actionObj = {
      actionCommandIdx: lightItem,
      actionTimer: 0,
      actionType: 8,
    };
    // console.log('inside handle light:', actionObj);
    // console.log('inside handle light`````````````````````````:', actionGrpItems);
    cubeHoodAction(
      actionGrpItems.actionGroupId,
      actionObj,
      actionGrpItems.localId,
      actionGrpItems.deviceId,
      actionGrpItems.protocolType,
      actionGrpItems.sessionEnable,
      actionGrpItems.remainingTime,
      actionGrpItems.isLimited,
      actionGrpItems.timezoneOffset,
      actionGrpItems.remoteAccess,
      actionGrpItems.triggerActionOption,
      resp => {
        // console.log('resp callback:', resp);
        if (resp) {
          setLightMemo(lightItem);
        }
      },
    );
  };
  const setLightMemo = useCallback(lightItem => {
    setSelectedLightLevel(lightItem);
  }, []);
  const renderActionGrp = ({item}) => {
    const lanDetector = languageDetector.isProbablyArabic(item.actionGroupName);
    // console.log('session enable:', item.sessionEnable);
    // console.log('payment:', item.paymentStatusId);
    // console.log('name:', item.actionGroupName);
    if (item.UITypeId !== 6) {
      return (
        <View style={styles.container2}>
          <View style={styles.headerWrapper}>
            <NeuMorphButton
              onPress={() =>
                settings(
                  item.actionGroupId,
                  item.protocolType,
                  item.deviceId,
                  item.sessionEnable,
                  item.paymentStatusId,
                )
              }
              gradientArray={[
                Types.COLORS.hexWhiteNeuBgGradient1,
                Types.COLORS.hexWhiteNeuBgGradient2,
              ]}
              pressableView={true}
              svg={require('../../../assets/images/Icons/feather/settings.svg')}
              iconStyle={{
                x: wp(5),
                y: wp(5),
                color: Types.COLORS.hexDarkGreen,
              }}
              isDisable={false}
              innerStyle={styles.topBtnsInnerStyle}>
              {/* <Icon
                name={'settings'}
                size={wp(6)}
                color={Types.COLORS.hexDarkGreen}
              /> */}
            </NeuMorphButton>
            {!item.sessionEnable || !item.paymentStatusId ? (
              <View style={styles.alertStyle}>
                <IconI
                  name={'alert'}
                  size={wp(4)}
                  color={Types.COLORS.hexWhite}
                />
              </View>
            ) : null}
            {item.updatable ? (
              <NeuMorphButton
                onPress={() => updates(item.deviceId, item.protocolType)}
                pressableView={true}
                gradientArray={[
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]}
                svg={require('../../../assets/images/Icons/feather/refresh-cw.svg')}
                iconStyle={{
                  x: wp(5),
                  y: wp(5),
                  color: Types.COLORS.hexDarkGreen,
                }}
                innerStyle={styles.topBtnsInnerStyle}>
                {/* <Icon
                    name={'refresh-cw'}
                    size={wp(6)}
                    color={Types.COLORS.hexDarkGreen}
                  /> */}
              </NeuMorphButton>
            ) : null}
            {item.protocolType == 3 && item.UITypeId != 5 ? (
              <>
                <NeuMorphButton
                  gradientArray={
                    item.triggerActionOption == 0
                      ? [
                          Types.COLORS.hexLightGreenGradient3,
                          Types.COLORS.hexLightGreenGradient4,
                        ]
                      : [
                          Types.COLORS.hexWhiteNeuBgGradient1,
                          Types.COLORS.hexWhiteNeuBgGradient2,
                        ]
                  }
                  onPress={() =>
                    changeTriggerActionOption(
                      item.actionGroupId,
                      0,
                      item.remoteAccess,
                      item.UITypeId,
                      item.deviceId,
                    )
                  }
                  pressableView={true}
                  isDisable={false}
                  svg={require('../../../assets/images/Icons/feather/bluetooth.svg')}
                  iconStyle={{
                    x: wp(5),
                    y: wp(5),
                    color: item.remoteAccess
                      ? item.triggerActionOption == 0
                        ? Types.COLORS.hexWhite
                        : Types.COLORS.hexNeuGray
                      : Types.COLORS.hexWhite,
                  }}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <Icon
                    name={'bluetooth'}
                    size={wp(6)}
                    color={
                      item.remoteAccess
                        ? item.triggerActionOption == 0
                          ? Types.COLORS.hexWhite
                          : Types.COLORS.hexNeuGray
                        : Types.COLORS.hexWhite
                    }
                  /> */}
                </NeuMorphButton>
                <NeuMorphButton
                  gradientArray={
                    item.triggerActionOption == 1
                      ? [
                          Types.COLORS.hexLightGreenGradient3,
                          Types.COLORS.hexLightGreenGradient4,
                        ]
                      : [
                          Types.COLORS.hexWhiteNeuBgGradient1,
                          Types.COLORS.hexWhiteNeuBgGradient2,
                        ]
                  }
                  onPress={() =>
                    changeTriggerActionOption(
                      item.actionGroupId,
                      1,
                      item.remoteAccess,
                      item.UITypeId,
                      item.deviceId,
                    )
                  }
                  pressableView={true}
                  isDisable={!item.remoteAccess}
                  svg={require('../../../assets/images/Icons/feather/wifi.svg')}
                  iconStyle={{
                    x: wp(5),
                    y: wp(5),
                    color: item.remoteAccess
                      ? item.triggerActionOption == 1
                        ? Types.COLORS.hexWhite
                        : Types.COLORS.hexNeuGray
                      : Types.COLORS.hexLightGrey,
                  }}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <Icon
                    name={'wifi'}
                    size={wp(6)}
                    color={
                      item.remoteAccess
                        ? item.triggerActionOption == 1
                          ? Types.COLORS.hexWhite
                          : Types.COLORS.hexNeuGray
                        : Types.COLORS.hexLightGrey
                    }
                  /> */}
                </NeuMorphButton>
              </>
            ) : null}
            {/* {item.ownerId == userId ? ( */}
            <NeuMorphButton
              gradientArray={[
                Types.COLORS.hexWhiteNeuBgGradient1,
                Types.COLORS.hexWhiteNeuBgGradient2,
              ]}
              onPress={() =>
                accessList(item.actionGroupId, item.protocolType, item.deviceId)
              }
              pressableView={true}
              svg={require('../../../assets/images/Icons/feather/users.svg')}
              iconStyle={{
                x: wp(5),
                y: wp(5),
                color: Types.COLORS.hexDarkGreen,
              }}
              innerStyle={styles.topBtnsInnerStyle}>
              {/* <Icon
                name={'users'}
                size={wp(6)}
                color={Types.COLORS.hexDarkGreen}
              /> */}
            </NeuMorphButton>
            {/* ) : (
            <View style={{width: wp(12), height: wp(12)}} />
          )} */}
          </View>
          <View style={styles.sideWrapper}>
            <Text
              numberOfLines={1}
              style={[
                styles.headerTxtStyle,
                actionGroupTxtStyle,
                {
                  fontFamily: Types.FONTS[lanDetector],
                },
              ]}>
              {item.actionGroupName}
            </Text>
          </View>
          {item.UITypeId == 0 ? (
            <OneButton
              isEnable={item.sessionEnable && item.paymentStatusId}
              actions={item.actions}
              onPressId={(id, callback = null) => {
                actionOnPress(
                  item.actionGroupId,
                  item.actions[id],
                  item.localId,
                  item.deviceId,
                  item.protocolType,
                  item.sessionEnable,
                  item.remainingTime,
                  item.isLimited,
                  item.timezoneOffset,
                  item.remoteAccess,
                  item.triggerActionOption,
                  resp => {
                    callback(resp);
                  },
                );
              }}
            />
          ) : item.UITypeId == 1 ? (
            <TwoButton
              isEnable={item.sessionEnable && item.paymentStatusId}
              actions={item.actions}
              onPressId={(id, callback = null) => {
                actionOnPress(
                  item.actionGroupId,
                  item.actions[id],
                  item.localId,
                  item.deviceId,
                  item.protocolType,
                  item.sessionEnable,
                  item.remainingTime,
                  item.isLimited,
                  item.timezoneOffset,
                  item.remoteAccess,
                  item.triggerActionOption,
                  resp => {
                    callback(resp);
                    // console.log(
                    //   'response in action on press callback',
                    //   resp,
                    // );
                  },
                );
              }}
            />
          ) : item.UITypeId == 2 ? (
            <ThreeButton
              isEnable={item.sessionEnable && item.paymentStatusId}
              actions={item.actions}
              onPressId={(id, callback = null) => {
                actionOnPress(
                  item.actionGroupId,
                  item.actions[id],
                  item.localId,
                  item.deviceId,
                  item.protocolType,
                  item.sessionEnable,
                  item.remainingTime,
                  item.isLimited,
                  item.timezoneOffset,
                  item.remoteAccess,
                  item.triggerActionOption,
                  resp => {
                    callback(resp);
                  },
                );
              }}
            />
          ) : item.UITypeId == 3 ? (
            <FourButton
              isEnable={item.sessionEnable && item.paymentStatusId}
              actions={item.actions}
              onPressId={(id, callback = null) => {
                actionOnPress(
                  item.actionGroupId,
                  item.actions[id],
                  item.localId,
                  item.deviceId,
                  item.protocolType,
                  item.sessionEnable,
                  item.remainingTime,
                  item.isLimited,
                  item.timezoneOffset,
                  item.remoteAccess,
                  item.triggerActionOption,
                  resp => {
                    callback(resp);
                  },
                );
              }}
            />
          ) : (
            item.UITypeId == 5 && (
              <SmartLockButton
                language={language}
                lockState={smartLockStates.switchStatus}
                // lockDisconnected={lockDisconnected}
                lockErrorCode={smartLockStates.errorCode}
                onSwitchClick={(id, callback = null) => {
                  // toggleSwitch();
                  // console.log('command:', item.actions[isEnabled ? 0 : 1]);
                  switchOnPress(
                    item.actionGroupId,
                    item.actions[id],
                    item.localId,
                    item.deviceId,
                    item.protocolType,
                    item.sessionEnable,
                    item.remainingTime,
                    item.isLimited,
                    item.timezoneOffset,
                    item.remoteAccess,
                    item.triggerActionOption,
                    resp => {
                      callback(resp);
                    },
                  );
                }}
                actions={item.actions}
              />
            )
          )}
          <View style={styles.footerWrapper}>
            {/* <View style={{width: wp(16), height: wp(16)}} /> */}
            {!item.sessionEnable && item.ownerId != null ? (
              <Text
                style={[
                  styles.wrongSessionTxt,
                  {fontFamily: Types.FONTS[language]},
                ]}>
                {Constants.TXTS[language].wrongSession}
              </Text>
            ) : !item.sessionEnable && item.ownerId == null ? (
              <Text
                onPress={() =>
                  transferOwner(
                    item.deviceId,
                    item.protocolType,
                    item.actionGroupId,
                  )
                }
                style={[
                  styles.wrongSessionTxt,
                  {fontFamily: Types.FONTS[language]},
                ]}>
                {Constants.TXTS[language].transferOwnerTxt}
              </Text>
            ) : null}
            {item.sessionEnable && !item.paymentStatusId ? (
              <Text
                onPress={() => keyPayment(item.actionGroupId)}
                style={[
                  styles.paymentTxt,
                  {fontFamily: Types.FONTS[language]},
                ]}>
                {Constants.TXTS[language].paymentError}
              </Text>
            ) : null}
            {item.UITypeId == 5 &&
            item.sessionEnable &&
            smartLockStates.batteryPercentage !== ' ' &&
            item.paymentStatusId ? (
              <View
                style={[
                  styles.batteryWrapper,
                  {flexDirection: language ? 'row' : 'row-reverse'},
                ]}>
                <IconF
                  name={returnBatteryIconName(
                    smartLockStates.batteryPercentage,
                  )}
                  size={wp(6)}
                  color={returnBatteryIconColor(
                    smartLockStates.batteryPercentage,
                  )}
                />
                <Text
                  style={[
                    styles.batteryTxtStyle,
                    {
                      fontFamily: Types.FONTS[language],
                      marginHorizontal: wp(2),
                    },
                  ]}>
                  {Constants.TXTS[language].battery}
                </Text>
                <Text
                  style={[
                    styles.batteryTxtStyle,
                    {
                      fontFamily: Types.FONTS[language],
                    },
                  ]}>
                  {`${smartLockStates.batteryPercentage} ${Constants.TXTS[language].percent}`}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      );
    } else {
      return (
        <View
          style={[
            styles.container3,
            {
              height: item.sessionEnable ? wp(230) : wp(40),
            },
          ]}>
          <View style={styles.headerWrapper}>
            <NeuMorphButton
              gradientArray={[
                Types.COLORS.hexWhiteNeuBgGradient1,
                Types.COLORS.hexWhiteNeuBgGradient2,
              ]}
              onPress={() =>
                settings(
                  item.actionGroupId,
                  item.protocolType,
                  item.deviceId,
                  item.sessionEnable,
                  item.paymentStatusId,
                )
              }
              pressableView={true}
              svg={require('../../../assets/images/Icons/feather/settings.svg')}
              iconStyle={{
                x: wp(5),
                y: wp(5),
                color: Types.COLORS.hexDarkGreen,
              }}
              innerStyle={styles.topBtnsInnerStyle}>
              {/* <Icon
                name={'settings'}
                size={wp(6)}
                color={Types.COLORS.hexDarkGreen}
              /> */}
            </NeuMorphButton>
            {!item.sessionEnable || !item.paymentStatusId ? (
              <View style={styles.alertStyle}>
                <IconI
                  name={'alert'}
                  size={wp(4)}
                  color={Types.COLORS.hexWhite}
                />
              </View>
            ) : null}
            {item.updatable ? (
              <>
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  onPress={() => updates(item.deviceId, item.protocolType)}
                  pressableView={true}
                  svg={require('../../../assets/images/Icons/feather/refresh-cw.svg')}
                  iconStyle={{
                    x: wp(5),
                    y: wp(5),
                    color: Types.COLORS.hexDarkGreen,
                  }}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <Icon
                    name={'refresh-cw'}
                    size={wp(6)}
                    color={Types.COLORS.hexDarkGreen}
                  /> */}
                </NeuMorphButton>
              </>
            ) : null}
            {item.protocolType == 3 && item.UITypeId != 5 ? (
              <>
                <NeuMorphButton
                  gradientArray={
                    item.triggerActionOption == 0
                      ? [
                          Types.COLORS.hexLightGreenGradient3,
                          Types.COLORS.hexLightGreenGradient4,
                        ]
                      : [
                          Types.COLORS.hexWhiteNeuBgGradient1,
                          Types.COLORS.hexWhiteNeuBgGradient2,
                        ]
                  }
                  onPress={() =>
                    changeTriggerActionOption(
                      item.actionGroupId,
                      0,
                      item.remoteAccess,
                      item.UITypeId,
                      item.deviceId,
                    )
                  }
                  pressableView={true}
                  svg={require('../../../assets/images/Icons/feather/bluetooth.svg')}
                  iconStyle={{
                    x: wp(5),
                    y: wp(5),
                    color: item.remoteAccess
                      ? item.triggerActionOption == 0
                        ? Types.COLORS.hexWhite
                        : Types.COLORS.hexNeuGray
                      : Types.COLORS.hexWhite,
                  }}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <Icon
                    name={'bluetooth'}
                    size={wp(6)}
                    color={
                      item.remoteAccess
                        ? item.triggerActionOption == 0
                          ? Types.COLORS.hexWhite
                          : Types.COLORS.hexNeuGray
                        : Types.COLORS.hexWhite
                    }
                  /> */}
                </NeuMorphButton>
                <NeuMorphButton
                  gradientArray={
                    item.triggerActionOption == 1
                      ? [
                          Types.COLORS.hexLightGreenGradient3,
                          Types.COLORS.hexLightGreenGradient4,
                        ]
                      : [
                          Types.COLORS.hexWhiteNeuBgGradient1,
                          Types.COLORS.hexWhiteNeuBgGradient2,
                        ]
                  }
                  onPress={() =>
                    changeTriggerActionOption(
                      item.actionGroupId,
                      1,
                      item.remoteAccess,
                      item.UITypeId,
                      item.deviceId,
                    )
                  }
                  pressableView={true}
                  isDisable={!item.remoteAccess}
                  svg={require('../../../assets/images/Icons/feather/wifi.svg')}
                  iconStyle={{
                    x: wp(5),
                    y: wp(5),
                    color: item.remoteAccess
                      ? item.triggerActionOption == 1
                        ? Types.COLORS.hexWhite
                        : Types.COLORS.hexNeuGray
                      : Types.COLORS.hexLightGrey,
                  }}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <Icon
                    name={'wifi'}
                    size={wp(6)}
                    color={
                      item.remoteAccess
                        ? item.triggerActionOption == 1
                          ? Types.COLORS.hexWhite
                          : Types.COLORS.hexNeuGray
                        : Types.COLORS.hexLightGrey
                    }
                  /> */}
                </NeuMorphButton>
              </>
            ) : null}
            {/* {item.ownerId == userId ? ( */}
            <NeuMorphButton
              gradientArray={[
                Types.COLORS.hexWhiteNeuBgGradient1,
                Types.COLORS.hexWhiteNeuBgGradient2,
              ]}
              onPress={() =>
                accessList(item.actionGroupId, item.protocolType, item.deviceId)
              }
              pressableView={true}
              svg={require('../../../assets/images/Icons/feather/users.svg')}
              iconStyle={{
                x: wp(5),
                y: wp(5),
                color: Types.COLORS.hexDarkGreen,
              }}
              innerStyle={styles.topBtnsInnerStyle}>
              {/* <Icon
                name={'users'}
                size={wp(6)}
                color={Types.COLORS.hexDarkGreen}
              /> */}
            </NeuMorphButton>
            {/* ) : (
          <View style={{width: wp(12), height: wp(12)}} />
        )} */}
          </View>
          <View
            style={[
              styles.hoodMotorHeader,
              {
                flexDirection: language ? 'row' : 'row-reverse',
                justifyContent: item.sessionEnable ? 'flex-start' : 'center',
              },
            ]}>
            {item.sessionEnable ? (
              <View
                style={[
                  styles.lightLeftHeader,
                  {
                    flexDirection: language ? 'row' : 'row-reverse',
                  },
                ]}>
                <Image
                  source={Constants.IMAGES.cubeSpeedIcon[0]}
                  style={styles.cubeSpeedImgStyle}
                  resizeMode={'contain'}
                />
                <Text
                  style={[
                    styles.speedTxt,
                    {fontFamily: Types.FONTS[language], fontSize: wp(3.5)},
                  ]}>
                  {Constants.TXTS[language].hoodSpeedTxt}
                </Text>
              </View>
            ) : null}
            {item.triggerActionOption == 0 ? (
              <View style={styles.hoodNameWrapper}>
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  onPress={() => {
                    if (!item.sessionEnable && item.ownerId == null) {
                      // console.log('inside transfer owner');
                      transferOwner(
                        item.deviceId,
                        item.protocolType,
                        item.actionGroupId,
                      );
                    } else if (!item.sessionEnable && item.ownerId != null) {
                      // console.log('inside wrong session');
                      handleHoodSpeed(0, item);
                    } else {
                      // console.log('inside connect');
                      connectToCubeHood(item.deviceId);
                    }
                  }}
                  text={
                    !item.sessionEnable && item.ownerId != null
                      ? Constants.TXTS[language].tryToConnect
                      : !item.sessionEnable && item.ownerId == null
                      ? Constants.TXTS[language].transferOwnerTxt
                      : Constants.TXTS[language].tryToConnect
                  }
                  text2={''}
                  customTxtStyle={{
                    color: Types.COLORS.black,
                    size: wp(3),
                    x: wp(8),
                    y: wp(5),
                  }}
                  itemSelected={false}
                  pressableView={true}
                  innerStyle={{
                    width: item.sessionEnable ? wp(35) : wp(45),
                    height: wp(15),
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  }}>
                  {/* <Text
                    style={[
                      styles.tryToConnetTxt,
                      {
                        fontFamily: Types.FONTS[language],
                        color: Types.COLORS.hexLightGreen,
                      },
                    ]}>
                    {!item.sessionEnable && item.ownerId != null
                      ? Constants.TXTS[language].tryToConnect
                      : !item.sessionEnable && item.ownerId == null
                      ? Constants.TXTS[language].transferOwnerTxt
                      : Constants.TXTS[language].tryToConnect}
                  </Text> */}
                </NeuMorphButton>
              </View>
            ) : null}
          </View>
          {item.sessionEnable ? (
            <View
              style={[
                styles.speedLvlWrapper,
                {
                  flexDirection: language ? 'row' : 'row-reverse',
                },
              ]}>
              {/* We have bug for using nested flat list with same direction*/}
              <View style={styles.speedBtnAndTxtWrapper}>
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  onPress={() => handleHoodSpeed(0, item)}
                  pressableView={true}
                  svg={require('../../../assets/images/Icons/Material/fan-off.svg')}
                  iconStyle={{
                    x: wp(5),
                    y: wp(5),
                    color:
                      selectedHoodLevel == 0
                        ? Types.COLORS.hexLightGreen
                        : Types.COLORS.hexLightGrey,
                  }}
                  isDisable={selectedHoodLevel == 0}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <IconM
                    name={'fan-off'}
                    size={wp(8)}
                    color={
                      selectedHoodLevel == 0
                        ? Types.COLORS.hexLightGreen
                        : Types.COLORS.hexLightGrey
                    }
                  /> */}
                </NeuMorphButton>
                <Text
                  style={[
                    styles.speedStateTxt,
                    {
                      fontFamily: Types.FONTS[language],
                      color:
                        selectedHoodLevel == 0
                          ? Types.COLORS.rgbMidGreen
                          : Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {Constants.TXTS[language].motorSpeedTxts[0]}
                </Text>
              </View>
              <View style={styles.speedBtnAndTxtWrapper}>
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  onPress={() => handleHoodSpeed(1, item)}
                  pressableView={true}
                  isDisable={selectedHoodLevel == 1}
                  svg={require('../../../assets/images/Icons/Material/fan-speed-1.svg')}
                  iconStyle={{
                    x: wp(5),
                    y: wp(5),
                    color:
                      selectedHoodLevel == 1
                        ? Types.COLORS.hexLightGreen
                        : Types.COLORS.hexLightGrey,
                  }}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <IconM
                    name={'fan-speed-1'}
                    size={wp(8)}
                    color={
                      selectedHoodLevel == 1
                        ? Types.COLORS.hexLightGreen
                        : Types.COLORS.hexLightGrey
                    }
                  /> */}
                </NeuMorphButton>
                <Text
                  style={[
                    styles.speedStateTxt,
                    {
                      fontFamily: Types.FONTS[language],
                      color:
                        selectedHoodLevel == 1
                          ? Types.COLORS.rgbMidGreen
                          : Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {Constants.TXTS[language].motorSpeedTxts[1]}
                </Text>
              </View>
              <View style={styles.speedBtnAndTxtWrapper}>
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  onPress={() => handleHoodSpeed(2, item)}
                  pressableView={true}
                  isDisable={selectedHoodLevel == 2}
                  svg={require('../../../assets/images/Icons/Material/fan-speed-2.svg')}
                  iconStyle={{
                    x: wp(5),
                    y: wp(5),
                    color:
                      selectedHoodLevel == 2
                        ? Types.COLORS.hexLightGreen
                        : Types.COLORS.hexLightGrey,
                  }}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <IconM
                    name={'fan-speed-2'}
                    size={wp(8)}
                    color={
                      selectedHoodLevel == 2
                        ? Types.COLORS.hexLightGreen
                        : Types.COLORS.hexLightGrey
                    }
                  /> */}
                </NeuMorphButton>
                <Text
                  style={[
                    styles.speedStateTxt,
                    {
                      fontFamily: Types.FONTS[language],
                      color:
                        selectedHoodLevel == 2
                          ? Types.COLORS.rgbMidGreen
                          : Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {Constants.TXTS[language].motorSpeedTxts[2]}
                </Text>
              </View>
              <View style={styles.speedBtnAndTxtWrapper}>
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  onPress={() => handleHoodSpeed(3, item)}
                  pressableView={true}
                  isDisable={selectedHoodLevel == 3}
                  svg={require('../../../assets/images/Icons/Material/fan-speed-3.svg')}
                  iconStyle={{
                    x: wp(5),
                    y: wp(5),
                    color:
                      selectedHoodLevel == 3
                        ? Types.COLORS.hexLightGreen
                        : Types.COLORS.hexLightGrey,
                  }}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <IconM
                    name={'fan-speed-3'}
                    size={wp(8)}
                    color={
                      selectedHoodLevel == 3
                        ? Types.COLORS.hexLightGreen
                        : Types.COLORS.hexLightGrey
                    }
                  /> */}
                </NeuMorphButton>
                <Text
                  style={[
                    styles.speedStateTxt,
                    {
                      fontFamily: Types.FONTS[language],
                      color:
                        selectedHoodLevel == 3
                          ? Types.COLORS.rgbMidGreen
                          : Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {Constants.TXTS[language].motorSpeedTxts[3]}
                </Text>
              </View>
            </View>
          ) : null}
          {item.sessionEnable ? (
            <View
              style={[
                styles.hoodLightHeader,
                {
                  flexDirection: language ? 'row' : 'row-reverse',
                },
              ]}>
              <View
                style={[
                  styles.lightLeftHeader,
                  {
                    flexDirection: language ? 'row' : 'row-reverse',
                  },
                ]}>
                <Icon
                  name={'sun'}
                  size={wp(6)}
                  color={Types.COLORS.hexDarkGreen}
                  style={{marginHorizontal: wp(2)}}
                />
                <Text
                  style={[
                    styles.speedTxt,
                    {fontFamily: Types.FONTS[language]},
                  ]}>
                  {Constants.TXTS[language].hoodLightTxt}
                </Text>
              </View>
              <View style={styles.hoodNameWrapper}>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.headerTxtStyle,
                    actionGroupTxtStyle,
                    {
                      fontFamily: Types.FONTS[lanDetector],
                    },
                  ]}>
                  {item.actionGroupName}
                </Text>
              </View>
            </View>
          ) : null}
          {item.sessionEnable ? (
            <View
              style={[
                styles.lightStateWrapper,
                {flexDirection: language ? 'row' : 'row-reverse'},
              ]}>
              <View style={styles.lightStateContainer}>
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  onPress={() => handleLight(0, item)}
                  pressableView={true}
                  imageSource={
                    selectedLightLevel == 0
                      ? Constants.IMAGES.cubeLightIcons[1]
                      : Constants.IMAGES.cubeLightIcons[0]
                  }
                  imageStyle={{
                    width: wp(12),
                    height: wp(12),
                    x: wp(2),
                    y: wp(2),
                  }}
                  isDisable={selectedLightLevel == 0}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <Image
                    source={
                      selectedLightLevel == 0
                        ? Constants.IMAGES.cubeLightIcons[1]
                        : Constants.IMAGES.cubeLightIcons[0]
                    }
                    resizeMode={'contain'}
                    style={styles.lightIcon}
                  /> */}
                </NeuMorphButton>
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  onPress={() => handleLight(1, item)}
                  pressableView={true}
                  isDisable={selectedLightLevel == 1}
                  imageSource={
                    selectedLightLevel == 1
                      ? Constants.IMAGES.cubeLightIcons[5]
                      : Constants.IMAGES.cubeLightIcons[4]
                  }
                  imageStyle={{
                    width: wp(12),
                    height: wp(12),
                    x: wp(2),
                    y: wp(2),
                  }}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <Image
                    source={
                      selectedLightLevel == 1
                        ? Constants.IMAGES.cubeLightIcons[5]
                        : Constants.IMAGES.cubeLightIcons[4]
                    }
                    resizeMode={'contain'}
                    style={styles.lightIcon}
                  /> */}
                </NeuMorphButton>
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  onPress={() => handleLight(2, item)}
                  pressableView={true}
                  imageSource={
                    selectedLightLevel == 2
                      ? Constants.IMAGES.cubeLightIcons[3]
                      : Constants.IMAGES.cubeLightIcons[2]
                  }
                  imageStyle={{
                    width: wp(12),
                    height: wp(12),
                    x: wp(2),
                    y: wp(2),
                  }}
                  isDisable={selectedLightLevel == 2}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <Image
                    source={
                      selectedLightLevel == 2
                        ? Constants.IMAGES.cubeLightIcons[3]
                        : Constants.IMAGES.cubeLightIcons[2]
                    }
                    resizeMode={'contain'}
                    style={styles.lightIcon}
                  /> */}
                </NeuMorphButton>
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  onPress={() => handleLight(3, item)}
                  pressableView={true}
                  imageSource={
                    selectedLightLevel == 3
                      ? Constants.IMAGES.cubeLightIcons[7]
                      : Constants.IMAGES.cubeLightIcons[6]
                  }
                  imageStyle={{
                    width: wp(12),
                    height: wp(12),
                    x: wp(2),
                    y: wp(2),
                  }}
                  isDisable={selectedLightLevel == 3}
                  innerStyle={styles.topBtnsInnerStyle}>
                  {/* <Image
                    source={
                      selectedLightLevel == 3
                        ? Constants.IMAGES.cubeLightIcons[7]
                        : Constants.IMAGES.cubeLightIcons[6]
                    }
                    resizeMode={'contain'}
                    style={styles.lightIcon}
                  /> */}
                </NeuMorphButton>
                {/* {lightState.current.map((lightItem, index) => {
                let isSelected = lightItem.id == selectedLightLevel;
                return (
                  <NeuMorphButton
                    key={lightItem.id.toString()}
                    gradientArray={[
                      Types.COLORS.hexWhiteNeuBgGradient1,
                      Types.COLORS.hexWhiteNeuBgGradient2,
                    ]}
                    onPress={() => handleLight(lightItem, item)}
                    pressableView={true}
                    isDisable={isSelected}
                    innerStyle={styles.topBtnsInnerStyle}>
                    <Image
                      source={
                        isSelected ? lightItem.name[1] : lightItem.name[0]
                      }
                      resizeMode={'contain'}
                      style={styles.lightIcon}
                    />
                  </NeuMorphButton>
                );
              })} */}
              </View>
              <View style={styles.lightStateTxtContainer}>
                <Text
                  style={[
                    styles.lightTxt,
                    {
                      fontFamily: Types.FONTS[language],
                      color:
                        selectedLightLevel == 0
                          ? Types.COLORS.rgbLightGold
                          : Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {Constants.TXTS[language].lightStateTxts[0]}
                </Text>
                <Text
                  style={[
                    styles.lightTxt,
                    {
                      fontFamily: Types.FONTS[language],
                      color:
                        selectedLightLevel == 1
                          ? Types.COLORS.rgbLightGold
                          : Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {Constants.TXTS[language].lightStateTxts[1]}
                </Text>
                <Text
                  style={[
                    styles.lightTxt,
                    {
                      fontFamily: Types.FONTS[language],
                      color:
                        selectedLightLevel == 2
                          ? Types.COLORS.rgbLightGold
                          : Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {Constants.TXTS[language].lightStateTxts[2]}
                </Text>
                <Text
                  style={[
                    styles.lightTxt,
                    {
                      fontFamily: Types.FONTS[language],
                      color:
                        selectedLightLevel == 3
                          ? Types.COLORS.rgbLightGold
                          : Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {Constants.TXTS[language].lightStateTxts[3]}
                </Text>
                {/* {lightState.current.map((lightItem, index) => {
                let isSelected = lightItem.id == selectedLightLevel;
                return (
                  <Text
                    key={lightItem.id.toString()}
                    style={[
                      styles.lightTxt,
                      {
                        fontFamily: Types.FONTS[language],
                        color: isSelected
                          ? Types.COLORS.rgbLightGold
                          : Types.COLORS.hexLightGrey,
                      },
                    ]}>
                    {lightState.current[lightItem.id].title}
                  </Text>
                );
              })} */}
              </View>
              <View style={styles.hoodImgWrapper}>
                <Image
                  source={Constants.IMAGES.cubeLightImage[selectedLightLevel]}
                  style={styles.cubeLightImgStyle}
                  resizeMode={'cover'}
                />
              </View>
            </View>
          ) : null}
          {item.sessionEnable ? (
            <>
              <View
                style={[
                  styles.hoodMotorHeader,
                  {
                    flexDirection: !language ? 'row' : 'row-reverse',
                  },
                ]}>
                <Icon
                  name={'sun'}
                  size={wp(6)}
                  color={Types.COLORS.hexDarkGreen}
                  style={{marginHorizontal: wp(2)}}
                />
                <Text
                  style={[
                    styles.speedTxt,
                    {fontFamily: Types.FONTS[language]},
                  ]}>
                  {Constants.TXTS[language].lightColor}
                </Text>
              </View>
              <CubeSlider
                gradient
                gradientArray={[
                  Types.COLORS.hexWhite2,
                  Types.COLORS.hexHoodYellow,
                ]}
                step={1}
                minValue={0}
                maxValue={255}
                style={{marginVertical: wp(2)}}
                onValueChange={value => {
                  // console.log('on value change:', value);
                  let actionObj = {
                    actionCommandIdx: value,
                    actionTimer: 0,
                    actionType: 7,
                  };
                  cubeHoodAction(
                    item.actionGroupId,
                    actionObj,
                    item.localId,
                    item.deviceId,
                    item.protocolType,
                    item.sessionEnable,
                    item.remainingTime,
                    item.isLimited,
                    item.timezoneOffset,
                    item.remoteAccess,
                    item.triggerActionOption,
                    resp => {
                      // console.log('resp callback:', resp);
                      if (resp) {
                        setHoodColorLevelValue(value);
                      }
                    },
                  );
                }}
                value={hoodColorLevelValue}
              />
              <View
                style={[
                  styles.hoodMotorHeader,
                  {
                    justifyContent: 'space-between',
                    flexDirection: 'row',
                    marginTop: 0,
                    height: wp(8),
                  },
                ]}>
                <Text
                  style={[styles.wyTxt, {fontFamily: Types.FONTS[language]}]}>
                  {Constants.TXTS[language].white}
                </Text>
                <Text
                  style={[styles.wyTxt, {fontFamily: Types.FONTS[language]}]}>
                  {Constants.TXTS[language].yellow}
                </Text>
              </View>
              <View
                style={[
                  styles.hoodMotorHeader,
                  {
                    flexDirection: !language ? 'row' : 'row-reverse',
                  },
                ]}>
                <Icon
                  name={'sun'}
                  size={wp(6)}
                  color={Types.COLORS.hexDarkGreen}
                  style={{marginHorizontal: wp(2)}}
                />
                <Text
                  style={[
                    styles.speedTxt,
                    {fontFamily: Types.FONTS[language]},
                  ]}>
                  {Constants.TXTS[language].dimmer}
                </Text>
              </View>
              <CubeSlider
                gradient
                step={1}
                style={{marginVertical: wp(2)}}
                minValue={10}
                maxValue={100}
                gradientArray={[
                  Types.COLORS.hexLightGrey,
                  Types.COLORS.hexSuperLightGray,
                ]}
                onValueChange={value => {
                  // console.log('on value change:', value);
                  let actionObj = {
                    actionCommandIdx: value,
                    actionTimer: 0,
                    actionType: 6,
                  };
                  cubeHoodAction(
                    item.actionGroupId,
                    actionObj,
                    item.localId,
                    item.deviceId,
                    item.protocolType,
                    item.sessionEnable,
                    item.remainingTime,
                    item.isLimited,
                    item.timezoneOffset,
                    item.remoteAccess,
                    item.triggerActionOption,
                    resp => {
                      // console.log('resp callback:', resp);
                      if (resp) {
                        setHoodDimmerValue(value);
                      }
                    },
                  );
                }}
                value={hoodDimmerValue}
              />
            </>
          ) : null}
        </View>
      );
    }
  };
  return (
    <View style={styles.container1}>
      <FlatList
        horizontal
        ref={ref => {
          listRef(ref);
        }}
        // getItemLayout={itemlayout}
        pagingEnabled={true}
        showsHorizontalScrollIndicator={false}
        data={actionGroupArr}
        initialNumToRender={actionGroupArr.length}
        listEmptyComponent={listEmptyComponent}
        viewabilityConfig={viewConfigRef.current}
        onViewableItemsChanged={onViewRef.current}
        extraData={extraData}
        renderItem={renderActionGrp}
        keyExtractor={item => item.actionGroupId}
      />
    </View>
  );
};
export {Action_Group_Wrapper};
const styles = StyleSheet.create({
  alertStyle: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexRedBadge,
    borderRadius: wp(6) / 2,
    bottom: 0,
    height: wp(6),
    justifyContent: 'center',
    left: wp(10),
    position: 'absolute',
    right: 0,
    top: wp(2),
    width: wp(6),
  },
  batteryState: {
    // alignItems: 'center',
    // position: 'absolute',
    // backgroundColor: Types.COLORS.hexLightGreen,
    height: '100%',
    // justifyContent: 'center',
    width: '100%',
  },
  batteryTxtStyle: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  container1: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    borderRadius: wp(3),
    elevation: wp(2),
    flex: 1,
    justifyContent: 'center',
    marginBottom: wp(30),
    maxWidth: wp(80),
    shadowColor: Types.COLORS.hexDarkGreen,
    // width: wp(80),
    // height: wp(105),
    // marginBottom: wp(10),
    // marginTop: wp(2),
    // shadowOffset: {
    //   width: 1,
    //   height: 1,
    // },
    // shadowOpacity: 1,
    // shadowRadius: 2,
    // borderWidth: 2,
    // borderColor: Types.COLORS.hexDarkGreen,
  },
  container2: {
    alignItems: 'center',
    borderRadius: wp(4),
    height: wp(100),
    justifyContent: 'flex-start',
    width: wp(80),
    // marginHorizontal: wp(10),
  },
  container3: {
    alignItems: 'center',
    borderRadius: wp(4),
    height: wp(230),
    justifyContent: 'flex-start',
    marginBottom: wp(5),
    width: wp(80),
  },
  cubeLightImgStyle: {
    height: wp(50),
    width: wp(40),
    // backgroundColor: 'red'
  },
  cubeSpeedImgStyle: {
    height: wp(6),
    marginHorizontal: wp(2),
    width: wp(6),
    tintColor: Types.COLORS.hexDarkGreen,
  },
  emptyListIndicator: {
    alignSelf: 'center',
  },
  footerBtnInnerStyle: {
    height: wp(16),
    // justifyContent: 'flex-end',
    width: wp(16),
  },
  footerWrapper: {
    alignItems: 'center',
    // flexDirection: 'row',
    height: wp(18),
    justifyContent: 'center',
    width: '90%',
    // backgroundColor: 'blue',
  },
  batteryWrapper: {
    width: wp(60),
    height: wp(15),
    // backgroundColor: 'red',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTxtStyle: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    textAlign: 'center',
    width: wp(40),
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(18),
    justifyContent: 'space-between',
    width: '90%',
  },
  hoodImgWrapper: {
    alignItems: 'center',
    height: '90%',
    justifyContent: 'center',
    width: '50%',
    // backgroundColor: 'grey'
  },
  hoodLightHeader: {
    alignItems: 'center',
    height: wp(15),
    justifyContent: 'flex-start',
    marginTop: wp(3),
    width: '90%',
    // flexDirection: 'row',
    // backgroundColor: 'red',
  },
  hoodMotorHeader: {
    alignItems: 'center',
    height: wp(15),
    justifyContent: 'flex-start',
    marginTop: wp(3),
    width: '90%',
    // flexDirection: 'row',
    // backgroundColor: 'red',
  },
  hoodNameWrapper: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '50%',
    // flexDirection: 'row',
    // backgroundColor: 'red',
  },
  lightIcon: {
    height: wp(13),
    width: wp(13),
  },
  lightLeftHeader: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-start',
    width: '50%',
    // backgroundColor: 'red',
  },
  lightStateContainer: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '25%',
    // backgroundColor: 'red'
  },
  lightStateTxtContainer: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'space-around',
    width: '25%',
    // backgroundColor: 'red'
  },
  lightStateWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(65),
    justifyContent: 'space-between',
    width: '99%',
    // backgroundColor: 'red',
    // marginTop: wp(2),
  },
  lightTxt: {
    color: Types.COLORS.hexLightGrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  paymentTxt: {
    alignSelf: 'center',
    color: Types.COLORS.hexRedBadge,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
    textDecorationLine: 'underline',
  },
  selectedIcon: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    height: wp(15),
    justifyContent: 'space-around',
    width: wp(15),
  },
  selectedLightIcon: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    flexDirection: 'row',
    height: '25%',
    justifyContent: 'space-between',
    width: '90%',
  },
  sideWrapper: {
    // backgroundColor: 'red',
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(10),
    justifyContent: 'space-around',
    marginVertical: wp(1),
    width: wp(30),
  },
  speedBtnAndTxtWrapper: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'space-around',
    width: '25%',
    // backgroundColor: 'red',
  },
  speedLvlTxtWrapper: {
    // backgroundColor: 'red',
    alignItems: 'center',
    borderBottomColor: Types.COLORS.hexLightGrey,
    borderBottomWidth: 1,
    height: wp(10),
    justifyContent: 'space-around',
    width: '91%',
  },
  speedLvlWrapper: {
    alignItems: 'center',
    borderBottomColor: Types.COLORS.hexLightGrey,
    borderBottomWidth: 1,
    marginTop: wp(5),
    height: wp(25),
    justifyContent: 'space-around',
    width: '90%',
    // backgroundColor: 'red'
    // marginVertical: wp(3),
  },
  speedStateTxt: {
    color: Types.COLORS.hexLightGrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
  speedTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  topBtnsInnerStyle: {
    width: wp(16),
    height: wp(16),
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
  },
  tryToConnetTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
  wrongSessionTxt: {
    alignSelf: 'center',
    color: Types.COLORS.hexRedBadge,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
  wyTxt: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  zapIconStyle: {
    // bottom: wp(0.1),
    position: 'absolute',
  },
});
