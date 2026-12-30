import { initializeGraph } from './generate-graph.js';
import {fillMainContainerInnerHtml, FillMainContainerOptions} from "./fill-html-content.js";

export {initializeGraph} from './generate-graph.js';

export const initializeHtmlAndGraph = (cssSelector: string, options: FillMainContainerOptions): void => {
    fillMainContainerInnerHtml(cssSelector, options);
    initializeGraph();
};
