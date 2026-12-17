import type { Diagram } from './diagram.js'

/** Frame 7 of the mock-up: five shapes, a decision with Yes and No, a dashed loop. */
export const FLOW: Diagram = {
  version: 1,
  nodes: [
    { id: 'a', shape: 'rounded', x: 16, y: 150, w: 152, h: 72, text: 'Monthly data import', fill: 'paleTeal', size: 'm', border: 'thin' },
    { id: 'b', shape: 'rect', x: 208, y: 150, w: 152, h: 72, text: 'Data quality check', fill: 'paleTeal', size: 'm', border: 'thin' },
    { id: 'c', shape: 'diamond', x: 400, y: 126, w: 168, h: 120, text: 'Problems found?', fill: 'white', size: 'm', border: 'thin' },
    { id: 'd', shape: 'rounded', x: 624, y: 40, w: 176, h: 72, text: 'Follow up with districts', fill: 'midGreen', size: 'm', border: 'none' },
    { id: 'e', shape: 'rounded', x: 624, y: 260, w: 176, h: 72, text: 'Publish the results package', fill: 'logoGreen', size: 'm', border: 'none' },
  ],
  edges: [
    { id: 'e1', from: 'a', to: 'b' },
    { id: 'e2', from: 'b', to: 'c' },
    { id: 'e3', from: 'c', to: 'd', fromSide: 'top', toSide: 'left', label: 'Yes' },
    { id: 'e4', from: 'c', to: 'e', fromSide: 'bottom', toSide: 'left', label: 'No' },
    { id: 'e5', from: 'd', to: 'b', fromSide: 'top', toSide: 'top', dashed: true },
  ],
}
