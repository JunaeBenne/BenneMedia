/** SurveyJS theme, applied with model.applyTheme(). Values mirror the site tokens in base.css.
 *  Literal colours on purpose: SurveyJS writes these straight onto its root element. */
const MINT = "#2cf6c3";
const BG = "#12141a";
const TEXT = "#f5f7fa";
const TEXT_2 = "#a7afbf";
const LAVENDER_RGB = "183, 156, 255";
const SURFACE_RGB = "26, 29, 38";
const CLEAR = "rgba(0, 0, 0, 0)";

export const quizTheme = {
  themeName: "default",
  colorPalette: "dark",
  isPanelless: true,
  cssVariables: {
    "--sjs-general-backcolor": CLEAR,
    "--sjs-general-backcolor-dark": CLEAR,
    "--sjs-general-backcolor-dim": CLEAR,
    "--sjs-general-backcolor-dim-light": CLEAR,
    "--sjs-general-backcolor-dim-dark": CLEAR,
    "--sjs-general-forecolor": TEXT,
    "--sjs-general-forecolor-light": TEXT_2,
    "--sjs-general-dim-forecolor": TEXT,
    "--sjs-general-dim-forecolor-light": TEXT_2,
    "--sjs-primary-backcolor": MINT,
    "--sjs-primary-backcolor-dark": MINT,
    "--sjs-primary-backcolor-light": "rgba(44, 246, 195, 0.15)",
    "--sjs-primary-forecolor": BG,
    "--sjs-primary-forecolor-light": BG,
    "--sjs-secondary-backcolor": `rgb(${LAVENDER_RGB})`,
    "--sjs-secondary-backcolor-light": `rgba(${LAVENDER_RGB}, 0.15)`,
    "--sjs-secondary-backcolor-semi-light": `rgba(${LAVENDER_RGB}, 0.1)`,
    "--sjs-secondary-forecolor": BG,
    "--sjs-secondary-forecolor-light": BG,
    "--sjs-editor-background": `rgba(${SURFACE_RGB}, 0.9)`,
    "--sjs-editorpanel-backcolor": `rgba(${SURFACE_RGB}, 0.9)`,
    "--sjs-editorpanel-hovercolor": `rgba(${LAVENDER_RGB}, 0.12)`,
    "--sjs-editorpanel-cornerRadius": "8px",
    "--sjs-questionpanel-backcolor": CLEAR,
    "--sjs-questionpanel-hovercolor": CLEAR,
    "--sjs-border-default": `rgba(${LAVENDER_RGB}, 0.3)`,
    "--sjs-border-light": `rgba(${LAVENDER_RGB}, 0.2)`,
    "--sjs-border-inside": `rgba(${LAVENDER_RGB}, 0.2)`,
    "--sjs-special-red": "#ff8a8a",
    "--sjs-special-red-light": "rgba(255, 138, 138, 0.15)",
    "--sjs-special-red-forecolor": BG,
    "--sjs-shadow-small": "0px 0px 0px 0px rgba(0, 0, 0, 0)",
    "--sjs-shadow-medium": "0px 0px 0px 0px rgba(0, 0, 0, 0)",
    "--sjs-shadow-large": "0px 0px 0px 0px rgba(0, 0, 0, 0)",
    "--sjs-shadow-inner": "0px 0px 0px 0px rgba(0, 0, 0, 0)",
    "--sjs-corner-radius": "8px",
    "--sjs-base-unit": "8px",
    "--sjs-font-family": "Montserrat, system-ui, sans-serif",
  },
};
