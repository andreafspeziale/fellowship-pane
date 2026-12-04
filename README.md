<div align="center">
  <p>
    <a href="https://pi.dev" target="blank"><img src="./assets/pi-logo.svg" width="160" alt="Pi Logo" /></a>
    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
    <a href="https://herdr.dev" target="blank">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="./assets/herdr-logo-dark.png" />
        <img src="./assets/herdr-logo-light.webp" width="160" alt="Herdr Logo" />
      </picture>
    </a>
  </p>
  <p>
    My dotfiles for the five-agent workflow described in <br>
    <a href="https://spznrf.vercel.app/blog/the-fellowship-of-the-pane"><i>The Fellowship of the Pane</i></a>.
  </p>
</div>

> [!IMPORTANT]
> These are my working dotfiles. Before copying them, choose models,
> providers, permissions, profiles, and tools that fit your environment.
>
> I change the profiles as I try things, compare results, and roll back what
> doesn't help. The Git history records those experiments.

The repository mirrors the relevant paths under `$HOME`:

```text
.
├── .config/
│   ├── herdr/
│   │   ├── config.toml
│   │   └── plugins/
│   │       └── pi-team/
│   │           ├── herdr-plugin.toml
│   │           └── setup.sh
│   └── opencode/
│       ├── opencode.json
│       ├── agents/
│       ├── commands/
│       ├── plugins/
│       │   └── profiles/
│       └── profiles/
└── .pi/
    └── agent/
        ├── extensions/
        ├── profiles/
        ├── settings.json
        ├── skills/
        └── themes/
```

## Before copying anything

You need:

- [Pi](https://pi.dev)
- [OpenCode](https://opencode.ai) v2, for the [OpenCode variant](#opencode-variant)
- [Herdr](https://herdr.dev) `>= 0.9.1`
- Bash and zsh to run the Pi team action
- [`jq`](https://jqlang.github.io/jq/) to read Herdr's JSON responses
- Herdr's managed Pi and OpenCode integrations

Install the integrations with:

```sh
herdr integration install pi
herdr integration install opencode
```

Herdr manages the integration files it writes under `~/.pi/agent/extensions`
and `~/.config/opencode`. They aren't included in this repo. Let Herdr install
and update them; don't copy them by hand.

After copying the plugin to `~/.config/herdr/plugins/pi-team`, register it with:

```sh
herdr plugin link ~/.config/herdr/plugins/pi-team --enabled
```

Set the models in `setup.sh` before running the action. The file already has
the roles and Lord of the Rings aliases, but the `models` array is empty:

```bash
roles=(main documenter reviewer qa ops-recon)
aliases=(Aragorn Bilbo Gandalf Samwise Legolas)
models=(
  # Add exactly five model IDs here, in the same order as the roles above.
)
```

The commented model list above the arrays is from my own setup. Use IDs from
your provider rather than assuming those examples will be available.

List the models available to your Pi installation with:

```sh
pi --list-models
```

I've left out the remote Ops Recon variant described in the post. This repo
includes only the local five-pane setup.

## Equip Pi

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

Ponytail encourages simpler code, pi-web-access adds web access, and pi-vcc
compacts conversation history algorithmically with lossless recall. Leave out
any package you don't want.

I turn off Ponytail's always-on mode with this export in `~/.zshrc`:

```sh
export PONYTAIL_DEFAULT_MODE=off
```

Ponytail's skills stay available; `/ponytail` enables the mode for a session.

I route models through a self-hosted LiteLLM proxy for model discovery and
routing, authentication and SSO, and usage and cost tracking. Changing a proxy
route lets me switch models or upstream providers without changing profiles or
the Herdr workflow. You can use Fellowship Pane without LiteLLM.

To use the same provider extension, install it with:

```sh
pi install npm:pi-provider-litellm
```

Set the URL and credentials through environment variables, following the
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

All skills in `.pi/agent/skills` have `disable-model-invocation: true`, so Pi
doesn't advertise them to the model. Main and Reviewer load local skills by
explicit path and use `ponytail` and `ponytail-review` as needed. You can also
invoke a skill with `/skill:<name>`.

The Pi setup also includes three source extensions under `.pi/agent/extensions`:

- `custom-footer.ts` shows path, branch, cost, context usage, model, and thinking
  level on one line
- `custom-tool-output.ts` keeps tool output compact until expanded
- `questions-tool.ts` adds a questionnaire tool, so the agent can ask the user
  one or more questions

Review these extensions before loading them: they run executable code and use
Pi's extension APIs, so future Pi updates may require changes.

The settings select the theme in `.pi/agent/themes/mellow.json`. If you don't
copy that file, remove the setting or choose another theme.

## Roles are not capabilities

The five Pi profiles are in `.pi/agent/profiles`:

- `main.md`: technical ownership, implementation, and coordination
- `documenter.md`: Jira and Confluence project records
- `reviewer.md`: independent review and blocker verdict
- `qa.md`: functional validation with ephemeral fixtures and cleanup
- `ops-recon.md`: read-only operational investigation by default

Look for `Personal setup` comments in the profiles. They mark assumptions
about my tools and workflow that you may need to change. Pi appends profiles
to its system prompt as raw Markdown, including HTML comments, so the model
can read those editing notes too. Remove comments and instructions you don't
want in your setup.

Documenter uses Atlassian MCP for Jira and Confluence. You'll need to install
and authenticate that integration yourself. To use it in Pi, create
`~/.pi/agent/mcp.json` with:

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

For the OpenCode variant, add the same server to `mcp.servers` in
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

Replace the Documenter profile if you use another issue tracker, knowledge base,
or integration. Never commit `mcp-auth.json`.

Ops Recon lists `gcx`, `sea-cli`, `az`, and `aws` because I've installed and
authenticated them on my host. Replace the list with tools available on your
machine and explain what each one is for.

Profiles describe each role's responsibilities. They don't install commands,
create credentials, or grant permissions; those come from the host.

## Start the team

After filling in the model list and copying or adapting the profiles, skills,
extensions, packages, and host tools you want:

1. Start Herdr in a fresh one-pane workspace.
2. Run the configured Pi team action.
3. Check that each pane has the intended role, model, and working directory.

The action checks that it's running inside Herdr, that `jq` and `zsh` are
available, that exactly five models are configured, and that every profile
exists. It stops if any check fails.

If the current tab contains a single idle shell, the action builds the team
there. Otherwise, it opens a new "Pi Team" tab. Further invocations in the same
workspace are ignored while a team is starting.

## OpenCode variant

`.config/opencode` adapts the same roles to [OpenCode](https://opencode.ai) v2.
Here, one primary agent delegates to four subagents in child sessions rather
than working alongside four peers in visible panes.

- `profiles/main.md` contains Main's profile. Its Specialists section uses the
  `subagent` tool rather than Herdr.
- `agents/` defines the four subagents. Their prompts replace OpenCode's base
  prompt, so each states its own identity, works from the delegated task, and
  returns a fixed report to Main.
- `devops` fills the `ops-recon` role but also makes explicitly requested
  operational changes, such as editing a Grafana dashboard or an Azure DevOps
  variable group. It captures the previous state before making a change.
- `plugins/profiles` appends the primary agent's profile to its system prompt
  inside `<addendum>`, like `pi --append-system-prompt`. Defining Main as a
  Markdown agent would replace OpenCode's base prompt instead.
- `commands/` exposes each skill as a `/` command. Pi and OpenCode read the
  same skill files from `~/.pi/agent/skills`.

OpenCode starts in `build` for quick work; `plan` is disabled in
`opencode.json`. Switch to `main` with Shift+Tab to use the team.

Choose a model for Main and each subagent by replacing the commented `model`
lines with IDs from `opencode models`. Set the top-level `model` separately
for `build`.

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
