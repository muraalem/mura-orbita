# MURA Orbita · Күн жүйесі

Қазақ тіліндегі шағын интерактивті астрономия сабағы. Күнді айналған сегіз ғаламшарды зерттеп, біліміңді сегіз сұрақпен тексер.

## Қалай қолданамын?

1. GitHub-та **Code → Download ZIP** арқылы жүктеп, архивті аш.
2. Жоба бумасында `python3 -m http.server 8000` командасын орындап, http://localhost:8000 мекенжайын WebGL қолдайтын браузерде аш.
3. Ғаламшарды таңда. Айналдыру үшін сүйре, жақындату үшін + батырмасын бас. Барлық орбитаны көру үшін «Күн жүйесі» батырмасын бас.
4. **Біліміңді сына** түймесін бас. Әр жауаптан кейін түсіндірме шығады.

## For contributors

A standalone Kazakh-language solar system explorer built with Three.js and WebGL. Serve this directory over HTTP with `python3 -m http.server 8000`. All textures and scripts are local. No build step or account required.

The 3D overview uses simplified circular orbits. The Earth shader combines a day map, night lights, clouds and atmospheric scattering approximations. Sizes, distances, starting positions and speeds are illustrative. It does not predict planetary positions. The motion control respects reduced-motion preferences on load.

Lessons and quiz clues are in the `worlds` array in `orbit.js`. To suggest a correction, include the planet, the proposed Kazakh wording and a source. Before submitting, check planet selection and complete all eight questions on a narrow screen.

Reference: [NASA Solar System Exploration](https://science.nasa.gov/solar-system/planets/).

Original code: MIT License.

- Three.js r160 distributed under MIT, see vendor/THREE-LICENSE.
- All maps in maps/ by [Solar System Scope](https://www.solarsystemscope.com/textures/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Map files are unmodified. Lighting, color, compositing and projections are applied at runtime.
