ID S28 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs P02, 09

# Roles, permissions and authentication

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Staff identities are invite only. Require independently verified authenticator assurance and an active staff record. Management of ownership stays out of the web UI. See the permission matrix below.


|Principal|Public|Today / Inbox|People|Publish|Results|Switches / audit|
|---|---|---|---|---|---|---|
|Visitor|Read, anonymous writes|No|No|No|No|No|
|Supporter|As visitor plus gated self actions|No|No|No|No|No|
|Candidate|Yes|Yes|Yes|Yes|Yes|Yes|
|Manager|Yes|Yes|Yes|Yes|Yes|Yes|
|Publicity|Yes|Yes|No|Content|Aggregates|No|
|Mobilisation|Yes|No|Yes|No|No|No|
|Operator|Public only|No|No|No|No|No|

No role can export raw contacts, grant itself a role, modify audit history, publish a private message or remove ownership through this client. Enrol staff by verified UUID in the restricted database. Revoke the staff record first, end provider sessions, remove project access and check denial immediately. Require fresh MFA for any future export. Separate preview access never grants staff rights.

Covers D-01–13.
