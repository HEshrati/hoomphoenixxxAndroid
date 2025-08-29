import React, {useEffect, useState} from 'react';
import {
  Text,
  View,
  Image,
  StyleSheet,
  Pressable,
  FlatList,
  Keyboard,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import IconF from 'react-native-vector-icons/Feather';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import IconE from 'react-native-vector-icons/EvilIcons';
import {Input, NeuMorphButton} from '../Common';
import {GetUserInfo, GetTokenAPI} from '../utils/PhoenixServer';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import Toast from 'react-native-toast-message';

let tmpUsersArr = [];
const AddPeopleToAccessList = props => {
  const [accessList, setAccessList] = useState([]);
  const [userIdentifier, setUserIdentifier] = useState('');
  useEffect(() => {
    createUserListObj();
  }, []);
  const createUserListObj = () => {
    let tmparr = [];
    let tmpUser = {};
    tmpUsersArr = [];
    for (let i of props.route.params.user) {
      if (i.sessions.length > 1) {
        for (let j of i.sessions) {
          tmpUser = {...i};
          tmpUser.sessions = j;
          tmpUsersArr = [
            ...tmpUsersArr,
            tmpUser.user_id + JSON.stringify(tmpUser.sessions.device_info),
          ];
          tmparr = [...tmparr, tmpUser];
        }
      } else {
        tmpUser = {...i};
        tmpUser.sessions = tmpUser.sessions[0];
        tmpUsersArr = [
          ...tmpUsersArr,
          tmpUser.user_id + JSON.stringify(tmpUser.sessions.device_info),
        ];
        tmparr = [...tmparr, tmpUser];
      }
    }
    setAccessList(tmparr);
  };
  const badChars = ch => {
    return ch === '+' || ch === ' ' || ch === '' || ch === '-';
  };
  const foundTheRealOne = str => {
    let temp = '';
    let atSign = false;
    for (let i = 0; i < str.length; ++i) {
      let ch = str.charAt(i);
      if (!badChars(ch)) {
        temp += ch;
      }
      atSign |= ch === '@';
    }
    if (atSign) {
      return {
        email: temp,
      };
    } else {
      return {
        phone: temp,
      };
    }
  };
  const getUserInfoFromServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    let {phone = null, email = null} = foundTheRealOne(userIdentifier);
    // console.log('found returner:', phone, email);
    return new Promise((resolve, reject) => {
      GetUserInfo(token, null, null, null, phone, email)
        .then(response => {
          if (response.statusCode == '200') {
            // console.log('response get user info:', response.data.users[0]);
            resolve(response.data.users[0]);
          } else if (response.statusCode == '401') {
            GetTokenAPI(props.refreshToken)
              .then(response => {
                // console.log('response in get token', response);
                // loadingModuleRef.current.makeInvisible();
                if (response.statusCode == '200') {
                  props.updateAccessToken(response.data.access_token);
                  return getUserInfoFromServer(response.data.access_token);
                }
              })
              .catch(error => {
                // console.log('err in get token', err);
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
            Toast.show({
              type: 'HoomError',
              text1:
                props.language == 0 ? response.message.fa : response.message.en,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
            reject();
          }
        })
        .catch(error => {
          // console.log('err in qr match:', error);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].somethingWrong,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
          reject(error);
        });
    });
  };
  const addPerson = () => {
    if (userIdentifier) {
      getUserInfoFromServer(null)
        .then(response => {
          // console.log('current access list:', accessList);
          // console.log('user info promise:', response);
          // console.log('miay inja?', response.sessions[0].device_info);
          if (response.user_id) {
            // console.log('phase 1 wirh session~~~~~~~~~~~~~~~~~');
            let newUsers = [];
            let tmpUser = {};
            for (let i of response.sessions) {
              // console.log('session:', i);
              tmpUser = {...response};
              tmpUser.sessions = i;
              // console.log('tmp user:', JSON.stringify(tmpUser));
              let uniqueId =
                tmpUser.user_id + JSON.stringify(tmpUser.sessions.device_info);

              if (!tmpUsersArr.includes(uniqueId)) {
                // console.log('tmpUsersArr if:-------------------', tmpUser.sessions.device_info);
                tmpUsersArr = [...tmpUsersArr, uniqueId];
                newUsers = [...newUsers, tmpUser];
                tmpUser = null;
                // console.log('new users inside if:~~~~~~~', JSON.stringify(newUsers));
              }
              // console.log('uniqueId++++++', uniqueId);
              // console.log('tmpUsersArr:~~~~~~~', tmpUsersArr);
              // console.log('new users outside if:~~~~~~~', JSON.stringify(newUsers));
            }
            // console.log('new useres:', JSON.stringify(newUsers));
            setAccessList([...accessList, ...newUsers]);
            setUserIdentifier('');
            Keyboard.dismiss();
          } else {
            const idx = accessList
              .map(item => item.profile.phone_number)
              .indexOf(response.profile.phone_number);
            // console.log('boro add kon:', idx);
            if (idx == -1) {
              let tmpUser = response;
              tmpUser.sessions = tmpUser.sessions[0];
              // console.log('we dont have this user:');
              setAccessList([...accessList, tmpUser]);
            }
            // }
            setUserIdentifier('');
            Keyboard.dismiss();
          }
        })
        .catch(error => {
          // console.log('rejected user info:', err);
        });
    }
  };
  const removeFromList = index => {
    const newData = [...accessList];
    const newArrData = [...tmpUsersArr];
    newArrData.splice(index, 1);
    newData.splice(index, 1);
    tmpUsersArr = newArrData;
    setAccessList(newData);
  };
  const continueHandle = () => {
    // console.log('accessList:', accessList);
    props.navigation.navigate('SelectAccessTime', {
      edit: props.route.params.edit,
      pop: props.route.params.pop,
      userType: props.route.params.userType,
      users: accessList,
      actionGrpId: props.route.params.actionGrpId,
      protocolType: props.route.params.protocolType,
    });
  };
  return (
    <View style={styles.container}>
      <Input
        autoComplete={'off'}
        rtl={props.language == 0 ? true : false}
        canvaStyle={{width: wp(88), height: wp(18)}}
        style={styles.inputStyle}
        gradientArray={[
          Types.COLORS.hexWhiteNeuBgGradient1,
          Types.COLORS.hexWhiteNeuBgGradient2,
        ]}
        // style={{width: wp(80), height: wp(14), borderWidth: 1}}
        textInputStyle={{fontSize: wp(3.5)}}
        placeholderTextColor={Types.COLORS.hexLightGrey}
        editableInput={true}
        txtFocus={true}
        placeholder={Constants.TXTS[props.language].contactPhone}
        keyboardType="email-address"
        font={Types.FONTS[props.language]}
        returnKeyType="done"
        selectionColor={Types.COLORS.hexDarkBlue}
        onChangeText={user => {
          setUserIdentifier(user);
        }}
        value={userIdentifier}
        iconName="user"
        iconSize={wp(7)}
        iconColor={Types.COLORS.hexDarkGreen}
      />
      <Pressable
        onPress={addPerson}
        android_ripple={{
          color: Types.COLORS.hexLightGreen,
          foreground: true,
        }}
        style={({pressed}) => [
          styles.inner,
          {left: props.language == 0 ? wp(12) : wp(78)},
        ]}>
        <IconF name={'plus'} size={wp(6)} color={Types.COLORS.hexDarkGreen} />
      </Pressable>
      <FlatList
        // style={styles.listContainer}
        showsVerticalScrollIndicator={false}
        data={accessList}
        renderItem={({item, index}) => (
          // <NeuMorphButton
          //   gradientArray={[
          //     Types.COLORS.hexWhiteNeuBgGradient1,
          //     Types.COLORS.hexWhiteNeuBgGradient2,
          //   ]}
          //   isDisable={false}
          //   pressableView={false}
          //   innerStyle={styles.btnStyle}>
          <View style={styles.btnStyle}>
            <View style={styles.leftWrapper}>
              {item.profile.avatar != '' ? (
                <Image
                  style={styles.profileImg}
                  source={{uri: item.profile.avatar}}
                />
              ) : (
                <IconE
                  name={'user'}
                  size={wp(10)}
                  color={Types.COLORS.hexDarkGreen}
                />
              )}
              <View style={styles.userTxtWrapper}>
                <Text
                  style={[
                    styles.userNameTxt,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {item.profile.display_name}
                </Text>
                <Text
                  style={[
                    styles.userNameTxt,
                    {
                      fontFamily: Types.FONTS[props.language],
                      fontSize: wp(2.8),
                    },
                  ]}>
                  {item.profile.phone_number != ''
                    ? item.profile.phone_number
                    : item.profile.email_address}
                </Text>
                {item.user_id && (
                  <Text
                    style={[
                      styles.userNameTxt,
                      {
                        fontFamily: Types.FONTS[props.language],
                        color: Types.COLORS.hexLightGreenGradient3,
                        fontSize: wp(2.8),
                      },
                    ]}>
                    {`${item.sessions.device_info.manufacturer} ${item.sessions.device_info.device_model}`}
                  </Text>
                )}
              </View>
            </View>
            <Pressable
              onPress={() => removeFromList(index)}
              android_ripple={{
                color: Types.COLORS.hexRedBadge,
                foreground: true,
              }}
              style={({pressed}) => [styles.removeUserBtn]}>
              <IconF name={'x'} size={wp(6)} color={Types.COLORS.hexRedBadge} />
            </Pressable>
          </View>
          // </NeuMorphButton>
        )}
        keyExtractor={(item, index) => item.user_id + index}
      />
      <NeuMorphButton
        innerStyle={styles.continueBtnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        onPress={continueHandle}
        text={Constants.TXTS[props.language].continueTxt}
        text2={''}
        customTxtStyle={{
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
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken} = state.ProfileReducer;

  return {theme, language, accessToken, refreshToken};
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(AddPeopleToAccessList);
const styles = StyleSheet.create({
  btnStyle: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    borderRadius: wp(3),
    elevation: wp(1),
    flexDirection: 'row',
    height: wp(16),
    justifyContent: 'center',
    marginHorizontal: wp(3),
    marginTop: wp(3),
    width: wp(85),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    // padding: wp(4),
  },
  continueBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  inner: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderColor: Types.COLORS.hexDarkGreen,
    borderRadius: wp(3),
    borderWidth: 1,
    bottom: 0,
    height: wp(10),
    justifyContent: 'center',
    left: wp(78),
    overflow: 'hidden',
    position: 'absolute',
    right: 0,
    top: wp(4),
    width: wp(10),
  },
  inputStyle: {
    alignSelf: 'center',
    height: wp(18),
    marginBottom: wp(5),
    width: wp(88),
  },
  leftWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '100%',
    justifyContent: 'flex-start',
    width: '80%',
    // backgroundColor: 'red',
  },
  listContainer: {
    flex: 1,
    // width: wp(85),
    // height: wp(120),
    // justifyContent: 'center',
    // alignItems: 'center',
    marginVertical: wp(10),
    paddingHorizontal: wp(4),
    // paddingVertical: wp(1),
    // backgroundColor: 'red',
  },
  profileImg: {
    backgroundColor: Types.COLORS.hexLightGrey,
    borderRadius: wp(6),
    height: wp(11),
    resizeMode: 'contain',
    width: wp(11),
  },
  removeUserBtn: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    borderColor: Types.COLORS.hexRedBadge,
    borderRadius: wp(3),
    borderWidth: 1,
    height: wp(8),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(8),
  },
  userNameTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.3),
    marginLeft: wp(3),
  },
  userTxtWrapper: {
    alignItems: 'flex-start',
    // width: '50%',
    height: '100%',
    // backgroundColor: 'blue',
    justifyContent: 'space-around',
  },
});
