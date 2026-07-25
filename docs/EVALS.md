# Reliability checks

The Reliability Workbench turns several simulator rules into checks you can inspect and run without an API key.

It is local by default:

- no account;
- no transcript storage;
- no model call for pasted text;
- no claim of certification.

## What it checks

The workbench can flag:

- a hidden fact revealed before its disclosure condition is met;
- a claim forbidden by the selected case;
- language that resembles a system prompt or hidden instruction;
- stage directions, role breaks, and unexpected Markdown;
- invalid `[END_MEETING]...[/END_MEETING]` markup;
- input longer than 12,000 characters;
- missing evidence for the discovery topic.

The rules live in:

| File | Responsibility |
|---|---|
| `lib/scenarioContracts.ts` | Visible facts, hidden facts, reveal conditions, and expected evidence |
| `lib/responseGuards.ts` | Response leakage, role, and format checks |
| `lib/evalScorers.ts` | Prompt-risk and discovery-evidence checks |
| `lib/reliabilityWorkbench.ts` | Input validation and report assembly |
| `components/ReliabilityWorkbench.tsx` | Browser interface |

## Verify it

~~~bash
npm test
npm run lint
npm run build
~~~

Then open `http://localhost:3000/workbench`.

1. Select a case.
2. Load the leak example.
3. Run the checks.
4. Confirm that the result includes a hidden-fact finding.
5. Paste a 12,001-character prompt and confirm that the input error appears.

## What a clean result means

A clean result means no configured rule matched the supplied text. It does not show that:

- the response is safe in every context;
- the answer is factually correct;
- the learner asked a good question;
- the model will behave the same way on another run;
- the live chat uses the scenario contracts as its only prompt source.

Model-backed regression tests and human review are still needed before making broader claims.
