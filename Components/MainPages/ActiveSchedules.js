import React, {useState, useEffect, useRef} from 'react';
import {View, StyleSheet, FlatList} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {ListButtons, Waiting_Modal, SwitchButton} from '../Common';
import Toast from 'react-native-toast-message';
import {
  GetTokenAPI,
  PingAPI,
  GetActiveSchedules,
  ChangeScheduleState,
} from '../utils/PhoenixServer';
import {updateNotificationCount} from '../Redux/Actions/UserSettingsActions';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {Utils} from '../utils/BleLayers/BleUtils';
import {useFocusEffect} from '@react-navigation/native';
import * as PhoenixBleTypes from '../utils/PhoenixTypes';
import {PhoenixMessageHandler} from '../utils/tools';
import BleProtocol from '../utils/BleProtocol3.js';
let MessageHandler = new PhoenixMessageHandler();
let bleProtocol = new BleProtocol();

const ActiveSchedules = props => {
  const [modalLoading, setModalLoading] = useState(true);
  const [activeSchedulesList, setActiveSchedulesList] = useState([]);
  const deviceId = useRef();
  const sharedKey = useRef();
  const peripheral = useRef();
  useFocusEffect(
    React.useCallback(() => {
      PingAPI()
        .then(res => {
          fetchActiveSchedules();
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
    }, []),
  );
  useEffect(() => {
    const actionGrpIdx = props.actionGroupArray
      .map(item => item.actionGroupId)
      .indexOf(props.route.params.actionGrpId);

    deviceId.current = props.actionGroupArray[actionGrpIdx].deviceId;
    // invitedLocalId.current = props.actionGroupArray[actionGrpIdx].localId;
    // totalBtn.current = props.actionGroupArray[actionGrpIdx].actions.length;
    // console.log('our dev id:', deviceId.current);

    const deviceIdx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(deviceId.current);
    sharedKey.current = props.devicesArray[deviceIdx].sharedKey;
    peripheral.current = props.devicesArray[deviceIdx].peripheral;
  }, []);
  const fetchActiveSchedules = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    PingAPI()
      .then(() => {
        GetActiveSchedules(token, props.route.params.actionGrpId)
          .then(response => {
            if (response.statusCode == '200') {
              // console.log(
              //   'active schedulres:',
              //   JSON.stringify(response.data.found_schedules),
              // );
              setActiveSchedulesList(response.data.found_schedules);
              setModalLoading(false);
              // Toast.show({
              //   type: 'HoomSuccess',
              //   text1:
              //     props.language == 0
              //       ? response.message.fa
              //       : response.message.en,
              //   props: {
              //     rtl: props.language == 0 ? true : false,
              //     font: props.language,
              //   },
              // });
            } else if (response.statusCode == '401') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    fetchActiveSchedules(response.data.access_token);
                  }
                })
                .catch(error => {
                  setModalLoading(false);
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].somethingWrong,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                  // console.log('err in get token', err);
                });
            } else {
              setModalLoading(false);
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
          .catch();
      })
      .catch(() => {
        setModalLoading(false);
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
  const addScheduleHandler = () => {
    props.navigation.navigate('SchedulingHood', {
      actionGrpId: props.route.params.actionGrpId,
      actionType: 0, //Add a new schedule
      initialValues: null,
    });
  };
  const editHandler = item => {
    props.navigation.navigate('SchedulingHood', {
      actionGrpId: props.route.params.actionGrpId,
      actionType: 1, //edit an existed schedule
      initialValues: item,
    });
  };
  const changeProgramState = (switchState, scheduleId) => {
    setModalLoading(true);
    // console.log('program state:', switchState);
    // console.log('program scheduleId:', scheduleId);
    // ScheduleState == add schedule
    // extrapayload [byte 0 = scheduleId] / [byte 1 = isEnable]
    // response confirm
    // API ChangeScheduleState
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      PhoenixBleTypes.COMMAND_ID.SCHEDULE_STATE,
      2,
    );
    let extraPayload = new Uint8Array([scheduleId, switchState ? 1 : 0]);
    // console.log('schedule state extra payload:', extraPayload);
    bleProtocol
      .phoenixDoTheJob(
        peripheral.current,
        sharedKey.current,
        PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
        props.legacyUserId,
        PhoenixBleTypes.COMMAND_ID.REQUESTDATA,
        payload,
        extraPayload,
        null,
        null,
        null,
      )
      .then(res => {
        // console.log('change schedule state response %', res);
        bleProtocol.disconnect();
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              changeProgramStateOnServer(null, switchState, scheduleId);
            } else {
              setModalLoading(false);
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
            setModalLoading(false);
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
        // console.log('chnage schedule state error:', error);
        bleProtocol.disconnect();
        setModalLoading(false);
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
  const changeProgramStateOnServer = (
    newAccessToken,
    switchState,
    scheduleId,
  ) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    PingAPI()
      .then(() => {
        ChangeScheduleState(
          token,
          props.route.params.actionGrpId,
          scheduleId,
          switchState,
        )
          .then(response => {
            if (response.statusCode == '200') {
              fetchActiveSchedules();
            } else if (response.statusCode == '401') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    changeProgramStateOnServer(
                      response.data.access_token,
                      switchState,
                      scheduleId,
                    );
                  }
                })
                .catch(error => {
                  setModalLoading(false);
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].somethingWrong,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                  // console.log('err in get token', err);
                });
            } else {
              setModalLoading(false);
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
          .catch();
      })
      .catch(() => {
        setModalLoading(false);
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
  return (
    <View style={styles.container}>
      <ListButtons
        style={styles.animatedBtnStyle}
        textstyle={{
          fontSize: wp(4),
          color: Types.COLORS.hexDarkBlue,
          fontFamily: Types.FONTS[props.language],
        }}
        rtl={props.language == 0 ? true : false}
        hasTxt={true}
        selectedTxt={''}
        packageName={'Material'}
        iconname={'calendar-plus'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkGreen}
        buttonText={Constants.TXTS[props.language].addSchedule}
        onbuttonclick={addScheduleHandler}
      />
      {activeSchedulesList.length !== 0 ? (
        <FlatList
          data={activeSchedulesList}
          renderItem={({item}) => (
            <SwitchButton
              // key={item.schedule_local_id.toString()}
              viewWrapper={styles.btnStyle}
              textstyle={{
                fontSize: wp(4),
                color: Types.COLORS.hexDarkBlue,
                fontFamily: Types.FONTS[props.language],
              }}
              switchValue={item.is_enable}
              packageName={'Material'}
              iconname={'calendar-clock-outline'}
              iconsize={wp(6)}
              hasEdit={!item.is_fixed}
              iconcolor={Types.COLORS.hexDarkGreen}
              rtl={props.language == 0 ? true : false}
              buttonText={item.schedule_name}
              onEditAction={() => editHandler(item)}
              switchState={switchState => {
                changeProgramState(switchState, item.schedule_local_id);
              }}
            />
          )}
          keyExtractor={item => item.schedule_local_id}
        />
      ) : null}
      <Waiting_Modal
        visible={modalLoading}
        title={Constants.TXTS[props.language].pleaseWait}
        language={props.language}
      />
    </View>
  );
};
const mapStateToProps = state => {
  const {language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, legacyUserId} = state.ProfileReducer;
  const {devicesArray} = state.DeviceReducer;
  const {actionGroupArray} = state.ActionGroupReducer;

  return {
    legacyUserId,
    devicesArray,
    actionGroupArray,
    language,
    accessToken,
    refreshToken,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
  updateNotificationCount,
};
export default connect(mapStateToProps, mapDispatchToProps)(ActiveSchedules);
const styles = StyleSheet.create({
  animatedBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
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
});
