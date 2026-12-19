#[[// Small overrides on top of react-scripts 5. Both are no-ops until a package needs them.
module.exports = {
  webpack: {
    configure: (config) => {
      // React 16 has no "exports" map, so ESM packages (.mjs) that import 'react/jsx-runtime'
      // without a file extension fail to resolve. Allow extensionless imports in modules.
      config.module.rules.push({ test: /\.m?js$/, resolve: { fullySpecified: false } });
      return config;
    },
  },
  jest: {
    configure: (config) => {
      // Jest 27 doesn't read package "exports", which @radix-ui/utils relies on for its subpaths.
      config.moduleNameMapper = {
        ...config.moduleNameMapper,
        '^@radix-ui/utils/is-development$':
          '<rootDir>/node_modules/@radix-ui/utils/dist/conditional/is-development.false.js',
        '^@radix-ui/utils/(.*)$': '<rootDir>/node_modules/@radix-ui/utils/dist/$1.js',
      };
      return config;
    },
  },
};
]]#