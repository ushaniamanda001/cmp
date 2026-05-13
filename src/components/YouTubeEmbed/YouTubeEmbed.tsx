import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';
import Icon from '@components/Icon';
import { colors, fontFamily, radii } from '@constants/theme';
import { parseYouTubeId, youTubeEmbedSrc } from '@utils/youtube';

type Props = {
  url: string | null | undefined;
  aspectRatio?: number;
  style?: ViewStyle;
};

const YouTubeEmbed = ({ url, aspectRatio = 16 / 9, style }: Props): JSX.Element => {
  const id = parseYouTubeId(url ?? '');
  if (!id) {
    return (
      <View style={[styles.empty, { aspectRatio }, style]}>
        <Icon name="video-off" size={28} color={colors.muted} />
        <Text style={styles.emptyText}>No video attached to this course yet.</Text>
      </View>
    );
  }
  const html = `
    <!doctype html>
    <html><head>
      <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
      <style>
        html,body{margin:0;padding:0;background:#000;height:100%;overflow:hidden}
        iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
      </style>
    </head><body>
      <iframe src="${youTubeEmbedSrc(id)}" allow="accelerometer;encrypted-media;gyroscope;picture-in-picture" allowfullscreen></iframe>
    </body></html>
  `;
  return (
    <View style={[styles.wrap, { aspectRatio }, style]}>
      <WebView
        originWhitelist={['*']}
        source={{ html }}
        javaScriptEnabled
        domStorageEnabled
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction
        style={styles.web}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  web: { flex: 1, backgroundColor: '#000' },
  empty: {
    width: '100%',
    borderRadius: radii.lg,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyText: { fontFamily: fontFamily.body, fontSize: 12.5, color: colors.muted },
});

export default YouTubeEmbed;
