module.exports = [
  ...require("eslint-config-next"),
  {
    // Project-specific overrides
    ignores: ["node_modules/", ".next/", "out/", "dist/", "build/"],
  },
]