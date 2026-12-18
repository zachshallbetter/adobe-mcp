# Status

| App | Package | npm / MCP Registry | Source | Tools | Atlas features | Scriptable | Claimed by tools |
|---|---|---|---|---:|---:|---:|---:|
| InDesign | adobe-mcp-indesign | 2.5.0 | 2.5.0 | 423 | 2,742 | 2,609 | 2,524 (92%) |
| Illustrator | adobe-mcp-illustrator | 0.9.2 | 0.9.2 | 308 | 2,540 | 1,951 | 1,562 (61%) |
| Photoshop | adobe-mcp-photoshop | 0.1.0 | 0.1.0 | 207 | 2,609 | 1,720 | 1,584 (61%) |
| After Effects | adobe-mcp-aftereffects | 0.1.0 | 0.1.0 | 164 | 3,198 | 2,595 | 2,555 (80%) |
| Premiere Pro | adobe-mcp-premiere | 0.2.0 | 0.2.0 | 96 | 925 | 494 | 413 (45%) |
| Suite | adobe-mcp-suite | 0.3.0 | 0.2.1 | 2 published / 1,200 from source | — | — | — |
| Core | adobe-mcp-core | 0.3.0 (npm only) | 0.3.0 | | | | |

The distribution versions were checked on 12 December 2026. Homebrew
(`zachshallbetter/tap/adobe-mcp`) installs Suite 0.3.0 and its Illustrator 0.9.0 pin.

## Release reconciliation

Illustrator 0.9.2 fixes the 0.9.1 startup failure by pinning core 0.3.0. A clean
install from npm initialized and listed 308 tools on Node 22. See
[#447](https://github.com/zachshallbetter/adobe-mcp/issues/447).

Suite 0.3.0 remains the Homebrew release. The unreleased suite 0.3.1 branch
pins the broken Illustrator 0.9.1 and two unpublished server versions.
See the [release handbook](releasing.md) for the reconciliation under
[#433](https://github.com/zachshallbetter/adobe-mcp/issues/433).

"Scriptable" counts features whose atlas route is the object model, a menu command,
the Action Manager, the UXP API (Premiere Pro) or a recorded Action. Most of the gap between scriptable and
claimed is now features recorded as findings (no unattended route) plus the
deliberately unticketed items below. Every claimed feature is **statically tested**
(the audit checks each script against the object model). The atlas records 119
tools validated live against InDesign 2027 on 2026-11-13
(`corpus/indesign/validation/2026-11-13.json`).
Premiere Pro 27.0 was used to verify the plugin installer, bridge connection, and
status probe. Broader live validation of the other app tools is still pending.

## Planned work

Closed (label `epic` plus the app label):

- Illustrator: 19 epics, issues #19–#128.
- InDesign: 18 epics, 72 tickets, issues #152–#241.
- After Effects: 10 epics, 31 tickets, issues #266–#306.
- Photoshop: 10 epics, 30 tickets, issues #319–#358; round 2 epics #400 (painting
  and retouching) and #403 (filters, Camera Raw, adjustments).
- Premiere Pro (UXP round): 4 epics, 16 tickets, issues #372–#391.

## Deliberately not ticketed

- **Illustrator**: panel-opening menu items, swatch-library menu entries (the generic
  `execute_menu_command` runs them), tool-picker features with no scripted
  equivalent, help and account menus, cloud integrations.
- **Photoshop**: 433 features are still route `unknown` (down from 710); 3D features
  are route `none` (removed from Photoshop). About 300 newly routed features (mostly
  Action Manager) have no tool yet: material for the next round. The research leads
  and unreached ids were in the October work folder, which no longer exists; start
  again from the atlas's `unknown` routes.
- **After Effects**: 191 `unknown` (down from 331), mostly preferences without a
  documented key, aerender options, parametric meshes (26.3, not yet in the typings)
  and colour. The October research notes are gone with that work folder.
- **Premiere Pro**: every feature the UXP API reaches is claimed; the rest are
  ExtendScript/QE-only (route `dom`, with a "Not reachable through UXP" note), `none`
  or `unknown` (246).

## Unverified, to check first on a machine with the applications

Each PR lists what its author was unsure of; the biggest groups:

- **Photoshop Action Manager descriptors** taken from community recordings or
  memory: Camera Raw filter version keys (recorded from Camera Raw 18.2.2), Render
  Video (its dialog may still appear on 2023+), gradient and pattern fill keys,
  artboard background codes, stack modes, Blur Gallery, Neural Filters output.
- **InDesign menu-action ids** from the CS5-era list (panel commands especially).
- **After Effects** control names from help-page labels, Layer Styles group name,
  shape-operator menu values, render-setting names, Team Projects availability.
- **Premiere Pro UXP** semantics: `createMoveAction` offsets, `Keyframe.position`
  reference, `exportSequenceFrame` arguments, whether `lockedAccess` is synchronous.
- **Illustrator** PDF bleed side order (only uniform bleed is exposed).

## Open

- **Photoshop round 2, epic #407** (interface, type, transformations and the other
  domains): 19 tickets, #408–#426, all open, 107 features.
- **Suite release reconciliation** remains open under [#433](https://github.com/zachshallbetter/adobe-mcp/issues/433).

## Next

1. Reconcile the Suite release and update Homebrew under #433.
2. Validation passes on real installs, starting with the lists above; the atlas has
   a `validated` state per feature for recording the results.
3. Photoshop round 2 (#407).
4. Finish researching the remaining `unknown` routes (Photoshop, After Effects,
   Premiere Pro preferences).
