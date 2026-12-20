declare module 'plotly.js-dist-min' {
  import type * as Plotly from 'plotly.js';
  export default Plotly;
  export const react: typeof Plotly.react;
  export const purge: typeof Plotly.purge;
}
