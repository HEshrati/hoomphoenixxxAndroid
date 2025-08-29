import React, {useState} from 'react';
import {Text, View, StyleSheet, Image, ActivityIndicator} from 'react-native';
import {wp, hp} from '../Common/styles/CustomStyle';
import Toast from 'react-native-toast-message';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {NeuMorphButton, Input} from '../Common';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {
  GetMemberInfo,
  GetTokenAPI,
  PingAPI,
  InstallerMatch,
} from '../utils/PhoenixServer';
const AddInstaller = props => {
  // console.log('props inside add installer:', props.route.params);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [getInfo, setGetInfo] = useState(true);
  const [installerInfo, setInstallerInfo] = useState();
  const installerInfoHandler = newAccessToken => {
    setConfirmLoading(true);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    PingAPI()
      .then(() => {
        // console.log('we have ping');
        if (phoneNumber) {
          GetMemberInfo(token, phoneNumber)
            .then(response => {
              // console.log('installer info:', response.data);
              if (response.statusCode == '200') {
                setInstallerInfo(response.data);
                setGetInfo(false);
                setConfirmLoading(false);
                // console.log('response get user info:', response.data.users[0]);
              } else if (response.statusCode == '401') {
                GetTokenAPI(props.refreshToken)
                  .then(response => {
                    if (response.statusCode == '200') {
                      props.updateAccessToken(response.data.access_token);
                      installerInfoHandler(response.data.access_token);
                    }
                  })
                  .catch(error => {
                    setConfirmLoading(false);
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
                setConfirmLoading(false);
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
            .catch(() => {
              setConfirmLoading(false);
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
          setConfirmLoading(false);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].enterPhone,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(() => {
        // console.log('we dont have ping');
        setConfirmLoading(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.TXTS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const addInstallerHandler = newAccessToken => {
    setConfirmLoading(true);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    InstallerMatch(
      token,
      props.route.params.deviceId,
      installerInfo.member_details.member_id,
    ).then(response => {
      // console.log('installer match:', response);
      if (response.statusCode == '200') {
        Toast.show({
          type: 'HoomSuccess',
          text1:
            props.language == 0 ? response.message.fa : response.message.en,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        setTimeout(() => {
          setConfirmLoading(false);
          props.navigation.pop(3);
        }, 2500);
        // console.log('response get user info:', response.data.users[0]);
      } else if (response.statusCode == '401') {
        GetTokenAPI(props.refreshToken)
          .then(response => {
            if (response.statusCode == '200') {
              props.updateAccessToken(response.data.access_token);
              addInstallerHandler(response.data.access_token);
            }
          })
          .catch(error => {
            setConfirmLoading(false);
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
        setConfirmLoading(false);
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
    });
  };
  if (getInfo) {
    const dynamicStyle = {
      txtStyles: {
        textAlign: props.language == 1 ? 'left' : 'right',
        alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
        fontFamily: Types.FONTS[props.language],
      },
    };
    return (
      <View style={styles.container}>
        <View style={styles.installerIconWrraper}>
          <Image
            style={styles.image}
            source={Constants.IMAGES.backgrounds.installer}
          />
        </View>
        <View style={styles.txtWrapper}>
          <Text style={[styles.headerTxt, dynamicStyle.txtStyles]}>
            {Constants.TXTS[props.language].assignInstaller}
          </Text>
          <Text style={[styles.headerDescTxt, dynamicStyle.txtStyles]}>
            {Constants.TXTS[props.language].assignInstallerDesc}
          </Text>
          <Text style={[styles.inputHeaderTxt, dynamicStyle.txtStyles]}>
            {Constants.TXTS[props.language].contactPhone}
          </Text>
        </View>
        <Input
          autoComplete={'username'}
          type={''}
          rtl={props.language == 0 ? true : false}
          canvaStyle={{width: wp(85), height: wp(18)}}
          style={styles.inputStyle}
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          placeholderTextColor={Types.COLORS.hexLightGrey}
          placeholder={Constants.TXTS[props.language].contactPhone}
          editableInput={true}
          txtFocus={true}
          keyboardType="default"
          font={Types.FONTS[props.language]}
          returnKeyType="done"
          selectionColor={Types.COLORS.hexDarkBlue}
          onChangeText={phone => {
            setPhoneNumber(phone);
          }}
          value={phoneNumber}
          iconName="user-plus"
          iconSize={wp(7)}
          iconColor={Types.COLORS.hexDarkGreen}
        />
        <NeuMorphButton
          innerStyle={styles.btnStyle}
          gradientArray={[
            Types.COLORS.hexLightGreenGradient3,
            Types.COLORS.hexLightGreenGradient4,
          ]}
          onPress={installerInfoHandler}
          loadingStyle={styles.loadingStyle}
          loading={confirmLoading}
          text={
            !confirmLoading ? Constants.TXTS[props.language].continueTxt : ''
          }
          text2={''}
          customTxtStyle={{
            // color: Types.COLORS.black,
            size: wp(4),
            x: wp(32),
            y: wp(7),
          }}
          itemSelected={true}
          // textstyle={{
          //   fontSize: wp(4),
          //   color: Types.COLORS.hexWhite2,
          //   fontFamily: Types.FONTS[props.language],
          // }}
          // buttonText={Constants.TXTS[props.language].continueTxt}
        />
        {/* {confirmLoading && (
          <ActivityIndicator
            size="small"
            style={styles.indicatorStyle}
            color={Types.COLORS.hexWhite2}
          />
        )} */}
      </View>
    );
  } else {
    return (
      <View style={styles.installerContainer}>
        <View style={styles.profileWrapper}>
          <View style={styles.profileImageWrapper}>
            <Image
              style={styles.img}
              source={{uri: installerInfo.member_details.profile.avatar}}
            />
          </View>
          <View style={styles.profileDetailsWrapper}>
            <View
              style={[
                styles.nameWrapper,
                {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
              ]}>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].installerName}
              </Text>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {installerInfo.member_details.profile.display_name}
              </Text>
            </View>
            <View
              style={[
                styles.nameWrapper,
                {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
              ]}>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].installerNumber}
              </Text>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {installerInfo.member_details.profile.phone_number}
              </Text>
            </View>
            <View
              style={[
                styles.nameWrapper,
                {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
              ]}>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].installerEmail}
              </Text>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {installerInfo.member_details.profile.email_address
                  ? installerInfo.member_details.profile.email_address
                  : '_'}
              </Text>
            </View>
            <View
              style={[
                styles.nameWrapper,
                {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
              ]}>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].installerRate}
              </Text>
              <Text
                style={[
                  styles.txtSyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {installerInfo.member_details.rate}
              </Text>
            </View>
          </View>
        </View>
        <NeuMorphButton
          innerStyle={styles.btnStyle}
          gradientArray={[
            Types.COLORS.hexLightGreenGradient3,
            Types.COLORS.hexLightGreenGradient4,
          ]}
          text={
            !confirmLoading ? Constants.TXTS[props.language].continueTxt : ''
          }
          text2={''}
          customTxtStyle={{
            size: wp(4),
            x: wp(32),
            y: wp(7),
          }}
          itemSelected={true}
          loadingStyle={styles.loadingStyle}
          // textstyle={{
          //   fontSize: wp(4),
          //   color: Types.COLORS.hexWhite2,
          //   fontFamily: Types.FONTS[props.language],
          // }}
          // buttonText={Constants.TXTS[props.language].continueTxt}
          onPress={addInstallerHandler}
          loading={confirmLoading}
        />
        {/* {confirmLoading && (
          <ActivityIndicator
            size="small"
            style={styles.indicatorStyle2}
            color={Types.COLORS.hexWhite2}
          />
        )} */}
      </View>
    );
  }
};
const mapStateToProps = state => {
  const {language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, publicKey} = state.ProfileReducer;
  return {
    language,
    accessToken,
    refreshToken,
    publicKey,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(mapStateToProps, mapDispatchToProps)(AddInstaller);
const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
    // padding: wp(10),
  },
  headerDescTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.5),
    paddingBottom: wp(10),
    paddingLeft: wp(2),
    textAlign: 'left',
  },
  headerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(5.5),
    paddingLeft: wp(2),
    paddingVertical: wp(5),
    textAlign: 'left',
  },
  image: {
    height: wp(45),
    resizeMode: 'contain',
    width: wp(45),
    // backgroundColor: 'red',
  },
  img: {
    borderRadius: wp(40) / 2,
    height: wp(40),
    width: wp(40),
    // resizeMode:'contain'
  },
  indicatorStyle: {
    alignSelf: 'center',
    left: wp(47),
    position: 'absolute',
    top: hp(75.5),
  },
  indicatorStyle2: {
    alignSelf: 'center',
    left: wp(47),
    position: 'absolute',
    top: hp(63.5),
  },
  inputHeaderTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.5),
    paddingBottom: wp(2),
    paddingLeft: wp(2),
  },
  inputStyle: {
    alignSelf: 'center',
    height: wp(18),
    marginBottom: wp(5),
    width: wp(85),
  },
  installerContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-start',
    // backgroundColor: '#ffffff',
    paddingVertical: wp(8),
  },
  installerIconWrraper: {
    alignItems: 'center',
    height: wp(50),
    justifyContent: 'flex-start',
    width: wp(80),
    // backgroun1dColor: 'red',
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
  nameWrapper: {
    alignItems: 'center',
    borderBottomColor: Types.COLORS.hexSuperLightGray,
    borderBottomWidth: 1,
    flexDirection: 'row-reverse',
    height: '25%',
    justifyContent: 'space-between',
    width: '99%',
    // backgroundColor: 'grey',
  },
  profileDetailsWrapper: {
    alignItems: 'center',
    borderTopColor: Types.COLORS.hexLightGrey,
    borderTopWidth: 1,
    height: '60%',
    justifyContent: 'flex-start',
    marginTop: wp(2),
    width: wp(70),
    overflow: 'hidden',
    // backgroundColor: 'red',
  },
  profileImageWrapper: {
    alignItems: 'center',
    borderColor: Types.COLORS.hexSuperLightGray,
    borderRadius: wp(42) / 2,
    borderWidth: 1,
    height: wp(42),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(42),
  },
  profileWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    elevation: wp(1),
    flex: 0.7,
    justifyContent: 'flex-start',
    marginBottom: wp(10),
    padding: wp(5),
  },
  txtSyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  txtWrapper: {
    alignSelf: 'center',
    width: wp(80),
    // backgroundColor: 'red',
  },
});
