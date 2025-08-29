import React, {useEffect, useState} from 'react';
import {View, StyleSheet, FlatList, ActivityIndicator} from 'react-native';
import {GetZones, GetTokenAPI} from '../utils/PhoenixServer';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import {Settings_List} from '../Common';
import Toast from 'react-native-toast-message';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
const Zones = props => {
  const [userZones, setUserZones] = useState([]);
  useEffect(() => {
    getUserZones();
  }, []);
  const getUserZones = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('publivk key:', props.publicKey);
    GetZones(token)
      .then(response => {
        // console.log('res:', response.data.zones);
        if (response.statusCode == '200') {
          setUserZones(response.data.zones);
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
            text1: props.language == 0 ? response.message.fa : response.message.en,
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
      <FlatList
        style={styles.listStyle}
        showsVerticalScrollIndicator={false}
        data={userZones}
        ListEmptyComponent={listEmptyComponent}
        renderItem={({item}) => (
          <Settings_List
            rtl={false}
            style={styles.deviceTypeWrapper}
            titleStyle={styles.txtTitleStyle}
            imgStyle={styles.imgStyle}
            fromServer={true}
            font={Types.FONTS[props.language]}
            title={item.zone_name}
            img={item.zone_type.pic}
            iconname={item.zone_type.icon.icon_name}
            iconSize={wp(9)}
            iconColor={Types.COLORS.hexDarkBlue}
            // onListClick={() => goToDeviceSettings(item)}
          />
        )}
        keyExtractor={item => item._id}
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
export default connect(mapStateToProps, mapDispatchToProps)(Zones);
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    flex: 1,
    justifyContent: 'center',
  },
  deviceTypeWrapper: {
    backgroundColor: Types.COLORS.hexWhite2,
    elevation: wp(1),
    height: wp(35),
    width: wp(85),
  },
  imgStyle: {
    height: wp(20),
    resizeMode: 'contain',
    width: wp(20),
  },
  listStyle: {height: wp(20), paddingVertical: wp(3)},
  txtTitleStyle: {
    alignSelf: 'center',
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(4.4),
  },
});
