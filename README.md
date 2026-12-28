# MURA Orbita · Күн жүйесі

Қазақ тіліндегі шағын интерактивті астрономия сабағы. Күнді айналған сегіз ғаламшарды зерттеп, біліміңді сегіз сұрақпен тексер.

## Қалай қолданамын?

1. GitHub-та **Code → Download ZIP** арқылы жүктеп, архивті аш.
2. `index.html` файлын браузерде аш. Интернет қажет емес.
3. Ғаламшарды атауы бойынша таңда. Көріністі бұру үшін суретті оңға немесе солға сүйре.
4. **Біліміңді сына** түймесін бас. Әр жауаптан кейін түсіндірме шығады.

## For contributors

A standalone Kazakh-language solar system explorer built with Canvas and vanilla JavaScript. No installation, tracking, keys or external dependencies. Open `index.html` directly or run `python3 -m http.server 8000` here and visit http://localhost:8000.

The diagram projects tilted circular orbits onto a plane. Sizes, distances, starting positions and speeds are illustrative. It does not predict planetary positions. The motion control respects reduced-motion preferences on load.

Lessons and quiz clues are in the `worlds` array in `orbit.js`. To suggest a correction, include the planet, the proposed Kazakh wording and a source. Before submitting, check planet selection and complete all eight questions on a narrow screen.

Reference: [NASA Solar System Exploration](https://science.nasa.gov/solar-system/planets/).

MIT License.
