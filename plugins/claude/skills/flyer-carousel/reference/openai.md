# OpenAI Images API

Optional reference checked 2026-12-13. No bundled client or live account test. Confirm availability, [pricing](https://developers.openai.com/api/docs/pricing/) and permission before use. A native chat tool may hide its model or output bytes.

- Check the [model examples](https://developers.openai.com/api/docs/guides/image-prompting?model=gpt-image-2.6) and [request schema](https://developers.openai.com/api/reference/typescript/resources/images/methods/generate). Consider `gpt-image-2.6-flare` for fast exploration or `gpt-image-2.6-sunburst` for exacting spatial edits. Verify the selected ID on the active route. General guides may show an earlier generation.
- With protected `OPENAI_API_KEY`, use `client.images.generate` for new art and `client.images.edit` with the target first for supplied images. Request one PNG with model, prompt, size and supported quality. Decode the returned base64 image. Check alpha if requesting transparency.
- For [custom dimensions](https://developers.openai.com/api/docs/guides/image-generation) confirm the model supports both edges in multiples of 16, maximum 3840 each, ratio 1:3 through 3:1 and area 655,360 through 8,294,400 pixels. Use 1152 × 1440 for a 1080 × 1350 cover or 1152 × 2048 for a 1080 × 1920 story. Downsample proportionally and add type at final size.

Example direction for an approved edit: “Image one supplies the empty display plinth. Use image two only for the warm side light. Replace the wall behind the plinth with pale clay plaster. Keep the shadow under the base and the left half clear for a headline. Leave the scene unlettered.”
