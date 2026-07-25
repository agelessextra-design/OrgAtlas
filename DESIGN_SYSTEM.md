# Civic Canopy — Design System

**System name:** Dusk Fieldcraft  
**Status:** Normative visual and interaction specification  
**Applies to:** Civic Canopy R1 demo  
**Design influences:** Linear-like precision, Airbnb-like warmth, municipal field operations  
**Accessibility target:** WCAG 2.2 AA

## 1. Design premise

Civic Canopy should feel like a dependable field atlas used at dusk:
deep forest surfaces, crisp topographic structure, warm trail markers,
and highly legible operational detail.

The system is serious before it is playful. Nature references create orientation and memory,
not decoration for its own sake. Precision belongs in alignment, density, keyboard behavior,
and information hierarchy. Warmth belongs in language, names, and restrained amber accents.

## 2. Experience principles

1. **Responsibility before spectacle.** The accountable role is always easier to find than ornament.
2. **Evidence beside answers.** Routing logic, authority, and escalation remain inspectable.
3. **Hierarchy without intimidation.** Dense municipal structure is made navigable, not infantilized.
4. **Warm but official.** Friendly copy and role-linked names coexist with disciplined presentation.
5. **Motion is atmosphere, never navigation.** Essential meaning remains static and textual.
6. **Synthetic by design.** Demo provenance is persistent and visually unambiguous.
7. **One surface, many structures.** Prefer rows, dividers, and spatial grouping over card proliferation.

## 3. Token contract

The YAML below is normative. Token names use lowercase kebab-case.
Implementations SHOULD map tokens to platform variables without renaming semantic intent.

```yaml
design_tokens:
  version: 1
  color:
    forest-950: "#07110E"
    forest-900: "#0B1914"
    forest-850: "#10221B"
    forest-800: "#153027"
    forest-700: "#224438"
    forest-600: "#315D4D"
    moss-500: "#64856F"
    moss-300: "#A8BDAE"
    mist-100: "#E6ECE7"
    paper-50: "#F5F2E8"
    white: "#FFFFFF"
    trail-500: "#E69B52"
    trail-400: "#F2B36F"
    trail-300: "#F7C995"
    creek-400: "#6EB9B0"
    sky-300: "#A9CBD0"
    danger-400: "#E47B72"
    warning-400: "#E5B75D"
    success-400: "#78B88A"
    info-400: "#7DA9C7"
    focus: "#FFD18A"
    overlay-60: "#07110E99"
  semantic-color:
    canvas: "{color.forest-950}"
    surface-primary: "{color.forest-900}"
    surface-secondary: "{color.forest-850}"
    surface-raised: "{color.forest-800}"
    border-subtle: "{color.forest-700}"
    border-strong: "{color.forest-600}"
    text-primary: "{color.paper-50}"
    text-secondary: "{color.mist-100}"
    text-muted: "{color.moss-300}"
    action-primary: "{color.trail-400}"
    action-primary-hover: "{color.trail-300}"
    action-secondary: "{color.creek-400}"
    link: "{color.sky-300}"
    status-danger: "{color.danger-400}"
    status-warning: "{color.warning-400}"
    status-success: "{color.success-400}"
    status-info: "{color.info-400}"
    focus-ring: "{color.focus}"
  typography:
    family-sans: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    family-display: "Newsreader, Georgia, serif"
    family-mono: "IBM Plex Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    size-xs: "0.75rem"
    size-sm: "0.875rem"
    size-md: "1rem"
    size-lg: "1.125rem"
    size-xl: "1.375rem"
    size-2xl: "1.75rem"
    size-3xl: "2.25rem"
    line-tight: 1.15
    line-heading: 1.25
    line-body: 1.5
    line-relaxed: 1.65
    weight-regular: 400
    weight-medium: 500
    weight-semibold: 600
    weight-bold: 700
    tracking-tight: "-0.018em"
    tracking-label: "0.045em"
  space:
    0: "0px"
    1: "4px"
    2: "8px"
    3: "12px"
    4: "16px"
    5: "20px"
    6: "24px"
    8: "32px"
    10: "40px"
    12: "48px"
    16: "64px"
    20: "80px"
  radius:
    none: "0px"
    xs: "3px"
    sm: "6px"
    md: "10px"
    lg: "14px"
    pill: "999px"
  border:
    hairline: "1px"
    strong: "2px"
    selected: "3px"
  shadow:
    low: "0 1px 2px #0000003D"
    medium: "0 10px 30px #00000040"
    focus: "0 0 0 3px #FFD18A"
  size:
    control-sm: "32px"
    control-md: "40px"
    control-lg: "48px"
    touch-min: "44px"
    nav-wide: "248px"
    nav-compact: "72px"
    content-max: "1440px"
    reading-max: "760px"
  breakpoint:
    mobile: "320px"
    tablet: "768px"
    desktop: "1024px"
    wide: "1440px"
  motion:
    duration-instant: "0ms"
    duration-fast: "120ms"
    duration-standard: "180ms"
    duration-slow: "320ms"
    duration-atmosphere: "12000ms"
    easing-enter: "cubic-bezier(0.16, 1, 0.3, 1)"
    easing-exit: "cubic-bezier(0.7, 0, 0.84, 0)"
    easing-standard: "cubic-bezier(0.2, 0, 0, 1)"
    parallax-max-px: "8px"
    firefly-max-opacity: 0.22
  audio:
    default: "off"
    quiet-gain: 0.12
    standard-gain: 0.22
    fade-ms: 350
```

## 4. Color system

### 4.1 Surface hierarchy

- `canvas` is the application background and deepest value.
- `surface-primary` carries navigation and broad work areas.
- `surface-secondary` separates filters, inspectors, and bounded work zones.
- `surface-raised` is reserved for menus, dialogs, and overlays that truly float.
- Adjacent surfaces need either a visible border or a sufficient luminance step.
- Do not create arbitrary alpha surfaces to simulate depth.

### 4.2 Accent discipline

Trail amber is the primary action and orientation color. It represents the next useful step,
not generic excitement. Creek teal supports secondary action, selected map paths,
and informational highlights.

Rules:

- One dominant amber action per local action group.
- Links use sky blue or underlined text, not amber by default.
- Status colors always include icon and text labels.
- Synthetic-data labels use warning semantics without looking like a system failure.
- Decorative contours use forest values at low contrast and never sit behind dense text.

### 4.3 Contrast pairs

Approved intended pairs, subject to automated verification:

- paper-50 on forest-950
- paper-50 on forest-900
- mist-100 on forest-850
- forest-950 on trail-400
- forest-950 on trail-300
- paper-50 on forest-700 only for large or semibold text after contrast validation
- focus on forest-950 through forest-700

Do not use moss-500 as body text on dark forest surfaces.

## 5. Typography

### 5.1 Roles

- Inter is the operational face for navigation, forms, tables, and body copy.
- Newsreader is used sparingly for page titles, narrative wayfinding, and sales-demo chapter moments.
- IBM Plex Mono is limited to small identifiers, keyboard shortcuts, and structured authority limits.
- If web fonts are unavailable, system fallbacks MUST preserve layout and readability.

### 5.2 Type scale

- Display / page title: 2.25rem, Newsreader, 600, tight tracking.
- Section title: 1.75rem, Newsreader or Inter, 600.
- Subsection title: 1.375rem, Inter, 600.
- Body large: 1.125rem, Inter, 400, 1.5 line height.
- Body: 1rem, Inter, 400, 1.5 line height.
- Supporting: 0.875rem, Inter, 400, 1.5 line height.
- Label: 0.75rem, Inter, 600, uppercase only for short taxonomy.

### 5.3 Typography rules

- Body copy never drops below 14 px equivalent.
- Line length targets 55–78 characters for prose.
- Avoid all-caps sentences and all-caps button labels.
- Tabular numeric settings SHOULD be enabled for counts and authority limits.
- Do not use display serif in tables, input controls, or error messages.
- Hierarchy is built with size, weight, and space before color changes.

## 6. Layout and spatial grammar

### 6.1 Grid

- Wide shell: 248 px navigation plus fluid 12-column content grid.
- Desktop content gutters: 32 px.
- Tablet gutters: 24 px.
- Mobile gutters: 16 px.
- Major sections use 32–48 px vertical separation.
- Related label/value rows use 8–12 px internal rhythm.

### 6.2 Density

Default density is compact-comfortable, suitable for enterprise directories.
Rows target 48–56 px; dense tables MAY use 40 px when touch is not the primary modality.
Do not enlarge every element to consumer landing-page scale.

### 6.3 Sectioning

Preferred order of separation:

1. whitespace;
2. alignment and heading;
3. divider;
4. background change;
5. bounded container;
6. card only when the object is independently actionable or movable.

### 6.4 Topographic texture

- Contours are sparse SVG or vector lines, not raster wallpaper.
- Maximum resting opacity is 0.08 on primary surfaces.
- Keep contours outside reading columns and form fields.
- Contour density may increase in empty margins or the org-map canvas.
- Print, forced-colors, reduced-data, and reduced-motion views remove contours.

## 7. Shape and elevation

- Most controls use 6 px radius.
- Panels use 0–10 px radius depending on whether they are spatially freestanding.
- Dialogs may use 14 px radius.
- Pills are exclusive to filter tokens, compact statuses, and tier legends.
- Directory rows, job-description sections, and navigation items are not cards by default.
- Shadows indicate actual overlay or drag elevation, never decoration.
- Primary page regions use borders and tonal contrast rather than shadows.

## 8. Iconography and illustration

- Use a consistent 1.75 px stroke icon set with squared-round terminals.
- Icons reinforce labels; primary actions MUST retain visible text.
- Tier icons may draw from trail markers, canopy layers, or contour symbols.
- Do not use tree icons as bullets throughout the product.
- No mascot or character illustration.
- Empty states may use one restrained map/field-note vignette with descriptive alt text or null alt.
- Real city seals and official insignia are prohibited.

## 9. Core components

### 9.1 Application shell

- Deep canvas with stable navigation rail.
- Active navigation uses amber marker, semibold label, and accessible current-page state.
- Synthetic-data badge remains visible in shell or sticky header.
- Compact navigation keeps tooltips and complete accessible names.

### 9.2 Buttons

**Primary:** trail amber fill, forest-950 text, 40 px default height.  
**Secondary:** transparent or surface fill, strong border, paper text.  
**Tertiary:** text action with visible hover and focus treatment.  
**Danger:** reserved for reset confirmation, never for routine dismissal.

Button states:

- Hover changes fill or border without moving layout.
- Active uses subtle inset/tone change, not scale bounce.
- Focus uses a 3 px high-contrast ring with 2 px offset where needed.
- Loading preserves width, keeps label context, and exposes busy state.
- Disabled controls include adjacent explanation when the reason is not obvious.

### 9.3 Inputs and request composer

- Labels stay visible above the control; placeholders are examples, never labels.
- The composer is a plain bounded work surface, not a glowing AI prompt orb.
- Focus state combines border and ring.
- Error state includes message, icon, and `aria-describedby` association.
- Character counts appear only when a real limit exists.
- Example prompts look like selectable text rows, not promotional cards.

### 9.4 Search and combobox

- Search icon is decorative when a visible label exists.
- Results are grouped by object type with count and keyboard navigation.
- The active option is distinguished by background, marker, and semantic state.
- Escape closes suggestions and retains the query.
- Clear action has an accessible name including the field context.

### 9.5 Directory row and table

- Primary cell: person name plus title.
- Secondary cells: division, tier, top responsibilities, status, and backup availability.
- Sorting state appears in text or accessible description, not arrow alone.
- On mobile, each semantic row becomes a stacked definition list.
- Row activation never conflicts with copy, link, or overflow actions.
- Zebra striping MAY be used at very high density but does not replace borders or hover state.

### 9.6 Routing result

The result is one composed evidence surface, not six disconnected cards.
Recommended anatomy:

1. interpreted intent;
2. primary responsible person and position;
3. authority / approval distinction;
4. backup and escalation;
5. evidence and alternatives;
6. next action.

Use a vertical amber trail marker to connect the sequence at wide widths.
At mobile widths, the marker becomes a compact numbered progression.

### 9.7 Person header

- Name is prominent but never detached from title and division.
- Role-linked playful name detail is optional supporting text, not a badge pile.
- Synthetic contact details use recognizable labels and copy affordances.
- Presence/status language avoids implying a live system.
- Supervisor and backup relationships are links with role context.

### 9.8 Responsibility and authority matrix

- Use a true table on wide screens and structured definition groups on narrow screens.
- Columns: responsibility, role in work, authority type, limit/scope, escalation.
- `Responsible`, `Approves`, `Consulted`, and `Backup` use words plus subtle icons.
- Never merge responsibility and approval into one ambiguous `Owner` column.

### 9.9 Org map node

- Node shows name, title, tier, and division marker at usable zoom levels.
- Compressed nodes show title and hidden-descendant count.
- Selected state uses 3 px marker, tone shift, and `aria-selected` equivalent.
- Chain highlight uses creek teal; selected node uses amber.
- Lines show reporting structure, never decorative network relationships.
- All nodes are reachable through the synchronized outline.

### 9.10 Inspector

- Desktop inspector is a stable 360–440 px side region.
- Tablet/mobile inspector becomes an in-flow region or modal sheet with proper focus management.
- Inspector title names the object type and object.
- Closing restores focus to the originating node or row.
- A full-page link is always present.

### 9.11 Practice inbox

- Message list resembles a restrained municipal inbox, not an email client clone.
- Unread styling uses weight and marker; not color alone.
- Evaluation feedback appears adjacent to the user's choices.
- Correct and reconsider states use icon, label, and explanatory text.
- Progress is simple scenario count; no points, streaks, confetti, or gamified leaderboard.

### 9.12 Disclosure banner

- Always-visible compact badge: `Synthetic demo data`.
- Expandable banner includes full limitations and About link.
- Use warning-400 marker with paper text on forest surface.
- Dismissal MAY collapse detail but MUST NOT remove the compact badge.

### 9.13 Toasts and alerts

- Toasts are for reversible confirmation such as copied text.
- Errors remain inline near the failed action or at page level until resolved.
- Toasts do not contain critical-only information.
- Maximum two simultaneous toasts; newer low-priority messages replace older ones.

## 10. Component state matrix

Every interactive component MUST define:

- default;
- hover where hover exists;
- focus-visible;
- active/pressed;
- selected where applicable;
- disabled with reason where applicable;
- loading/busy;
- error/invalid;
- high-contrast / forced-colors behavior;
- reduced-motion behavior.

State changes MUST NOT rely on color alone or move controls unexpectedly.

## 11. Motion system

### 11.1 Motion hierarchy

**Tier 0 — Essential feedback:** focus, pressed state, progress; 0–180 ms.  
**Tier 1 — Spatial continuity:** inspector, disclosure, filter sheet; 180–320 ms.  
**Tier 2 — Atmosphere:** contours, fireflies, background parallax; slow, optional, nonessential.

### 11.2 Standard motion

- Hover transitions: 120 ms.
- Small state transitions: 180 ms.
- Panels and sheets: 320 ms maximum.
- Map recentering: 320 ms maximum and cancelable by user input.
- Use opacity and transform only when semantics remain clear.
- Do not animate height through large bodies of text when a direct reveal is clearer.

### 11.3 Parallax

- Applies only to nonessential background layers.
- Maximum displacement is 8 px across the entire viewport interaction.
- No pointer-following parallax on controls or content.
- Disable on coarse pointers, low-power mode where detectable, and reduced motion.
- Parallax cannot delay first contentful presentation.

### 11.4 Fireflies

- At most 6 visible particles on wide screens, 3 on tablet, 0 on mobile by default.
- Maximum opacity 0.22; no glow crossing text or controls.
- Motion paths are slow, non-repeating enough to avoid visible loops, and purely decorative.
- Fireflies are removed from the accessibility tree.
- Reduced motion disables them completely rather than freezing bright points.

### 11.5 Reduced motion

The setting options are System, Reduced, and Full.
Reduced mode:

- sets parallax displacement to 0;
- removes fireflies;
- stops contour drift;
- replaces sheet and inspector travel with near-instant crossfade;
- disables smooth zoom and animated recentering;
- retains focus, selection, and progress visibility without animation.

The OS preference is respected before local settings are read.

## 12. Optional Web Audio ambience

### 12.1 Intent

Ambience may suggest a quiet evening field office: soft wind through leaves,
distant water, and subtle nocturnal texture. It must never sound like a game,
nature attraction, alarm, or productivity soundtrack.

### 12.2 Controls

- Default is Off.
- Audio begins only after explicit activation.
- Options are Off, Quiet, and Standard.
- Control is visible from every page and reachable by keyboard.
- Turning Off fades to silence within 350 ms and releases active sources.
- Preference persists locally; never sync or infer it.
- Page visibility loss SHOULD pause or lower audio.

### 12.3 Audio content constraints

- No speech, melody, identifiable bird calls, notification motifs, or sudden transients.
- No audio response to hover.
- No success chime required to understand feedback.
- Standard gain is capped at the normative token.
- Audio failure is silent operationally but leaves the control in Off with optional explanation.

## 13. Accessibility specification

### 13.1 Keyboard and focus

- Logical focus order follows visual reading order.
- Skip link targets primary content.
- Focus is never trapped outside a true modal.
- Closing overlays restores focus to the opener.
- Directory, map outline, and practice flows support keyboard-only completion.
- Custom keyboard shortcuts avoid single printable keys and are documented.

### 13.2 Screen readers

- One `h1` per page; heading order has no skipped levels without structural reason.
- Dynamic route result announces completion and concise summary through a polite live region.
- Org map has a labeled outline containing equivalent names and relationships.
- Decorative contour and particle layers are hidden.
- Contact copy actions announce the copied field, not the synthetic value unnecessarily.
- Abbreviations such as COO receive expanded accessible names on first relevant use.

### 13.3 Visual accessibility

- Normal text contrast at least 4.5:1.
- Large text and meaningful non-text graphics at least 3:1.
- Focus indicator at least 3:1 against adjacent colors and at least 2 CSS px effective area.
- Status, hierarchy, and selection never depend on hue alone.
- At 200% zoom, content reflows without loss.
- At 400% zoom / 320 CSS px width, primary tasks remain available in one dimension.

### 13.4 Forced colors and user preferences

- Borders use system colors in forced-colors mode.
- Focus uses `Highlight` or platform equivalent.
- Background textures and shadows disappear.
- `prefers-contrast`, `prefers-reduced-motion`, and `prefers-reduced-transparency` are honored.
- Audio preference is independent of motion preference.

## 14. Responsive component behavior

### 14.1 Navigation

- Wide: 248 px labeled rail.
- Desktop: rail or 72 px compact mode.
- Tablet/mobile: top header and modal navigation sheet.
- The synthetic badge remains visible outside the collapsed menu.

### 14.2 Routing layout

- Wide: result and evidence in adjacent columns.
- Desktop: columns only if both exceed 360 px.
- Tablet/mobile: owner, authority, backup, evidence, alternatives in one semantic order.
- Sticky actions may be used only if they do not obscure content or keyboard focus.

### 14.3 Directory

- Wide: table plus filter rail.
- Desktop: table plus popover or collapsible rail.
- Tablet: semantic stacked rows with filter sheet.
- Mobile: list of structured rows; no horizontal table scrolling for primary data.

### 14.4 Org map

- Wide: map and inspector coexist.
- Desktop: inspector may overlay the edge if it does not cover the selected node.
- Tablet: map with in-flow inspector below.
- Mobile: outline is default; visual map is an explicit secondary view.

### 14.5 Position descriptions

- Reading column max 760 px.
- Wide screens may add a sticky section index.
- Mobile converts the section index to a jump menu.
- Print removes navigation, ambience, textures, and nonessential actions.

## 15. Loading, empty, and error visuals

### Loading

- Skeletons use forest tonal differences, never shimmering gradients.
- Skeleton animation is off in reduced motion.
- Preserve the final component dimensions to limit layout shift.
- For delays beyond 1.5 seconds, replace vague skeletons with explicit status text.
- Busy buttons retain their label with a small progress indicator.

### Empty

- Empty state hierarchy: factual heading, likely reason, one next action, optional example.
- Use whitespace and one restrained contour vignette rather than a large illustration card.
- Empty filters show active constraints.
- Missing backup uses a supervisor escalation action.

### Error

- Danger color appears on marker, icon, and message; large red panels are reserved for page-blocking errors.
- Error copy says what failed and how to continue.
- Form values remain in place.
- Retry buttons do not replace alternative navigation.
- Map errors surface the accessible outline immediately.

### Offline / unavailable

- Persistent status banner uses info or warning semantics.
- Cached/readable information remains on the canvas.
- Unavailable actions are disabled with inline reason.
- Never imitate an emergency-management alert.

## 16. Product copy application

- Sentence case for navigation, buttons, headings, and labels.
- Use noun labels for destinations and verb labels for actions.
- Prefer `Route request` to `Submit`.
- Prefer `View position description` to `Learn more`.
- Prefer `No designated backup` to `N/A`.
- Prefer `Needs clarification` to `Low confidence`.
- Avoid “seamless,” “revolutionary,” “supercharge,” “AI-powered,” and “single pane of glass.”
- Do not force nature metaphors into operational copy.
- Safety, error, and authority copy is literal and unpunny.

## 17. Explicit anti-slop rules

1. Zero generic AI gradients.
2. Zero frosted-glass page panels.
3. Zero animated gradient borders around the request composer.
4. Zero card-per-field layouts.
5. Zero nested rounded cards deeper than one level.
6. Zero pill-shaped primary buttons unless space constraints make it unavoidable.
7. Zero decorative dashboard charts without a user decision attached.
8. Zero giant metric tiles for dataset counts.
9. Zero icon-only unlabeled primary actions.
10. Zero hover-dependent content.
11. Zero fake online dots or live-presence signals.
12. Zero fake typing, streaming reasoning, or theatrical answer generation.
13. Zero confetti, streaks, points, or leaderboard mechanics.
14. Zero mascots, park-ranger cartoons, or repeated tree glyphs.
15. Zero real municipal seals or visual impersonation of a real city.
16. Zero text over busy contour lines.
17. Zero amber body text on dark surfaces without verified contrast.
18. Zero parallax applied to forms, text, tables, map labels, or controls.
19. Zero autoplay sound or motion-based onboarding gates.
20. Zero vague error-only copy.
21. Maximum one high-emphasis action per local action group.
22. Maximum three badges on a person summary; use structured text for the rest.
23. Maximum one shadowed elevation layer visible in a local region.
24. Rounded corners do not exceed 14 px except true pills.
25. Nature texture occupies less visual attention than the current task.

## 18. Machine-checkable acceptance criteria

```yaml
acceptance_criteria:
  - id: DS-TOKEN-001
    assertion: token.color.count >= 20
  - id: DS-TOKEN-002
    assertion: token.semantic_color.canvas == "{color.forest-950}"
  - id: DS-TOKEN-003
    assertion: token.size.touch_min == "44px"
  - id: DS-COLOR-001
    assertion: contrast.normal_text.minimum >= 4.5
  - id: DS-COLOR-002
    assertion: contrast.large_text.minimum >= 3.0
  - id: DS-COLOR-003
    assertion: status.color_only == false
  - id: DS-TYPE-001
    assertion: typography.body.minimum_css_px >= 14
  - id: DS-TYPE-002
    assertion: typography.body.max_line_characters <= 78
  - id: DS-LAYOUT-001
    assertion: layout.content_max_css_px == 1440
  - id: DS-LAYOUT-002
    assertion: layout.reading_max_css_px == 760
  - id: DS-SHAPE-001
    assertion: radius.non_pill_max_css_px <= 14
  - id: DS-COMP-001
    assertion: component.primary_action.max_per_local_group == 1
  - id: DS-COMP-002
    assertion: component.person_summary.badge_max <= 3
  - id: DS-COMP-003
    assertion: component.routing_result.disconnected_card_count == 0
  - id: DS-COMP-004
    assertion: component.org_map.has_equivalent_outline == true
  - id: DS-STATE-001
    assertion: interactive_component.defines_all(default, focus_visible, active, disabled, loading, error, forced_colors, reduced_motion)
  - id: DS-MOTION-001
    assertion: motion.panel_duration_ms <= 320
  - id: DS-MOTION-002
    assertion: motion.parallax_max_px <= 8
  - id: DS-MOTION-003
    assertion: motion.reduced.firefly_count == 0
  - id: DS-MOTION-004
    assertion: motion.reduced.parallax_px == 0
  - id: DS-MOTION-005
    assertion: motion.mobile.firefly_default_count == 0
  - id: DS-AUDIO-001
    assertion: audio.default == "off"
  - id: DS-AUDIO-002
    assertion: audio.autoplay == false
  - id: DS-AUDIO-003
    assertion: audio.off_fade_ms <= 350
  - id: DS-AUDIO-004
    assertion: audio.required_feedback_count == 0
  - id: DS-A11Y-001
    assertion: accessibility.target == "WCAG 2.2 AA"
  - id: DS-A11Y-002
    assertion: accessibility.focus_restore.overlays == true
  - id: DS-A11Y-003
    assertion: accessibility.zoom_200.loss_of_content == false
  - id: DS-A11Y-004
    assertion: accessibility.forced_colors.supported == true
  - id: DS-RESP-001
    assertion: responsive.mobile.minimum_width_css_px == 320
  - id: DS-RESP-002
    assertion: responsive.mobile.org_default == "outline"
  - id: DS-RESP-003
    assertion: responsive.mobile.primary_horizontal_scroll == false
  - id: DS-SLOP-001
    assertion: prohibited.generic_ai_gradients == 0
  - id: DS-SLOP-002
    assertion: prohibited.glass_panels == 0
  - id: DS-SLOP-003
    assertion: prohibited.mascots == 0
  - id: DS-SLOP-004
    assertion: prohibited.autoplay_audio == 0
  - id: DS-SLOP-005
    assertion: prohibited.hover_only_critical_content == 0
  - id: DS-SLOP-006
    assertion: prohibited.fake_streaming_reasoning == 0
```

## 19. Design review checklist

- [ ] Deep forest surfaces preserve readable contrast.
- [ ] Trail amber identifies the next action, not every interactive item.
- [ ] Typography remains operational and compact.
- [ ] Page structure uses space and dividers before cards.
- [ ] Synthetic-data disclosure is persistent.
- [ ] Responsibility and authority have distinct visual labels.
- [ ] Every component includes keyboard and focus behavior.
- [ ] Map and outline expose equivalent hierarchy.
- [ ] Mobile views avoid horizontal scrolling for primary tasks.
- [ ] Reduced motion removes atmosphere and travel animations.
- [ ] Audio is off by default and instantly controllable.
- [ ] Loading, empty, error, offline, and print states are designed.
- [ ] Forced-colors and 200% zoom states are reviewed.
- [ ] No anti-slop rule is violated.
