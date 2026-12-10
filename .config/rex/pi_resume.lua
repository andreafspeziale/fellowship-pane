local profiles = os.getenv("PI_AGENT_PROFILES_DIR") or
  assert(os.getenv("HOME"), "HOME is unset") .. "/.pi/agent/profiles"

-- Pi can hide argv from Rex flag rules, so match the reported command instead.
-- Recheck after updates: https://github.com/earendil-works/pi/pull/12602
rex.set("resume.trust.pi_profile", {
  command = { "pi", "--session", rex.match.uuid, "--append-system-prompt", rex.match.under(profiles) },
})
