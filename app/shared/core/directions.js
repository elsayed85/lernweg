// The task order comes from timetable.js. These are study suggestions, not PDF quotations.
const grammar = {
  1: 'letters, pronunciation and numbers',
  6: 'articles, pronouns and verb endings',
  12: 'question words and yes/no questions',
  17: 'the accusative and articles',
  19: 'prepositions, pronouns and modal verbs',
  22: 'negation and telling the time',
  25: 'building compound words',
  26: 'the Perfekt',
  28: 'past participles',
  29: 'the dative and directions',
  34: 'giving instructions',
  35: 'the imperative',
  36: 'permission and obligation',
  37: 'comparisons',
  39: 'expressing a wish',
}
const activities = new Set([
  'lesson',
  'vocabulary',
  'grammar',
  'listening',
  'speaking',
  'flashcards',
  'writing',
  'workbook',
  'communication',
  'film',
  'questions',
  'review',
  'test',
  'pdf',
  'notes',
])
export function typeFor(t, a) {
  if (t.supplement) return 'test'
  if (t.film) return 'film'
  if (t.book === 'KB') return t.title.includes('film') ? 'questions' : 'communication'
  if (t.book) return 'workbook'
  if (t.file) return 'grammar'
  if (a?.kind === 'audio') return 'listening'
  if (['video', 'YouTube'].includes(a?.kind)) return 'lesson'
  if (a?.kind === 'document') return 'notes'
  return activities.has(t.activity) ? t.activity : a?.kind === 'pdf' ? 'pdf' : 'notes'
}
export function instruction(t, d, lesson) {
  const kind = typeFor(t),
    part = t.part
  const topic = d.key.startsWith('A1') && grammar[t.page]
  const text = {
    lesson:
      part === 1
        ? [
            'Watch Foundations 1',
            'Play the video with the notes open. Pause to repeat each sound.',
            'Spell your name and say a phone number without reading.',
          ]
        : part === 2
          ? [
              'Watch Foundations 2',
              'Follow the examples in the notes. Say each one with a different pronoun.',
              'Introduce yourself and make a sentence with ich and another with du.',
            ]
          : [
              t.title,
              'Play the video and follow the lesson notes. Pause after an example and say it aloud.',
              lesson.goal,
            ],
    vocabulary: [
      d.key.startsWith('A1') ? 'Learn the vocabulary' : t.title,
      'Read the German–Arabic lesson sheet. Say each German word with its article if it has one.',
      'Cover the German side, recall it from Arabic and repeat the words you missed.',
    ],
    test: [
      t.title,
      'Work through the assigned pages in order. ' + t.detail,
      'Check your answers and repeat any exercises you missed.',
    ],
    grammar: [
      'Study grammar · ' + t.title.split(' · ').at(-1),
      topic
        ? 'Read ' +
          (t.title.includes('–') ? 'pages ' : 'page ') +
          t.title.split(' · ').at(-1) +
          ' of the handbook on ' +
          topic +
          '.'
        : 'Read the assigned grammar pages and repeat each example aloud.',
      'Close the PDF and make two examples of your own. Reopen it to check them.',
    ],
    communication: [
      'Practise the dialogue',
      'Find Kommunikation on page ' + t.page + '. Read both roles aloud, then cover one side.',
      'Say the missing lines from memory. Repeat with your own details.',
    ],
    workbook: [
      'Do the workbook exercises',
      'Work through ' +
        t.detail?.split(' · ').at(-1) +
        ' in order. Enter each exercise number and your answer.',
      'Use Show solution after trying. Rewrite any mistakes and finish each page.',
    ],
    listening: [
      'Listen to each track four times',
      'First listen for the main idea. Listen again for key words. Then repeat each sentence.',
      'On the fourth pass, write what you hear and check the transcript. Move to the next track.',
    ],
    film: [
      t.title,
      'Watch each clip once without the transcript. Watch again for details.',
      'Retell the scene aloud in German, then return here for the questions.',
    ],
    questions: [
      'Answer the film questions',
      'Open page ' +
        t.page +
        ' of the coursebook. Answer the questions before looking at the transcript.',
      'Replay the parts you missed and correct your answers.',
    ],
  }[kind]
  return { kind, title: text[0], how: text[1], finish: text[2] }
}
export const activityHelp = {
  lesson: 'Watch the video with the notes. Pause and repeat one example aloud.',
  vocabulary: 'Read the German word, cover it and recall it from the Arabic meaning.',
  grammar: 'Choose a topic. Read the rule, then make two examples without looking.',
  speaking: 'Listen or read first. Say your answer aloud, then switch roles.',
  flashcards: 'Look at the picture or cue, say the German word, then check the matching card.',
  listening:
    'Play one track at a time. Repeat it aloud, write what you hear and check the transcript.',
  writing:
    'Read the prompt. Write your answer without copying, then compare it with the example or key.',
  workbook: 'Try the exercises in page order. Enter your answers before checking the solutions.',
  review: 'Use the answer keys and transcripts to correct your work. Try missed items again.',
}
