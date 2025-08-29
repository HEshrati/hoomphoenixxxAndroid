module.exports = {
  project: {
    ios: {},
    android: {
      unstable_reactLegacyComponentNames: [
        // list of conponents that needs to be wrapped by the interop layer
        'SkiaDomView',
        'BVLinearGradient',
      ],
    },
  },
  assets: ['./assets/fonts/'],
};
