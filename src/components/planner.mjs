import { corner } from './ui.mjs';

// 53 ft trailer floor from above: 13 rows of 2 pallets, loaded from the nose.
const W = 56, H = 62;
const plan = () => {
  const cells = Array.from({ length: 26 }, (_, i) => {
    const x = 14 + (12 - Math.floor(i / 2)) * (W + 5), y = 14 + (i % 2) * (H + 5);
    return `<g data-cell class="cell" style="--i:${i}"><rect class="cell-slot" x="${x}" y="${y}" width="${W}" height="${H}"/><rect class="cell-load" x="${x}" y="${y}" width="${W}" height="${H}"/></g>`;
  }).join('');
  return `<svg class="plan" viewBox="0 0 816 157" aria-hidden="true" focusable="false"><path class="plan-wall" d="M2 2H814V155H2"/><path class="plan-doors" d="M2 2V155"/>${cells}</svg>`;
};

/** Pallet slider over a trailer floor plan. Behaviour in scripts/planner.js. */
export const planner = () => `
<div class="planner" data-planner>
  <div class="plan-panel on-black">
    <p class="plan-ends" aria-hidden="true"><span>Doors</span><span>53 ft</span><span>Nose</span></p>
    ${plan()}
  </div>
  <div class="planner-controls">
    <div class="planner-range">
      <label for="pallets">Standard pallets, floor loaded</label>
      <output for="pallets" data-out="count">4 pallets</output>
      <input id="pallets" type="range" min="1" max="26" value="4">
      <p class="planner-scale" aria-hidden="true"><span>1</span><span>26</span></p>
    </div>
    <div class="planner-advice" aria-live="polite">
      <p class="advice-title" data-out="title">Less than truckload</p>
      <p data-out="text">Your pallets share the trailer with other freight, so you pay for the space you use.</p>
      <a class="btn btn-plate" href="/get-a-quote" data-quote><span>Quote this load</span>${corner}</a>
    </div>
  </div>
  <p class="aside">A general guide based on a 53 ft dry van with 26 floor positions. Heavy freight can fill a trailer by weight first.</p>
</div>`;
