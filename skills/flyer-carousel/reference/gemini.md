# Gemini image generation

Optional reference checked 2026-12-13. No bundled client or live account test. Confirm access, [pricing](https://ai.google.dev/gemini-api/docs/pricing) and permission before use.

- Check the [Nano Banana 3 model card](https://aistudio.google.com/docs/models/gemini-nano-banana-3) and [image guide](https://aistudio.google.com/docs/image-generation) for `gemini-nano-banana-3`. Use the Google Gen AI SDK with protected `GEMINI_API_KEY`.
- For the [Interactions API](https://aistudio.google.com/docs/interactions-overview) use `client.interactions.create` with model and input. Confirm supported `response_format` fields for image output, PNG MIME type, `aspect_ratio` and `image_size`. Keep this request separate from generateContent's `imageConfig`. Request 4:5 at 2K for portrait art when authorized. Inspect the actual size before fitting to 1080 × 1350. Keep grounding and other extras off unless approved.
- For edits specify the base image, region, protected features and any mask role. Check the returned image part exists. For a cutout compare alignment over the original and inspect alpha. Verify any claimed layers individually. Stateless requests alone give no retention guarantee.

Example direction for a cutout: “Keep the paper kite and its entire thread in their current positions. Remove the sky and branches. Preserve translucent tissue between the ribs. Return the original canvas with transparent surroundings and no new lettering.”
