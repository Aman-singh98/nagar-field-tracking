const React = require('react');
const { View, Text } = require('react-native');

const Stub = () => React.createElement(View, {
  style: { flex: 1, alignItems: 'center', justifyContent: 'center' }
}, React.createElement(Text, null, 'Map unavailable on web'));

module.exports = Stub;
module.exports.default = Stub;
module.exports.Marker = Stub;
module.exports.Circle = Stub;
module.exports.PROVIDER_GOOGLE = null;
module.exports.PROVIDER_DEFAULT = null;
