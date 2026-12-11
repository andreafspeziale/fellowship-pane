import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import profiles from "../.config/opencode/plugins/profiles/index.js"

test("the profile hook appends only to Main and preserves the base prompt", async () => {
  const home = mkdtempSync(join(tmpdir(), "fellowship-pane-profiles-"))
  const previousHome = process.env.HOME

  try {
    process.env.HOME = home
    const directory = join(home, ".config/opencode/profiles")
    const file = join(directory, "main.md")
    mkdirSync(directory, { recursive: true })
    writeFileSync(file, "Main instructions.")

    let contextHook
    await profiles.setup({
      session: {
        async hook(name, callback) {
          assert.equal(name, "context")
          contextHook = callback
        },
      },
    })

    const base = { type: "text", text: "OpenCode base prompt." }
    const main = { agent: "main", system: [base] }
    contextHook(main)

    assert.deepEqual(main.system, [
      base,
      { type: "text", text: "\n<addendum>\nMain instructions.\n</addendum>\n" },
    ])

    for (const agent of ["build", "reviewer", "unknown", "constructor", "__proto__"]) {
      const event = { agent, system: [base] }
      contextHook(event)

      assert.deepEqual(event.system, [base])
    }

    unlinkSync(file)
    assert.throws(() => contextHook({ agent: "main", system: [] }), { code: "ENOENT" })
  } finally {
    if (previousHome === undefined) delete process.env.HOME
    else process.env.HOME = previousHome

    rmSync(home, { recursive: true, force: true })
  }
})
