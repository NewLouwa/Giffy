# Security

[Français](fr/SECURITY.md)

Report security issues privately to the repository owner. Use GitHub private vulnerability reporting if available. Do not open a public issue with sensitive details. Only use synthetic examples.

Giffy runs in the authenticated Stash page. It requests the local GraphQL endpoint and local media. It wraps browser fetch for native FindScenes queries. It stores page metadata, preferences and the optional folder path in browser storage. Use a separate browser profile for shared devices.

Only install packages from a trusted source. Check the ZIP digest against a trusted release. File moves affect the server filesystem. The plugin cannot see unindexed destination files or guarantee an atomic move. Back up the library and use an empty dedicated folder.
