import { Button, Box, Typography, Tooltip } from "@mui/material";
import { useDemoMode, useDemoAccount } from "@/contexts/DemoWalletContext";

export default function DemoModeToggle() {
  const { demoMode, toggleDemoMode, demoAddress } = useDemoMode();
  const { isConnected } = useDemoAccount();

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {demoMode && (
        <Box
          sx={{
            backgroundColor: 'rgba(255, 193, 7, 0.1)',
            border: '1px solid #ffc107',
            borderRadius: '8px',
            px: 1.5,
            py: 0.5,
            display: 'flex',
            alignItems: 'center',
            gap: 0.5
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: '#ffc107',
              fontWeight: 600,
              fontSize: '0.75rem'
            }}
          >
            DEMO MODE
          </Typography>
        </Box>
      )}

      <Tooltip title={demoMode ? "Exit demo mode and use real wallet" : "Enable demo mode to test without connecting wallet"}>
        <Button
          onClick={toggleDemoMode}
          variant="outlined"
          size="small"
          sx={{
            borderColor: demoMode ? '#ffc107' : '#666',
            color: demoMode ? '#ffc107' : '#666',
            '&:hover': {
              borderColor: demoMode ? '#ffb300' : '#999',
              backgroundColor: demoMode ? 'rgba(255, 193, 7, 0.05)' : 'rgba(0,0,0,0.05)',
            },
            textTransform: 'none',
            fontWeight: 600,
            fontSize: '0.8rem',
            px: 2,
            py: 0.5,
            minWidth: 'auto'
          }}
        >
          {demoMode ? 'Exit Demo' : 'Demo Mode'}
        </Button>
      </Tooltip>
    </Box>
  );
}
