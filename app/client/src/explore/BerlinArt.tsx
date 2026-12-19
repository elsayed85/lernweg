import './berlin.css'

export const people = [
  {
    name: 'Mina',
    bio: 'I collect café recipes and never miss a comedy at the cinema.',
    bioAr: 'بجمّع وصفات الكافيهات ومبفوّتش فيلم كوميدي.',
    job: 'Barista',
    ar: 'باريستا',
    skin: '#e7a373',
    hair: '#422627',
    shirt: '#14846c',
    bg: '#ffe0a6',
  },
  {
    name: 'Elias',
    bio: 'I know the train map by heart. Ask me how to get home!',
    bioAr: 'حافظ خريطة القطارات. اسألني عن طريق الرجوع!',
    job: 'Train driver',
    ar: 'سواق قطار',
    skin: '#ad6749',
    hair: '#292633',
    shirt: '#44557e',
    bg: '#c3dfef',
  },
  {
    name: 'Lotte',
    bio: 'I grow herbs on my balcony and take flowers to my friends on Sundays.',
    bioAr: 'بزرع أعشاب في البلكونة وباخد ورد لأصحابي كل حد.',
    job: 'Florist',
    ar: 'بائعة زهور',
    skin: '#f3bc91',
    hair: '#953f2c',
    shirt: '#c35042',
    bg: '#fde1da',
  },
  {
    name: 'Ben',
    bio: 'I sketch Berlin on my bike rides. My favourite place to draw is by the lake.',
    bioAr: 'برسم برلين وأنا بلف بالعجلة. أكتر مكان بحب أرسم فيه جنب البحيرة.',
    job: 'Illustrator',
    ar: 'رسّام',
    skin: '#dca17a',
    hair: '#4a342c',
    shirt: '#6d5b95',
    bg: '#e6ddfa',
  },
]

export function Portrait({ who }: { who: number }) {
  const p = people[who]
  return (
    <svg className="portrait" viewBox="0 0 80 80" aria-hidden="true">
      <rect width="80" height="80" fill={p.bg} />
      <path
        fill={p.hair}
        d={who % 2 ? 'M18 34Q11 8 41 9T61 36Z' : 'M12 64Q18 39 17 29Q18 8 40 9Q63 8 63 31L70 64Z'}
      />
      {who === 0 && <circle cx="26" cy="14" r="13" fill={p.hair} />}
      <path fill={p.shirt} d="M5 84Q8 57 40 57T75 84Z" />
      <path fill={p.skin} d="M33 48V60Q40 72 47 60V48Z" />
      <circle cx="20" cy="37" r="5" fill={p.skin} />
      <circle cx="60" cy="37" r="5" fill={p.skin} />
      <rect x="20" y="14" width="40" height="43" rx={who % 2 ? 16 : 20} fill={p.skin} />
      <path
        fill={p.hair}
        d={
          who === 2
            ? 'M17 34Q15 9 41 10Q65 11 62 32Q42 31 34 19Q29 32 17 34'
            : 'M18 32Q15 7 41 10Q62 8 62 31L52 19Q44 27 18 32'
        }
      />
      {who === 1 && (
        <>
          <path d="M12 21Q17 5 38 7T64 21Z" fill="#3f557b" />
          <path d="M14 21H67Q66 30 14 24" fill="#243753" />
          <path d="M35 13H45V18H35Z" fill="#ffe1a3" />
        </>
      )}
      {who === 3 && (
        <path
          d="M15 26Q18 3 41 5Q61 4 64 26M15 26H64"
          stroke="#80649f"
          strokeWidth="6"
          fill="#8d77b2"
          strokeLinecap="round"
        />
      )}
      <g fill="#372626">
        <circle cx="32" cy="36" r="2" />
        <circle cx="48" cy="36" r="2" />
      </g>
      <path
        d="M28 31l6-1m11 0 6 1M36 46q5 5 10-1"
        fill="none"
        stroke="#61382f"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {who === 3 && (
        <g fill="none" stroke="#35243a" strokeWidth="1.8">
          <circle cx="31" cy="36" r="7" />
          <circle cx="49" cy="36" r="7" />
          <path d="M38 36h4" />
        </g>
      )}
      {who === 0 && <path d="M24 61L28 80H52L56 61" stroke="#d8a25e" strokeWidth="5" fill="none" />}
      {who === 2 && (
        <>
          <circle cx="20" cy="43" r="3" fill="#fff3ac" />
          <circle cx="60" cy="43" r="3" fill="#fff3ac" />
        </>
      )}
    </svg>
  )
}

function Tree({ x, y, size = 1, leaf }: { x: number; y: number; size?: number; leaf: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx="0" cy="-54" rx="23" ry="43" fill={leaf} />
      <path
        d="M0 0V-65M0-35L12-48M0-54L-10-65"
        fill="none"
        stroke="#2c5a50"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  )
}
const shops = [
  'CAFÉ',
  'U BAHN',
  'MARKT',
  'PARK',
  'KINO',
  'BROT',
  'MUSEUM',
  'BLUMEN',
  'BÜCHER',
  'BISTRO',
  'S BAHN',
  'OBST',
  'GARTEN',
  'THEATER',
  'BÄCKEREI',
  'GALERIE',
  'FLORA',
]
export function BerlinScene({ scene }: { scene: number }) {
  const type = scene % 9
  const sunset = scene >= 9
  const trim = [
    '#c95f44',
    '#34627c',
    '#368171',
    '#cd8245',
    '#59568e',
    '#b66b3c',
    '#bb6546',
    '#397966',
    '#666e95',
  ][type]
  const leaf = sunset ? '#c78247' : '#569875'
  const sign = shops[scene]
  return (
    <svg className="berlin-scene" viewBox="0 0 510 240" aria-hidden="true" direction="ltr">
      <circle
        cx={sunset ? 192 : 132}
        cy={sunset ? 96 : 86}
        r="58"
        fill={sunset ? '#f4a067' : '#f9ce72'}
      />
      <path
        d="M47 69q-2-9 11-10q11-20 26 0q11 0 13 10m86-24q0-8 10-8q7-15 22 0q15 0 14 8"
        fill="#fff9df"
      />
      <path
        d="M25 211V155H65V121H87V144H113V105H152V115H184V88H220V120H243V94H302V214Z"
        fill="#8cbfb0"
      />
      <g fill="#336659">
        <path d="M152 16h3l3 64 6 103h-21l8-103Z" />
        <circle cx="154" cy="76" r="14" />
        <path d="M145 57h18v5h-18z" />
      </g>
      <path d="M140 75h28m-27 4h26M153 28v6m0 6v6" stroke="#ffe4b7" strokeWidth="3" />
      <g fill="none" stroke="#2e6655" strokeLinecap="round" strokeWidth="2.4">
        <path d="M90 98q5-2 9 3q0-6 7-8m88-34q6-2 10 3q2-5 9-6" />
      </g>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${55 + i * 52},${[154, 128, 148, 102, 122][i]})`}>
          <path
            d="M0 0h53v88H0"
            fill={['#e7a281', '#ffddac', '#edb856', '#73ad9f', '#f0ad87'][i]}
          />
          <path d="M-3 0l10-15h38L56 0" fill="#476f68" />
          {[0, 1, 2, 3, 4, 5].map((j) => (
            <rect
              key={j}
              x={7 + (j % 3) * 15}
              y={10 + Math.floor(j / 3) * 25}
              width="8"
              height="15"
              rx="1"
              fill={sunset ? '#fff0b5' : '#42756a'}
            />
          ))}
        </g>
      ))}
      <path d="M0 240Q24 190 91 201Q171 180 274 190L510 144V240Z" fill="#43816c" />
      <path d="M72 240L195 196H510V240Z" fill="#e2bf91" />
      {type === 1 ? (
        <g>
          <rect x="254" y="40" width="245" height="11" fill={trim} />
          <path d="M273 50v145m206 0V50" stroke="#254b4a" strokeWidth="9" />
          <rect
            x="282"
            y="78"
            width="220"
            height="108"
            rx="17"
            fill={sunset ? '#cd5241' : '#e7a832'}
          />
          <rect x="287" y="94" width="211" height="47" fill="#264b4a" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={295 + i * 51} y="100" width="41" height="33" rx="5" fill="#abd0bf" />
          ))}
          <path d="M262 190H510M270 198H510" stroke="#394943" strokeWidth="5" />
          <rect
            x="310"
            y="18"
            width="118"
            height="42"
            rx="4"
            fill={sunset ? '#408752' : '#356e99'}
          />
          <text x="369" y="46" fill="white" fontWeight="800" fontSize="20" textAnchor="middle">
            {sign}
          </text>
          <circle cx="310" cy="161" r="8" fill="#fff8d7" />
          <circle cx="475" cy="161" r="8" fill="#fff8d7" />
        </g>
      ) : type === 3 ? (
        <g>
          <Tree x={284} y={189} size={1.45} leaf={leaf} />
          <Tree x={448} y={195} size={1.9} leaf={leaf} />
          <Tree x={389} y={181} size={1.25} leaf="#447963" />
          <path d="M279 168h138m-138 16h138m-144 16h150" stroke="#a56343" strokeWidth="12" />
          <path d="M293 204v15m109-15v15" stroke="#284f47" strokeWidth="7" />
          <path d="M94 240Q165 197 309 240" fill="#75b8be" />
        </g>
      ) : (
        <g>
          <path d="M269 60H508V211H269Z" fill={sunset ? '#edb383' : '#ffdda5'} />
          <path d="M287 91h116v103H287zM415 91h76v120h-76z" fill="#244e49" />
          <path d="M294 97h102v82H294zM422 97h62v68h-62z" fill="#83b8ac" />
          <path d="M344 96v83M421 137h64" stroke="#244e49" strokeWidth="5" />
          <rect x="259" y="33" width="251" height="41" rx="5" fill={trim} />
          <text
            x="383"
            y="61"
            fill="#fff7dc"
            textAnchor="middle"
            fontSize="21"
            fontWeight="800"
            letterSpacing="4"
          >
            {sign}
          </text>
          {type === 6 ? (
            <path d="M254 36L381 0L510 36Z" fill="#995339" />
          ) : (
            <>
              {Array.from({ length: 10 }, (_, i) => (
                <path
                  key={i}
                  d={`M${267 + i * 24} 74h24l${i - 5} 19q-12 17 -25 0Z`}
                  fill={i % 2 ? trim : '#fff0ce'}
                />
              ))}
            </>
          )}
          {type === 2 || type === 7 ? (
            <g>
              <rect x="250" y="170" width="165" height="43" fill="#a66540" />
              {Array.from({ length: 18 }, (_, i) => (
                <circle
                  key={i}
                  cx={260 + (i % 9) * 18}
                  cy={164 - Math.floor(i / 9) * 13}
                  r="9"
                  fill={['#dd6144', '#f8c44c', '#52934f'][(i + Math.floor(i / 3)) % 3]}
                />
              ))}
            </g>
          ) : type === 0 || type === 5 ? (
            <g fill="#fff2d1">
              <path
                d="M305 144h30q0 20-15 20t-15-20M336 146q12 0-1 10M316 138q-7-6 0-13"
                stroke="#fff2d1"
                strokeWidth="3"
              />
              <path d="M306 194h96m-48 0v34" stroke="#9b5d42" strokeWidth="7" />
            </g>
          ) : (
            <g fill="#fff2d1">
              <path d="M302 117h34v47h-34zm51 0h34v47h-34z" />
              <circle cx="319" cy="139" r="11" fill={trim} />
              <path d="M356 156l15-30 12 30" fill={leaf} />
            </g>
          )}
        </g>
      )}
      <Tree x={222} y={210} size={1.15} leaf={leaf} />
      <Tree x={73} y={218} size={0.9} leaf={leaf} />
      <path
        d="M0 240q-1-26 21-29q21-39 44-4q29-8 39 13q37-12 49 20M433 240q2-27 24-25q11-27 33-13q20-12 26-2v40"
        fill="#235e4f"
      />
      <g fill="#efaf53">
        <circle cx="32" cy="219" r="4" />
        <circle cx="52" cy="211" r="3" />
        <circle cx="477" cy="211" r="4" />
        <circle cx="494" cy="221" r="3" />
      </g>
    </svg>
  )
}
