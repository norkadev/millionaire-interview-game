import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import { Avatar, Box, Stack, Typography } from '@mui/material';

type AppHeaderProps = {
  playerName: string;
  badgeCount: number;
};

export function AppHeader({ playerName, badgeCount }: AppHeaderProps) {
  const displayName = playerName.trim() || 'Guest player';

  return (
    <Box component="header" sx={{ width: '100%', bgcolor: 'rgba(16, 10, 24, .78)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(196, 181, 253, .16)' }}>
      <Box sx={{ px: { xs: 2, sm: 4, lg: 6 }, py: 1.5 }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 1.5 }}>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25, minWidth: 0 }}>
            <Box component="img" src="/header-logo.svg" alt="" aria-hidden="true" sx={{ width: 44, height: 44, flex: '0 0 auto' }} />
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>Interview Millionaire</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' }, letterSpacing: '.08em' }}>TECH INTERVIEW PRACTICE</Typography>
            </Box>
          </Stack>

          <Stack direction="row" sx={{ alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75 }} aria-label={`${badgeCount} badges earned`}>
              <EmojiEventsRoundedIcon fontSize="small" color="secondary" />
              <Typography variant="body2" sx={{ fontWeight: 700 }}>{badgeCount}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>badges</Typography>
            </Stack>
            <Box aria-hidden="true" sx={{ width: '1px', height: 32, bgcolor: 'rgba(196, 181, 253, .2)' }} />
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1, minWidth: 0 }}>
              <Avatar sx={{ width: 36, height: 36, bgcolor: 'rgba(167, 139, 250, .24)', color: '#e9ddff', fontSize: 14, fontWeight: 700 }}>
                {displayName.charAt(0).toUpperCase()}
              </Avatar>
              <Box sx={{ minWidth: 0, maxWidth: { xs: 92, sm: 180 } }}>
                <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>{displayName}</Typography>
              </Box>
            </Stack>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}
