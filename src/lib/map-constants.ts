// Tel Aviv-Yafo center — the POC's single zone. Used as the map's initial
// camera target and the "recenter" destination.
export const TEL_AVIV_CENTER = { latitude: 32.066, longitude: 34.778 };

// Initial zoom expressed as a react-native-maps region delta. ~0.08 lat delta
// frames central Tel Aviv comfortably on a phone screen.
export const TEL_AVIV_REGION = {
  ...TEL_AVIV_CENTER,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};
