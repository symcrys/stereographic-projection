// The quiz in German (the language of the tests, german.ts).
import { BANK } from '../src/quiz-bank.ts';
import { quizChecks } from './quiz-checks.ts';
import { quizRecalculation } from './quiz-recalculation.ts';

quizChecks(BANK, 'notes.de.html');
quizRecalculation(BANK, 'notes.de.html');
