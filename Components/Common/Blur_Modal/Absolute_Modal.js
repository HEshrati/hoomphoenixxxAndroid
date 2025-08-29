import React from 'react';
import {
  Modal,
  StyleSheet,
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';

const Absolute_Modal = props => {
  const {wrapperStyle, visible, content, onOutsideClickHandler} = props;
  return (
    <View>
      <Modal transparent={true} animationType="fade" visible={visible}>
        <GestureHandlerRootView style={{flex: 1}}>
          <TouchableOpacity
            style={styles.onCloseStyle}
            activeOpacity={1}
            onPressOut={onOutsideClickHandler}>
            <TouchableWithoutFeedback>
              <View style={[styles.wrapperView, wrapperStyle]}>{content}</View>
            </TouchableWithoutFeedback>
          </TouchableOpacity>
        </GestureHandlerRootView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  onCloseStyle: {
    flex: 1,
  },
  wrapperView: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderRadius: wp(3),
    bottom: 0,
    elevation: wp(0.5),
    height: wp(55),
    justifyContent: 'flex-start',
    left: wp(5),
    position: 'absolute',
    right: 0,
    top: wp(65),
    width: wp(50),
  },
});

export {Absolute_Modal};
