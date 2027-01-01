// The quiz in English: the language is set before any module with texts is loaded.
(globalThis as { LANGUAGE_OVERRIDE?: string }).LANGUAGE_OVERRIDE = 'en';
export {};
const { BANK } = await import('../src/quiz-bank.ts');
const { quizChecks } = await import('./quiz-checks.ts');

quizChecks(BANK, 'notes.html');
