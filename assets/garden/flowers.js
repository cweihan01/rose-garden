// THESE ARE ALL ACTUALLY SVGS!
// stuff in metro.config.js with react-native-svg-transformer screws with
// being able to import them in Skia
// and this is the path of least resistance
export const FLOWER_SVGS = {
  lily: {
    bud: {
      uri: require('./lily.svg.png'),
    },
    blossom: {
      uri: require('./lily.svg.png'),
    },
  },
  tulip: {
    bud: {
      uri: require('./tulip.svg.png'),
    },
    blossom: {
      uri: require('./tulip.svg.png'),
    },
  },
  lily_of_the_valley: {
    bud: {
      uri: require('./lily_of_the_valley.svg.png'),
    },
    blossom: {
      uri: require('./lily_of_the_valley.svg.png'),
    },
  },
  iris: {
    bud: {
      uri: require('./iris.svg.png'),
    },
    blossom: {
      uri: require('./iris.svg.png'),
    },
  },
};
