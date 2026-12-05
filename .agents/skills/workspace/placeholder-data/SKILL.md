---
name: placeholder-data
description: >-
  Replace a pasted API payload with obviously fake placeholders that keep
  its shape. Thin a repeated list to the items a reader still needs in order to
  read it the same way. Use when the user pastes an API response or payload and
  asks to sanitize, placeholder, or anonymize it for copy-paste. Run only when the user asks for it.
short_description: 'Turn a pasted API payload into the same shape with obviously fake values.'
---

# Placeholder Data

1. For a pasted HTTP message, keep only the JSON body. Parse it without writing the paste to a file
   or log. If it does not parse, the whole reply is the fallback line below.
2. Rewrite it by the rules below and pretty-print with a two-space indent.

## Values

- Keep every key, the nesting and each value's kind; add nothing.
- Keep `null`, booleans, and a short categorical token that identifies no one (one word or code, no
  digits, naming a status, type, role or unit: `active`, `usd`, `admin`). Replace every other
  scalar, and anything that might be sensitive.
- A stand-in keeps the original's kind, visible format, number and order of parts, case and rough
  scale, and neighboring values keep their relationships. No identifying character of the original
  survives except format separators. Judge from the value itself, not its key.
- Prefer a conventional placeholder (stock name, place or number, a host reserved for examples) over
  a generic test label, and a generic label (only when nothing conventional fits, as for a sentence)
  over a realistic substitute that could pass for a real record. Never a blank, all zeros or a type
  label. Distinctions survive: an extra name part, a decimal, differing range ends; a zero stays
  zero.
- When an object's keys are data (emails, ids), replace them and thin the entries as below.

## Repetition

Keep the fewest items that read the same as the original: one when the others only repeat it; two
or three, in order, when the list carries an order, progression, mix or spans. Same shape does not
mean same meaning. Judge nested lists the same way.

## Output

The entire reply is one `json` code block with the payload — no heading, no prose. An unparseable
paste gets only:

```text
Paste the body as JSON.
```

This input:

```json
{
  "full_name": "maria l lopez",
  "ssn": "234-56-7890",
  "email": "maria.lopez@example.com",
  "status": "active",
  "amount": 5.0,
  "note": "Left the package by the side door.",
  "window": "2024-03-01/2024-06-15",
  "stops": [
    "2024-06-01/2024-06-20",
    "2024-03-01/2024-03-14",
    "2024-01-02/2024-01-09",
    "2023-11-01/2023-11-12"
  ],
  "addresses": [
    {"line1": "458 Pine Road", "city": "Austin", "postal_code": "78609"},
    {"line1": "458 Pine Rd", "city": "Austin", "postal_code": "78609"}
  ]
}
```

is answered with exactly:

```json
{
  "full_name": "john a smith",
  "ssn": "111-11-1111",
  "email": "john.smith@example.com",
  "status": "active",
  "amount": 11.1,
  "note": "This is a test note.",
  "window": "2000-02-03/2000-07-08",
  "stops": [
    "2001-04-05/2001-04-18",
    "2001-03-06/2001-03-19",
    "2001-02-07/2001-02-14"
  ],
  "addresses": [
    {
      "line1": "123 Main Street",
      "city": "Anytown",
      "postal_code": "12345"
    }
  ]
}
```
