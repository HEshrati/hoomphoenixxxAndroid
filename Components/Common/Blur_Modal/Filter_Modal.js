import React from 'react';
import {Modal, StyleSheet, View} from 'react-native';

import {BlurView} from '@react-native-community/blur';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {GestureHandlerRootView} from 'react-native-gesture-handler';

const Filter_Modal = props => {
  const {visible, content, wrapperStyle} = props;
  return (
    <Modal
      swipeDirection={'left'}
      propagateSwipe
      statusBarTranslucent={true}
      animationType="fade"
      visible={visible}>
      <GestureHandlerRootView style={{flex: 1}}>
        <BlurView style={styles.absolute} blurType="dark" blurRadius={1} />
        <View style={[styles.modalView, wrapperStyle]}>{content}</View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  absolute: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  modalView: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(5),
    elevation: wp(2),
    height: wp(120),
    position: 'absolute',
    top: wp(50),
    width: wp(80),
  },
});

export {Filter_Modal};
