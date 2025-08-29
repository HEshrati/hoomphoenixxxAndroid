import React, {useEffect, useState} from 'react';
import {Text, View, StyleSheet, FlatList, Image, Pressable} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import IconI from 'react-native-vector-icons/Ionicons';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import Toast from 'react-native-toast-message';
import {GetPendingRequests, GetTokenAPI} from '../utils/PhoenixServer';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import IconE from 'react-native-vector-icons/EvilIcons';
import {NeuMorphButton, Blur_Modal_New} from '../Common';

const PendingRequestsList = props => {
  const [accessListArray, setAccessListArray] = useState([]);
  const [acceptedUsers, setAcceptedUsers] = useState([]);
  const [btnLoading, setBtnLoading] = useState(false);
  const [errorModalVis, setErrorModalVis] = useState(false);

  useEffect(() => {
    fetchPendingsList();
  }, []);
  const fetchPendingsList = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('inside fetch pending list:', props.route.params.actionGrpId);
    GetPendingRequests(token, props.route.params.actionGrpId)
      .then(response => {
        // console.log('res in fetching pendings:', response);
        if (response.statusCode == '200') {
          // console.log('pendings:', response.data.pendings[0].sessions);
          let tmpArray = response.data.pendings;
          tmpArray.map((data, idx) => (data['key'] = `${idx}`));
          // console.log('tmp array:', tmpArray);
          createUserListObj(tmpArray);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                fetchPendingsList(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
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
      .catch(_ => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        // console.log('err in fetchinf access list:', err);
      });
  };
  const createUserListObj = pendingUsers => {
    let tmparr = [];
    let tmpUser = {};
    for (let i of pendingUsers) {
      if (i.sessions.length > 1) {
        for (let j of i.sessions) {
          tmpUser = {...i};
          tmpUser.sessions = j;
          tmparr = [...tmparr, tmpUser];
        }
      } else {
        tmpUser = {...i};
        tmpUser.sessions = tmpUser.sessions[0];
        tmparr = [...tmparr, tmpUser];
      }
    }
    setAccessListArray(tmparr);
  };
  const errorModal = () => {
    return (
      <Blur_Modal_New
        visible={errorModalVis}
        onClcoseClick={() => {
          setErrorModalVis(false);
        }}
        onOutsideClickHandler={() => {
          setErrorModalVis(false);
        }}
        iconName={'close-thick'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexRedBadge}
        // innerCircleStyle={{borderColor: Types.COLORS.hexRed}}
        content={
          <View style={styles.errModalWrapper}>
            <Text style={styles.errTxtStyle}>
              {Constants.TXTS[props.language].selectAUser}
            </Text>
          </View>
        }
      />
    );
  };
  const addToAcceptedUsers = key => {
    // console.log('press:', key);
    if (acceptedUsers.includes(key)) {
      // console.log('we have this shit-------:', key);
      setAcceptedUsers(acceptedUsers => acceptedUsers.filter(e => e !== key));
    } else {
      // console.log('we dont have this shit+++++++:', key);
      setAcceptedUsers([...acceptedUsers, key]);
    }
  };
  const continueHandle = newAccessToken => {
    if (acceptedUsers.length != 0) {
      setBtnLoading(true);
      // console.log('accepted:', acceptedUsers);
      let users = [];
      for (let i of acceptedUsers) {
        for (let j of accessListArray) {
          if (i == j.key) {
            users.push(j);
          }
        }
      }
      // console.log('final users:', users);
      setBtnLoading(false);
      props.navigation.navigate('SelectAccessTime', {
        edit: false,
        pop: 3,
        userType: 'AppUser',
        users: users,
        actionGrpId: props.route.params.actionGrpId,
        protocolType: props.route.params.protocolType,
      });
    } else {
      setErrorModalVis(true);
      setTimeout(() => {
        setErrorModalVis(false);
      }, 2000);
    }
  };
  return (
    <View style={styles.container}>
      <FlatList
        style={styles.listContainer}
        showsVerticalScrollIndicator={false}
        data={accessListArray}
        renderItem={({item}) => (
          <Pressable
            onPress={() => addToAcceptedUsers(item.key)}
            style={({pressed}) => [styles.userListContainer]}>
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
                  color={Types.COLORS.hexBlack}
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
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {item.profile.phone_number != ''
                    ? item.profile.phone_number
                    : item.profile.email_address}
                </Text>
                <Text
                  style={[
                    styles.userNameTxt,
                    {
                      fontFamily: Types.FONTS[props.language],
                      color: Types.COLORS.hexLightGrey,
                      fontSize: wp(2.8),
                    },
                  ]}>
                  {`${item.sessions.device_info.manufacturer} ${item.sessions.device_info.device_model}`}
                </Text>
              </View>
            </View>
            {acceptedUsers.includes(item.key) ? (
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
          </Pressable>
        )}
        keyExtractor={item => item.key}
      />
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        loading={btnLoading}
        loadingStyle={styles.loadingStyle}
        onPress={() => continueHandle(null)}
        text={Constants.TXTS[props.language].continueTxt}
        text2={''}
        customTxtStyle={{
          // color: Types.COLORS.black,
          size: wp(4),
          x: wp(30),
          y: wp(6),
        }}
        itemSelected={true}
        // textstyle={{
        //   fontSize: wp(4),
        //   color: Types.COLORS.hexWhite2,
        //   fontFamily: Types.FONTS[props.language],
        // }}
        // buttonText={Constants.TXTS[props.language].continueTxt}
      />
      {errorModal()}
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
)(PendingRequestsList);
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
    // padding: wp(4),
  },
  errModalWrapper: {
    alignItems: 'center',
    height: wp(45),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  errTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  leftWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '100%',
    justifyContent: 'flex-start',
    width: '80%',
  },
  listContainer: {
    flex: 1,
    marginVertical: wp(10),
    overflow: 'hidden',
    paddingHorizontal: wp(2),
    paddingVertical: wp(4),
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
  profileImg: {
    backgroundColor: Types.COLORS.hexLightGrey,
    borderRadius: wp(6),
    height: wp(11),
    resizeMode: 'contain',
    width: wp(11),
  },
  userListContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    elevation: wp(1),
    flexDirection: 'row',
    height: wp(20),
    justifyContent: 'space-between',
    margin: wp(2),
    marginBottom: wp(2),
    paddingHorizontal: wp(2),
    width: wp(80),
  },
  userNameTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.3),
    marginLeft: wp(3),
  },
  userTxtWrapper: {
    alignItems: 'flex-start',
    height: '100%',
    justifyContent: 'center',
  },
});
