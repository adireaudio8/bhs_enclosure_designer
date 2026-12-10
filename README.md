# BHS Enclosure Designer App

**December 10, 2026 box sizes, release 1 (released):** shared engine
`133ab3e7f0e7173ec353af6c15066076331915e3` writes every figure a customer reads with at
most three decimal places (a whole number keeps one: 14.0) and the width as built, rounded
up to an eighth of an inch (31.5, not 31.44). The Width box, the Summary (a typed tuning of
32.5 shows 32.5 Hz, port area 20.25, port per cube 12.656), the size defaults (depth 10.925,
net volume 4.8), the 3D view, the fit messages and the order (External dimensions
31.5" W x 14.125" H x 26.063" D, the tuning, the production notes) follow it. The five
window, terminal cup and subwoofer position boxes take any typed figure and move it to the
nearest 0.125 on **Tab** or **Enter**, held inside the range (2.42 is 2.375; when that eighth
is past the range's end, the end); typing an end the label shows keeps it; **Esc** puts the
old figure back; the arrow keys and the box's own buttons move an eighth and stop at the last
eighth inside the range; a box nobody typed in never moves. Their ranges round inward (2.4375
shows 2.437), the figure kept is always inside the range itself, a figure inside its range is
always shown inside its label, and a whole number keeps one decimal (0.0). A top-panel cup's
label shows only ends its cup check accepts (-4.915: the engine works out the end -4.916,
which its check refuses by a computer's hair). The order's offset lines round as its private
snapshot does (-6.0625 is -6.062 in both). Ticking flush mounting on a Subs Up/Port Back
design keeps three places in the port width (1.585, was 1.58). Prices, geometry, the shipping
weight and the private production snapshot are unchanged. Tests (51), engine parity, type
check and production build pass. GitHub CI passed and production reports the same engine.
Live Shopify checks confirmed fractional tuning, the three-place flush-port adjustment and
position snapping on leaving a field. The paired release and restart details are in the
[calculator's rounding record](https://github.com/adireaudio8/enclosure-calculator-web/blob/main/docs/BOX_SIZE_ROUNDING_2026-12-09.md#release-status-and-where-to-resume).

**December 1, 2026 security update:** Next.js moved from 16.2.7 to 16.4.6, the version
the calculator has run since November 25, and the other packages the audit flagged
moved to fixed versions in the lock file (`sharp`, `cross-spawn`, `dompurify`,
`source-map-js`, `fflate`, `baseline-browser-mapping`; for development, Vite and
Vitest). `npm audit --omit=dev` had reported 8 findings, 2 of them critical, and now
reports none. No designer code changed; engine, pricing and geometry are unchanged.
Tests, type check, engine parity and production build pass, and a local copy answered
51 requests with the same statuses and content as before (new: route answers are
compressed, and Next.js is stricter with malformed requests). The automatic check now
runs `npm audit --omit=dev` after the install, so a new advisory stops it and is seen.
Later that day `@shopify/cli`, the development tool behind the `shopify:` scripts, moved
from 4.1.0 to 4.9.6, which cleared the last two (low) findings: `npm audit` now reports
none, development tools included. The tool is not part of the running app.

**November 14, 2026 never-use brand logos:** a brand marked "Never use this brand's
logo" in the calculator's Manage Logos (app_settings `logo_never_brands`) is no longer
offered as a top logo and never appears in the 3D preview (the brand-logo route
refuses it). "Match subwoofer brand" for such a brand orders no top logo, recorded as
"No top logo (<brand> does not allow its logo)"; choosing its logo outright is refused
at checkout. If the marks cannot be read, no brand logo is offered or served and
checkout asks the customer to retry rather than risk one. Engine, pricing and geometry
are unchanged; tests, type check, engine parity and production build pass.

**November 13, 2026 side port height and subwoofer placement:** shared engine
`274568b37e0ae5a62b5dd26b4e1ed79e4654163b` lets the height of a side-mounted round port
be set, and places the subwoofer to the right of an elbowed side tube where that
leaves more mounting depth. Both act only on round-port designs, which are made in
the calculator only; the customer designer offers no control for the round port, so
customer inputs, geometry, prices and checkout are unchanged and slot designs
calculate exactly as before. Clean vendoring, source/installed/lockfile parity,
TypeScript, production build and all 21 designer tests pass. No saved designs
are rewritten.

**November 13, 2026 round flared port in the side:** shared engine
`4e847b0ebcfdcfe74db93f4a8f5327702b5e8681` lets the round flared port mount in the right
side panel as well as in the baffle. The location is chosen per design in the
calculator only; the customer designer offers no control for the round port, so
customer inputs, geometry, prices and checkout are unchanged and slot designs
calculate exactly as before. Clean vendoring, source/installed/lockfile parity,
TypeScript, production build and all 21 designer tests pass. No saved designs
are rewritten.

**November 13, 2026 round flared port:** shared engine
`97d1ece96358e389a043e148290645c3cf9d5469` adds a round tube port flared on both
ends as an alternative to the slot port. The option is switched on per design in
the calculator only; the customer designer offers no control for it, so customer
inputs, geometry, prices and checkout are unchanged and slot designs calculate
exactly as before. Clean vendoring, source/installed/lockfile parity, TypeScript,
production build and all 21 designer tests pass. No saved designs are rewritten.

**November 5, 2026 finishing-cost parity:** shared engine
`dfc7815c056b75b17b0cff9ed221c2dd802201a9` supports four independent
Performance/Foundation × Birch/MDF finishing-labor rates. Legacy settings preserve
their existing costs. These internal cost controls belong to the calculator;
customer inputs, geometry, selling prices and checkout behavior are unchanged.
Clean vendoring, source/installed/lockfile parity, TypeScript, production build
and all 21 designer tests pass. No saved designs are rewritten.

**October 28, 2026 export angles:** shared engine
`eaaee74959eaccb1bfe12ae3f0310de65d298ae5` follows the listing's Front-Left,
Front-Right and centered Front photo views. Clean/dimensioned exports retain
six PNGs, and acrylic-window designs keep the extra feature view. Interactive
camera Reset, customer controls, pricing, checkout and CNC geometry are unchanged.
This adoption keeps the customer designer and calculator on the same engine.


**October 27, 2026 Side Left terminal alignment:** shared engine
`10d3d9203585b2c1a56de8fc2b284b8c3b9be91f` resolves automatic placement
from finished panel width and actual Port Piece 2 stock. The preview opening and
outside roundover now share one surface, including rotated/shifted SUPP cups.
Customize adopts the automatic position; explicit saved offsets stay unchanged.
Checkout notes/options record the resolved position rather than reporting zero.
Rear Top/Back placement and customer pricing/checkout behavior are unchanged.
No stored designs or production files are rewritten. Calculator and designer
must keep the same engine revision.

**October 26, 2026 cardboard layout:** shared engine
`a56175c96c602de6e10fd17615f9404d78af5879` now selects one, two or four
carton pieces against 48 x 96-inch stock. Oversized two-piece blanks become
two Long and two Short walls; shared cardboard costs use four sheets.
Calculator and designer engine parity, types, production build and tests pass.
No customer design inputs or wood geometry are changed.

**October 25, 2026 rear terminal preview:** engine
`2d5b48cfba20be26122967ee259c2a4ba6790a19` removes the dark corner facet
lines and adds the missing outside 1/4-inch round-over on Back and SUPP Top.
R/O shows smooth curved surfaces with subtle tangent outlines. Opening size,
floor-relative height, backing plate, DXF and ACC are unchanged. No stored
design changes or cutting-file regeneration is needed for this visual fix.

**October 24, 2026 rear-wall height correction:** engine
`84637aad79e019d3c197114bd32520cb72d57a2d` places the opening at a
fixed 2.125 inches above the inside floor. The shared engine adds cut-list
Back's full stock thickness (0.945 inches for HD birch), moving the preview,
backing plate, clearance checks and Top manufacturing output together. UI and
checkout notes describe the inside-floor reference. No adjustment control,
saved-design rewrite, automatic Side Left change or corner-rendering change.

**October 23, 2026 rear-wall terminal:** engine
`2e22b9a1423b6a43e879cf902e51ca3c9137c1e0` adds **Back — Top panel** for
Subs Up/Port Up. Preview and cutting output share the upright rear-wall location;
the full internal plate clears ports, walls and braces. Unsafe Top placement
blocks checkout in the UI and API. Existing Back values remain underneath,
and Back's preview retains its full width. No saved designs are rewritten.

**October 23, 2026 preview camera:** shared engine
`c6f4c7dbdd53eb0bcf7dec9ff94ea6a10754c293` fixes Reset after view-cube
rotation, fits the viewport and adds measured outside-frame outlines to the
existing Full dimensions mode. The footer retains the customer dark theme.
No manufacturing rules or saved customer designs change; the generic cone and
basket remain illustrative.

**October 23, 2026 brace-clearance follow-up:** engine
`6db1fde16a6f3bc13305efc887e27910840bf76c` matches the calculator's rule:
actual brace stock plus 0.250 inch on each side outside the subwoofer frames.
Moving braces, fit verdicts, preview and manufacturing positions agree. Tight
legacy designs with a brace underneath the frame can now fail fit. Customer
controls remain unchanged. No saved designs are rewritten. Engine parity,
TypeScript, production build and all 21 customer-app tests pass.

**October 23, 2026 independent-position parity:** engine
`446ddce1517d141c50f15e51d3966731fd8a0371` matches the calculator
release for one-through-four saved subwoofer centers on Top and baffle, including
preview, flush parts, custom outlines and manufacturing validation. Customer
controls remain unchanged; internal position controls belong to the calculator.
No saved customer design is rewritten.

**October 21, 2026 trim retirement:** engine
`1bf28556f5a9014d72fbf677e1197218dbf53421` matches the calculator's removal
of Top/Bottom sacrificial trim stock. Nominal calculations, holes, ACC and milling
remain unchanged. Customer controls are unchanged. The calculator owns the
backed-up correction of its stored manufacturing files.

**October 21, 2026 milling and glue-clearance release:** vendored engine
`bd45d2de66482400ee727b147e96cc4df9217b65` matches the calculator's derived
manufacturing geometry. Finished mating thickness and drilling now follow stock
thickness, duty-specific mill-down depth and glue clearance, including dual-port
alignment. Customer controls are unchanged; manufacturing controls stay in the
internal calculator. Owner approved the coordinated release. Clean packaging,
source/lockfile parity, TypeScript and the production build passed.

**October 20, 2026 shared-engine release:** vendored engine
`2c51a558ead33f7da19917c26e19841bdee86915` preserves original custom-cutout
EPS curves and uses the logo curve-to-DXF converter for manufacturing. Legacy
profiles remain readable; generating their cutting files requires an explicit
source EPS/profile update in the internal calculator. Existing customer designs
and controls are preserved. The calculator adds blocking XXL validation.
Andrew approved publishing both consumers with the same engine revision.

**October 19, 2026 shared-engine release:** vendored engine
`8c191e8ecc0c67005949e3288709fec77898c4e4` adds frozen custom subwoofer contours
for area, fit, preview and manufacturing consistency. The internal calculator
owns model/size EPS uploads; this update adds no customer upload or manufacturing
controls. Existing round designs retain their behavior. Parity verification,
TypeScript, all 21 designer tests and production build pass locally. Andrew
approved publishing both apps; the additive calculator database setup is installed.

**October 15, 2026 viewer release:** engine `612a67fab7f7b9cb8b3dc905931dfaea3359f553` matches the calculator's acoustic-specification update. Full dimensions shows net airspace, tuning and total port area. Shared PNG exports include a bottom-right specification box, with Each port only for dual-port enclosures. Export geometry is frozen for each image set. The internal calculator also adds an image-only download control to its pop-out; no manufacturing controls are exposed to customers. Owner approved the paired release; parity, TypeScript, 21 designer tests and both app builds pass.

The designer's dark viewer shell explicitly sizes the canvas as its second child and reserves space for the optional specification footer. A last-child selector no longer fits the viewer structure once the footer is present. The correction was checked in the built application: the footer stays within the viewer bounds and uses matching dark-theme colors.

**October 15, 2026 engine parity:** vendored engine `b56e71cc470cfc7069567eed5621035be6f81128` matches the calculator's automatic triple/quad Subs Up / Port Back layout update. Valid existing rows are preserved; layouts that need more room try aligned grids and staggered rows with shared brace and cutout geometry. Invalid automatic layouts display a reason instead of overlapping preview drivers. No saved designs, dimensions, acoustic settings or customer controls are migrated. The paired release requires parity verification, both builds and live deployment checks below.

**October 5, 2026 engine parity:** vendored engine `228f02b0ba48712b41bdda7dcb317a474b831db1` matches the calculator's independent dual SUPB placement release. The shared automatic solver now searches circular cutout clearance around the PP2 corner after preserving established safe layouts. The internal calculator exposes independent centers; customer controls remain unchanged. The tarball, lockfile, installed source and calculator pin pass parity verification, TypeScript, 21 tests and production build. No saved customer or production design is migrated.

Vercel-hosted custom Shopify app for the interactive Basshead Supply custom enclosure designer.

For the full Shopify migration handoff, see:

```text
https://github.com/adireaudio8/bhs_shopify_theme/blob/main/docs/HANDOFF.md
```

Standalone app repo:

```text
https://github.com/adireaudio8/bhs_enclosure_designer
```

Use that repo root for the Vercel project. This folder remains in the Shopify theme repo as the migration snapshot, but app deployment work should happen from the standalone app repo.

Shared engine dependency:

```text
https://github.com/adireaudio8/enclosure-engine
```

Treat the engine repo as read-only unless a dedicated engine change is requested. This app currently installs a vendored package snapshot from:

```text
vendor/adireaudio-enclosure-engine-0.0.0.tgz
```

That avoids Vercel needing SSH/GitHub access to the private `enclosure-engine` repo during `npm install`.

## Mandatory engine parity

**September 11 series identity and shipping policy:** the vendored engine now matches calculator
revision `45e2b796f364035b696aeb81ab39cfad772bbfa3`. Enclosure names now carry their series prefix throughout model generation and saved-design identity matching. Packaged shipping/billable
weights round up to whole pounds after packaging; raw enclosure mass and
fractional-inch dimensions retain precision. This does not add flat-pack choices
to the customer UI or change customer checkout/invoice scope.

This app and `enclosure-calculator-web` are parallel consumers of `enclosure-engine`. Whenever either consumer adopts a new engine revision, both must be updated to the **same full engine commit** in the same release work. The engine change is not complete until both consumers pass their checks, are pushed and deployed, and the live Shopify route `/apps/enclosure-designer` is verified.

The website UI intentionally exposes a customer-safe subset of the internal Design tab. It does not render internal calculations, cut lists, costs, or DXF/CNC downloads. That UI distinction is intentional; it does not permit the underlying shared engine to remain on an older revision.

Current coordinated engine revision:

```text
133ab3e7f0e7173ec353af6c15066076331915e3
```

To refresh the vendored engine:

1. Update the calculator to the intended exact engine SHA first.
2. Run the coordinated sync command with the engine repository, exact SHA, and calculator `package.json`:

   ```powershell
   npm run sync:engine -- --engine-repo "C:\path\to\enclosure-engine" --sha <40-character-sha> --calculator-package "C:\path\to\enclosure-calculator\package.json"
   ```

   The command fetches the engine remote, packages from a clean detached worktree, replaces the tarball, writes `vendor/enclosure-engine.commit` and `vendor/enclosure-engine.sha256`, performs the explicit file-spec install, verifies the calculator pin, and runs typecheck plus the production build.
3. Review and commit the tarball, lockfile, revision marker, and tarball hash together.
4. Push `main`, deploy production Vercel, verify the health endpoint reports the new revision, and complete the customer regression checklist below.

`npm run verify:engine-parity` is also part of `npm run check`. It fails when the recorded revision, tarball hash, package dependency, lockfile integrity, or installed package differs. Pass `--calculator-package <path>` when performing a coordinated cross-app release so it also verifies the calculator's exact Git pin.

**Carton-clearance parity deployed 2026-08-31:** designer commit `5c7edea37d91458f32cf943470b852b91ff6f8b3` vendors exact engine `1832cc78eef94cdb558a4dae5668e2a735780b7e`, matching calculator commit `86dd8a0f00cb2e801642bac0f90d3cb34459a05e` and including the standard-carton 3.3 mm-per-side clearance rule. The clean sync workflow verified the package, lockfile, tarball hash, installed source, calculator pin, TypeScript, tests, and production build. Engine CI run `33417535608`, calculator CI run `33417539586`, and designer CI run `33417541777` passed. Vercel deployments `dpl_7fMh44RT7PRHP3Gx6jjkwhFyqkaw` (designer) and `dpl_6R61Q1BUYFCfMUsuwRrDTdZrKt2a` (calculator) reached `READY`; the direct designer route, live Shopify route, and calculator route returned HTTP `200`; and the designer health endpoint reported the exact engine revision above.

**Engine parity rollout completed 2026-08-24:** production commit `14842b9` vendors engine `910f804299e006ff0f6ce94d09b1a321fb58970a`, matching the calculator. Clean install, typecheck, and production build passed; Vercel deployment `dpl_GG4ktQMiFwxg481pkgx7VMTJxi6B` reached `READY`; the direct health endpoint and live Shopify designer route returned `200`; and the loaded designer showed configuration, pricing, dimensions, and no browser console errors.

**Customer option alignment completed 2026-08-24:** production commit `f44d9bd` exposes the engine's 6.5-inch support, adds an explicit Birch/MDF material selector, and enables material-aware flush mounting for both materials. Vercel deployment `dpl_4QWvQMW6opX2KLPTZJfj5bmHtP2E` reached `READY`. Live 6.5-inch MAP/dealer rows were verified for SD/RD/HD, and the storefront returned a valid `$273.49` guest price for a Single 6.5-inch MDF Regular Duty flush design with an `OK` baffle fit. A controlled checkout/draft-order regression remains separate and requires explicit approval. Remaining work is documented in `docs/ENGINE_PARITY_UPDATE_PROPOSAL.md`.

**Customer UI parity release deployed 2026-08-24:** production commit `50abb89` and Vercel deployment `dpl_5b5b2CmHf73JDMR8jSee3HVNbqU2` put the shared Supabase brand/model directory, authoritative model-and-size measurement application, customer-safe Subs Up / Port Back X/Y positioning, and customer build notes live. The server boundary forces Press Together construction, rejects customer control of manual kerf/labyrinth behavior, and limits acrylic windows to the standard 12x12 and 24x12 choices. Flat Pack is not offered. Custom acrylic dimensions remain deferred. The shared measurement rows are intentionally treated as sparse: missing model dimensions use clearly labeled, editable size defaults rather than being represented as model-specific data. The live health endpoint reported engine `60c7242b3ca728de48566741019d7ee3713e3e23`, and controlled pricing checks returned Birch `$661.99`, derived MDF `$463.39`, flush `+$50.00`, and standard 12x12 acrylic `+$75.00` without creating a Shopify draft order.

**Single-scroll Shopify embed deployed 2026-08-24:** designer commits `2adcc13` and `ccad39b`, theme commit `83e4c12`, and Vercel deployment `dpl_9NtxwyMTEZdSwCvJc6UvZuDYmRW4` replace the two fixed-height iframe viewports with a content-height relay. Both iframe layers disable their own scrollbar while the Shopify page remains the single scroll surface. Live expansion testing resized both layers from 1,227 px to 1,458 px and back to 1,227 px.

## Shopify app proxy

Configure the custom app proxy in Shopify Dev Dashboard after the app is deployed to Vercel:

```toml
[app_proxy]
url = "/apps/enclosure-designer"
prefix = "apps"
subpath = "enclosure-designer"
```

The customer-facing storefront URL will be:

```text
https://bassheadsupply.com/apps/enclosure-designer
```

The current Shopify page can link or redirect to that app proxy URL.

Do not change the theme navigation to this URL until the Vercel deployment is live and the proxy test passes.

## Required Vercel environment variables

Copy `.env.example` and set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SECRET_KEY` (server-only, independently revocable)
- `SHOPIFY_SHOP_DOMAIN`
- `SHOPIFY_ADMIN_ACCESS_TOKEN`
- `SHOPIFY_API_SECRET`

Production credential status (2026-08-31): the designer uses the dedicated
Supabase key named `customer_designer`. Both legacy JWT-based key types are
disabled. Do not reuse the Calculator, Production API, or Nest Runner key.

The app needs Shopify Admin API access to create draft orders. If customer tier pricing is used, the token also needs customer read access so logged-in customer tags can be checked.

Vercel project setup:

- Framework preset: Next.js
- Root directory: repository root
- Build command: default `next build`
- Install command: default `npm install`

Recommended Admin API scopes:

- `read_customers`
- `read_draft_orders`
- `write_draft_orders`

## Checkout behavior

The browser never controls price. The checkout endpoint revalidates the design through `/apps/enclosure-designer/api/design-pricing`, creates a Shopify draft order with a custom-priced line item, then redirects the customer to the draft order invoice URL.

Customer build notes are normalized and length-limited, then written to the draft-order note and private `bhs_build` production fields. The Top logo control can follow the subwoofer brand, use another brand from the shared directory, omit the logo, or collect a required custom-logo description. Stored EPS artwork renders in the preview when available; a selected brand name is still included with the order when artwork is not available to preview. Custom artwork is not fabricated in the browser preview; its normalized request is carried into the Shopify line attributes, draft note, and private production snapshot for follow-up before production. Subwoofer placement and baffle fit are recalculated server-side before a draft order can be created. Crafted requests cannot enable Flat Pack, manual kerf/labyrinth controls, custom acrylic dimensions, or an empty custom-logo request.

Before switching storefront navigation to this app, test:

- The vendored engine source matches the calculator's full engine commit.
- Vercel deployment installs the vendored `@adireaudio/enclosure-engine` package without GitHub SSH access.
- App proxy requests pass Shopify signature verification.
- Supabase pricing returns the expected MAP/dealer values.
- Logged-in customer tags resolve customer/dealer/distributor tier correctly.
- Brand logo EPS lookup works or fails gracefully.
- Top logo supports matching the subwoofer brand, another brand from the shared directory, no logo, and a required custom request that reaches Shopify production data.
- Shared brand/model catalog loads from Supabase; missing model measurements are disclosed as editable size fallbacks.
- Model selection applies any stored model-and-size cutout, outside-diameter, displacement, and mounting-depth values.
- Subs Up / Port Back positioning can recenter and snap to a safe build area; unsafe placement blocks checkout.
- Customer notes reach the private production snapshot and draft-order note.
- Flat Pack and custom acrylic dimensions remain unavailable.
- Draft order checkout URL is created and opens Shopify checkout.

## Local checks

```powershell
npm ci
npm test
npm run check
```

GitHub Actions runs that same clean-install, regression, engine-parity, typecheck, and production-build sequence for every push to `main` and every pull request.

An engine release also requires live verification of both the calculator and `https://bassheadsupply.com/apps/enclosure-designer`; a successful local build alone does not satisfy the parity rule.

September 27, 2026 shared-engine update: `10d6631541c2a1bf304143f0a0c9d06b86126c22`
matches the calculator's approved Bottom dowel-channel layout and retains the
Top/Bottom trim allowance. Manufacturing controls remain internal to the
calculator. Vendored/installed source parity, 21 regression tests, TypeScript
and the production build passed for this update.
