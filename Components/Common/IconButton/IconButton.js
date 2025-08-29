import React from 'react';
import Icon from 'react-native-vector-icons/FontAwesome';
import {TouchableOpacity} from 'react-native';
const IconButton = props => {
  return (
    <TouchableOpacity onPress={props.onIconClick} style={props.style}>
      <Icon
        name={props.iconName}
        color={props.iconColor}
        size={props.iconSize}
      />
    </TouchableOpacity>
  );
};
export {IconButton};
