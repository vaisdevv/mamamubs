ID 16 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 02, 04, 11

# Build plan and task breakdown

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

|Slice|Inputs and file boundary|Deliverable and gate|
|---|---|---|
|B0|00 and 08, config, shared contracts, migrations|Build, roles, access and replay tests|
|B1|B0, public views and staff API|Listening loop, quiz, moderated answer and dashboard journey|
|B2|B1, optional activity modules|Poll, invitation, frame and consent boundaries|
|B3|B2 and L10, campaign policy|Gated controls, negative season checks|
|B4|B3 and verified logistics, season views|Polling and neutral transition tests|
|B5|All slices, tests and operations|Local evidence, review gate and developer handoff|

Take each row of E40 as one task inside the indicated slice. Finish one flow including denial and retry before its dependants. Leave dormant functionality disabled until G4.

Covers F-01–14, X-01–22, D-01–13.
