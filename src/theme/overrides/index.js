import Button from "./Button"
import Card from "./Card"
import CssBaseline from "./CssBaseline"
import Dialog from "./Dialog"
import Link from "./Link"
import Paper from "./Paper"
import Typography from "./Typography"

// ----------------------------------------------------------------------

export default function ComponentsOverrides(theme) {
  return Object.assign(
    Card(theme),
    Link(theme),
    Paper(theme),
    Button(theme),
    Dialog(theme),
    Typography(theme),
    CssBaseline(theme)
  )
}
