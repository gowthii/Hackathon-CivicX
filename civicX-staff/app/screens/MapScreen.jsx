import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import MapView, { Marker, UrlTile } from "react-native-maps";
import { MAP_TILE_URL } from "../constants/constant";

export default function MapScreen({ route }) {
  const { latitude, longitude } = route.params;

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: latitude,
          longitude: longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        <UrlTile urlTemplate={MAP_TILE_URL} maximumZ={19} flipY={false} />
        <Marker coordinate={{ latitude, longitude }} />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: Dimensions.get("window").width, height: Dimensions.get("window").height },
});

// import React from "react";
// import { WebView } from "react-native-webview";

// export default function MapScreen({ route }) {
//   const { latitude, longitude } = route.params;

//   const html = `
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <meta name="viewport" content="width=device-width, initial-scale=1.0">
//       <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css"/>
//       <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
//       <style>
//         html, body { height: 100%; margin: 0; padding: 0; }
//         #map { height: 100%; width: 100%; }
//       </style>
//     </head>
//     <body>
//       <div id="map"></div>
//       <script>
//         var map = L.map('map').setView([${latitude}, ${longitude}], 15);

//         L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
//           attribution: '© OpenStreetMap contributors',
//           maxZoom: 19
//         }).addTo(map);

//         L.marker([${latitude}, ${longitude}]).addTo(map)
//           .bindPopup('You are here!')
//           .openPopup();
//       </script>
//     </body>
//     </html>
//   `;

//   return <WebView originWhitelist={['*']} source={{ html }} style={{ flex: 1 }} />;
// }

// import React from "react";
// import { WebView } from "react-native-webview";

// export default function MapScreen({ route }) {
//   const { latitude, longitude } = route.params;

//   const html = `
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <meta name="viewport" content="width=device-width, initial-scale=1.0">
//       <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css"/>
//       <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
//       <style>
//         html, body { height: 100%; margin: 0; padding: 0; }
//         #map { height: 100%; width: 100%; }
//       </style>
//     </head>
//     <body>
//       <div id="map"></div>
//       <script>
//         var map = L.map('map').setView([${latitude}, ${longitude}], 15);

//         L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
//           attribution: '© OpenStreetMap contributors',
//           maxZoom: 19
//         }).addTo(map);

//         L.marker([${latitude}, ${longitude}]).addTo(map)
//           .bindPopup('You are here!')
//           .openPopup();
//       </script>
//     </body>
//     </html>
//   `;

//   return <WebView originWhitelist={['*']} source={{ html }} style={{ flex: 1 }} />;
// }
