import React, {useEffect, useState} from 'react';
import {
  View,
  Image,
  Text,
  ActivityIndicator,
  StyleSheet,
  FlatList,
} from 'react-native';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {NeuMorphDivider} from '../Seperator/NeuMorphDivider';
import {NeuMorphButton} from '../Button/NeuMorphButton';
import {languageDetector} from '../../utils/tools';

const Zone_Wrapper = props => {
  const {
    zoneArray,
    onZoneClick,
    actionTxtStyle,
    zoneTxtStyle,
    onActionClick,
    imgStyle,
    iconname,
    iconstyle,
    iconsize,
    iconcolor,
    actionimgUrl,
    nextAtionGroup,
    totalActiongrpArray,
  } = props;
  // console.log('first zone array++++++++++++:', zoneArray);
  // console.log('total action grp array:', totalActiongrpArray);
  // console.log('first initial action id~~~~~~~~~~~~~~~~:', initialActionId);
  const [zoneSelected, setZoneSelected] = useState(
    zoneArray.length != 0 ? zoneArray[0].zoneId : '',
  );
  const [selectedActionGrp, setSelectedActionGrp] = useState([]);
  const [actionSelected, setActionSelected] = useState();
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
  useEffect(() => {
    if (zoneArray.length != 0) {
      let tmpZoneId = !zoneSelected ? zoneArray[0].zoneId : zoneSelected;
      setZoneSelected(tmpZoneId);
      // console.log('zone selected:===================', zoneSelected);
      // console.log('zone selected:===================', zoneArray);
      // console.log('actionselected:===================', selectedActionGrp);
      fillActionGrps();
    }
    // setSelectedActionGrp(zoneArray[0].zoneId);
  }, [totalActiongrpArray]);
  useEffect(() => {
    // console.log('zone is changing');
    fillActionGrps();
    // const idx = zoneArray.map(item => item.zoneId).indexOf(zoneSelected);
    // fillActionGroupArray(zoneSelected);
    // setActionSelected();
    // setActionGrpArr(zoneArray[zoneSelected].actionGroup);
  }, [zoneSelected]);
  useEffect(() => {
    // console.log('next page idx: ', nextAtionGroup);
    if (nextAtionGroup) {
      setActionSelected(nextAtionGroup);
    }
  }, [nextAtionGroup]);
  const fillActionGrps = () => {
    // console.log('zoneId in fill action grp:', zoneSelected);
    let tmpActionGrpsArray = [];
    for (let i of totalActiongrpArray) {
      if (i.zoneId == zoneSelected) {
        tmpActionGrpsArray.push(i);
      }
    }
    setSelectedActionGrp(tmpActionGrpsArray);
    // if (tmpActionGrpsArray[0]) {
    //   console.log('tmpActionGrpsArray[0]:', tmpActionGrpsArray[0]);
    //   setActionSelected(tmpActionGrpsArray[0].actionGroupId);
    // }
  };
  // console.log('wp(20)', wp(20));
  // console.log('wp(15)', wp(15));
  const zoneItemlayout = (_, index) => {
    return {
      length: 79,
      offset: 79 * index,
      index,
    };
  };
  const actionGrpItemlayout = (_, index) => {
    return {
      length: 59,
      offset: 59 * index,
      index,
    };
  };
  const renderZone = ({item}) => {
    const isSelected = item.zoneId === zoneSelected ? true : false;
    const lanDetector = languageDetector.isProbablyArabic(item.zoneName);
    return (
      <NeuMorphButton
        onPress={() => {
          setZoneSelected(item.zoneId);
          onZoneClick(item.zoneId);
        }}
        gradientArray={
          isSelected
            ? [
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]
            : [
                Types.COLORS.hexWhiteNeuBgGradient1,
                Types.COLORS.hexWhiteNeuBgGradient2,
              ]
        }
        text={item.zoneName}
        text2={''}
        customTxtStyle={{
          color: Types.COLORS.black,
          size: wp(3.3),
          x: wp(0),
          y: wp(4),
        }}
        itemSelected={isSelected}
        imageSource={item.zoneImgPath}
        // iconStyle={{
        //   color: Types.COLORS.hexWhite2,
        // }}
        imageStyle={{
          x: wp(6),
          y: wp(9),
          width: wp(8),
          height: wp(8),
        }}
        pressableView={true}
        innerStyle={styles.zoneInnerStyle}>
        {/* <Text
          numberOfLines={1}
          style={[
            styles.zoneTxt,
            zoneTxtStyle,
            {
              fontFamily: Types.FONTS[lanDetector],
              color: isSelected
                ? Types.COLORS.hexWhite
                : Types.COLORS.hexLightGreenGradient3,
              fontSize: isSelected ? wp(3.2) : wp(3),
            },
          ]}>
          {item.zoneName}
        </Text> */}
        {/* {item.zoneImgPath ? (
          <Image
            style={[
              styles.img,
              imgStyle,
              {
                width: isSelected ? wp(8) : wp(7.5),
                height: isSelected ? wp(8) : wp(7.5),
                tintColor: isSelected
                  ? Types.COLORS.hexWhite2
                  : Types.COLORS.hexDarkGreen,
              },
            ]}
            source={{uri: item.zoneImgPath}}
          />
        ) : null}
        {iconname ? (
          <Icon
            style={[styles.iconstyle, iconstyle]}
            name={iconname || 'account'}
            size={iconsize || wp(5)}
            color={iconcolor || Types.COLORS.hexWhite2}
          />
        ) : null} */}
      </NeuMorphButton>
    );
  };
  const renderActionGrp = ({item}) => {
    const isActionSelected =
      item.actionGroupId === actionSelected ? true : false;
    // const lanDetector = languageDetector.isProbablyArabic(item.actionGroupName);
    return (
      <NeuMorphButton
        onPress={() => {
          onActionClick(item.actionGroupId);
          setActionSelected(item.actionGroupId);
        }}
        gradientArray={
          isActionSelected
            ? [
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]
            : [
                Types.COLORS.hexWhiteNeuBgGradient1,
                Types.COLORS.hexWhiteNeuBgGradient2,
              ]
        }
        pressableView={true}
        text={item.actionGroupName}
        text2={''}
        customTxtStyle={{
          color: Types.COLORS.black,
          size: wp(3.3),
          x: wp(2),
          y: wp(5),
        }}
        itemSelected={isActionSelected}
        innerStyle={styles.actionGrpInnerStyle}>
        {/* <Text
          numberOfLines={1}
          style={[
            styles.actionTxt,
            actionTxtStyle,
            {
              fontFamily: Types.FONTS[lanDetector],
              color: isActionSelected
                ? Types.COLORS.hexWhite
                : Types.COLORS.hexLightGreenGradient3,
              fontSize: isActionSelected ? wp(3.3) : wp(3.3),
            },
          ]}>
          {item.actionGroupName}
        </Text>
        {actionimgUrl ? (
          <Image style={[styles.img, imgStyle]} source={actionimgUrl} />
        ) : null}
        {iconname ? (
          <Icon
            style={[styles.iconstyle, iconstyle]}
            name={iconname || 'account'}
            size={iconsize || wp(5)}
            color={iconcolor || Types.COLORS.hexWhite2}
          />
        ) : null} */}
      </NeuMorphButton>
    );
  };
  return (
    <View style={styles.container}>
      <FlatList
        style={styles.zoneListStyle}
        horizontal
        showsHorizontalScrollIndicator={false}
        data={zoneArray}
        getItemLayout={zoneItemlayout}
        listEmptyComponent={listEmptyComponent}
        initialNumToRender={zoneArray.length}
        renderItem={renderZone}
        // onEndReached={dis => console.log('disttance from end:', dis)}
        keyExtractor={item => item.zoneId}
      />
      <NeuMorphDivider
        wrapperStyle={styles.canvaStyle}
        x={wp(2)}
        y={wp(2)}
        width={wp(91)}
        height={wp(1)}
        r={wp(2)}
      />
      <FlatList
        style={styles.ActionGrpListStyle}
        horizontal
        showsHorizontalScrollIndicator={false}
        getItemLayout={actionGrpItemlayout}
        data={selectedActionGrp}
        initialNumToRender={selectedActionGrp.length}
        listEmptyComponent={listEmptyComponent}
        renderItem={renderActionGrp}
        keyExtractor={item => item.actionGroupId}
      />
    </View>
  );
};
export {Zone_Wrapper};
const styles = StyleSheet.create({
  actionGrpInnerStyle: {
    width: 99,
    height: 59,
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
  },
  ActionGrpListStyle: {
    height: wp(18),
    width: '100%',
    // backgroundColor: Types.COLORS.hexLightGrey,
  },
  actionTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
    textAlign: 'center',
    width: wp(12),
  },
  canvaStyle: {
    backgroundColor: Types.COLORS.transparent,
    height: wp(5),
    marginVertical: wp(0),
    width: wp(95),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(45),
    justifyContent: 'center',
    paddingHorizontal: wp(2),
    paddingVertical: wp(2),
    width: wp(100),
    // elevation: wp(2),
  },
  iconstyle: {
    alignSelf: 'center',
    marginHorizontal: wp(2),
  },
  img: {
    height: wp(6),
    resizeMode: 'contain',
    width: wp(6),
    // alignSelf: 'center',
  },
  zoneInnerStyle: {
    width: 79,
    height: 79,
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
  },
  zoneListStyle: {
    height: wp(21),
    width: '100%',
  },
  zoneTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
    textAlign: 'center',
    // backgroundColor: 'red',
    width: wp(16),
  },
});
