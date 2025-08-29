import React, {useState, useCallback} from 'react';
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Linking,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {Notifications_List, Waiting_Modal} from '../Common';
import Toast from 'react-native-toast-message';
import {
  GetTokenAPI,
  PingAPI,
  GetUserNotifications,
} from '../utils/PhoenixServer';
import {updateNotificationCount} from '../Redux/Actions/UserSettingsActions';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {useFocusEffect} from '@react-navigation/native';

const Notifications = props => {
  const [modalLoading, setModalLoading] = useState(false);
  const [notifArray, setNotifArray] = useState([]);
  useFocusEffect(
    React.useCallback(() => {
      // console.log('key miay inja options???', props.language);
      props.navigation.setOptions({
        title: Constants.TXTS[props.language].notifications,
        tabBarLabelStyle: {fontFamily: Types.FONTS[props.language]},
        headerTitleStyle: {fontFamily: Types.FONTS[props.language]},
      });
      fetchUserNotification();
      return () => {
        setNotifArray([]);
      };
    }, [props.language]),
  );
  // const checkCountAndFetch = useCallback(() => {
  //   fetchUserNotification();
  // }, [props.notificationCount]);
  const setMemoizedArray = useCallback(notifications => {
    // console.log('notifs:', notifications);
    setNotifArray(notifications);
  }, []);
  const fetchUserNotification = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    PingAPI()
      .then(() => {
        GetUserNotifications(token)
          .then(response => {
            if (response.statusCode == '200') {
              // console.log(
              //   'notifs:',
              //   JSON.stringify(response.data.notifications),
              // );
              setMemoizedArray(response.data.notifications);
            } else if (response.statusCode == '401') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    fetchUserNotification(response.data.access_token);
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
                  // console.log('err in get token', err);
                });
            } else {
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
  const handleUrl = url => {
    setModalLoading(true);
    PingAPI()
      .then(res => {
        // console.log('url:', url);
        Linking.canOpenURL(url).then(supported => {
          if (supported) {
            setModalLoading(false);
            Linking.openURL(url);
          } else {
            setModalLoading(false);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].somethingWrong,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          }
        });
      })
      .catch(_ => {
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
  const listEmptyComponent = () => {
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
  };
  const renderItem = ({item}) => {
    return (
      <Notifications_List
        rtl={false}
        style={styles.deviceTypeWrapper}
        titleStyle={{fontSize: wp(4), color: Types.COLORS.hexDarkGreen}}
        descStyle={{fontSize: wp(2.6), color: Types.COLORS.hexDarkBlue}}
        font={Types.FONTS[props.language]}
        title={props.language == 0 ? item.notif_title.fa : item.notif_title.en}
        seenStatus={item.seen_status.is_seen}
        notifTypeId={item.notif_type_id}
        desc={
          props.language == 0
            ? item.notif_description.fa
            : item.notif_description.en
        }
        img={item.image}
        iconname={item.icon.icon_name}
        iconSize={wp(18)}
        iconColor={Types.COLORS.hexDarkBlue}
        disabled={item.landing_url !== '' ? false : true}
        onListClick={() => handleUrl(item.landing_url)}
      />
    );
  };
  return (
    <View style={styles.container}>
      <FlatList
        showsVerticalScrollIndicator={false}
        data={notifArray}
        style={{marginBottom: wp(20)}}
        ListEmptyComponent={listEmptyComponent}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        initialNumToRender={20}
        maxToRenderPerBatch={20}
        windowSize={20}
      />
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
  const {accessToken, refreshToken} = state.ProfileReducer;

  return {
    language,
    accessToken,
    refreshToken,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
  updateNotificationCount,
};
export default connect(mapStateToProps, mapDispatchToProps)(Notifications);
const styles = StyleSheet.create({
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
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    marginVertical: wp(5),
  },
  deviceTypeWrapper: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(35),
    width: wp(90),
    // elevation: wp(1),
    // margin: wp(2),
  },
});
