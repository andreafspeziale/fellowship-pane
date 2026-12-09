---
name: pi-team
description: Launch the default Pi team in a new Herdr Core space or Rex session.
disable-model-invocation: true
---

# Pi Team

Launch five Pi agents in a new workspace with the layout below.
Pass an optional title, for example `/skill:pi-team dependencies-check`,
to suggest it as the answer to the first question.

## Default team

Model IDs share the `litellm/mantle/` prefix. These are personal defaults;
adapt the prefix and model IDs to your provider.

```text
+------------+---------------------------+--------+
| Role       | Model                     | Effort |
+------------+---------------------------+--------+
| main       | openai.gpt-6.2-sol        | high   |
| documenter | openai.gpt-6-luna         | high   |
| qa         | openai.gpt-6-luna         | high   |
| reviewer   | anthropic.claude-opus-5-5 | high   |
| ops-recon  | openai.gpt-6.1-sol        | high   |
+------------+---------------------------+--------+
```

Use profiles from `~/.pi/agent/profiles/`: `<role>.md` for specialists
and `<backend>/main.md` for main, where `<backend>` is `hc` or `rex`.

## Ask once

Use the machine running Pi unless the user explicitly requests another
host. Check which of `hc` and `rex` are on the target host's `PATH`.
Use `HC_TERMINAL_ID` and `REX_BLOCK` to identify the caller's backend
separately from CLI availability. If neither command is available,
explain and stop.

Ask all four questions in one round. In the first question, copy the
ASCII roster above verbatim, including its borders and line breaks but
without the code fences. Show the shared model ID prefix above it.

1. **Title:** suggest the supplied title unchanged, or generate one from
   two lowercase English words joined by a hyphen (e.g. `silver-fox`).
   Say when the title was randomly generated. Allow an override.
2. **Backend:** in the question itself, state which CLIs are available
   on the target host and which backend, if any, the caller is in.
   Offer only available backends. Recommend the caller's backend if
   unambiguous and available on the target. If the requested backend
   is unavailable, explain and stop rather than switching.
3. **Working directory:** suggest the current directory.
4. **Run a startup team ACK?** Recommend **Yes**. This gives each
   session a first turn so Pi can register it for resume after a restart.

## Launch

Create a `Pi Team` tab or window with this layout:

```text
+---------------------------+-------------+
|            main           | documenter  |
+-------------+-------------+-------------+
|     qa      |  reviewer   |  ops-recon  |
+-------------+-------------+-------------+
```

- **Herdr Core:** read `hc --skill` and create a new space.
- **Rex:** read `rex skill show` and create a new session.

Start a fresh Pi session in each pane.

- **Herdr Core:** set `pi-team.role=<role>` on each terminal and place it
  in the new team's `herdr.space` and `herdr.tab`.
- **Rex:** use the role itself as the block label.

Launch the specialists first and main last.

If the user chose ACK, wait until all five Pi sessions are ready,
then send only to main:

> Run a startup ACK for this team.

If any session fails to become ready, skip the ACK and report which
session was not ready.

Leave the calling workspace untouched. Report what was created, any
launch failures, and whether the ACK was handed off to main.
