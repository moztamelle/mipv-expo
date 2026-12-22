module.exports = function (api) {
  api.cache(true);
  return {
    // No navegador, o zustand usa import.meta, que o Metro não entende sem isto
    presets: [['babel-preset-expo', { unstable_transformImportMeta: true }]],
    plugins: [
      [
        'module-resolver',
        { root: ['./src'], alias: { '@': './src', '@assets': './assets', '@tailwind': './tailwind.config.js' } },
      ],
      './babel-plugins/babel-plugin-pxw.js',
      'nativewind/babel',
    ],
  };
};
