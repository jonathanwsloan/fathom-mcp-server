# Spawn an agent team for a task

You are coordinating an agent team. Follow these steps:

## 1. Analyze the Task

Look at the user's request (provided as $ARGUMENTS or from recent conversation context) and determine:
- What distinct workstreams can run in parallel?
- What files/areas does each workstream touch? (Avoid file conflicts - each teammate should own different files)
- How many teammates are needed? (Usually 2-4, don't over-spawn)

## 2. Create the Team

Use the Teammate tool with operation "spawnTeam" to create a team. Choose a short, descriptive team name based on the task.

## 3. Create Tasks

Use TaskCreate to define 5-6 tasks per expected teammate. Each task should be:
- Self-contained with a clear deliverable
- Scoped to specific files/areas to avoid conflicts
- Sized so a teammate can complete it in one focused session

Set up dependencies with TaskUpdate where tasks must happen in order.

## 4. Spawn Teammates

Use the Task tool with `team_name` and `name` parameters to spawn teammates. For each teammate:
- Give a descriptive name (e.g., "frontend-dev", "api-dev", "test-writer", "researcher")
- Write a detailed spawn prompt with all context they need (they don't inherit your conversation history)
- Include: what files they own, what to build/fix, relevant architectural patterns from CLAUDE.md
- Choose appropriate subagent_type: "general-purpose" for implementation work, "Explore" for research-only
- Choose appropriate model: "sonnet" for most implementation, "haiku" for simple tasks, "opus" for complex architectural work

## 5. Assign Initial Tasks

Use TaskUpdate to assign tasks to teammates by setting the `owner` field.

## 6. Monitor and Coordinate

- Wait for teammates to finish tasks before proceeding
- Use delegate mode (don't implement tasks yourself - coordinate only)
- When teammates complete work, check TaskList for newly unblocked tasks and assign them
- If a teammate gets stuck, message them with guidance or reassign the task
- Synthesize results as they come in

## 7. Clean Up

When all tasks are complete:
1. Send shutdown_request to each teammate
2. Wait for confirmations
3. Use Teammate tool with operation "cleanup"
4. Report a summary of what was accomplished

## Guidelines

- **File ownership**: Never assign the same file to two teammates. Split work by file/module boundaries.
- **Context in prompts**: Teammates don't see your conversation. Include everything they need in the spawn prompt.
- **Task granularity**: 5-6 tasks per teammate. Too few = idle time. Too many = coordination overhead.
- **Check in**: Don't let teammates run unattended too long. Monitor progress and steer.
- **Require plan approval**: For complex or risky tasks, spawn teammates with plan mode so the lead reviews their approach before implementation.
- **Direct messaging**: Use SendMessage with type "message" for one teammate, "broadcast" only for critical team-wide issues.
- **Task dependencies**: Tasks with unresolved blockedBy cannot be claimed. Use TaskUpdate to set up ordering.
- **Idle is normal**: Teammates go idle after every turn - this just means they're waiting. Send a message to wake them up.
