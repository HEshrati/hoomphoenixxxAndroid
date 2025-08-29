import React from 'react';
import {Text, View, StyleSheet} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import IconI from 'react-native-vector-icons/Ionicons';

const NotificationBadge = props => {
  if (props.notificationCount > 0) {
    return (
      <View>
        <View style={styles.badgeContainer}>
          <Text style={styles.badgeTxt}>{props.notificationCount}</Text>
        </View>
        <IconI
          name="notifications-circle-outline"
          size={wp(7)}
          color={props.tintColor}
        />
      </View>
    );
  } else {
    return (
      <IconI
        name="notifications-circle-outline"
        size={wp(7)}
        color={props.tintColor}
      />
    );
  }
};

const mapStateToProps = state => {
  const {theme, language, notificationCount} = state.UserSettingsReducer;
  return {
    theme,
    language,
    notificationCount,
  };
};

export default connect(mapStateToProps)(NotificationBadge);
const styles = StyleSheet.create({
  badgeContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexRedBadge,
    borderRadius: wp(5) / 2,
    bottom: wp(3.8),
    height: wp(5),
    justifyContent: 'center',
    left: wp(4),
    position: 'absolute',
    width: wp(5),
    zIndex: 2000,
  },
  badgeTxt: {
    color: Types.COLORS.hexWhite,
    fontFamily: Types.FONTS[0],
    fontSize: wp(2.6),
  },
});
