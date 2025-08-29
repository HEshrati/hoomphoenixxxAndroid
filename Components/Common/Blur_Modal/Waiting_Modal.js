import React from 'react';
import {Modal, StyleSheet, View, Text, ActivityIndicator} from 'react-native';
import {wp} from '../styles/CustomStyle';
import {BlurView} from '@react-native-community/blur';
import * as Types from '../../utils/Types';
const Waiting_Modal = props => {
  const {visible, title, language} = props;
  return (
    <Modal
      transparent={true}
      statusBarTranslucent={true}
      animationType="fade"
      visible={visible}>
      <BlurView style={styles.absolute} blurType="dark" blurRadius={1} />
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          style={{alignSelf: 'center', marginBottom: wp(5)}}
          color={Types.COLORS.hexWhite}
        />
        {title ? (
          <Text style={[styles.text, {fontFamily: Types.FONTS[language]}]}>
            {title}
          </Text>
        ) : null}
      </View>
    </Modal>
  );
};
export {Waiting_Modal};
const styles = StyleSheet.create({
  absolute: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    flex: 1,
    justifyContent: 'center',
  },
  text: {
    color: Types.COLORS.hexWhite,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    marginHorizontal: wp(2),
  },
});
