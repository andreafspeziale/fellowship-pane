import { readFileSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

export default {
  id: "profiles",
  async setup(ctx) {
    await ctx.session.hook("context", (event) => {
      if (event.agent !== "main") return

      const profile = readFileSync(join(homedir(), ".config/opencode/profiles/main.md"), "utf8")
      // OpenCode joins system parts with a single newline; wrap like Pi's <addendum> so the profile stands apart.
      event.system.push({ type: "text", text: `\n<addendum>\n${profile}\n</addendum>\n` })
    })
  },
}
