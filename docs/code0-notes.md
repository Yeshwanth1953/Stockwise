# Code0 Usage Notes (raw, in-the-moment log)

Jot entries here right after each Code0 session. Format:

## Activity N: <short title>
- What I asked Code0 to do:
- What it suggested / produced:
- What I independently checked/verified:
- Final outcome:

---

## Activity 1: Fix equipment issue CastError on empty activity field

- What I asked Code0 to do:
  Fix a bug in issueEquipment() in equipmentLogController.js where an empty
  string for the optional `activity` field causes a Mongoose CastError
  instead of being treated as "no linked activity".

- What happened:
  Hit OpenRouter's free-tier daily limit (50 requests/day) partway through
  this session before getting a usable fix, mostly from CodeZero initially
  searching for the repo on disk before it was indexed via Git Tree.
  Switched to driving the local Claude Code CLI instead to continue without
  the rate limit.

- What it suggested / produced: (fill in once you get the real answer)
- What I independently verified: (fill in)
- Final outcome: (fill in)