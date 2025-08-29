import React, {useMemo} from 'react';
import {StyleSheet} from 'react-native';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {languageDetector} from '../../utils/tools';
import {
  Easing,
  cancelAnimation,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import {
  Path,
  Shadow,
  RoundedRect,
  Canvas,
  Circle,
  LinearGradient,
  vec,
  ImageSVG,
  Image,
  Blur,
  RadialGradient,
  Skia,
  Group,
  useImage,
  useSVG,
  BlendMode,
  useFonts,
  Paragraph,
} from '@shopify/react-native-skia';
const duration = 3000;
const easing = Easing.bezier(0.25, -0.5, 0.25, 1);
// const center = wp(22.2);
// const r = 100 / (2 * Math.PI);
// const startAngle = Math.PI;
// const endAngle = 2 * Math.PI;
// const x1 = center - r * Math.cos(startAngle);
// const y1 = -r * Math.sin(startAngle) + center;
// const x2 = center - r * Math.cos(startAngle);
// const y2 = -r * Math.sin(startAngle) + center;
const NeuMorphButton = props => {
  const {
    innerStyle,
    onPress,
    isDisable,
    isCircle,
    circleStyle,
    gradientArray,
    radialGradientArray,
    activeTopShadow,
    activeBottomShadow,
    inActiveTopShadow,
    inActiveBottomShadow,
    imageStyle,
    iconStyle,
    loadingStyle,
    svg,
    imageSource,
    radialCenter,
    radialR,
    itemSelected,
    text,
    text2,
    customTxtStyle,
    loading,
  } = props;
  const sv = useSharedValue(0);
  const convertedSvg = useSVG(svg);
  const convertedImage = useImage(imageSource);
  // const loadingImage = useImage(
  //   require('../../../assets/images/Icons/loading.png'),
  // );
  const paint = useMemo(() => Skia.Paint(), []);
  if (iconStyle) {
    paint.setColorFilter(
      Skia.ColorFilter.MakeBlend(
        iconStyle.color
          ? Skia.Color(iconStyle.color)
          : Skia.Color(Types.COLORS.hexDarkGreen),
        BlendMode.SrcIn,
      ),
    );
  }
  const fontMgr = useFonts({
    ir: [require('../../../assets/fonts/IRANSans1.ttf')],
    en: [require('../../../assets/fonts/montserrat.regular.ttf')],
  });
  const paragraph = useMemo(() => {
    if (text) {
      if (!fontMgr) {
        return null;
      }
      const lanDetector = languageDetector.isProbablyArabic(text);
      const textStyle = {
        color: itemSelected
          ? Skia.Color(Types.COLORS.hexWhite)
          : Skia.Color(Types.COLORS.hexLightGreenGradient3),
        fontFamilies: !lanDetector ? ['ir'] : ['en'],
        fontSize: customTxtStyle.size,
      };
      // convertedFont = matchFont(fontStyle, fontMgr);
      return Skia.ParagraphBuilder.Make(
        {
          maxLines: 1,
          textAlign: 2,
        },
        fontMgr,
      )
        .pushStyle(textStyle)
        .addText(text)
        .pushStyle(textStyle)
        .addText(text2)
        .pop()
        .build();
    }
  }, [fontMgr, itemSelected]);
  React.useEffect(() => {
    // console.log('loading:', loading);
    // if (loading) {
    sv.value = withRepeat(withTiming(1, {duration}), -1);
    return () => {
      cancelAnimation(sv);
    };
    // } else {
    //   cancelAnimation(sv);
    // }
  }, []);
  const transform = useDerivedValue(() => {
    // console.log('sv:', sv.value);
    return [{rotate: sv.value * 2 * Math.PI}];
  }, [sv]);
  // const transform = useDerivedValue(() => {
  //   return [
  //     { scaleX: scale.value },
  //     { scaleY: scale.value },
  //   ]
  // })
  const onPressHandler = () => {
    // if (!isDisable) {
    onPress();
    // }
  };
  const handleGestureEvent = Gesture.Tap()
    .enabled(isDisable ? !isDisable : true)
    .onStart(e => {
      // console.log('on start called:', e);
      onPressHandler();
      // if (!isDisable) {
      // onPress();
      // }
    })
    .runOnJS(true);

  return (
    <GestureDetector gesture={handleGestureEvent}>
      <Canvas
        // onTouch={onPressHandler}
        // onTouchStart={onPress}
        style={[
          styles.inner,
          innerStyle,
          {backgroundColor: Types.COLORS.transparent},
        ]}>
        {!isDisable && !isCircle ? (
          <>
            <RoundedRect
              x={wp(2)}
              y={wp(2)}
              width={innerStyle.width - wp(4)}
              height={innerStyle.height - wp(4)}
              r={wp(3)}
              color={innerStyle.backgroundColor}>
              {gradientArray && (
                <LinearGradient
                  start={vec(256, 256)}
                  end={vec(0, 0)}
                  colors={gradientArray}
                />
              )}
              {radialGradientArray && (
                <RadialGradient
                  c={vec(radialCenter.x, radialCenter.y)}
                  r={radialR}
                  colors={radialGradientArray}
                />
              )}
              <Blur blur={1} />
              <Shadow
                dx={4}
                dy={4}
                blur={3}
                color={
                  activeBottomShadow
                    ? activeBottomShadow
                    : Types.COLORS.hexLightGrey2
                }
              />
              <Shadow
                dx={-4}
                dy={-4}
                blur={3}
                color={
                  activeTopShadow ? activeTopShadow : Types.COLORS.hexWhite2
                }
              />
            </RoundedRect>
            {!loading && (
              <Group layer={paint}>
                {svg && (
                  <ImageSVG
                    svg={convertedSvg}
                    x={iconStyle.x}
                    y={iconStyle.y}
                    width={iconStyle.width ? iconStyle.width : wp(6)}
                    height={iconStyle.height ? iconStyle.height : wp(6)}
                  />
                )}
              </Group>
            )}
            {!loading && (
              <Group layer={paint}>
                {imageSource && (
                  <Image
                    image={convertedImage}
                    fit="contain"
                    x={imageStyle.x}
                    y={imageStyle.y}
                    width={imageStyle.width}
                    height={imageStyle.height}
                  />
                )}
              </Group>
            )}
            {loading && loadingStyle && (
              <Group
                origin={{x: loadingStyle.ox, y: loadingStyle.y}}
                transform={transform}>
                <Path
                  path={`M ${loadingStyle.mx} ${loadingStyle.y} A ${loadingStyle.r1} ${loadingStyle.r2} 0 0 1 ${loadingStyle.x} ${loadingStyle.y}`}
                  color={loadingStyle.color}
                  style="stroke"
                  strokeJoin="round"
                  strokeWidth={4}
                  start={0.15}
                  end={0.75}
                />
              </Group>
            )}
            {text && !loading && (
              <Paragraph
                textAlign={'center'}
                maxLines={1}
                x={customTxtStyle.x}
                y={customTxtStyle.y}
                paragraph={paragraph}
                width={customTxtStyle.width ? customTxtStyle.width : 80}
              />
            )}
            {/* {loading && (
            <Group origin={{x: wp(22), y: wp(22)}} transform={transform}>
              <Path
                path={`M ${x1} ${y1} A ${r} ${r} 1 1 1 ${x2} ${y2}`}
                color={Types.COLORS.hexBlack}
                style="stroke"
                strokeJoin="round"
                strokeWidth={5}
                // We trim the first and last quarter of the path
                start={0.25}
                end={0.75}
              />
            </Group>
          )} */}
          </>
        ) : !isCircle ? (
          <>
            <RoundedRect
              x={wp(2)}
              y={wp(2)}
              width={innerStyle.width - wp(4)}
              height={innerStyle.height - wp(4)}
              r={wp(3)}
              color={innerStyle.backgroundColor}>
              {gradientArray && (
                <LinearGradient
                  start={vec(256, 256)}
                  end={vec(0, 0)}
                  colors={gradientArray}
                />
              )}
              <Blur blur={1} />
              <Shadow
                dx={4}
                dy={4}
                blur={3}
                color={
                  inActiveTopShadow
                    ? inActiveTopShadow
                    : Types.COLORS.hexLightGrey2
                }
                inner
              />
              <Shadow
                dx={-4}
                dy={-4}
                blur={3}
                color={
                  inActiveBottomShadow
                    ? inActiveBottomShadow
                    : Types.COLORS.hexWhite2
                }
                inner
              />
            </RoundedRect>
            {!loading && (
              <Group layer={paint}>
                {svg && (
                  <ImageSVG
                    svg={convertedSvg}
                    x={iconStyle.x}
                    y={iconStyle.y}
                    width={iconStyle.width ? iconStyle.width : wp(6)}
                    height={iconStyle.height ? iconStyle.height : wp(6)}
                  />
                )}
              </Group>
            )}
            {!loading && (
              <Group>
                {imageSource && (
                  <Image
                    image={convertedImage}
                    fit="contain"
                    x={imageStyle.x}
                    y={imageStyle.y}
                    width={imageStyle.width}
                    height={imageStyle.height}
                  />
                )}
              </Group>
            )}
            {loading && loadingStyle && (
              <Group
                origin={{x: loadingStyle.ox, y: loadingStyle.y}}
                transform={transform}>
                <Path
                  path={`M ${loadingStyle.mx} ${loadingStyle.y} A ${loadingStyle.r1} ${loadingStyle.r2} 0 0 1 ${loadingStyle.x} ${loadingStyle.y}`}
                  color={loadingStyle.color}
                  style="stroke"
                  strokeJoin="round"
                  strokeWidth={4}
                  start={0.15}
                  end={0.75}
                />
              </Group>
            )}
            {text && !loading && (
              <Paragraph
                textAlign={'center'}
                maxLines={1}
                x={customTxtStyle.x}
                y={customTxtStyle.y}
                paragraph={paragraph}
                width={customTxtStyle.width ? customTxtStyle.width : 80}
              />
            )}
          </>
        ) : (
          <>
            <Circle
              cx={circleStyle.cx}
              cy={circleStyle.cy}
              r={circleStyle.r}
              color={circleStyle.backgroundColor}>
              <Blur blur={1} />
              {gradientArray && (
                <LinearGradient
                  start={vec(256, 256)}
                  end={vec(0, 0)}
                  colors={gradientArray}
                />
              )}
              <Shadow
                dx={4}
                dy={4}
                blur={2}
                color={Types.COLORS.hexLightGrey2}
              />
              <Shadow dx={-4} dy={-4} blur={2} color={Types.COLORS.hexWhite2} />
            </Circle>
            {!loading && (
              <Group layer={paint}>
                {svg && (
                  <ImageSVG
                    svg={convertedSvg}
                    x={iconStyle.x}
                    y={iconStyle.y}
                    width={iconStyle.width ? iconStyle.width : wp(6)}
                    height={iconStyle.height ? iconStyle.height : wp(6)}
                  />
                )}
              </Group>
            )}
            {!loading && (
              <Group>
                {imageSource && (
                  <Image
                    image={convertedImage}
                    fit="contain"
                    x={imageStyle.x}
                    y={imageStyle.y}
                    width={imageStyle.width}
                    height={imageStyle.height}
                  />
                )}
              </Group>
            )}
            {loading && loadingStyle && (
              <Group
                origin={{x: loadingStyle.ox, y: loadingStyle.y}}
                transform={transform}>
                <Path
                  path={`M ${loadingStyle.mx} ${loadingStyle.y} A ${loadingStyle.r1} ${loadingStyle.r2} 0 0 1 ${loadingStyle.x} ${loadingStyle.y}`}
                  color={loadingStyle.color}
                  style="stroke"
                  strokeJoin="round"
                  strokeWidth={4}
                  start={0.15}
                  end={0.75}
                />
              </Group>
            )}
            {text && !loading && (
              <Paragraph
                textAlign={'center'}
                maxLines={1}
                x={customTxtStyle.x}
                y={customTxtStyle.y}
                paragraph={paragraph}
                width={customTxtStyle.width ? customTxtStyle.width : 80}
              />
            )}
          </>
        )}
      </Canvas>
    </GestureDetector>
  );
};
export {NeuMorphButton};

const styles = StyleSheet.create({
  inner: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    height: wp(12),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(12),
  },
});
