import React from 'react';

export default function Player({ url, height }: { url: string; height: number }) {
  return <iframe title="Leitor" src={url} style={{ height, width: '100%', border: 0, background: '#000' }} allow="autoplay; encrypted-media; fullscreen" />;
}
