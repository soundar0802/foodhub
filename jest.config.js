module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    '^react-native-vector-icons/(.*)$': '<rootDir>/node_modules/react-native-vector-icons/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|nativewind|react-native-css-interop|react-native-calendars|react-native-svg|react-native-safe-area-context|react-native-reanimated|react-native-worklets|react-native-swipe-gestures|react-native-vector-icons|expo(-[^/]*)?|@expo(nent)?(-[^/]*)?)/)',
  ],
};
