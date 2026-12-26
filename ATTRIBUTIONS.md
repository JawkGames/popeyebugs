# Popeye Bugs

Based on JawkGames/popeyerocks for the Phaser bootstrap, web platform, localization, saves, audio, advertising and Android packaging. Original game logic, theme and interface for Popeye Bugs.

## Artwork

The studio provided the visual references through these JawkGames repositories.

- popeyeburger — assets/src/walk.png, poses.png, motion.png
- popeyetank — assets/src/hero.png
- popeyedigdog — tools/kaynak/popeye_ham.png
- popeyerocks — assets/src/ships.png

The sailor is based on the 1929 E. C. Segar comic strip. The new hero sheet adapts the studio references. The beetles, plants and four painted environments were generated with OpenAI image generation. The atlas builder derives the cover, icon, costume variants and gameplay textures from the sheets.

- v0.03: Original 3 × 4 sailor costume sprite sheet `assets/src/costumes.png` and 3 × 3 nautical UI sheet `assets/src/ui.png` generated with OpenAI ImageGen from the existing studio-owned hero/plant references, real transparent PNG alpha. Atlas builder retains the pre-existing frame positions and adds the 21 new items. Existing game environments and original music retained.

## Libraries and sound

Lilita One by Juan Montoreano, SIL Open Font License 1.1, distributed via @fontsource/lilita-one. See lib/Lilita-OFL.txt.

Phaser 4.3.0 by Phaser Studio, MIT. See lib/LICENSE.md and https://www.npmjs.com/package/phaser/v/4.3.0.

Effects from [SFX Kit by Wyzowl](https://github.com/wyzowl/sfx-kit), CC0 1.0. OGG conversions reused from JawkGames/popeyedigdog at 04d817484f50111b106ed4417ac87ad1d29a677d.

File | Source
---|---
pop | pops/pop-large-bubble
squash | impacts/impact-medium-firm
pickup | notifications/notification-success-sparkle
shield | impacts/impact-light-firm
die | notifications/notification-failure-fall
clear | notifications/notification-success-fanfare
click | interface/click-button-medium

orbit.ogg is an original 32-second instrumental loop generated with OpenAI Sound for Popeye Rocks and converted to Ogg Vorbis.
