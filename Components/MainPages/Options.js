import React, {useState, useContext, useRef} from 'react';
import {ScrollView, StyleSheet, View, Text, Linking} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import {LocalSecureCache} from '../utils/tools';
import {logout} from '../Redux/Actions/ProfileActions';
import {
  LogOut,
  GetTokenAPI,
  PingAPI,
  SiteRegister,
} from '../utils/PhoenixServer';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import * as Constants from '../utils/Constants';
import {
  ListButtons,
  Blur_Modal_New,
  NeuMorphButton,
  Waiting_Modal,
} from '../Common';
import AuthContext from './AppContext';
import {useFocusEffect} from '@react-navigation/native';
import Toast from 'react-native-toast-message';

const Options = props => {
  // console.log('options page:', props.language);
  const [logoutModal, setLogoutModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const linkLoading = useRef(false);
  const {SignOut} = useContext(AuthContext);
  useFocusEffect(
    React.useCallback(() => {
      // console.log('key miay inja options???', props.language);
      props.navigation.setOptions({
        title: Constants.TXTS[props.language].options,
        tabBarLabelStyle: {fontFamily: Types.FONTS[props.language]},
        headerTitleStyle: {fontFamily: Types.FONTS[props.language]},
      });

      return () => {};
    }, [props.language]),
  );
  const devicesHandler = () => {
    PingAPI()
      .then(res => {
        props.navigation.navigate('Devices');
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
  };
  // const handleZones = () => {
  //   props.navigation.navigate('Zones');
  // };
  const autoLogin = (siteURL, token) => {
    // console.log('token:', token);
    let url =
      'https://www.smarthoom.com/' +
      '?rest_route=' +
      '/simple-jwt-login/v1/autologin' +
      '&JWT=' +
      token +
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
            linkLoading.current = false;
            Linking.openURL(url);
          } else {
            setModalLoading(false);
            linkLoading.current = false;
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
        linkLoading.current = false;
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
  const register = url => {
    linkLoading.current = true;
    GetTokenAPI(props.refreshToken)
      .then(response => {
        // console.log('response in get token', response);
        // loadingModuleRef.current.makeInvisible();
        if (response.statusCode == '200') {
          let tmpToken = response.data.access_token;
          props.updateAccessToken(response.data.access_token);
          SiteRegister(props.email, props.phoneNumber, props.displayName)
            .then(response => {
              // console.log('res site register:', response);
              if (response.status == '201') {
                autoLogin(url, tmpToken);
              } else if (
                response.status == '400' &&
                response.data.code.toString().includes('exists')
              ) {
                autoLogin(url, tmpToken);
              } else {
                setModalLoading(false);
                linkLoading.current = false;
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
            .catch(error => {
              setModalLoading(false);
              linkLoading.current = false;
              // console.log('err:', err);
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
          setModalLoading(false);
          linkLoading.current = false;
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].networkError,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(error => {
        setModalLoading(false);
        linkLoading.current = false;
        // console.log('err:', err);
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
  const openLink = url => {
    if (linkLoading.current) return;
    setModalLoading(true);
    PingAPI()
      .then(res => {
        register(url);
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
  const handleLogOut = newAccessToken => {
    // console.log('log out called!');
    let token = !newAccessToken ? props.accessToken : newAccessToken;
    PingAPI()
      .then(res => {
        LogOut(token, props.userId, props.publicKey, props.refreshToken)
          .then(response => {
            // console.log('response in logout:', response);
            if (response.statusCode == '200') {
              LocalSecureCache.deleteItemSecure('Logs')
                .then(response => {
                  // console.log('delete:', response);
                })
                .catch(error => {
                  // console.log('err in delete:', err);
                });
              setLogoutModal(false);
              props.logout('logout');
              SignOut();
            } else if (response.statusCode == '401') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  // console.log('response in get token', response);
                  // loadingModuleRef.current.makeInvisible();
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    handleLogOut(response.data.access_token);
                  }
                })
                .catch(error => {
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
          .catch(error => {
            // console.log('err in logout:', err);
          });
      })
      .catch(error => {
        setLogoutModal(false);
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
  const signout = () => {
    return (
      <Blur_Modal_New
        visible={logoutModal}
        onClcoseClick={() => {
          setLogoutModal(false);
        }}
        onOutsideClickHandler={() => {
          setLogoutModal(false);
        }}
        iconName={'logout'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexRedBadge}
        content={
          <View style={styles.logoutWrapper}>
            <Text
              style={[
                styles.logoutTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].logOutConfirm}
            </Text>
            <View style={styles.modalBtnWrapper}>
              <NeuMorphButton
                innerStyle={{
                  width: wp(40),
                  height: wp(18),
                  // alignSelf: 'center',
                  backgroundColor: Types.COLORS.hexWhite,
                }}
                gradientArray={[
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]}
                isDisable={false}
                pressableView={true}
                onPress={() => {
                  // console.log('logout canceled!');
                  setLogoutModal(false);
                }}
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
                //   // padding: wp(0.5),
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
                  // alignSelf: 'center',
                  backgroundColor: Types.COLORS.hexWhite,
                }}
                onPress={handleLogOut}
                pressableView={true}
                isDisable={false}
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
        }
      />
    );
  };
  const handleSupport = () => {
    props.navigation.navigate('Support');
  };
  // const newUpdates = () => {
  //   return (
  //     <Blur_Modal_New
  //       visible={appVersionModal}
  //       onClcoseClick={() => {
  //         setAppVersionModal(false);
  //       }}
  //       onOutsideClickHandler={() => {
  //         setAppVersionModal(false);
  //       }}
  //       iconName={'cellphone'}
  //       iconSize={wp(9)}
  //       iconColor={Types.COLORS.hexDarkGreen}
  //       content={
  //         <View style={styles.newUpdatesWrapper}>
  //           {/* <View style={styles.scrollWrapper}> */}
  //           <ScrollView
  //             contentContainerStyle={{
  //               justifyContent: 'center',
  //               alignItems: 'center',
  //             }}>
  //             <Text
  //               style={[
  //                 styles.logoutTxt,
  //                 {fontFamily: Types.FONTS[props.language]},
  //               ]}>
  //               {Constants.TXTS[props.language].newUpdates}
  //             </Text>
  //           </ScrollView>
  //           {/* </View> */}
  //           <ButtonWithIcon
  //             style={{
  //               width: wp(55),
  //               height: wp(18),
  //               backgroundColor: Types.COLORS.hexWhiteNeuBg,
  //             }}
  //             gradientArray={[
  //               Types.COLORS.hexWhiteNeuBgGradient1,
  //               Types.COLORS.hexWhiteNeuBgGradient2,
  //             ]}
  //             onbuttonclick={() => setAppVersionModal(false)}
  //             textstyle={{
  //               fontSize: wp(4),
  //               // padding: wp(0.5),
  //               color: Types.COLORS.hexDarkBlue,
  //               fontFamily: Types.FONTS[props.language],
  //             }}
  //             buttonText={Constants.TXTS[props.language].gotIt}
  //           />
  //         </View>
  //       }
  //     />
  //   );
  // };
  return (
    <ScrollView style={styles.container}>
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
        iconname={'list'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkGreen}
        buttonText={Constants.TXTS[props.language].devices}
        onbuttonclick={devicesHandler}
      />
      {/* <ListButtons
        style={{
          marginHorizontal: wp(9),
          marginTop: wp(7),
          backgroundColor: Types.COLORS.hexWhite,
        }}
        textstyle={{
          fontSize: wp(4),
          // padding: wp(0.5),
          color: Types.COLORS.hexDarkBlue,
          fontFamily: Types.FONTS[props.language],
        }}
        rtl={props.language == 0 ? true : false}
        packageName={'Feather'}
        iconname={'map-pin'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkBlue}
        buttonText={Constants.TXTS[props.language].zone}
        onbuttonclick={handleZones}
      /> */}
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
        iconname={'shopping-cart'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkGreen}
        buttonText={Constants.TXTS[props.language].buyNow}
        onbuttonclick={() => openLink(Constants.SHORT_LINKS.appShop)}
      />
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
        iconname={'message-circle'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkGreen}
        buttonText={Constants.TXTS[props.language].support}
        onbuttonclick={handleSupport}
      />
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
        iconname={'info'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkGreen}
        buttonText={Constants.TXTS[props.language].aboutUs}
        onbuttonclick={() => openLink(Constants.SHORT_LINKS.appAboutUs)}
      />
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
        iconname={'shield-alert-outline'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkGreen}
        buttonText={Constants.TXTS[props.language].privacyPolicy}
        onbuttonclick={() => openLink(Constants.SHORT_LINKS.privacyPolicy)}
      />
      <ListButtons
        style={styles.btnStyle}
        textstyle={{
          fontSize: wp(4),
          // padding: wp(0.5),
          color: Types.COLORS.hexDarkBlue,
          fontFamily: Types.FONTS[props.language],
        }}
        hasTxt={true}
        selectedTxt={Types.APP_VERSION[props.language]}
        rtl={props.language == 0 ? true : false}
        packageName={'Feather'}
        iconname={'smartphone'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkGreen}
        buttonText={Constants.TXTS[props.language].version}
        onbuttonclick={() => openLink(Constants.SHORT_LINKS.newVersion)}
      />
      <ListButtons
        style={styles.btnStyle}
        textstyle={{
          fontSize: wp(4),
          // padding: wp(0.5),
          color: Types.COLORS.hexRedBadge,
          fontFamily: Types.FONTS[props.language],
        }}
        rtl={props.language == 0 ? true : false}
        hasTxt={true}
        selectedTxt={''}
        packageName={'Feather'}
        iconname={'log-out'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexRedBadge}
        buttonText={Constants.TXTS[props.language].exit}
        onbuttonclick={() => setLogoutModal(true)}
      />
      <Waiting_Modal
        visible={modalLoading}
        title={Constants.TXTS[props.language].pleaseWait}
        language={props.language}
      />
      {signout()}
      {/* {newUpdates()} */}
    </ScrollView>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {
    publicKey,
    refreshToken,
    userId,
    displayName,
    phoneNumber,
    email,
    accessToken,
    legacyUserId,
  } = state.ProfileReducer;

  return {
    legacyUserId,
    accessToken,
    theme,
    language,
    publicKey,
    refreshToken,
    userId,
    displayName,
    phoneNumber,
    email,
  };
};
const mapDispatchToProps = {
  logout,
  updateAccessToken,
};
export default connect(mapStateToProps, mapDispatchToProps)(Options);
const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    marginVertical: wp(5),
  },
  logoutTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(5),
    marginBottom: wp(4),
    textAlign: 'center',
  },
  logoutWrapper: {
    alignItems: 'center',
    height: wp(70),
    justifyContent: 'space-around',
    padding: wp(8),
    width: wp(90),
  },
  modalBtnWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(14),
    justifyContent: 'space-around',
    width: wp(90),
    // backgroundColor: 'red'
  },
});
