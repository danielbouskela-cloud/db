import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Include templates folder in linting (not included by Next.js config by default)
  {
    files: ["templates/**/*.{ts,tsx}"],
  },
  // Accessibility rules (jsx-a11y plugin is included in eslint-config-next)
  {
    rules: {
      // Ensure images have alt text
      "jsx-a11y/alt-text": "error",
      // Ensure anchors have content
      "jsx-a11y/anchor-has-content": "error",
      // Ensure anchors are valid
      "jsx-a11y/anchor-is-valid": "error",
      // Ensure ARIA props are valid
      "jsx-a11y/aria-props": "error",
      "jsx-a11y/aria-proptypes": "error",
      "jsx-a11y/aria-unsupported-elements": "error",
      // Ensure interactive elements are focusable
      "jsx-a11y/click-events-have-key-events": "warn",
      "jsx-a11y/no-static-element-interactions": "warn",
      // Ensure form elements have labels
      "jsx-a11y/label-has-associated-control": "error",
      // Ensure media has captions
      "jsx-a11y/media-has-caption": "warn",
      // Ensure no autofocus (can be disorienting)
      "jsx-a11y/no-autofocus": "warn",
      // Ensure valid roles
      "jsx-a11y/role-has-required-aria-props": "error",
      "jsx-a11y/role-supports-aria-props": "error",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
