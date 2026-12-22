import React from 'react';
import { WebView } from 'react-native-webview';

/** Leitor incorporado (YouTube, Facebook, SoundCloud, Spotify). */
export default function Player({ url, height }: { url: string; height: number }) {
  return (
    <WebView
      // O YouTube recusa pedidos sem origem (erro 153)
      source={{ uri: url, headers: { Referer: 'https://mipv.app' } }}
      style={{ height, backgroundColor: '#000' }}
      allowsFullscreenVideo
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
    />
  );
}
