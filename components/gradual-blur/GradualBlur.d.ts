import type {CSSProperties,JSX,RefObject} from 'react';
// Types for the JavaScript GradualBlur component, taken from the React Bits props table.
export type GradualBlurProps={
 position?:'top'|'bottom'|'left'|'right';
 target?:'parent'|'page';
 height?:string|number;
 width?:string|number;
 strength?:number;
 layers?:number;
 curve?:'linear'|'bezier'|'ease-in'|'ease-out'|'ease-in-out';
 exponential?:boolean;
 opacity?:number;
 saturation?:number;
 tint?:string;
 autoHide?:boolean;
 container?:string|HTMLElement|RefObject<HTMLElement|null>;
 hoverIntensity?:number;
 duration?:number|string;
 easing?:string;
 zIndex?:number;
 className?:string;
 style?:CSSProperties;
};
declare function GradualBlur(props:GradualBlurProps):JSX.Element;
export default GradualBlur;
