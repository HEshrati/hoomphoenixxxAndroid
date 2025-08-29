import React, {useState, useMemo, useEffect} from 'react';
import {StyleSheet} from 'react-native';
import {languageDetector} from '../../utils/tools';
import {
  Shadow,
  RoundedRect,
  Canvas,
  Blur,
  Skia,
  Group,
  ImageSVG,
  Path,
  useSVG,
  BlendMode,
  useFonts,
  Paragraph,
  Circle,
  vec,
  LinearGradient,
  Paint,
  OpacityMatrix,
  ColorMatrix,
  fitbox
} from '@shopify/react-native-skia';
import {wp} from '../styles/CustomStyle';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import {
  useDerivedValue,
  useSharedValue,
  withSpring,
  cancelAnimation,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import * as Constants from '../../utils/Constants';
import * as Types from '../../utils/Types';
const SmartLockButton = props => {
  const {lockState, onSwitchClick, language, lockErrorCode} = props;
  // console.log('incoming err```````:', lockErrorCode);
  // console.log('incoming status~~~~~~:', lockState);
  const [loading, setLoading] = useState(false);
  const duration = 1000;
  const convertedRightSvg = useSVG(
    require('../../../assets/images/Icons/feather/unlock.svg'),
  );
  const convertedLeftSvg = useSVG(
    require('../../../assets/images/Icons/feather/lock.svg'),
  );
  const chevronRight = useSVG(
    require('../../../assets/images/Icons/feather/chevron-right.svg'),
  );
  const chevronLeft = useSVG(
    require('../../../assets/images/Icons/feather/chevron-left.svg'),
  );
  const SWIPE_RIGHT_RANGE = wp(18.5);
  const SWIPE_LEFT_RANGE = -wp(19);
  const x = useSharedValue(0);
  const sv = useSharedValue(0);
  const swipeBtnState = useSharedValue(1);
  const paint = useMemo(() => Skia.Paint(), []);
  const paint2 = useMemo(() => Skia.Paint(), []);
  // if (iconStyle) {
  paint.setColorFilter(
    Skia.ColorFilter.MakeBlend(
      Skia.Color(Types.COLORS.hexDarkGreen),
      BlendMode.SrcIn,
    ),
  );
  paint2.setColorFilter(
    Skia.ColorFilter.MakeBlend(
      Skia.Color(Types.COLORS.hexDarkGreen),
      BlendMode.SrcIn,
    ),
  );
  // const src = rect(0, 0, chevronLeft.width(), chevronLeft.height());
  // const dst = rect(0, 0, width, height);
  // }
  const fontMgr = useFonts({
    ir: [require('../../../assets/fonts/IRANSans1.ttf')],
    en: [require('../../../assets/fonts/montserrat.regular.ttf')],
  });
  const paragraph = useMemo(() => {
    // console.log('call mishi!!!!!!!!!!!');
    // // if (lockErrorCode && lockState) {
    // console.log('inside if???????????');
    if (!fontMgr) {
      return null;
    }
    let closeText =
      lockErrorCode === 255
        ? ' '
        : lockErrorCode !== 255 && lockErrorCode !== 0
        ? lockErrorCode
        : lockState === 1
        ? Constants.TXTS[language].stateUnlock
        : lockState === 2
        ? Constants.TXTS[language].stateLock
        : '';
    const lanDetector = languageDetector.isProbablyArabic(closeText);
    // console.log('closeText:', closeText);
    const textStyle = {
      color: Skia.Color(Types.COLORS.hexLightGreenGradient3),
      fontFamilies: !lanDetector ? ['ir'] : ['en'],
      fontSize: wp(3.5),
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
      .addText(closeText)
      .pop()
      .build();
    // }
  }, [fontMgr, lockState, lockErrorCode]);
  const handleGestureEvent = Gesture.Pan()
    // .shouldCancelWhenOutside(true)
    .onUpdate(e => {
      if (swipeBtnState.value == 1) {
        x.value = e.translationX;
      } else if (swipeBtnState.value == 2) {
        x.value = SWIPE_RIGHT_RANGE + e.translationX;
      } else if (swipeBtnState.value == 0) {
        x.value = SWIPE_LEFT_RANGE + e.translationX;
      }
    })
    .onEnd(e => {
      // console.log('on end:', e);
      if (x.value > SWIPE_RIGHT_RANGE / 2) {
        x.value = withSpring(SWIPE_RIGHT_RANGE, {duration: 500});
        // sv.value = withRepeat(withTiming(1, {duration, easing}), -1);
        swipeBtnState.value = 2;
        setLoading(true);
        swipeBtnHandler(0);
      } else if (
        x.value <= SWIPE_RIGHT_RANGE / 2 &&
        x.value >= SWIPE_LEFT_RANGE / 2
      ) {
        x.value = withSpring(0, {duration: 100});
        swipeBtnState.value = 1;
      } else if (x.value < SWIPE_LEFT_RANGE / 2) {
        x.value = withSpring(SWIPE_LEFT_RANGE, {duration: 500});
        // sv.value = withRepeat(withTiming(1, {duration}), -1, true);
        swipeBtnState.value = 0;
        setLoading(true);
        swipeBtnHandler(1);
      }
    })
    .runOnJS(true);
  const loadingTransform = useDerivedValue(() => {
    // console.log('sv:', sv.value);
    return [{rotate: sv.value * 2 * Math.PI}];
  }, [sv]);
  useEffect(() => {
    sv.value = withRepeat(withTiming(1, {duration}), -1);
    return () => {
      cancelAnimation(sv);
    };
  }, []);
  const swipeBtnHandler = id => {
    onSwitchClick(id, res => {
      // console.log('callback called on switch handler');
      swipeBtnState.value = 1;
      x.value = withSpring(0, {duration: 500});
      setLoading(false);
    });
  };
  const transform = useDerivedValue(() => {
    // console.log('sv:', sv.value);
    return [{translateX: x.value}];
  }, [x]);
  return (
    // <View style={[styles.btnStyle]}>
    <GestureDetector gesture={handleGestureEvent}>
      <Canvas style={[styles.inner]}>
        <RoundedRect
          x={wp(4)}
          y={wp(4)}
          width={wp(67)}
          height={wp(30)}
          r={wp(15)}
          color={Types.COLORS.hexWhiteNeuBg}>
          <Blur blur={0.8} />
          <LinearGradient
            mode={'mirror'}
            start={vec(0, 0)}
            end={vec(256, 256)}
            colors={[
              Types.COLORS.hexWhiteNeuBgGradient2,
              Types.COLORS.hexLightGreenGradient5,
            ]}
          />
          <Shadow dx={3} dy={3} blur={2} color={Types.COLORS.hexLightGrey2} />
          <Shadow dx={-3} dy={-3} blur={2} color={Types.COLORS.hexWhite2} />
        </RoundedRect>
        <Group layer={paint}>
          <ImageSVG
            svg={convertedRightSvg}
            x={wp(56.5)}
            y={wp(14.5)}
            width={wp(9)}
            height={wp(9)}
          />
        </Group>
        <Group layer={paint2}>
          <ImageSVG
            svg={convertedLeftSvg}
            x={wp(10.5)}
            y={wp(14.5)}
            width={wp(9)}
            height={wp(9)}
          />
        </Group>
        <Group origin={{x: wp(1), y: wp(1)}} transform={transform}>
          <Circle
            cx={wp(38)}
            cy={wp(19)}
            r={wp(28) / 2}
            color={Types.COLORS.hexWhiteNeuBg}>
            <Blur blur={0.5} />
            <Shadow
              dx={3}
              dy={3}
              blur={2}
              color={Types.COLORS.hexLightGrey2}
              inner
            />
            <Shadow
              dx={-3}
              dy={-3}
              blur={2}
              color={Types.COLORS.hexWhite2}
              inner
            />
          </Circle>
          <Circle
            cx={wp(38)}
            cy={wp(19)}
            r={wp(24) / 2}
            color={Types.COLORS.hexWhiteNeuBg}>
            <LinearGradient
              start={vec(256, 256)}
              end={vec(0, 0)}
              colors={[
                Types.COLORS.hexWhiteNeuBgGradient2,
                Types.COLORS.hexLightGreenGradient5,
              ]}
            />
            <Blur blur={0.8} />
            <Shadow dx={3} dy={3} blur={2} color={Types.COLORS.hexLightGrey2} />
            <Shadow dx={-3} dy={-3} blur={2} color={Types.COLORS.hexWhite2} />
          </Circle>
          {!loading && (
            <Group
              layer={
                <Paint>
                  <ColorMatrix matrix={OpacityMatrix(0.3)} />
                </Paint>
              }>
              <ImageSVG
                svg={chevronLeft}
                x={wp(29)}
                y={wp(19)}
                width={wp(7)}
                height={wp(7)}
              />
            </Group>
          )}
          {!loading && (
            <ImageSVG
              svg={chevronLeft}
              x={wp(27)}
              y={wp(19)}
              width={wp(7)}
              height={wp(7)}
            />
          )}
          {!loading && (
            <Group
              layer={
                <Paint>
                  <ColorMatrix matrix={OpacityMatrix(0.3)} />
                </Paint>
              }>
              <ImageSVG
                svg={chevronRight}
                x={wp(41)}
                y={wp(19)}
                width={wp(7)}
                height={wp(7)}
              />
            </Group>
          )}
          {!loading && (
            <ImageSVG
              svg={chevronRight}
              x={wp(43)}
              y={wp(19)}
              width={wp(7)}
              height={wp(7)}
            />
          )}
          {!loading && (
            <Paragraph
              textAlign={'center'}
              maxLines={1}
              x={wp(27.5)}
              y={wp(12)}
              paragraph={paragraph}
              width={80}
            />
          )}
          {loading && (
            <Group origin={{x: wp(38), y: wp(19)}} transform={loadingTransform}>
              <Path
                path={`M ${wp(34)} ${wp(19)} A ${30} ${80} 0 0 1 ${wp(42)} ${wp(
                  19,
                )}`}
                color={Types.COLORS.hexBlack}
                style="stroke"
                strokeJoin="round"
                strokeWidth={4}
                start={0.15}
                end={0.75}
              />
            </Group>
          )}
        </Group>
      </Canvas>
    </GestureDetector>
  );
};
export {SmartLockButton};
const styles = StyleSheet.create({
  inner: {
    alignItems: 'center',
    // backgroundColor: Types.COLORS.hexRed,
    marginTop: wp(8),
    height: wp(38),
    justifyContent: 'center',
    // overflow: 'hidden',
    width: wp(75),
  },
});
