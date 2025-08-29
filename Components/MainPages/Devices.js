import React, {useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Text,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import {Settings_List} from '../Common';
import {GetDevices, GetTokenAPI} from '../utils/PhoenixServer';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import * as Constants from '../utils/Constants';
import Toast from 'react-native-toast-message';

const Devices = props => {
  const [deviceTypeArr, setDeviceTypeArr] = useState([]);
  const goToDeviceSettings = item => {
    // console.log('item:', item);
    if (item.device_info.protocol_type.protocol_id != 1) {
      props.navigation.navigate('DeviceSettings', {device: item});
    } else {
      Toast.show({
        type: 'HoomError',
        text1: Constants.ERRORS[props.language].hooparkDiscontinue,
        props: {
          rtl: props.language == 0 ? true : false,
          font: props.language,
        },
      });
    }
  };
  useEffect(() => {
    getUserDevices();
  }, []);
  const getUserDevices = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('publivk key:', props.publicKey);
    GetDevices(token, props.publicKey)
      .then(response => {
        // console.log('res:', JSON.stringify(response.data.devices));
        if (response.statusCode == '200') {
          setDeviceTypeArr(response.data.devices);
          // console.log('tmp arr:', deviceTypeArr);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getUserDevices(response.data.access_token);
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
  return (
    <View style={styles.container}>
      <View style={styles.headerWrapper}>
        <Text
          style={[styles.headerTxt, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.TXTS[props.language].selectDeviceSettingsTxt}
        </Text>
      </View>
      <FlatList
        style={styles.listStyle}
        showsVerticalScrollIndicator={false}
        data={deviceTypeArr}
        ListEmptyComponent={listEmptyComponent}
        renderItem={({item}) => (
          <Settings_List
            // gradientArray={[
            //   Types.COLORS.hexWhiteNeuBgGradient1,
            //   Types.COLORS.hexWhiteNeuBgGradient2,
            // ]}
            rtl={false}
            style={styles.deviceTypeWrapper}
            titleStyle={{fontSize: wp(4), color: Types.COLORS.hexDarkGreen}}
            descStyle={{fontSize: wp(3), color: Types.COLORS.hexDarkBlue}}
            bodyStyle={{fontSize: wp(3), color: Types.COLORS.hexDarkBlue}}
            infoStyle={{fontSize: wp(3), color: Types.COLORS.hexDarkBlue}}
            font={Types.FONTS[props.language]}
            fromServer={true}
            title={
              props.language == 0
                ? item.device_info.model_info.model_name.fa
                : item.device_info.model_info.model_name.en
            }
            desc={`${Constants.TXTS[props.language].firmware} ${
              item.device_info.firmware_version
            }`}
            body={`${Constants.TXTS[props.language].devicesMac} ${
              item.device_info.ble_mac
            }`}
            info={`${Constants.TXTS[props.language].uniqueCode} ${
              item.device_info.qr_code
            }`}
            img={item.device_info.model_info.pic}
            onListClick={() => goToDeviceSettings(item)}
          />
        )}
        keyExtractor={item => item.device_info.ble_mac}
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
export default connect(mapStateToProps, mapDispatchToProps)(Devices);
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    // justifyContent: 'center',
  },
  deviceTypeWrapper: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(35),
    width: wp(85),
    // elevation: wp(1),
  },
  headerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  headerWrapper: {
    alignItems: 'center',
    flex: 0.1,
    justifyContent: 'center',
    marginVertical: wp(2),
    paddingHorizontal: wp(6),
  },
  listStyle: {height: wp(20), marginVertical: wp(3)},
});
