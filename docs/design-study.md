# From interface design to a static campaign

This study compares the [24 command entries](https://github.com/pbakaus/impeccable/blob/6a5c946804d4429fbc04662917b5f1d1cd276be9/skill/SKILL.src.md#L38-L66) and [detector inventory](https://github.com/pbakaus/impeccable/blob/6a5c946804d4429fbc04662917b5f1d1cd276be9/tests/oracle/golden/detect-list-rules-json.json) at Impeccable revision `6a5c946` with the decisions a designer makes for a flyer or carousel. The names in the first column identify upstream entries. Flyer Carousel has its own six operations. It runs independently of Impeccable.

Start with what the reader needs. On an announcement, put the date and place together. In a comparison, align units and conditions. For a tutorial, show the result early. In a showcase, leave enough room to see the product. These choices determine what counts as useful emphasis.

## Applying the commands

| Upstream entry | Decision or check for static artwork |
| --- | --- |
| craft | Send new artwork requests to create. Leave the deprecated alias upstream. |
| shape | End a brief with the reader, desired action and unresolved constraints. Stop there when the user asked only for a brief. |
| init | Gather the facts and asset rights needed for this piece. Allow a one-off flyer without a brand profile. |
| document | Describe the actual approved work. Keep campaign choices separate from standing identity rules. |
| extract | Compare recurring elements such as price blocks before sharing their treatment across slides. Check that existing placements still fit. |
| critique | Read the unmarked cover first. Say what it promises and where the sequence delivers or loses that promise. |
| audit | Trace each technical finding to an exported file, region and observable effect. |
| polish | Correct the named defect, then compare the new render with the approved design. |
| bolder | Enlarge or crop the subject until it leads at phone width. Check the qualifier remains legible. |
| quieter | Reduce competition from secondary marks while protecting brand recognition. |
| distill | Remove duplicate emphasis before shortening any permitted copy. Preserve conditions. |
| harden | Try longer names, Turkish characters, mixed directions, unavailable fonts and a missing photo on a separate proof. |
| onboard | In teaching material, give the reader one achievable action on each slide. |
| animate | Follow a repeated visual anchor from frame to frame. Static delivery needs no motion playback. |
| colorize | Give each accent a purpose and repeat important distinctions with a word or shape. |
| typeset | Check real words at the final width. Inspect line endings, space around accents and currency glyphs. |
| layout | Read the groups at a glance, then inspect spacing, edge crops and placement overlays. |
| delight | Try a detail drawn from the subject, such as a stitch marking a repair step. Check comprehension without it. |
| overdrive | For an exploratory brief, compare an ambitious direction with a restrained one using the same copy and finish. |
| clarify | Check that terms, quantities and next steps agree across art and captions. Flag issues in locked wording separately. |
| adapt | Place the same message in the new viewing area and recompose around its actual crop. |
| optimize | Compare file weight and visible damage after compression, especially along type edges. |
| live | Compare revisions side by side and keep the approved original recoverable. A live editing server is outside scope. |
| generate | Vary one named element under fixed constraints. A variant request alone gives no permission for paid generation. |

## Interpreting the detectors

The [registry](https://github.com/pbakaus/impeccable/blob/6a5c946804d4429fbc04662917b5f1d1cd276be9/crates/foundation/src/registry.rs) groups signals into two categories. These are prompts for human inspection. No upstream detector runs during export.

- **Quality (32 entries).** Verify loaded images, visible text, clipping, overflow, contrast, line spacing, typography and consistency with the approved design. Check shapes, shadows and buried photos against the intended composition. A hidden price blocks delivery. A deliberate shadow can stay. Script failures, hover shifts and control sizes belong to the interactive viewer. A static PNG has no hover state or document heading tree.
- **Generic design (31 entries, called `slop` upstream).** Inspect repeated boxes, badges, grids, gradients, glows, stock illustration patterns, familiar palettes, font pairings, extreme tracking and formulaic copy in context. Explain what each distracts from. Keep a prominent number that tells someone which step comes next. Question the same number competing with a portrait's name. Motion effects apply only where motion exists.

For a combined [review](../skill/reference/review.md), record the visual impression before taking measurements. Report creative concerns separately from verified defects. A deliberate style exception cannot excuse hidden information. Use the [behavior cases](behavior.md) to compare the two.
