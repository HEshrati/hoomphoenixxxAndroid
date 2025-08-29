import React, {useState} from 'react';
import {
  Text,
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {
  RequestForInvitation,
  GetTokenAPI,
  PingAPI,
} from '../utils/PhoenixServer';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import Toast from 'react-native-toast-message';
import {NeuMorphButton} from '../Common';
import IconI from 'react-native-vector-icons/Ionicons';
import {CommonActions} from '@react-navigation/native';

const SelectedDeviceLocked = props => {
  // console.log('props locked:', props.route.params);
  const [actionGroupsArr, setActionGroupsArr] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const addActionGroup = groupId => {
    // console.log('group id:', groupId);
    if (actionGroupsArr.includes(groupId)) {
      setActionGroupsArr(actionGroupsArr =>
        actionGroupsArr.filter(e => e !== groupId),
      );
    } else {
      setActionGroupsArr([...actionGroupsArr, groupId]);
    }
  };
  const handleConfirm = newAccessToken => {
    if (actionGroupsArr.length != 0) {
      PingAPI()
        .then(res => {
          setIsLoading(true);
          let token =
            newAccessToken == null ? props.accessToken : newAccessToken;
          RequestForInvitation(token, actionGroupsArr, props.publicKey)
            .then(response => {
              // console.log('invite res:', response.message.fa);
              if (response.statusCode == '200') {
                Toast.show({
                  type: 'HoomSuccess',
                  text1:
                    props.language == 0
                      ? response.message.fa
                      : response.message.en,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
                goToHome();
              } else if (response.statusCode == '401') {
                GetTokenAPI(props.refreshToken)
                  .then(response => {
                    // console.log('response in get token', response);
                    // loadingModuleRef.current.makeInvisible();
                    if (response.statusCode == '200') {
                      props.updateAccessToken(response.data.access_token);
                      handleConfirm(response.data.access_token);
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
                      setIsLoading(false);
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
                setIsLoading(false);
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
              // console.log('invite err:', error);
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
    } else {
      Toast.show({
        type: 'HoomError',
        text1: Constants.ERRORS[props.language].selectWindow,
        props: {
          rtl: props.language == 0 ? true : false,
          font: props.language,
        },
      });
    }
  };
  const goToHome = () => {
    setTimeout(() => {
      setIsLoading(false);
      props.navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: 'Main'}],
        }),
      );
      props.navigation.navigate('Main');
    }, 2500);
  };
  return (
    <View style={styles.container}>
      <View style={styles.headerWrapper}>
        <Text
          style={[styles.headerTxt, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.TXTS[props.language].deviceLockedHeader}
        </Text>
      </View>
      <View style={styles.topWrapper}>
        <Image style={styles.imgStyle} source={{uri: props.route.params.pic}} />
        <View
          style={[
            styles.txtContainer,
            {alignItems: props.language == 0 ? 'flex-end' : 'flex-start'},
          ]}>
          <Text
            style={[
              styles.firstTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].deviceOwnerName}
          </Text>
          <Text
            style={[
              styles.SecondTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {props.route.params.displayName != ''
              ? props.route.params.displayName
              : props.route.params.lastName != ''
              ? props.route.params.lastName
              : props.route.params.firstName != ''
              ? props.route.params.firstName
              : Constants.TXTS[props.language].ownerName}
          </Text>
          <View style={styles.txtLineStyle} />
          <Text
            style={[
              styles.firstTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {props.route.params.phoneNumber
              ? Constants.TXTS[props.language].number
              : Constants.TXTS[props.language].email}
          </Text>
          <Text style={styles.SecondTxt}>
            {props.route.params.phoneNumber
              ? props.route.params.phoneNumber
              : props.route.params.email}
          </Text>
        </View>
      </View>
      <View style={styles.headerWrapper}>
        <Text
          style={[styles.descTxt, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.TXTS[props.language].deviceLockedDesc}
        </Text>
      </View>
      <View style={styles.lineStyle} />
      <View style={styles.actionGrpWrapper}>
        <FlatList
          style={styles.listStyle}
          showsVerticalScrollIndicator={false}
          data={props.route.params.actionGroupsArr}
          renderItem={({item, index}) => (
            <TouchableOpacity
              style={styles.actionGroup}
              onPress={() => addActionGroup(item.action_group_id)}>
              <Text style={styles.actionGrpTxt}>{item.action_group_name}</Text>
              {actionGroupsArr.includes(item.action_group_id) ? (
                <IconI
                  name={'radio-button-on'}
                  size={wp(7)}
                  color={Types.COLORS.hexDarkGreen}
                />
              ) : (
                <IconI
                  name={'radio-button-off'}
                  size={wp(7)}
                  color={Types.COLORS.hexLightGrey}
                />
              )}
            </TouchableOpacity>
          )}
          keyExtractor={item => item.action_group_id}
        />
      </View>
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        onPress={handleConfirm}
        text={Constants.TXTS[props.language].confirm}
        text2={''}
        customTxtStyle={{
          // color: Types.COLORS.black,
          size: wp(4),
          x: wp(30),
          y: wp(6),
        }}
        loadingStyle={styles.loadingStyle}
        itemSelected={true}
        // textstyle={{
        //   fontSize: wp(4),
        //   color: Types.COLORS.hexWhite2,
        //   fontFamily: Types.FONTS[props.language],
        // }}
        // buttonText={Constants.TXTS[props.language].confirm}
        loading={isLoading}
      />
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, publicKey} = state.ProfileReducer;
  return {theme, language, accessToken, refreshToken, publicKey};
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(SelectedDeviceLocked);
const styles = StyleSheet.create({
  SecondTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
    // paddingVertical: wp(2),
  },
  actionGroup: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexSuperLightGray,
    borderRadius: wp(3),
    flexDirection: 'row',
    height: wp(15),
    justifyContent: 'space-between',
    marginTop: wp(2),
    paddingHorizontal: wp(3),
    width: wp(80),
  },
  actionGrpTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
    // paddingVertical: wp(2),
  },
  actionGrpWrapper: {
    alignItems: 'center',
    flex: 0.3,
    justifyContent: 'center',
    paddingVertical: wp(2),
    // backgroundColor: 'blue'
  },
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
  },
  descTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
    // paddingVertical: wp(2),
  },
  firstTxt: {
    color: Types.COLORS.hexLightGrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    // paddingVertical: wp(2),
  },
  headerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    // paddingVertical: wp(2),
  },
  headerWrapper: {
    alignItems: 'center',
    flex: 0.1,
    justifyContent: 'center',
    paddingHorizontal: wp(2),
    // backgroundColor: 'yellow',
  },
  imgStyle: {
    height: wp(45),
    resizeMode: 'contain',
    width: wp(45),
  },
  lineStyle: {
    backgroundColor: Types.COLORS.hexLightGrey,
    borderRadius: 1,
    height: wp(0.5),
    width: wp(90),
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
  topWrapper: {
    alignItems: 'center',
    flex: 0.4,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: wp(2),
    // backgroundColor: 'blue',
  },
  txtContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: wp(2),
    // width: '50%',
    // height: '60%',
    // backgroundColor: 'red',
    // alignItems: 'center',
  },
  txtLineStyle: {
    backgroundColor: Types.COLORS.hexLightGrey,
    borderRadius: 1,
    height: wp(0.2),
    marginVertical: 3,
    width: '80%',
  },
});
