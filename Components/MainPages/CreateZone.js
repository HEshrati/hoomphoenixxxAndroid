import React, {useEffect, useRef, useState} from 'react';
import {
  Text,
  View,
  Image,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {
  GetZoneTypes,
  GetTokenAPI,
  CreateZoneAPI,
  PingAPI,
} from '../utils/PhoenixServer';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {addZone} from '../Redux/Actions/ZoneActions';
import {NeuMorphButton, Input, Zone_Button} from '../Common';
import Toast from 'react-native-toast-message';
let timeout;
const CreateZone = props => {
  const [zoneArr, setZoneArr] = useState([]);
  const [imgSelectedUri, setImgSelectedUri] = useState('');
  const [selectedZone, setSelectedZone] = useState(0);
  const [zoneName, setZoneName] = useState('');
  const [btnLoading, setBtnLoading] = useState(false);
  const [listRef, setListRef] = useState();
  const zoneId = useRef();
  useEffect(() => {
    getZonesInfo();
  }, []);
  useEffect(() => {
    if (listRef && zoneArr.length != 0) {
      // console.log('we have ref');
      listRef.scrollToIndex({
        animated: true,
        index: zoneArr.length - 1,
        // viewOffset: wp(25),
        viewPosition: 0,
      });
      timeout = setTimeout(() => {
        listRef.scrollToIndex({
          animated: true,
          index: 0,
          // viewOffset: wp(25),
          viewPosition: 0,
        });
      }, 1000);
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [listRef, zoneArr]);
  const getZonesInfo = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    PingAPI()
      .then(res => {
        GetZoneTypes(token)
          .then(response => {
            // console.log('response in get zone:', response);
            if (response.statusCode == '200') {
              setZoneArr(response.data.zoneTypes);
              setImgSelectedUri(response.data.zoneTypes[0].pic);
              setZoneName(
                props.language == 0
                  ? response.data.zoneTypes[0].zone_type_name.fa
                  : response.data.zoneTypes[0].zone_type_name.en,
              );
              // console.log('zone arr:', zoneArr);
            } else if (response.statusCode == '401') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  // console.log('response in get token', response);
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    GetZoneTypes(response.data.access_token);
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
            // console.log('error in get zone:', error);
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
  useEffect(() => {
    // console.log('img source:', imgSelectedUri);
  }, [imgSelectedUri]);
  const listEmptyComponent = () => {
    return (
      <View>
        <ActivityIndicator
          size="large"
          style={{alignSelf: 'center'}}
          color={Types.COLORS.hexDarkBlue}
        />
      </View>
    );
  };
  const handleAddZone = newAccessToken => {
    setBtnLoading(true);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    let location = {
      lat: 55.23,
      long: 55.56498,
    };
    CreateZoneAPI(token, selectedZone, zoneName, location)
      .then(response => {
        // console.log('response in get zone:', response);
        if (response.statusCode == '200') {
          zoneId.current = response.data.zone_id;
          setBtnLoading(false);
          let idx = zoneArr
            .map(item => item.zone_type_id)
            .indexOf(selectedZone);
          let zoneObj = {
            zoneId: zoneId.current,
            zoneName: zoneName,
            zoneImgPath: zoneArr[idx].pic,
            zoneIconPackage: '',
            zoneIconName: '',
            zoneHasImg: true,
            zoneLoc: location,
          };
          // console.log('zone obj:', zoneObj);
          props.addZone(zoneObj);
          if (props.route.params.deviceTypeId == 1) {
            props.navigation.navigate('SmartLockActivation', {
              deviceId: props.route.params.deviceId,
              zoneId: zoneId.current,
            });
          } else if (props.route.params.deviceTypeId == 2) {
            props.navigation.navigate('CubeHoodActivation', {
              deviceId: props.route.params.deviceId,
              zoneId: zoneId.current,
            });
          } else {
            props.navigation.navigate('SelectActionGroupType', {
              deviceId: props.route.params.deviceId,
              zoneId: zoneId.current,
              protocolType: props.route.params.protocolType,
              modelId: props.route.params.modelId,
            });
          }
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                handleAddZone(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
            });
        } else {
          Toast.show({
            type: 'HoomError',
            text1: props.language == 0 ? response.message.fa : response.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(error => {
        // console.log('error in get zone:', error);
        setBtnLoading(false);
      });
  };
  const zoneItemlayout = (_, index) => {
    return {
      length: wp(17),
      offset: wp(17) * index,
      index,
    };
  };
  return (
    <View style={styles.container}>
      <Text style={[styles.text2, {fontFamily: Types.FONTS[props.language]}]}>
        {Constants.TXTS[props.language].zoneSelectionTxt}
      </Text>
      <View style={styles.imgWrapper}>
        {imgSelectedUri == '' ? (
          <ActivityIndicator
            size="large"
            style={{alignSelf: 'center'}}
            color={Types.COLORS.hexDarkBlue}
          />
        ) : (
          <Image style={styles.zoneImgStyle} source={{uri: imgSelectedUri}} />
        )}
      </View>
      <View style={styles.bottomContentWrapper}>
        <Input
          autoComplete={'off'}
          canvaStyle={{width: wp(85), height: wp(18)}}
          style={styles.inputStyle}
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          rtl={props.language == 0 ? true : false}
          placeholderTextColor={Types.COLORS.hexLightGrey}
          placeholder={Constants.TXTS[props.language].zoneName}
          editableInput={true}
          txtFocus={true}
          keyboardType="default"
          font={Types.FONTS[props.language]}
          returnKeyType="done"
          selectionColor={Types.COLORS.hexDarkBlue}
          onChangeText={zoneName => {
            setZoneName(zoneName);
          }}
          value={zoneName}
          iconName="home"
          iconSize={wp(6)}
          iconColor={Types.COLORS.hexDarkGreen}
        />
        <Text style={[styles.text1, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.TXTS[props.language].zoneHeader}
        </Text>
        <FlatList
          style={styles.flatList}
          data={zoneArr}
          ListEmptyComponent={listEmptyComponent}
          horizontal
          getItemLayout={zoneItemlayout}
          // showsHorizontalScrollIndicator={false}
          ref={ref => {
            setListRef(ref);
          }}
          renderItem={({item, index}) => {
            const isSelected = item.zone_type_id == selectedZone;
            return (
              <Zone_Button
                zoneImg={item.pic}
                zoneName={
                  props.language == 0
                    ? item.zone_type_name.fa
                    : item.zone_type_name.en
                }
                onPress={() => {
                  setSelectedZone(item.zone_type_id);
                  setImgSelectedUri(zoneArr[item.zone_type_id].pic);
                  setZoneName(
                    props.language == 0
                      ? item.zone_type_name.fa
                      : item.zone_type_name.en,
                  );
                }}
                isSelected={isSelected}
              />
            );
          }}
          keyExtractor={item => item.zone_type_id}
        />
      </View>
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        onPress={() => handleAddZone()}
        loading={btnLoading}
        text={Constants.TXTS[props.language].addZoneBtn}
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
        // buttonText={Constants.TXTS[props.language].addZoneBtn}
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
  addZone,
};
export default connect(mapStateToProps, mapDispatchToProps)(CreateZone);
const styles = StyleSheet.create({
  bottomContentWrapper: {
    alignItems: 'center',
    flex: 0.6,
    justifyContent: 'center',
    paddingVertical: wp(4),
    // backgroundColor: 'blue',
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
    justifyContent: 'flex-start',
  },
  flatList: {
    marginHorizontal: wp(3),
    marginVertical: wp(4),
  },
  imgWrapper: {
    alignItems: 'center',
    flex: 0.3,
    justifyContent: 'center',
    // backgroundColor: 'red',
  },
  inputStyle: {
    alignSelf: 'center',
    height: wp(18),
    marginBottom: wp(5),
    width: wp(85),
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
  text1: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    marginTop: wp(2),
  },
  text2: {
    alignSelf: 'center',
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
    marginVertical: wp(3),
    paddingHorizontal: wp(5),
  },
  zoneImgStyle: {
    height: wp(25),
    resizeMode: 'contain',
    width: wp(25),
  },
});
