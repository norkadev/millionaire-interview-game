import { useMemo, useState } from 'react';
import LightbulbRoundedIcon from '@mui/icons-material/LightbulbRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import Filter2RoundedIcon from '@mui/icons-material/Filter2Rounded';
import { Alert, Box, Button, Card, CardContent, Chip, Container, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import { BADGES } from './domain/badges';
import { CATEGORIES } from './domain/categories';
import { GenerateQuestionsResponseSchema, type Category, type InterviewQuestion } from './domain/questions';
import { getFallbackQuestions } from './data/fallbackQuestions';
import { OPTION_IDS, pointsForQuestion, QUESTIONS_PER_GAME, shuffle, simulateAudience, type OptionId } from './features/game/gameRules';
import { AudienceResultsDialog } from './features/game/AudienceResultsDialog';
import { AppHeader } from './components/AppHeader';
import { SetupScreen } from './screens/SetupScreen';

type Phase = 'setup' | 'playing' | 'complete';
type LifelineKey = 'fiftyFifty' | 'hint' | 'audience';
type Lifelines = Record<LifelineKey, boolean>;

const INITIAL_LIFELINES: Lifelines = { fiftyFifty: false, hint: false, audience: false };
const BANK_PREFIX = 'millionaire-question-bank-v3';
const HISTORY_PREFIX = 'millionaire-question-history';

function getBankKey(category: Category, topic: string) {
  return `${BANK_PREFIX}:${category}:${topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

function readStringList(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) && value.every((item) => typeof item === 'string') ? value : [];
  } catch {
    return [];
  }
}

function readQuestionBank(key: string): InterviewQuestion[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const result = GenerateQuestionsResponseSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data.questions : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('millionaire-player-name') ?? '');
  const [category, setCategory] = useState<Category>('languages');
  const [topic, setTopic] = useState('Java');
  const [phase, setPhase] = useState<Phase>('setup');
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<OptionId | null>(null);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [lifelines, setLifelines] = useState<Lifelines>(INITIAL_LIFELINES);
  const [hiddenOptions, setHiddenOptions] = useState<OptionId[]>([]);
  const [hintVisible, setHintVisible] = useState(false);
  const [audienceVotes, setAudienceVotes] = useState<Record<OptionId, number> | null>(null);
  const [loading, setLoading] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [error, setError] = useState('');
  const [bankStatus, setBankStatus] = useState('');
  const [earnedBadgeIds, setEarnedBadgeIds] = useState<string[]>([]);
  const [allBadgeIds, setAllBadgeIds] = useState<string[]>(() => readStringList('millionaire-badges'));
  const activeCategory = useMemo(() => CATEGORIES.find((item) => item.id === category)!, [category]);
  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length || QUESTIONS_PER_GAME;

  const startGame = async () => {
    setLoading(true);
    setError('');
    setBankStatus('');
    setUsingFallback(false);
    localStorage.setItem('millionaire-player-name', playerName.trim());
    const bankKey = getBankKey(category, topic);
    const historyKey = `${HISTORY_PREFIX}:${category}:${topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    let bank = readQuestionBank(bankKey) ?? [];
    let usedFallbackForGame = false;

    if (bank.length < QUESTIONS_PER_GAME) {
      try {
        const response = await fetch('/api/questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category, topic, count: QUESTIONS_PER_GAME }),
        });
        let payload: unknown;
        try {
          payload = await response.json();
        } catch {
          if (response.status === 404) {
            throw new Error('The /api/questions function is not running. Start the full app with "npm run dev:vercel".');
          }
          throw new Error('The question endpoint returned an unreadable response. Check the Vercel development terminal.');
        }
        if (!response.ok) throw new Error((payload as { error?: string }).error ?? 'Question generation failed.');
        const result = GenerateQuestionsResponseSchema.parse(payload);
        bank = result.questions;
        localStorage.setItem(bankKey, JSON.stringify(result));
        localStorage.removeItem(historyKey);
        setBankStatus('');
      } catch (cause) {
        bank = getFallbackQuestions(category);
        usedFallbackForGame = true;
        setUsingFallback(true);
        setError(cause instanceof Error ? cause.message : 'Question generation failed. Check the Vercel development terminal.');
      }
    }

    if (!bank || bank.length < QUESTIONS_PER_GAME) {
      bank = getFallbackQuestions(category);
      usedFallbackForGame = true;
      setUsingFallback(true);
    }

    let history = readStringList(historyKey);
    let available = bank.filter((question) => !history.includes(question.id));
    if (available.length < QUESTIONS_PER_GAME) {
      available = bank;
      history = [];
    }
    const selectedQuestions = shuffle(available).slice(0, QUESTIONS_PER_GAME);
    const selectedIds = selectedQuestions.map((question) => question.id);
    localStorage.setItem(historyKey, JSON.stringify([...history, ...selectedIds]));

    setQuestions(selectedQuestions);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCorrectAnswers(0);
    setAnswered(false);
    setLifelines({ ...INITIAL_LIFELINES });
    setHiddenOptions([]);
    setHintVisible(false);
    setAudienceVotes(null);
    setEarnedBadgeIds([]);
    setPhase('playing');
    setLoading(false);

    // The first 10 questions start the game. Fill the local 50-question bank in the background.
    if (!usedFallbackForGame && bank.length < 50) {
      setBankStatus('Building your question bank in the background…');
      void fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, topic, count: Math.max(10, 50 - bank.length) }),
      }).then(async (response) => {
        const payload: unknown = await response.json();
        if (!response.ok) throw new Error((payload as { error?: string }).error ?? 'Question bank refill failed.');
        const result = GenerateQuestionsResponseSchema.parse(payload);
        const latestBank = readQuestionBank(bankKey) ?? bank;
        const ids = new Set(latestBank.map((question) => question.id));
        const additions = result.questions.filter((question) => {
          if (ids.has(question.id)) return false;
          ids.add(question.id);
          return true;
        });
        const merged = [...latestBank, ...additions].slice(0, 50);
        localStorage.setItem(bankKey, JSON.stringify({ questions: merged }));
        setBankStatus('Your question bank is ready for future games.');
      }).catch((cause: unknown) => {
        console.error('[questions] Background bank refill failed', cause);
        setBankStatus('The game is ready. The question bank could not be fully refreshed, so backup questions remain available.');
      });
    } else if (!usedFallbackForGame && bank.length >= 50) {
      setBankStatus('');
    }
  };

  const chooseAnswer = (optionId: OptionId) => {
    if (!currentQuestion || answered || hiddenOptions.includes(optionId)) return;
    setSelectedOption(optionId);
    setAnswered(true);
    if (optionId === currentQuestion.correctOptionId) {
      setScore((current) => current + pointsForQuestion(currentQuestion));
      setCorrectAnswers((current) => current + 1);
    }
  };

  const useFiftyFifty = () => {
    if (!currentQuestion || lifelines.fiftyFifty || answered) return;
    const incorrectOptions = shuffle(OPTION_IDS.filter((id) => id !== currentQuestion.correctOptionId));
    setHiddenOptions(incorrectOptions.slice(0, 2));
    setLifelines((current) => ({ ...current, fiftyFifty: true }));
  };

  const useHint = () => {
    if (!currentQuestion || lifelines.hint || answered) return;
    setHintVisible(true);
    setLifelines((current) => ({ ...current, hint: true }));
  };

  const askAudience = () => {
    if (!currentQuestion || lifelines.audience || answered) return;
    setAudienceVotes(simulateAudience(currentQuestion.correctOptionId));
    setLifelines((current) => ({ ...current, audience: true }));
  };

  const finishGame = () => {
    const badgesForGame = BADGES.filter((badge) => correctAnswers >= badge.correctAnswersRequired).map((badge) => badge.id);
    const existingBadges = readStringList('millionaire-badges');
    const combinedBadges = [...new Set([...existingBadges, ...badgesForGame])];
    setEarnedBadgeIds(badgesForGame.filter((id) => !existingBadges.includes(id)));
    setAllBadgeIds(combinedBadges);
    localStorage.setItem('millionaire-badges', JSON.stringify(combinedBadges));
    const previousBest = Number(localStorage.getItem('millionaire-best-score') ?? '0');
    if (score > previousBest) localStorage.setItem('millionaire-best-score', String(score));
    setPhase('complete');
  };

  const nextQuestion = () => {
    if (currentIndex + 1 >= totalQuestions) {
      finishGame();
      return;
    }
    setCurrentIndex((current) => current + 1);
    setSelectedOption(null);
    setAnswered(false);
    setHiddenOptions([]);
    setHintVisible(false);
    setAudienceVotes(null);
  };

  const restartToSetup = () => {
    setPhase('setup');
    setQuestions([]);
    setError('');
  };

  return (
    <Box className="app-shell">
      {phase !== 'setup' && <AppHeader playerName={playerName} badgeCount={allBadgeIds.length} />}

      <Container maxWidth="md" sx={{ py: { xs: 2, md: 3 } }}>
        <Stack spacing={4}>
          {phase === 'setup' && (
            <SetupScreen
              playerName={playerName}
              category={category}
              topic={topic}
              activeCategory={activeCategory}
              loading={loading}
              error={error}
              onPlayerNameChange={setPlayerName}
              onCategoryChange={(nextCategory) => {
                setCategory(nextCategory);
                setTopic(CATEGORIES.find((item) => item.id === nextCategory)!.topics[0]);
              }}
              onTopicChange={setTopic}
              onStart={startGame}
            />
          )}

          {phase === 'playing' && currentQuestion && (
            <Stack spacing={2.5}>
              <Paper className="game-status" elevation={0}>
                <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', gap: 1, width: '100%' }}>
                  <Typography sx={{ fontWeight: 700 }}>{topic}</Typography>
                  <Typography color="secondary.light" sx={{ ml: { xs: 0, sm: 'auto' }, whiteSpace: 'nowrap', fontWeight: 700 }}>{score.toLocaleString()} points</Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mt: 2, mb: 1, width: '100%', gap: 2 }}>
                  <Typography variant="body2" color="text.secondary">Question {currentIndex + 1} of {totalQuestions}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto', whiteSpace: 'nowrap' }}>Correct: {correctAnswers}</Typography>
                </Stack>
                <LinearProgress variant="determinate" value={((currentIndex + 1) / totalQuestions) * 100} />
              </Paper>

              {usingFallback && currentIndex === 0 && (
                <Alert severity="info">The AI is unavailable right now, so this game is using the category's backup questions.{error ? ` Details: ${error}` : ''}</Alert>
              )}
              {!!bankStatus && <Alert severity="info">{bankStatus}</Alert>}

              <Card className="question-card" elevation={0}>
                <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
                  <Stack spacing={2.5}>
                    <Stack direction="row" spacing={1}>
                      <Chip
                        size="small"
                        label={currentQuestion.difficulty}
                        sx={{
                          textTransform: 'capitalize',
                          fontWeight: 700,
                          border: '1px solid',
                          ...(currentQuestion.difficulty === 'beginner'
                            ? { color: '#c4b5fd', bgcolor: 'rgba(124, 58, 237, .14)', borderColor: 'rgba(167, 139, 250, .38)' }
                            : currentQuestion.difficulty === 'intermediate'
                              ? { color: '#e9ddff', bgcolor: 'rgba(139, 92, 246, .28)', borderColor: 'rgba(196, 181, 253, .68)' }
                              : { color: '#f3e8ff', bgcolor: 'rgba(168, 85, 247, .3)', borderColor: 'rgba(216, 180, 254, .7)' }),
                        }}
                      />
                      <Chip size="small" label={`${pointsForQuestion(currentQuestion)} points`} variant="outlined" />
                    </Stack>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>{currentQuestion.prompt}</Typography>
                    <Stack spacing={1.25}>
                      {currentQuestion.options.map((option) => {
                        const isCorrect = answered && option.id === currentQuestion.correctOptionId;
                        const isWrongSelection = answered && option.id === selectedOption && !isCorrect;
                        return (
                          <Button
                            key={option.id}
                            variant={selectedOption === option.id ? 'contained' : 'outlined'}
                            color={isCorrect ? 'success' : isWrongSelection ? 'secondary' : 'primary'}
                            disabled={answered || hiddenOptions.includes(option.id)}
                            onClick={() => chooseAnswer(option.id as OptionId)}
                            className="answer-option"
                            sx={{ justifyContent: 'flex-start', textAlign: 'left', py: 1.4, px: 2 }}
                          >
                            <Box component="span" className="option-letter">{option.id}</Box>
                            <Box component="span">{option.text}</Box>
                          </Button>
                        );
                      })}
                    </Stack>

                    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
                      <Button size="small" startIcon={<Filter2RoundedIcon />} onClick={useFiftyFifty} disabled={lifelines.fiftyFifty || answered}>50:50</Button>
                      <Button size="small" startIcon={<LightbulbRoundedIcon />} onClick={useHint} disabled={lifelines.hint || answered}>Hint</Button>
                      <Button size="small" startIcon={<PeopleAltRoundedIcon />} onClick={askAudience} disabled={lifelines.audience || answered}>Ask the audience</Button>
                    </Stack>

                    {hintVisible && <Alert severity="info">{currentQuestion.hint}</Alert>}
                    {answered && (
                      <Stack spacing={2} className="answer-feedback">
                        <Alert severity={selectedOption === currentQuestion.correctOptionId ? 'success' : 'info'}>
                          {selectedOption === currentQuestion.correctOptionId
                            ? `Correct! You earned ${pointsForQuestion(currentQuestion)} points. Keep it up!`
                            : 'Not quite. No points for this question; your score and badges stay safe. Keep going!'}
                        </Alert>
                        <Typography>{currentQuestion.explanation}</Typography>
                        {currentQuestion.codeExample && (
                          <Paper component="pre" className="code-example" elevation={0}>
                            <Typography component="span" variant="caption" color="secondary.light">{currentQuestion.codeExample.language}</Typography>
                            <code>{currentQuestion.codeExample.code}</code>
                          </Paper>
                        )}
                        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
                          {currentQuestion.sources.map((source) => (
                            <Chip key={source.url} component="a" clickable label={`Learn more · ${source.title}`} variant="outlined" color="secondary" href={source.url} target="_blank" rel="noreferrer" />
                          ))}
                        </Stack>
                        <Button variant="contained" onClick={nextQuestion}>
                          {currentIndex + 1 === totalQuestions ? 'See your results' : 'Next question'}
                        </Button>
                      </Stack>
                    )}
                  </Stack>
                </CardContent>
              </Card>
              <AudienceResultsDialog
                votes={audienceVotes}
                onClose={() => setAudienceVotes(null)}
              />
            </Stack>
          )}

          {phase === 'complete' && (
            <Card className="setup-card" elevation={0}>
              <CardContent sx={{ p: { xs: 2.5, md: 5 } }}>
                <Stack spacing={2.5} sx={{ alignItems: 'center', textAlign: 'center' }}>
                  <Typography variant="h3" component="h1" sx={{ fontWeight: 800 }}>Great work, {playerName.trim()}!</Typography>
                  <Typography color="text.secondary">You completed your {topic} interview practice.</Typography>
                  <Typography variant="h4" color="secondary.light" sx={{ fontWeight: 800 }}>{score.toLocaleString()} points</Typography>
                  <Typography>{correctAnswers} of {QUESTIONS_PER_GAME} answers correct</Typography>
                  <Stack direction="row" sx={{ flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
                    {BADGES.filter((badge) => allBadgeIds.includes(badge.id)).map((badge) => (
                      <Chip key={badge.id} icon={<span>{badge.icon}</span>} label={badge.name} color={earnedBadgeIds.includes(badge.id) ? 'secondary' : 'default'} variant={earnedBadgeIds.includes(badge.id) ? 'filled' : 'outlined'} />
                    ))}
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    {earnedBadgeIds.length ? 'New badge earned! Your collection keeps growing.' : 'Every round is practice. Your points and earned badges are always yours.'}
                  </Typography>
                  <Button variant="contained" size="large" onClick={restartToSetup}>Play another game</Button>
                </Stack>
              </CardContent>
            </Card>
          )}
        </Stack>
      </Container>
    </Box>
  );
}
