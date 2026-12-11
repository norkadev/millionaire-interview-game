import { Button, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress, Stack, Typography } from '@mui/material';
import { OPTION_IDS, type OptionId } from './gameRules';

type AudienceResultsDialogProps = {
  votes: Record<OptionId, number> | null;
  onClose: () => void;
};

export function AudienceResultsDialog({ votes, onClose }: AudienceResultsDialogProps) {
  return (
    <Dialog
      open={votes !== null}
      onClose={onClose}
      aria-labelledby="audience-results-title"
      aria-describedby="audience-results-description"
      fullWidth
      maxWidth="md"
      sx={{
        '& .MuiDialog-paper': {
          width: '100%',
          maxWidth: 620,
          border: '1px solid rgba(196, 181, 253, .22)',
          borderRadius: 3,
          bgcolor: '#1c1328',
          backgroundImage: 'none',
        },
      }}
    >
      <DialogTitle id="audience-results-title" sx={{ pb: 0.5, fontWeight: 700 }}>
        Audience vote
      </DialogTitle>
      <DialogContent>
        <Typography id="audience-results-description" variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          See how the audience is leaning before you choose your answer.
        </Typography>
        <Stack spacing={2.25} role="list" aria-label="Audience vote by answer option">
          {OPTION_IDS.map((optionId) => {
            const percentage = votes?.[optionId] ?? 0;
            return (
              <Stack key={optionId} direction="row" spacing={1.5} role="listitem" sx={{ alignItems: 'center' }}>
                <Typography variant="body2" sx={{ width: 28, flex: '0 0 28px', fontWeight: 700 }}>
                  {optionId}
                </Typography>
                <LinearProgress
                  aria-label={`Option ${optionId}: ${percentage}%`}
                  variant="determinate"
                  value={percentage}
                  sx={{
                    flex: 1,
                    height: 12,
                    borderRadius: 6,
                    bgcolor: 'rgba(196, 181, 253, .14)',
                    '& .MuiLinearProgress-bar': { borderRadius: 6, bgcolor: '#a78bfa' },
                  }}
                />
                <Typography
                  variant="body2"
                  sx={{ width: 56, flex: '0 0 56px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}
                >
                  {percentage}%
                </Typography>
              </Stack>
            );
          })}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} variant="contained">Back to question</Button>
      </DialogActions>
    </Dialog>
  );
}
