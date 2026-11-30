// sanity.cli.ts (project root)
import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: "k9g3p9zw", // same value as PUBLIC_SANITY_PROJECT_ID
    dataset: "production",
  },
});
