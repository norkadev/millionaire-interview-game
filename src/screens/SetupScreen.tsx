import { Alert, Box, Button, Card, CardContent, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { CATEGORIES, type CategoryOption } from '../domain/categories';
import type { Category } from '../domain/questions';

type SetupScreenProps = {
  playerName: string;
  category: Category;
  topic: string;
  activeCategory: CategoryOption;
  loading: boolean;
  error: string;
  onPlayerNameChange: (value: string) => void;
  onCategoryChange: (category: Category) => void;
  onTopicChange: (topic: string) => void;
  onStart: () => void;
};

export function SetupScreen({
  playerName,
  category,
  topic,
  activeCategory,
  loading,
  error,
  onPlayerNameChange,
  onCategoryChange,
  onTopicChange,
  onStart,
}: SetupScreenProps) {
  return (
    <Stack component="main" spacing={3} sx={{ width: '100%', maxWidth: 720, mx: 'auto', alignSelf: 'center' }}>
      <Box sx={{ px: { xs: 2.5, md: 4 } }}>
        <Typography variant="h2" component="h1" className="hero-title" sx={{ fontWeight: 800 }}>
          Your next interview, <span>one question at a time.</span>
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 620 }}>
          Practice technical concepts with friendly explanations, code examples, and sources for deeper learning.
        </Typography>
      </Box>

      <Card className="setup-card" elevation={0} sx={{ width: '100%' }}>
        <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
          <Stack spacing={2}>
            <Typography variant="h5" component="h2" sx={{ textAlign: 'center', fontWeight: 700 }}>Set up your game</Typography>
            <TextField
              label="Player name"
              value={playerName}
              onChange={(event) => onPlayerNameChange(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 32 } }}
            />
            <TextField select label="Category" value={category} onChange={(event) => onCategoryChange(event.target.value as Category)}>
              {CATEGORIES.map((item) => <MenuItem key={item.id} value={item.id}>{item.title}</MenuItem>)}
            </TextField>
            <TextField select label="Topic" value={topic} onChange={(event) => onTopicChange(event.target.value)}>
              {activeCategory.topics.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
            </TextField>
            {error && <Alert severity="info">{error}</Alert>}
            <Button variant="contained" size="large" onClick={onStart} disabled={loading || !playerName.trim()}>
              {loading
                ? <><CircularProgress size={20} color="inherit" sx={{ mr: 1 }} />Preparing your first 10 questions…</>
                : 'Start a 10-question game'}
            </Button>
            {loading && (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                The AI may take up to 55 seconds to prepare questions. Backup questions are used if it times out.
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
              Correct answers add points. Every answer helps you learn, and your progress is never taken away.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
