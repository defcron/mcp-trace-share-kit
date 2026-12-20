# MCP Trace Share Kit

A browser-local JSON and JSON Lines redactor for preparing MCP traces for review. It masks common credential fields, bearer strings, selected token formats and sensitive URL query values. Inspect the output for custom secrets, personal information and sensitive tool arguments before sharing.

Run `npm test` for the built-in Node test suite. Serve locally with `python3 -m http.server 8080` and open http://localhost:8080/. No installation or backend is required.

For a C$250 scoped MCP trace and contract review, email jeremy@jeremycarter.ca with a description of the scope. The review includes a findings summary and one retest. Agree on scope and payment details before sharing sensitive material.
