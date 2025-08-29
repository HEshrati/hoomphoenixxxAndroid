import React, {useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Text,
} from 'react-native';
import {GetZones, GetTokenAPI} from '../utils/PhoenixServer';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {Settings_List, NeuMorphButton} from '../Common';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import Toast from 'react-native-toast-message';

const CreateOrSelectZone = props => {
  // console.log('device id in create zone:', props.route.params);
  const [userZones, setUserZones] = useState([]);
  useEffect(() => {
    getUserZones();
  }, []);
  const getUserZones = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('publivk key:', props.publicKey);
    GetZones(token)
      .then(response => {
        // console.log('get zones res:', response.data.zones);
        if (response.statusCode == '200') {
          if (response.data.zones.length >= 1) {
            setUserZones(response.data.zones);
          } else {
            handleCreateNewZone();
          }
          // console.log('tmp arr:', deviceTypeArr);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getUserZones(response.data.access_token);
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
      .catch(error => {
        // console.log('err:', err);
      });
  };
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
  const handleCreateNewZone = () => {
    props.navigation.navigate('CreateZone', {
      deviceId: props.route.params.deviceId,
      protocolType: props.route.params.protocolType,
      deviceTypeId: props.route.params.deviceTypeId,
      modelId: props.route.params.modelId,
    });
  };
  const handleSelectedZone = item => {
    if (props.route.params.deviceTypeId == 1) {
      props.navigation.navigate('SmartLockActivation', {
        deviceId: props.route.params.deviceId,
        zoneId: item._id,
      });
    } else if (props.route.params.deviceTypeId == 2) {
      props.navigation.navigate('CubeHoodActivation', {
        deviceId: props.route.params.deviceId,
        zoneId: item._id,
      });
    } else {
      props.navigation.navigate('SelectActionGroupType', {
        deviceId: props.route.params.deviceId,
        zoneId: item._id,
        protocolType: props.route.params.protocolType,
        modelId: props.route.params.modelId,
      });
    }
  };
  return (
    <View style={styles.container}>
      <View style={styles.headerWrapper}>
        <Text
          style={[styles.headerTxt, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.TXTS[props.language].selectZoneTxt}
        </Text>
      </View>
      <FlatList
        style={styles.listStyle}
        showsVerticalScrollIndicator={false}
        data={userZones}
        ListEmptyComponent={listEmptyComponent}
        renderItem={({item}) => (
          <Settings_List
            rtl={false}
            style={styles.deviceTypeWrapper}
            titleStyle={styles.titleFontStyle}
            imgStyle={styles.imgStyle}
            font={Types.FONTS[props.language]}
            title={item.zone_name}
            img={item.zone_type.pic}
            fromServer={true}
            iconname={item.zone_type.icon.icon_name}
            iconSize={wp(9)}
            iconColor={Types.COLORS.hexDarkBlue}
            onListClick={() => handleSelectedZone(item)}
          />
        )}
        keyExtractor={item => item._id}
      />
      <View style={styles.btnWrapper}>
        <NeuMorphButton
          innerStyle={styles.btnStyle}
          gradientArray={[
            Types.COLORS.hexLightGreenGradient3,
            Types.COLORS.hexLightGreenGradient4,
          ]}
          onPress={handleCreateNewZone}
          text={Constants.TXTS[props.language].createZone}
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
          // buttonText={Constants.TXTS[props.language].createZone}
        />
      </View>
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
export default connect(mapStateToProps, mapDispatchToProps)(CreateOrSelectZone);
const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  btnWrapper: {
    height: wp(30),
    width: wp(100),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'flex-start',
  },
  deviceTypeWrapper: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(20),
    width: wp(85),
    // elevation: wp(1),
  },
  headerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  headerWrapper: {
    alignItems: 'center',
    flex: 0.2,
    justifyContent: 'center',
    marginVertical: wp(2),
    paddingHorizontal: wp(5),
  },
  imgStyle: {
    height: wp(12),
    resizeMode: 'contain',
    tintColor: Types.COLORS.hexDarkGreen,
    width: wp(12),
  },
  listStyle: {height: wp(20), marginVertical: wp(3)},
  titleFontStyle: {
    alignSelf: 'center',
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(4.4),
  },
});
