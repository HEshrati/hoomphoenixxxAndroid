import React, {useState, useEffect} from 'react';
import {StyleSheet, Text, View, FlatList, Linking} from 'react-native';
import * as Types from '../utils/Types';
import Toast from 'react-native-toast-message';
import {wp} from '../Common/styles/CustomStyle';
import * as Constants from '../utils/Constants';
import {Settings_List, Waiting_Modal} from '../Common';
import {connect} from 'react-redux';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {
  PingAPI,
  GetTokenAPI,
  GetAvailableUpdates,
  SiteRegister,
} from '../utils/PhoenixServer';

const AvailableUpdates = props => {
  const [listArray, setListArray] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  useEffect(() => {
    PingAPI()
      .then(() => {
        // console.log('we have ping');
        getUpdates();
      })
      .catch(() => {
        // console.log('we dont have ping');
        Toast.show({
          type: 'HoomError',
          text1: Constants.TXTS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  }, []);
  const getUpdates = newAccessToken => {
    setIsFetching(false);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetAvailableUpdates(token, props.route.params.deviceId)
      .then(response => {
        // console.log('response:', response);
        // console.log('response:', response.data.updates);
        if (response.statusCode == '200') {
          //set into an array
          setListArray(response.data.updates);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getUpdates(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              Toast.show({
                type: 'HoomError',
                text1: Constants.TXTS[props.language].somethingWrong,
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
      .catch(error => {
        // console.log('err in getting updates:', err);
        Toast.show({
          type: 'HoomError',
          text1: Constants.TXTS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const onRefreshList = () => {
    setIsFetching(true);
    getUpdates();
  };
  const listEmptyComponent = () => {
    return (
      <View style={styles.errWrapper}>
        <Text style={styles.networkErrTxt}>
          {Constants.TXTS[props.language].netErr}
        </Text>
      </View>
    );
  };
  const updateHandler = (updateType, link) => {
    if (updateType == 2) {
      props.navigation.navigate('DeviceFirmwareUpdate', {
        deviceId: props.route.params.deviceId,
        protocolType: props.route.params.protocolType,
        firmwareVersion: '',
        serverFirmwareVersion: '',
        fileName: '',
        firmwarePath: '',
      });
    } else {
      setModalLoading(true);
      handleShopLink(link);
    }
  };
  const handleShopLink = link => {
    SiteRegister(props.email, props.phoneNumber, props.displayName)
      .then(response => {
        // console.log('res site register:', response);
        if (response.status == '201') {
          autoLoginForShop(link);
        } else if (
          response.status == '400' &&
          response.data.code.toString().includes('exists')
        ) {
          autoLoginForShop(link);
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
      })
      .catch(_ => {
        // console.log('err:', err);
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
  const autoLoginForShop = siteURL => {
    let url =
      'https://www.smarthoom.com/' +
      '?rest_route=' +
      '/simple-jwt-login/v1/autologin' +
      '&JWT=' +
      props.accessToken +
      '&redirectUrl=' +
      siteURL +
      '&phoenix_id=' +
      props.legacyUserId;
    // console.log('url:', url);
    PingAPI()
      .then(res => {
        // console.log('ping:', res);
        Linking.canOpenURL(url).then(supported => {
          // console.log('supported:', supported);
          if (supported) {
            setModalLoading(false);
            Linking.openURL(url);
          } else {
            setModalLoading(false);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].errorInCommunication,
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
  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.txtStyle,
          {
            fontFamily: Types.FONTS[props.language],
            textAlign: props.language == 0 ? 'right' : 'left',
          },
        ]}>
        {Constants.TXTS[props.language].updateDescription}
      </Text>
      <FlatList
        style={styles.listStyle}
        showsVerticalScrollIndicator={false}
        onRefresh={onRefreshList}
        refreshing={isFetching}
        data={listArray}
        ListEmptyComponent={listEmptyComponent}
        renderItem={({item}) => (
          <Settings_List
            rtl={false}
            style={styles.deviceTypeWrapper}
            titleStyle={{fontSize: wp(4), color: Types.COLORS.hexDarkGreen}}
            descStyle={{fontSize: wp(3), color: Types.COLORS.hexDarkBlue}}
            font={Types.FONTS[props.language]}
            fromServer={true}
            title={props.language == 1 ? item.title.en : item.title.fa}
            desc={
              props.language == 1 ? item.description.en : item.description.fa
            }
            img={item.pic}
            onListClick={() => updateHandler(item.update_type, item.shop_link)}
          />
        )}
        keyExtractor={index => index * Math.random()}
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
  const {theme, language} = state.UserSettingsReducer;
  const {
    accessToken,
    refreshToken,
    email,
    phoneNumber,
    displayName,
    legacyUserId,
  } = state.ProfileReducer;
  return {
    theme,
    language,
    accessToken,
    refreshToken,
    email,
    phoneNumber,
    displayName,
    legacyUserId,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(mapStateToProps, mapDispatchToProps)(AvailableUpdates);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    // justifyContent: 'center',
  },
  deviceTypeWrapper: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(40),
    width: wp(85),
    // elevation: wp(1),
  },
  errWrapper: {
    alignItems: 'center',
    height: wp(20),
    justifyContent: 'center',
    marginTop: wp(10),
    width: wp(60),
  },
  listStyle: {flex: 0.5, marginVertical: wp(2)},
  networkErrTxt: {
    color: Types.COLORS.hexRedBadge,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
    textAlign: 'center',
  },
  txtStyle: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    marginVertical: wp(7),
    paddingHorizontal: wp(10),
    textAlign: 'left',
  },
});
