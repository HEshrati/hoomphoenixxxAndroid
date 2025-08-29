import React, {useRef} from 'react';
import {
  Animated,
  ListRenderItemInfo,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';

interface Props {
  items: string[];
  onIndexChange: (index: number) => void;
  itemHeight: number;
}

const WheelPicker: React.FC<Props> = props => {
  const {items, onIndexChange, itemHeight, defaultValue} = props;

  const scrollY = useRef(new Animated.Value(0)).current;

  const renderItem = ({item, index}: ListRenderItemInfo<string>) => {
    const inputRange = [
      (index - 2) * itemHeight,
      (index - 1) * itemHeight,
      index * itemHeight,
    ];
    const scale = scrollY.interpolate({
      inputRange,
      outputRange: [0.8, 1, 0.8],
    });

    return (
      <Animated.View
        key={index.toString()}
        style={[
          {height: itemHeight, transform: [{scale}]},
          styles.animatedContainer,
        ]}>
        <Text style={styles.pickerItem}>{item}</Text>
      </Animated.View>
    );
  };

  const modifiedItems = ['', ...items, ''];

  const momentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / itemHeight);
    onIndexChange(index);
  };
  const itemlayout = (_, index) => {
    return {
      length: itemHeight,
      offset: itemHeight * index,
      index,
    };
  };
  return (
    <View style={{height: itemHeight * 3}}>
      <Animated.FlatList
        data={modifiedItems}
        renderItem={renderItem}
        initialScrollIndex={defaultValue}
        showsVerticalScrollIndicator={false}
        snapToInterval={itemHeight}
        onMomentumScrollEnd={momentumScrollEnd}
        scrollEventThrottle={16}
        initialNumToRender={4}
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: true},
        )}
        getItemLayout={itemlayout}
        keyExtractor={(_, index) => index.toString()}
      />
      <View style={[styles.indicatorHolder, {top: itemHeight}]}>
        <View style={[styles.indicator]} />
        <View style={[styles.indicator, {marginTop: itemHeight}]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  animatedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    // width: wp(25),
    // backgroundColor: 'red'
  },
  indicator: {
    backgroundColor: Types.COLORS.hexLightGrey,
    height: 2,
    width: wp(22),
  },
  indicatorHolder: {
    position: 'absolute',
  },
  pickerItem: {
    color: Types.COLORS.black,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    textAlign: 'center',
    textAlignVertical: 'center',
    // fontWeight: '600',
  },
});

export {WheelPicker};
