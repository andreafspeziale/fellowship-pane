<div align="center">
  <p>
    <a href="https://pi.dev" target="blank"><img src="./assets/pi-logo.svg" width="160" alt="Pi Logo" /></a>
  </p>
  <p>
    My dotfiles for the five-agent workflow described in <br>
    <a href="https://spznrf.dev/blog/the-fellowship-of-the-pane"><i>The Fellowship of the Pane</i></a>.
  </p>
</div>

> [!IMPORTANT]
> These are my working dotfiles. Before copying them, choose models,
> providers, permissions, profiles, and tools that fit your environment.
>
> I change the profiles as I try things, compare results, and roll back what
> doesn't help. The Git history records those experiments.

The post describes the original Herdr setup. I now launch teams with
`/skill:pi-team` from an ordinary Pi session, using Herdr Core with the Herdr
app or Rex. The skill reads the installed CLI guides and arranges the team.
There is no application-side launcher, custom layout, or keyboard binding to
install. The legacy `herdr` CLI and its managed integrations are no longer
part of this setup.

The repository mirrors the relevant paths under `$HOME`:

```text
.
├── .config/
│   ├── opencode/
│   │   ├── opencode.json
│   │   ├── agents/
│   │   ├── commands/
│   │   ├── plugins/profiles/
│   │   └── profiles/
│   └── rex/
│       └── pi_resume.lua
└── .pi/
    └── agent/
        ├── extensions/
        ├── profiles/
        │   ├── hc/main.md
        │   ├── rex/main.md
        │   ├── documenter.md
        │   ├── qa.md
        │   ├── reviewer.md
        │   └── ops-recon.md
        ├── settings.json
        ├── skills/
        │   ├── pi-team/SKILL.md
        │   └── ...
        └── themes/
```

## Before copying anything

For the Pi team, you need [Pi](https://pi.dev) and at least one terminal backend:

- **[Herdr Core](https://herdr.dev/core/) and the [Herdr app](https://herdr.dev/):** `hc` runs the terminals and agents while `herdr-app` provides spaces, tabs, and the window.
- **[Rex](https://www.superlogical.com/rex):** `rex` manages sessions, windows, and blocks.

Have the required CLIs on the target machine's `PATH`. They publish their
current instructions through `hc --skill`, `herdr-app --skill`, and
`rex skill show`. The launching agent consults these rather than relying on
commands frozen in a bootstrap script.

Copy the `pi-team` skill, the four specialist profiles, and the *Main* profile
for each backend you use.

Models are defined once in the skill's **Default team** table.
The `litellm/mantle/` prefix and model IDs are my personal defaults, adapt them to your provider. List your available models with:

```sh
pi --list-models
```

Choose the other profiles, skills, extensions, packages, and host tools you
want to copy or adapt. Connection details, credentials, and machine-specific
shell configuration stay outside this repository.

For the [OpenCode variant](#opencode-variant), install
[OpenCode](https://opencode.ai) v2 instead. It delegates to subagents without
requiring a terminal backend.

## Configuration

`.pi/agent/settings.json` contains selected preferences and provider-independent
packages. I've left out generated state, redundant defaults, and provider
credentials.

After merging its package declarations into your settings, run:

```sh
pi update --extensions
```

Alternatively, install the packages individually:

```sh
pi install git:github.com/DietrichGebert/ponytail
pi install npm:pi-web-access
pi install npm:@sting8k/pi-vcc
```

Ponytail encourages simpler code, pi-web-access adds web access, pi-vcc
compacts conversation history algorithmically with lossless recall.

Leave out any package you don't want.

I turn off Ponytail's always-on mode with this export in `~/.zshrc`:

```sh
export PONYTAIL_DEFAULT_MODE=off
```

Its skills stay available: *Main* and *Reviewer* load them when needed, and
`/ponytail` enables the mode for a session.

I route models through a self-hosted LiteLLM proxy for model discovery and
routing, authentication and SSO, and usage and cost tracking. Changing a proxy
route lets me switch models or upstream providers without changing profiles
or the team workflow. LiteLLM is optional, use whichever provider you prefer.

To use the same provider extension, install it with:

```sh
pi install npm:pi-provider-litellm
```

Then authenticate interactively:

```text
/login litellm
```

Or set the URL and credentials through environment variables, following the
extension's documentation. Merge this fragment into your settings and adjust
it for your proxy:

```json
{
  "defaultProvider": "litellm",
  "defaultModel": "<model-id-exposed-by-your-proxy>",
  "litellm": {
    "skills": {
      "enabled": false
    },
    "mcp": {
      "enabled": false
    },
    "budget": {
      "enabled": false
    }
  }
}
```

These settings turn off three features the extension enables by default:
LiteLLM's Skills Gateway, its MCP server, and its budget footer. In this setup,
skills come from `.pi/agent/skills`, MCP servers are configured per agent, and
the footer extension already shows cost.

All local skills have `disable-model-invocation: true`, so Pi doesn't
advertise them to the model. *Main* and *Reviewer* load their required local
skills by explicit path. You can also invoke a skill with `/skill:<name>`.

The source extensions under `.pi/agent/extensions` are:

- `custom-footer.ts`: minimal path, branch, cost, context usage, model, and thinking
  level
- `custom-tool-output.ts`: compact tool output until expanded
- `questions-tool.ts`: a questionnaire tool for asking several questions in
  one round

Review these extensions before loading them: they run executable code and
use Pi's extension APIs, so future Pi updates may require changes.

The settings select the theme in `.pi/agent/themes/mellow.json`. If you don't
copy that file, remove the setting or choose another theme. This is a Pi
theme, not an application layout or backend customization.

## Profiles and tools

*Main* owns the investigation, implementation, and coordination. Its profile
lives in `hc/main.md` or `rex/main.md`, depending on the backend. Both use the
same four specialist profiles:

- `documenter.md`: Jira and Confluence project records
- `reviewer.md`: independent review and blocker verdict
- `qa.md`: functional validation with ephemeral fixtures and cleanup
- `ops-recon.md`: read-only operational investigation by default

Comments in the profiles mark assumptions about my tools and workflow that you may need to change.
Pi appends profiles to its system prompt as raw Markdown, including HTML comments, so the model
can read those editing notes too. Remove comments and instructions you don't
want in your setup.

*Documenter* uses Atlassian MCP for Jira and Confluence. You'll need to install
and authenticate that integration yourself. Create `~/.pi/agent/mcp.json`
with:

```json
{
  "mcpServers": {
    "atlassian": {
      "url": "https://mcp.atlassian.com/v2/mcp",
      "exposure": "codemode"
    }
  }
}
```

Check the configuration and sign in:

```sh
pi mcp list
pi mcp login atlassian
```

For the OpenCode variant, add the server to `mcp.servers` in
`~/.config/opencode/opencode.json`:

```json
{
  "mcp": {
    "servers": {
      "atlassian": {
        "type": "remote",
        "url": "https://mcp.atlassian.com/v1/mcp"
      }
    }
  }
}
```

Then authenticate it with `opencode mcp auth atlassian`.

Replace the *Documenter* profile if you use another issue tracker, knowledge
base, or integration. Never commit `mcp-auth.json`.

*Ops Recon* lists `gcx`, `sea-cli`, `az`, and `aws` because I've installed and
authenticated them on my host. Replace the list with tools available on your
machine and explain what each one is for.

Profiles describe responsibilities. They don't install commands, create
credentials, or grant permissions, those come from the host.

## Start a team

Use a Pi session to launch teams and keep an eye on their progress.

Run:

```text
/skill:pi-team
```

You can suggest a title:

```text
/skill:pi-team dependencies-check
```

The skill asks for the title, backend, working directory, and whether to run
a startup ACK. It shows the default roster and recommends an available
backend without silently switching to another one.

It creates a new HC space or Rex session with a `Pi Team` tab/window. The
specialists start first and *Main* starts last. The calling workspace stays
untouched, it isn't converted into the team.

If you choose the recommended ACK, the launching agent waits for all five
sessions to be ready, then asks *Main* to run the handshake. If a session isn't
ready, the ACK is skipped and the failure is reported.

Check the resulting panes, models, and working directory before assigning
work. The skill is an agent-driven workflow, not a deterministic launcher
script. Keep the backend's CLI guides available and don't assume an ACK was
completed merely because it was handed off to Main.

### Saved conversations and resume

A first turn gives each Pi a saved conversation. Automatic recovery is a
separate backend feature, the startup ACK does not configure it.

For Rex, copy `.config/rex/pi_resume.lua` to `~/.config/rex/` and add
`require("pi_resume")` to your `~/.config/rex/init.lua`.

The rule covers one `--append-system-prompt` file under
`PI_AGENT_PROFILES_DIR`, defaulting to `~/.pi/agent/profiles`. Rex's built-in
plain-Pi rule is unchanged. Pi restores the model, thinking level, and name
from its saved session.

Use an absolute profile path, an unquoted `~` is expanded by the shell.
Inline prompt text, repeated `--append-system-prompt`, and additional
resource/restriction flags in the reported command are not covered. See
[Pi's program-resume documentation](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/terminal-setup.md#program-resume)
and [Rex's resume rules](https://www.superlogical.com/rex/docs/customize/resume-rules)
for the current behavior. The Lua comment links the upstream compatibility
issue to revisit after updates.

> One remote environment I use has shared network storage. For HC resume
> failures involving unsupported no-replace rename, see
> [herdr-core #514](https://github.com/herdrdev/herdr-core/pull/514).
> The fallback was proposed for a CephFS failure. Recheck the PR and your
> installed release before assuming it applies.

## OpenCode variant

`.config/opencode` adapts the same roles to [OpenCode](https://opencode.ai) v2.
Here, one primary agent delegates to four subagents in child sessions rather
than working alongside four peers in visible panes.

Merge the files you want into `~/.config/opencode`. The configuration enables
LiteLLM and Ponytail plugins; remove either entry if you don't use it.

- `profiles/main.md` contains *Main*'s profile. Its Specialists section uses the
  `subagent` tool.
- `agents/` defines the four subagents. Their prompts replace OpenCode's base
  prompt, so each states its own identity, works from the delegated task, and
  returns a fixed report to *Main*.
- `devops` fills the `ops-recon` role but also makes explicitly requested
  operational changes, such as editing a Grafana dashboard or an Azure DevOps
  variable group. It captures the previous state before making a change.
- `plugins/profiles` appends the primary agent's profile to its system prompt
  inside `<addendum>`, like `pi --append-system-prompt`. Defining *Main* as a
  Markdown agent would replace OpenCode's base prompt instead.
- `commands/` exposes the shared workflow skills as `/` commands. Pi and
  OpenCode read the same skill files from `~/.pi/agent/skills`. The `pi-team`
  launcher remains Pi-only.

OpenCode starts in `build` for quick work; `plan` is disabled in
`opencode.json`. Switch to `main` with Shift+Tab to use the team.

Set *Main*'s model in `agents.main.model` in `opencode.json` and the top-level
`model` for `build`. For each subagent, replace the commented `model` line
with an ID from `opencode models`. Check the model selected in the session:
switching agents does not change an existing session's model.

For the LiteLLM setup, add the
[`opencode-plugin-litellm`](https://github.com/yuseferi/opencode-litellm)
provider settings to `opencode.json` and make the API key available to the
background service:

```json
{
  "providers": {
    "litellm": {
      "name": "LiteLLM",
      "package": "@opencode/ai/providers/openai-compatible",
      "settings": {
        "baseURL": "<your-litellm-url>/v1",
        "apiKey": "{env:LITELLM_API_KEY}"
      }
    }
  }
}
```

OpenCode's plugins run in a background service. It reads environment variables
at startup, so exporting one in your current shell won't update a running
service. After adding `LITELLM_API_KEY` or `PONYTAIL_DEFAULT_MODE` to your shell
profile, open a new shell and restart the service:

```sh
opencode service restart
```

To make a variable available regardless of how the service starts, set it on
the service itself with `opencode service set env <NAME> <value>`.

## Also in my setup

- [Hex](https://anoma.ly/hex): on-device voice dictation for any app.
- [Browse](https://opencode.ai/product/browse): an MCP server that lets agents
  use your real browser, with your tabs and logins.

## Stay in touch

- Author - [Andrea Francesco Speziale](https://x.com/andreafspeziale)

## License

fellowship-pane is [MIT licensed](LICENSE).
