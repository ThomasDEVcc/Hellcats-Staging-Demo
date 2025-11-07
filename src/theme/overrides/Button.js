// ----------------------------------------------------------------------

export default function Button(theme) {
  return {
    MuiButton: {
      styleOverrides: {
        root: {
          "&:hover": {
            boxShadow: "none",
          },
        },
        sizeLarge: {
          height: 50,
        },
        // contained
        containedInherit: {
          color: theme.palette.grey[800],
          boxShadow: "none",
          "&:hover": {
            backgroundColor: theme.palette.grey[400],
          },
        },
        containedPrimary: {
          boxShadow: "none",
        },
        containedSecondary: {
          boxShadow: "none",
        },
        containedInfo: {
          boxShadow: "none",
        },
        containedSuccess: {
          boxShadow: "none",
        },
        containedWarning: {
          boxShadow: "none",
        },
        containedError: {
          boxShadow: "none",
        },
        // outlined
        outlinedInherit: {
          border: `1.5px solid ${theme.palette.grey[500_32]}`,
          "&:hover": {
            borderWidth: `1.5px`,
            backgroundColor: theme.palette.action.hover,
          },
        },
        outlinedPrimary: {
          borderWidth: `1.5px`,
          "&:hover": {
            borderWidth: `1.5px`,
          },
        },
        textInherit: {
          "&:hover": {
            backgroundColor: theme.palette.action.hover,
          },
        },
      },
    },
  }
}
