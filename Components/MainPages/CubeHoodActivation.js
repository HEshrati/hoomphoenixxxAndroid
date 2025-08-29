import React, {useEffect, useState} from 'react';
import {Text, View, StyleSheet, ActivityIndicator, Image} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {CommonActions} from '@react-navigation/native';
import {Blur_Modal_New, Input, NeuMorphButton} from '../Common';
import {AddActionGroup, GetTokenAPI} from '../utils/PhoenixServer';
import {addActionGroup} from '../Redux/Actions/ActionGroupActions';
import Toast from 'react-native-toast-message';

const CubeHoodActivation = props => {
  // console.log('smart lock activation:', props.route.params);
  const [createLoading, setCreateLoading] = useState(false);
  const [actionGrpName, setActionGrpName] = useState('');
  const [congratulationContent, setCongratulationContent] = useState(0);
  useEffect(() => {
    setupLockOnServer();
  }, []);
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
  const setupSmartLockOnServer = () => {
    return (
      <Blur_Modal_New
        visible={createLoading}
        onClcoseClick={() => {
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
                      width: wp(65),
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
                      backgroundColor: Types.COLORS.hexWhite,
                    }}
                    onPress={() => {
                      if (actionGrpName) {
                        setCongratulationContent(1);
                        addActionGroupOnServer(null);
                      }
                    }}
                    text={Constants.TXTS[props.language].confirm}
                    text2={''}
                    customTxtStyle={{
                      size: wp(4),
                      x: wp(8),
                      y: wp(7),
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
                  {/* <Pressable
                    onPress={() => {
                      if (actionGrpName) {
                        setCongratulationContent(1);
                        addActionGroupOnServer(null);
                      }
                    }}
                    android_ripple={{
                      color: Types.COLORS.hexLightGreen,
                      foreground: true,
                    }}
                    style={({pressed}) => [styles.appUserBtn]}>
                    <Text
                      style={[
                        styles.addAccessHeader,
                        {
                          fontFamily: Types.FONTS[props.language],
                        },
                      ]}>
                      {Constants.TXTS[props.language].confirm}
                    </Text>
                  </Pressable> */}
                </View>
              </View>
            </View>
          ) : congratulationContent == 1 ? (
            <View style={styles.contentWrapper}>
              <Text style={styles.modalHeaderTxtStyle}>
                {Constants.TXTS[props.language].hoodActivationLoading}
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
                  {color: Types.COLORS.hexLightGreen},
                ]}>
                {Constants.TXTS[props.language].keyAdded}
              </Text>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {color: Types.COLORS.hexLightGreen},
                ]}>
                {Constants.TXTS[props.language].hoodAdded}
              </Text>
            </View>
          )
        }
      />
    );
  };
  const setupLockOnServer = () => {
    setCreateLoading(true);
  };
  const addActionGroupOnServer = newAccessToken => {
    let actionGrpForServer = [];
    let states = [];
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // action type ids 5, 6, 7, 8
    //states 3, 4, 5, 6
    actionGrpForServer.push({
      action_type_id: 5,
      action_cmd_index_byte: 0, // 0 DC
      action_cmd_time_byte: 0, // 0 DC
    });
    actionGrpForServer.push({
      action_type_id: 6,
      action_cmd_index_byte: 0, // 0 DC
      action_cmd_time_byte: 0, // 0 DC
    });
    actionGrpForServer.push({
      action_type_id: 7,
      action_cmd_index_byte: 0, // 0 DC
      action_cmd_time_byte: 0, // 0 DC
    });
    actionGrpForServer.push({
      action_type_id: 8,
      action_cmd_index_byte: 0, // 0 DC
      action_cmd_time_byte: 0, // 0 DC
    });
    states.push({
      state_type_id: 3,
    });
    states.push({
      state_type_id: 4,
    });
    states.push({
      state_type_id: 5,
    });
    states.push({
      state_type_id: 6,
    });
    AddActionGroup(
      token,
      props.route.params.deviceId,
      props.route.params.zoneId,
      actionGrpName,
      props.publicKey,
      0, //localId
      6, // 6
      actionGrpForServer,
      states,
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
            localId: 0,
            UITypeId: 6,
            inviteToken: '',
            nonce: '',
            ownerId: '',
            isAuth: true,
            sessionEnable: true,
            isLimited: false,
            remainingTime: {},
            protocolType: 3,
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
                addActionGroupOnServer(response.data.access_token);
              }
            })
            .catch(_ => {
              // console.log('err in get token', err);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].somethingWrong,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
              setCreateLoading(false);
              setCongratulationContent(0);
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
          setCreateLoading(false);
          setCongratulationContent(0);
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
        // console.log('err in qr match:', error.substring(0, 5));
        setCreateLoading(false);
        setCongratulationContent(0);
      });
  };
  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text
          style={[
            styles.headerTxtStyle,
            {
              fontFamily: Types.FONTS[props.language],
            },
          ]}>
          {Constants.TXTS[props.language].hoodSetupLoading}
        </Text>
      </View>
      <View style={styles.imgWrapper}>
        <Image
          style={styles.imgStyle}
          source={Constants.IMAGES.cubeLightImage[3]}
        />
      </View>
      {setupSmartLockOnServer()}
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, publicKey, legacyUserId} =
    state.ProfileReducer;

  return {
    theme,
    language,
    accessToken,
    refreshToken,
    publicKey,
    legacyUserId,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
  addActionGroup,
};
export default connect(mapStateToProps, mapDispatchToProps)(CubeHoodActivation);
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  headerContainer: {
    width: wp(90),
    justifyContent: 'center',
    alignItems: 'center',
    height: wp(40),
  },
  headerTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(4.5),
  },
  btnWrapper: {
    flex: 0.7,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: 'blue',
  },
  contentWrapper: {
    alignItems: 'center',
    height: wp(45),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  modalHeaderTxtStyle: {
    fontFamily: Types.FONTS[0],
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(4.3),
  },
  activationModal: {
    width: wp(90),
    height: wp(90),
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: wp(5),
  },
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
  appUserBtn: {
    width: '50%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    // borderRadius: wp(3),
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: Types.COLORS.hexLightGrey,
    overflow: 'hidden',
  },
  addAccessHeader: {
    fontFamily: Types.FONTS[1],
    color: Types.COLORS.hexLightGreen,
    fontSize: wp(3.8),
    textAlign: 'center',
  },
  headerTxt: {
    fontFamily: Types.FONTS[0],
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.7),
    textAlign: 'center',
  },
  activationTopWrapper: {
    width: '100%',
    height: '70%',
    justifyContent: 'space-around',
    alignItems: 'center',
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
  imgWrapper: {
    flex: 0.5,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: 'blue',
  },
  imgStyle: {
    width: wp(70),
    height: wp(70),
    resizeMode: 'contain',
  },
});
