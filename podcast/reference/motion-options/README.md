# EP01 motion options: HyperFrames vs Remotion

`ep01_motion_options.jpg` shows one row per script moment with 2-3 options and my pick (★). Rebuild it with `python3 build_sheet.py`.

- **Remotion** (`podcast/remotion`) is the final assembly. It cuts the HeyGen studio clips with camera crops and push-ins, follows STUDIO_EDIT_RULES.md, adds the word-by-word captions (`PodCaptions`, now in brand host colours), and layers every graphic on top.
- **HyperFrames** registry blocks are the overlays. `blocks/ep-*.html` holds the EP01-restyled copies: news-ticker, lower-third-bild, hw-title, lt-kicker-name, yt-comment-card, bar-chart-race, x-post and mk-progress-stat.
  - To use one, mount it in a HyperFrames project (`data-composition-src`) and render it as transparent WebM.
- **Lemo-Opuscar** is for whole explainer chapters (10-60 s films). HyperFrames blocks are for short stamps that sit on the studio or on a Lemo film.
- **Gaps:** the registry has no India map block, so use Lemo map-explainer or pod-manim. Still to restyle: the red parts of news-ticker and the dark x-post card.
