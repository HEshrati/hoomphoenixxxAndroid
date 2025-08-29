import React, {useState, useRef, useEffect, useContext} from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import {LocalSecureCache, languageDetector} from '../utils/tools';
import {logout, updateDisplayName} from '../Redux/Actions/ProfileActions';
import IconI from 'react-native-vector-icons/Ionicons';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import Toast from 'react-native-toast-message';
import AuthContext from './AppContext';
import {
  ListButtons,
  SwitchButton,
  Blur_Modal_New,
  AnimatedButton,
  NeuMorphButton,
  Input,
} from '../Common';
import {
  updateLanguage,
  updateTheme,
  updateSmsState,
  updateEmailState,
  updateNotifState,
} from '../Redux/Actions/UserSettingsActions';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {
  UpdateUserProfileAPI,
  GetTokenAPI,
  GetActiveSessions,
  DeleteUserAcount,
} from '../utils/PhoenixServer';
let hasUnsavedChanges = false;
let backData = null;
let lanDetector = 0;
const UserSettings = props => {
  // console.log('options page:', props.language);
  const {SignOut} = useContext(AuthContext);
  const [languageModal, setLanguageModal] = useState(false);
  const [displayName, setDisplayName] = useState(props.displayName);
  const [themeModal, setThemeModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [languageSelected, setLanguageSelected] = useState(props.language);
  const [themeSelected, setThemeSelected] = useState(props.theme);
  const [updated, setUpdated] = useState(false);
  const [modalMsgState, setModalMsgState] = useState(0);
  const [userSessions, setUserSessions] = useState([]);
  const tmpDisplayName = useRef(props.displayName);
  const smsState = useRef(props.smsState);
  const notifState = useRef(props.notifState);
  const emailState = useRef(props.emailState);
  let language = ['فا', 'En'];
  useEffect(
    () => props.navigation.addListener('beforeRemove', handleBackBtn),
    [props.navigation, hasUnsavedChanges],
  );
  useEffect(() => {
    lanDetector = languageDetector.isProbablyArabic(props.displayName);
  }, []);
  const handleBackBtn = e => {
    if (!hasUnsavedChanges) {
      return;
    }
    e.preventDefault();
    backData = e.data;
    // setCreateLoading(true);
    confirmHandle();
  };
  const handleLanguageSelection = languageIdx => {
    // console.log('inside language selection');
    hasUnsavedChanges = true;
    setLanguageSelected(languageIdx);
    props.updateLanguage(languageIdx);
    setLanguageModal(false);
  };
  const handleThemeSelection = themeIdx => {
    setThemeSelected(themeIdx);
    props.updateTheme(themeIdx);
    setThemeModal(false);
  };
  const changeLanguageModal = () => {
    return (
      <Blur_Modal_New
        visible={languageModal}
        onClcoseClick={() => {
          setLanguageModal(false);
        }}
        onOutsideClickHandler={() => setLanguageModal(false)}
        imgUrl={require('../../assets/images/changeLan.png')}
        imgStyle={{tintColor: Types.COLORS.hexDarkBlue}}
        content={
          <View style={styles.languageModal}>
            <Text
              style={[
                styles.languageHeaderTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].selectLan}
            </Text>
            <View style={styles.lanWrapper}>
              <TouchableOpacity
                onPress={() => handleLanguageSelection(0)}
                style={[styles.modalTouch]}>
                <Text
                  style={[
                    styles.modalTxtStyle,
                    {
                      fontFamily: Types.FONTS[0],
                    },
                  ]}>
                  {Constants.TXTS[0].language}
                </Text>
                {languageSelected == 0 ? (
                  <IconI
                    name={'radio-button-on'}
                    size={wp(7)}
                    color={Types.COLORS.hexLightGreen}
                  />
                ) : (
                  <IconI
                    name={'radio-button-off'}
                    size={wp(7)}
                    color={Types.COLORS.hexLightGrey}
                  />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleLanguageSelection(1)}
                style={[
                  styles.modalTouch,
                  {borderTopWidth: 0.5, borderColor: Types.COLORS.hexgrey},
                ]}>
                <Text
                  style={[
                    styles.modalTxtStyle,
                    {
                      fontFamily: Types.FONTS[1],
                    },
                  ]}>
                  {Constants.TXTS[1].language}
                </Text>
                {languageSelected == 1 ? (
                  <IconI
                    name={'radio-button-on'}
                    size={wp(7)}
                    color={Types.COLORS.hexLightGreen}
                  />
                ) : (
                  <IconI
                    name={'radio-button-off'}
                    size={wp(7)}
                    color={Types.COLORS.hexLightGrey}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        }
      />
    );
  };
  const changeThemeModal = () => {
    return (
      <Blur_Modal_New
        visible={themeModal}
        onClcoseClick={() => {
          setThemeModal(false);
        }}
        onOutsideClickHandler={() => setThemeModal(false)}
        iconName={'brush-variant'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={styles.languageModal}>
            <Text
              style={[
                styles.languageHeaderTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].selectTheme}
            </Text>
            <View style={styles.lanWrapper}>
              <TouchableOpacity
                onPress={() => handleThemeSelection(0)}
                style={[styles.modalTouch]}>
                <Text
                  style={[
                    styles.modalTxtStyle,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].themes[0]}
                </Text>
                {themeSelected == 0 ? (
                  <IconI
                    name={'radio-button-on'}
                    size={wp(7)}
                    color={Types.COLORS.hexLightGreen}
                  />
                ) : (
                  <IconI
                    name={'radio-button-off'}
                    size={wp(7)}
                    color={Types.COLORS.hexLightGrey}
                  />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleThemeSelection(1)}
                style={[
                  styles.modalTouch,
                  {borderTopWidth: 0.5, borderColor: Types.COLORS.hexgrey},
                ]}>
                <Text
                  style={[
                    styles.modalTxtStyle,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].themes[1]}
                </Text>
                {themeSelected == 1 ? (
                  <IconI
                    name={'radio-button-on'}
                    size={wp(7)}
                    color={Types.COLORS.hexLightGreen}
                  />
                ) : (
                  <IconI
                    name={'radio-button-off'}
                    size={wp(7)}
                    color={Types.COLORS.hexLightGrey}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        }
      />
    );
  };
  const successModal = () => {
    return (
      <Blur_Modal_New
        visible={createLoading}
        onClcoseClick={() => {
          setCreateLoading(false);
        }}
        iconName={'check-bold'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexLightGreen}
        // innerCircleStyle={Types.COLORS.hexLightGreen}
        content={
          <View style={styles.contentWrapper}>
            <Text
              style={[
                styles.modalHeaderTxtStyle,
                {color: Types.COLORS.hexLightGreen},
              ]}>
              {Constants.TXTS[props.language].userUpdated}
            </Text>
          </View>
        }
      />
    );
  };
  useEffect(() => {
    // BackHandler.addEventListener('hardwareBackPress', _handleBackButtonOnClick);
    getUserSessions(null);
    // return () =>
    //   BackHandler.removeEventListener(
    //     'hardwareBackPress',
    //     _handleBackButtonOnClick,
    //   );
  }, []);
  // const _handleBackButtonOnClick = () => {
  //   confirmHandle();
  // };
  const getUserSessions = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetActiveSessions(token)
      .then(res => {
        // console.log(
        //   'res in get user language:',
        //   res.data.user_settings.language.language_id,
        // );
        if (res.statusCode == '200') {
          setUserSessions(res.data.sessions);
          props.updateLanguage(res.data.user_settings.language.language_id);
          setLanguageSelected(res.data.user_settings.language.language_id);
          props.updateTheme(res.data.user_settings.theme.theme_id);
          setThemeSelected(res.data.user_settings.theme.theme_id);
          props.updateSmsState(res.data.user_settings.sms_on);
          smsState.current = res.data.user_settings.sms_on;
          props.updateEmailState(res.data.user_settings.email_on);
          emailState.current = res.data.user_settings.email_on;
          props.updateNotifState(res.data.user_settings.notif_on);
          notifState.current = res.data.user_settings.notif_on;
          setUpdated(true);
        } else if (res.message == 'jwt expired') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getUserSessions(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
            });
        } else {
          Toast.show({
            type: 'HoomError',
            text1: props.language == 0 ? res.message.fa : res.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(error => {
        // console.log('err in update profile');
      });
  };
  const confirmHandle = newAccessToken => {
    setCreateLoading(true);
    // console.log('acc token', props.accessToken);
    // console.log('new acc token', newAccessToken);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    let settings = {
      theme_id: themeSelected,
      language_id: languageSelected,
      sms_on: smsState.current,
      email_on: emailState.current,
      notif_on: notifState.current,
    };
    // console.log('displayName:', tmpDisplayName.current);
    UpdateUserProfileAPI(
      settings,
      props.firstName,
      props.lastName,
      props.genderId,
      props.birthday,
      tmpDisplayName.current,
      props.picture,
      null,
      null,
      null,
      token,
    )
      .then(res => {
        // console.log('res in update profile:', res);
        if (res.statusCode == '200') {
          props.updateDisplayName(tmpDisplayName.current);
          props.updateSmsState(smsState.current);
          props.updateEmailState(emailState.current);
          props.updateNotifState(notifState.current);
          setCreateLoading(false);
          hasUnsavedChanges = false;
          props.navigation.dispatch(backData.action);
          // props.navigation.goBack();
        } else if (res.message == 'jwt expired') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                confirmHandle(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
            });
        } else {
          Toast.show({
            type: 'HoomError',
            text1: props.language == 0 ? res.message.fa : res.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(error => {
        // console.log('err in update profile');
      });
  };
  const handleDeleteUserAcount = newAccessToken => {
    setModalMsgState(1);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('props.accessToken:', props.accessToken);
    // console.log('token:', token);
    DeleteUserAcount(token)
      .then(res => {
        // console.log('res in delete user acc:', res);
        if (res.statusCode == '200') {
          LocalSecureCache.deleteItemSecure('Logs')
            .then(response => {
              // console.log('delete:', response);
            })
            .catch(error => {
              // console.log('err in delete:', error);
            });
          setModalMsgState(0);
          setDeleteModal(false);
          props.logout('logout');
          SignOut();
        } else if (res.statusCode == '401') {
          // console.log('go for update token');
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('token response:', response);
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                handleDeleteUserAcount(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', error);
              setDeleteModal(false);
              setModalMsgState(0);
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
          setDeleteModal(false);
          setModalMsgState(0);
          Toast.show({
            type: 'HoomError',
            text1: props.language == 0 ? res.message.fa : res.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(error => {
        // console.log('err in delete acc:', error);
        setDeleteModal(false);
        setModalMsgState(0);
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
  const deleteUserAcountModal = () => {
    return (
      <Blur_Modal_New
        visible={deleteModal}
        onClcoseClick={() => {
          setDeleteModal(false);
        }}
        onOutsideClickHandler={() => {
          setDeleteModal(false);
        }}
        iconName={'delete-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexRedBadge}
        content={
          modalMsgState == 0 ? (
            <View style={styles.deleteWrapper}>
              <Text
                style={[
                  styles.deleteTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].deleteAcountTxt}
              </Text>
              <View style={styles.modalBtnWrapper}>
                <NeuMorphButton
                  innerStyle={{
                    width: wp(40),
                    height: wp(18),
                    backgroundColor: Types.COLORS.hexWhite,
                  }}
                  onPress={() => setDeleteModal(false)}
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
                  //   color: Types.COLORS.hexDarkGreen,
                  //   // padding: wp(0.5),
                  //   fontFamily: Types.FONTS[props.language],
                  // }}
                  // buttonText={Constants.TXTS[props.language].no}
                />
                <NeuMorphButton
                  innerStyle={{
                    width: wp(40),
                    height: wp(18),
                    backgroundColor: Types.COLORS.hexWhite,
                  }}
                  gradientArray={[
                    Types.COLORS.hexRedGradient1,
                    Types.COLORS.hexRedGradient2,
                  ]}
                  onPress={() => handleDeleteUserAcount(null)}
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
          ) : (
            <View style={styles.deletingActionGrpWrapper}>
              <Text
                style={[
                  styles.deletingActionGrpTxtHeader,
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
          )
        }
      />
    );
  };
  if (updated) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={{paddingVertical: wp(5)}}>
        <AnimatedButton
          canvaStyle={styles.btnStyle}
          style={{
            marginHorizontal: wp(9),
            // marginBottom: wp(5),
            // backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          dataLen={3}
          rtl={props.language == 0 ? true : false}
          packageName={'Feather'}
          iconname={'edit'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].displayName}>
          <View style={styles.editNameWrapper}>
            <Input
              autoComplete={'name-family'}
              canvaStyle={{width: wp(77), height: wp(18)}}
              style={styles.inputStyle}
              iconWrapper={{left: wp(65)}}
              textInputStyle={{
                fontSize: wp(3.5),
                paddingHorizontal: wp(4),
                color: Types.COLORS.hexDarkBlue,
              }}
              rtl={props.language == 0 ? true : false}
              editableInput={true}
              txtFocus={true}
              placeholderTextColor={Types.COLORS.hexLightGrey}
              placeholder={Constants.TXTS[props.language].displayName}
              keyboardType="email-address"
              font={Types.FONTS[lanDetector]}
              returnKeyType="done"
              selectionColor={Types.COLORS.hexDarkBlue}
              onChangeText={name => {
                setDisplayName(name);
                tmpDisplayName.current = name;
                hasUnsavedChanges = true;
              }}
              value={displayName}
              iconName="user"
              iconSize={wp(6)}
              iconColor={Types.COLORS.hexDarkGreen}
            />
          </View>
        </AnimatedButton>
        <ListButtons
          style={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            // padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          hasTxt={true}
          selectedTxt={language[props.language]}
          rtl={props.language == 0 ? true : false}
          imgUrl={require('../../assets/images/changeLan.png')}
          imgStyle={{
            tintColor: Types.COLORS.hexDarkGreen,
            paddingRight: wp(10),
          }}
          buttonText={Constants.TXTS[props.language].chooseLan}
          onbuttonclick={() => setLanguageModal(true)}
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
          hasTxt={true}
          selectedTxt={Constants.TXTS[props.language].themes[props.theme]}
          packageName={'Material'}
          iconname={'brush-variant'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkBlue}
          rtl={props.language == 0 ? true : false}
          buttonText={Constants.TXTS[props.language].theme}
          onbuttonclick={() => setThemeModal(true)}
        /> */}
        <SwitchButton
          viewWrapper={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          switchValue={props.notifState}
          packageName={'Feather'}
          iconname={'bell'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          rtl={props.language == 0 ? true : false}
          buttonText={Constants.TXTS[props.language].notificationCenter}
          switchState={switchState => {
            notifState.current = switchState;
            hasUnsavedChanges = true;
          }}
        />
        <SwitchButton
          viewWrapper={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          switchValue={props.emailState}
          packageName={'Feather'}
          iconname={'mail'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          rtl={props.language == 0 ? true : false}
          buttonText={Constants.TXTS[props.language].emailCenter}
          switchState={switchState => {
            emailState.current = switchState;
            hasUnsavedChanges = true;
          }}
        />
        <SwitchButton
          viewWrapper={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          switchValue={props.smsState}
          packageName={'Material'}
          iconname={'comment-text-outline'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          rtl={props.language == 0 ? true : false}
          buttonText={Constants.TXTS[props.language].smsCenter}
          switchState={switchState => {
            smsState.current = switchState;
            hasUnsavedChanges = true;
          }}
        />
        <AnimatedButton
          canvaStyle={styles.btnStyle}
          style={{
            marginHorizontal: wp(9),
            // backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
          textstyle={{
            fontSize: wp(4),
            // padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          dataLen={userSessions.length}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'account-clock-outline'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].sessions}>
          {userSessions.map((item, index) => (
            <View key={index} style={styles.sessionWrapper}>
              <Text
                style={{
                  fontSize: wp(3.5),
                  color: Types.COLORS.hexLightGrey,
                  fontFamily: Types.FONTS[props.language],
                }}>
                {item.created_at.substring(0, item.created_at.indexOf('T'))}
              </Text>
              <Text
                style={{
                  fontSize: wp(3.5),
                  color: Types.COLORS.hexLightGrey,
                  fontFamily: Types.FONTS[props.language],
                }}>
                {item.device_info.manufacturer}
              </Text>
            </View>
          ))}
        </AnimatedButton>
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
          packageName={'Material'}
          iconname={'delete-outline'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexRedBadge}
          buttonText={Constants.TXTS[props.language].deleteAcount}
          onbuttonclick={() => setDeleteModal(true)}
        />
        {changeLanguageModal()}
        {changeThemeModal()}
        {successModal()}
        {deleteUserAcountModal()}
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
  const {theme, language, smsState, emailState, notifState} =
    state.UserSettingsReducer;
  const {
    firstName,
    displayName,
    lastName,
    genderId,
    birthday,
    picture,
    accessToken,
    refreshToken,
  } = state.ProfileReducer;
  return {
    theme,
    language,
    firstName,
    displayName,
    lastName,
    genderId,
    birthday,
    picture,
    accessToken,
    refreshToken,
    smsState,
    emailState,
    notifState,
  };
};
const mapDispatchToProps = {
  logout,
  updateDisplayName,
  updateLanguage,
  updateTheme,
  updateSmsState,
  updateEmailState,
  updateNotifState,
  updateAccessToken,
};
export default connect(mapStateToProps, mapDispatchToProps)(UserSettings);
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
  connectionErrWrapper: {
    alignItems: 'center',
    height: wp(50),
    justifyContent: 'center',
    width: wp(100),
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
  },
  contentWrapper: {
    alignItems: 'center',
    height: wp(45),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  deleteTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(3.5),
    marginBottom: wp(2),
    textAlign: 'center',
  },
  deleteWrapper: {
    alignItems: 'center',
    height: wp(70),
    justifyContent: 'space-around',
    padding: wp(8),
    width: wp(90),
  },
  deletingActionGrpTxtHeader: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  deletingActionGrpWrapper: {
    alignItems: 'center',
    height: wp(55),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  editNameWrapper: {
    alignItems: 'center',
    height: wp(28),
    justifyContent: 'center',
    width: wp(78),
    // backgroundColor: 'red',
  },
  inputStyle: {
    alignSelf: 'center',
    height: wp(18),
    width: wp(77),
  },
  lanWrapper: {
    alignItems: 'center',
    height: wp(40),
    justifyContent: 'center',
    width: '80%',
  },
  languageHeaderTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.2),
    paddingVertical: wp(3),
  },
  languageModal: {
    alignItems: 'center',
    height: wp(75),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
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
  modalHeaderTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.3),
  },
  modalTouch: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 54,
    justifyContent: 'space-between',
    width: '100%',
  },
  modalTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(4),
  },
  sessionWrapper: {
    alignItems: 'center',
    borderTopColor: Types.COLORS.hexLightGrey,
    borderTopWidth: 1,
    flexDirection: 'row',
    height: wp(7),
    justifyContent: 'space-between',
    width: wp(69),
    // backgroundColor: 'red'
  },
});
