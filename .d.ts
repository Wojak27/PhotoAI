import { AriaAttributes, DOMAttributes } from "react";
// Create a file named custom.d.ts with the following content:
declare module "*.svg" {
    const content: any;
    export default content;
}


declare module 'react' {
  interface HTMLAttributes<T> extends AriaAttributes, DOMAttributes<T> {
    fetchpriority?: 'high' | 'low' | 'auto';
  }
};
declare namespace JSX {
    interface IntrinsicElements {
        "klarna-placement": any;
    }
}
