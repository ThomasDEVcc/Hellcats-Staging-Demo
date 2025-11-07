// @mui
import { Box, Stack } from "@mui/material";
// next
import PropTypes from "prop-types";
// components
import { HEADER } from "../../config";
//

// ----------------------------------------------------------------------

MainLayout.propTypes = {
  children: PropTypes.node.isRequired,
};

export default function MainLayout({ children }) {
  return (
    <Stack sx={{ minHeight: 1 }}>
      <Box
        sx={{
          mt: {
            xs: HEADER.MOBILE_HEIGHT + "px",
            md: HEADER.MAIN_DESKTOP_HEIGHT + "px",
          },
        }}
      >
        {children}
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      {/* <MainFooter /> */}
    </Stack>
  );
}

