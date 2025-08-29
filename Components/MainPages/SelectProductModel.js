import React, {useEffect, useState} from 'react';
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {Settings_List} from '../Common';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {GetDeviceModelsByType, GetTokenAPI} from '../utils/PhoenixServer';
import Toast from 'react-native-toast-message';

const SelectProductModel = props => {
  let deviceIdType = props.route.params.deviceIdType;
  const [deviceModelsList, setDeviceModelsList] = useState([]);
  useEffect(() => {
    getDeviceModels();
  }, []);
  const getDeviceModels = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetDeviceModelsByType(token, deviceIdType)
      .then(response => {
        // console.log(
        //   'getde device models response:',
        //   response.data.device_models,
        // );
        if (response.statusCode == '200') {
          setDeviceModelsList(response.data.device_models);
        } else if (response.message == 'jwt expired') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getDeviceModels(response.data.access_token);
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
        // console.log('getde device models err:', err);
      });
  };
  const handleOnClick = modelId => {
    props.navigation.navigate('SearchingDevice', {deviceType: modelId});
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
      <View
        style={[
          styles.txtWrapper,
          {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
        ]}>
        <Text
          style={[styles.txtStyle, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.TXTS[props.language].selectDevice}
        </Text>
      </View>
      <FlatList
        style={styles.listStyle}
        showsVerticalScrollIndicator={false}
        data={deviceModelsList}
        ListEmptyComponent={listEmptyComponent}
        renderItem={({item}) => (
          <Settings_List
            rtl={false}
            style={styles.deviceTypeWrapper}
            titleStyle={{fontSize: wp(4), color: Types.COLORS.hexDarkGreen}}
            descStyle={{fontSize: wp(3), color: Types.COLORS.hexDarkBlue}}
            font={Types.FONTS[props.language]}
            fromServer={true}
            title={
              props.language == 0 ? item.model_name.fa : item.model_name.en
            }
            desc={
              props.language == 0 ? item.description.fa : item.description.en
            }
            img={item.pic}
            onListClick={() => handleOnClick(item.abv)}
          />
        )}
        keyExtractor={item => item.model_id}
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
export default connect(mapStateToProps, mapDispatchToProps)(SelectProductModel);
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
  },
  deviceTypeWrapper: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(35),
    width: wp(85),
    // elevation: wp(1),
    // marginBottom: wp(5),
  },
  listStyle: {marginVertical: wp(3)},
  txtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  txtWrapper: {
    alignItems: 'center',
    height: wp(15),
    width: wp(85),
  },
});
