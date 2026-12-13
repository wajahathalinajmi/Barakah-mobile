# Approved Home artwork sources

Canonical source generator: `tools/refine-home-artwork.cjs` in the website project,
with `tools/trace-home-ornaments.py`. Source authority is the registered approved
Home images; the supplied raster crops are retained in the [historical Home references](https://github.com/wajahathalinajmi/Barakah-mobile/tree/dedb02275ff3915a1e316a2450e2907a010068e6/docs/design-reference).

SVGs contain editable vector paths, gradients and lighting; PNGs are 3× exports.
No UI text or entire screenshot is part of the runtime artwork. Use theme suffixes.
Keep the same bytes in the mobile `assets/home/artwork/` directory. The website
cross-platform regression test catches stale copies.

`ASSET_MANIFEST.json` records dimensions, alpha expectations and source hashes.
`ornament-provenance.json` records crop bounds and reconstruction limitations.
The artwork was reconstructed from flattened references. Exact visual parity remains unverified.

## Calmer Home follow-up

The user subsequently authorized restoring the earlier minimal visual treatment.
The canonical generator now calls `build-home-ornament-lines.cjs` for continuous
floral ornaments; `trace-home-ornaments.py` retains badge provenance only. Existing
crop dimensions are retained, but the new linework is not an exact original master.
