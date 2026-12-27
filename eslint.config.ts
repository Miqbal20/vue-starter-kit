import skipFormatting from "@vue/eslint-config-prettier/skip-formatting";
import { vueTsConfigs, withVueTs } from "@vue/eslint-config-typescript";
import vitest from "@vitest/eslint-plugin";
import pluginVue from "eslint-plugin-vue";
import { globalIgnores } from "eslint/config";

export default withVueTs(
  globalIgnores(["dist/**", "coverage/**", "graphify-out/**"]),
  pluginVue.configs["flat/essential"],
  vueTsConfigs.recommended,
  { ...vitest.configs.recommended, files: ["src/**/*.spec.ts"] },
  { rules: { "vue/multi-word-component-names": ["error", { ignores: ["Pagination", "Spinner"] }] } },
  skipFormatting,
);
