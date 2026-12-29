import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
  body {
    background: ${(props) => props.theme.background};
    color: ${(props) => props.theme.text};
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }

  button {
    font-family: inherit;
  }
`;

export default GlobalStyles;

