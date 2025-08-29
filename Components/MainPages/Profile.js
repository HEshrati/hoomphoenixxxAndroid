import React, {useState} from 'react';
import {
  Text,
  View,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {wp, hp} from '../Common/styles/CustomStyle';
import IconF from 'react-native-vector-icons/Feather';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {ListButtons, Input, CircularWrapper} from '../Common';
import Toast from 'react-native-toast-message';
import {GetTokenAPI, UpdateProfileImage, PingAPI} from '../utils/PhoenixServer';
import {
  updateAccessToken,
  updateDisplayName,
  updateEmail,
  updatePhoneNumber,
  updatePicture,
} from '../Redux/Actions/ProfileActions';
import * as ImagePicker from 'react-native-image-picker';
import {useFocusEffect} from '@react-navigation/native';

const Profile = props => {
  // console.log('Profile page:', props.picture);
  const [timeMessage, setTimeMessage] = useState('');
  const [greetingImg, setGreetingImg] = useState(
    Constants.IMAGES.greetingImages[0],
  );
  // console.log('avatar path from redux:', props.picture);
  const [avatar, setAvatar] = useState(props.picture);
  useFocusEffect(
    React.useCallback(() => {
      // console.log('key miay inja options???', props.language);
      messageReturner();
      props.navigation.setOptions({
        title: Constants.TXTS[props.language].profile,
        tabBarLabelStyle: {fontFamily: Types.FONTS[props.language]},
        headerTitleStyle: {fontFamily: Types.FONTS[props.language]},
      });

      return () => {};
    }, [props.language]),
  );
  const messageReturner = () => {
    var now = new Date();
    var hrs = now.getHours();

    if (hrs > 6) {
      setTimeMessage(Constants.TXTS[props.language].goodMorning);
      setGreetingImg(Constants.IMAGES.greetingImages[0]);
    }
    if (hrs > 12) {
      setTimeMessage(Constants.TXTS[props.language].goodAfternoon);
      setGreetingImg(Constants.IMAGES.greetingImages[0]);
    }
    if (hrs > 17) {
      setTimeMessage(Constants.TXTS[props.language].goodEvening);
      setGreetingImg(Constants.IMAGES.greetingImages[1]);
    }
    if (hrs > 21) {
      setTimeMessage(Constants.TXTS[props.language].goodNight);
      setGreetingImg(Constants.IMAGES.greetingImages[1]);
    }
  };
  const selectImage = () => {
    ImagePicker.launchImageLibrary(
      {
        mediaType: 'photo',
        includeBase64: false,
        quality: 1.0,
        maxWidth: 500,
        maxHeight: 500,
        presentationStyle: true,
      },
      response => {
        // console.log('response in image picker:', response);
        if (!response['didCancel']) {
          setAvatar(response.assets[0].uri);
          updateImage(null, response.assets[0]);
        }
      },
    );
  };
  const updateImage = (newAccessToken, assets) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    let data = {uri: assets.uri, type: assets.type, name: assets.fileName};
    PingAPI()
      .then(res => {
        UpdateProfileImage(token, data)
          .then(res => {
            // console.log('resp in upload image:', res);
            if (res.statusCode == '200') {
              props.updatePicture(assets.uri);
            } else if (res.statusCode == '401') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  // console.log('response in get token', response);
                  // loadingModuleRef.current.makeInvisible();
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    updateImage(response.data.access_token, assets);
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
            // console.log('upload img err:', error);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].updateImageErr,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          });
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
  };
  // const changeHandler = newAccessToken => {
  //   setProfileLoading(true);
  //   let token = newAccessToken == null ? props.accessToken : newAccessToken;
  //   PingAPI()
  //     .then(res => {
  //       UpdateUserProfileAPI(
  //         null,
  //         null,
  //         null,
  //         null,
  //         null,
  //         displayName,
  //         null,
  //         null,
  //         null,
  //         null,
  //         token,
  //       )
  //         .then(res => {
  //           // console.log('res in update profile:', res);
  //           if (res.statusCode == '200') {
  //             setProfileLoading(false);
  //             props.updateDisplayName(displayName);
  //             Toast.show({
  //               type: 'HoomSuccess',
  //               text1: props.language == 0 ? res.message.fa : res.message.en,
  //               props: {
  //                 rtl: props.language == 0 ? true : false,
  //                 font: props.language,
  //               },
  //             });
  //           } else if (res.statusCode == '401') {
  //             GetTokenAPI(props.refreshToken)
  //               .then(response => {
  //                 // console.log('response in get token', response);
  //                 // loadingModuleRef.current.makeInvisible();
  //                 if (response.statusCode == '200') {
  //                   props.updateAccessToken(response.data.access_token);
  //                   changeHandler(response.data.access_token);
  //                 }
  //               })
  //               .catch(err => {
  //                 // console.log('err in get token', err);
  //               });
  //           } else {
  //             setProfileLoading(false);
  //             Toast.show({
  //               type: 'HoomError',
  //               text1: props.language == 0 ? res.message.fa : res.message.en,
  //               props: {
  //                 rtl: props.language == 0 ? true : false,
  //                 font: props.language,
  //               },
  //             });
  //           }
  //         })
  //         .catch(_ => {
  //           Toast.show({
  //             type: 'HoomError',
  //             text1: Constants.ERRORS[props.language].updateProfileErr,
  //             props: {
  //               rtl: props.language == 0 ? true : false,
  //               font: props.language,
  //             },
  //           });
  //           // console.log('err in update profile');
  //           setProfileLoading(false);
  //         });
  //     })
  //     .catch(_ => {
  //       // console.log('err in ping:', err);
  //       Toast.show({
  //         type: 'HoomError',
  //         text1: Constants.ERRORS[props.language].networkError,
  //         props: {
  //           rtl: props.language == 0 ? true : false,
  //           font: props.language,
  //         },
  //       });
  //       setProfileLoading(false);
  //     });
  // };
  const userSettingsHandler = () => {
    props.navigation.navigate('UserSettings');
  };
  return (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
      <TouchableOpacity
        style={styles.profileImageSection}
        onPress={selectImage}>
        <CircularWrapper
          canvasStyle={styles.profileImageWrapper}
          cx={wp(50)}
          cy={wp(20)}
          r={wp(35) / 2}
          circleColor={Types.COLORS.hexWhiteNeuBg}
          gradientArray={[Types.COLORS.hexLightGrey2, Types.COLORS.hexWhite2]}
        />
        {avatar ? (
          <Image style={styles.img2} source={{uri: avatar}} />
        ) : (
          <IconF
            name="user"
            size={wp(15)}
            color={Types.COLORS.hexBlack}
            style={styles.iconStyle}
          />
        )}
        <Image
          style={styles.cameraImgWrapper}
          source={require('../../assets/images/camera.png')}
        />
      </TouchableOpacity>
      <View style={styles.txtWrapper}>
        <Text
          style={[
            styles.inputHeaderTxt,
            {
              textAlign: props.language == 1 ? 'left' : 'right',
              alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
              fontFamily: Types.FONTS[props.language],
            },
          ]}>
          {Constants.TXTS[props.language].hello + props.displayName}
        </Text>
      </View>
      <View
        style={[
          styles.txtWrapper,
          {flexDirection: props.language ? 'row' : 'row-reverse'},
        ]}>
        <Image style={styles.greetingStyle} source={greetingImg} />
        <Text
          style={[
            styles.inputHeaderNameTxt,
            {
              // textAlign: props.language == 1 ? 'left' : 'right',
              // alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
              fontFamily: Types.FONTS[props.language],
            },
          ]}>
          {timeMessage}
        </Text>
      </View>
      <Input
        autoComplete={'tel'}
        canvaStyle={{width: wp(85), height: wp(18)}}
        style={styles.inputStyle}
        // isInnerStyle={false}
        rtl={props.language == 0 ? true : false}
        editableInput={false}
        txtFocus={false}
        textInputStyle={{color: Types.COLORS.hexDarkBlue}}
        placeholderTextColor={Types.COLORS.hexLightGrey}
        placeholder={Constants.TXTS[props.language].number}
        keyboardType="email-address"
        font={Types.FONTS[props.language]}
        returnKeyType="done"
        selectionColor={Types.COLORS.hexDarkBlue}
        value={props.phoneNumber}
        iconName="phone"
        iconSize={wp(6)}
        iconColor={Types.COLORS.hexDarkGreen}
      />
      <Input
        autoComplete={'email'}
        canvaStyle={{width: wp(85), height: wp(18)}}
        style={styles.inputStyle}
        // isInnerStyle={false}
        editableInput={false}
        txtFocus={false}
        rtl={props.language == 0 ? true : false}
        textInputStyle={{color: Types.COLORS.hexDarkBlue}}
        placeholderTextColor={Types.COLORS.hexLightGrey}
        placeholder={Constants.TXTS[props.language].email}
        keyboardType="email-address"
        font={Types.FONTS[props.language]}
        returnKeyType="done"
        selectionColor={Types.COLORS.hexDarkBlue}
        value={props.email}
        iconName="mail"
        iconSize={wp(6)}
        iconColor={Types.COLORS.hexDarkGreen}
      />
      <ListButtons
        style={styles.btnStyle}
        textstyle={{
          fontSize: wp(4),
          color: Types.COLORS.hexDarkBlue,
          fontFamily: Types.FONTS[props.language],
        }}
        rtl={props.language == 0 ? true : false}
        packageName={'Feather'}
        iconname={'user'}
        iconsize={wp(6)}
        iconcolor={Types.COLORS.hexDarkGreen}
        buttonText={Constants.TXTS[props.language].userSettings}
        onbuttonclick={userSettingsHandler}
      />
    </ScrollView>
  );
};
const mapStateToProps = state => {
  const {language} = state.UserSettingsReducer;
  const {picture, displayName, email, phoneNumber, accessToken, refreshToken} =
    state.ProfileReducer;

  return {
    language,
    picture,
    displayName,
    email,
    phoneNumber,
    accessToken,
    refreshToken,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
  updateDisplayName,
  updateEmail,
  updatePhoneNumber,
  updatePicture,
};
export default connect(mapStateToProps, mapDispatchToProps)(Profile);
const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  cameraImgWrapper: {
    bottom: -wp(0.5),
    height: wp(9),
    position: 'absolute',
    resizeMode: 'contain',
    right: wp(25),
    width: wp(9),
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
  },
  greetingStyle: {
    height: wp(8),
    resizeMode: 'contain',
    tintColor: Types.COLORS.hexgrey,
    width: wp(8),
  },
  iconStyle: {
    left: wp(32.5),
    position: 'absolute',
    top: wp(13),
  },
  img2: {
    borderRadius: wp(29) / 2,
    height: wp(29),
    left: wp(25.5),
    position: 'absolute',
    top: hp(3),
    width: wp(29),
    // resizeMode:'contain'
  },
  inputHeaderNameTxt: {
    // fontWeight: 'bold',
    color: Types.COLORS.hexgrey,
    fontSize: wp(4.5),
    paddingTop: wp(1),
    // paddingLeft: wp(1),
  },
  inputHeaderTxt: {
    // fontWeight: 'bold',
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(5.5),
    // paddingBottom: wp(1),
    // paddingLeft: wp(1),
  },
  inputStyle: {
    alignSelf: 'center',
    height: wp(18),
    marginBottom: wp(1),
    width: wp(85),
  },
  profileImageSection: {
    alignItems: 'center',
    justifyContent: 'center',
    margin: wp(10),
    position: 'relative',
    // backgroundColor:'red'
  },
  profileImageWrapper: {
    height: wp(40),
    overflow: 'hidden',
  },
  txtWrapper: {
    alignSelf: 'center',
    marginBottom: wp(3),
    width: wp(80),
  },
});
