import React from 'react';
import {View, StyleSheet} from 'react-native';
import {wp, hp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import {WebView} from 'react-native-webview';
const Support = props => {
  return (
    <View style={styles.container}>
      <WebView
        mediaPlaybackRequiresUserAction={true}
        androidLayerType="hardware"
        mixedContentMode="always"
        style={styles.webViewWrapper}
        javaScriptEnabled={true}
        source={{
          uri: 'goftino.com/c/Q57wNV',
        }}
      />
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;

  return {theme, language};
};
export default connect(mapStateToProps)(Support);
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
  },
  webViewWrapper: {
    alignContent: 'center',
    alignSelf: 'center',
    height: hp(100),
    width: wp(100),
  },
});
