import React from 'react';

function Cup({small = false}: {small?: boolean}) {
  return <svg className={small ? 'coffee-time__icon' : 'coffee-time__cup'} viewBox="0 0 100 100" fill="none" aria-hidden="true">
    <path d="M42 8c12 12-13 18-5 30M60 16c10 10-11 15-5 23" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
    <path d="M77 51c24-9 25 29-9 31M77 59c13-7 15 13-5 16" stroke="currentColor" strokeWidth="3"/>
    <path d="M16 50c0 27 11 40 30 40s30-13 30-40Z" fill="#F9F9F7"/>
    {!small && <defs><clipPath id="coffee-time-cup-clip"><path d="M18 51c0 25 10 37 28 37s28-12 28-37Z"/></clipPath></defs>}
    {!small && <g clipPath="url(#coffee-time-cup-clip)"><rect data-coffee-liquid="" x="18" y="51" width="56" height="37" fill="currentColor" opacity=".7"/></g>}
    <path d="M16 50c0 27 11 40 30 40s30-13 30-40" stroke="currentColor" strokeWidth="3"/>
    <ellipse cx="46" cy="50" rx="30" ry="9" stroke="currentColor" strokeWidth="3"/>
    <path d="M14 95h72" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
}

export function CoffeeTimer() {
  return <aside id="coffee-time" className="coffee-time" aria-label="咖啡时间" hidden>
    <section id="coffee-time-panel" className="coffee-time__panel" aria-labelledby="coffee-time-title" hidden>
      <h2 id="coffee-time-title" className="sr-only">咖啡时间</h2>
      <div className="coffee-time__body">
        <button className="coffee-time__action" type="button" data-coffee-action="" aria-label="倒咖啡，开始计时" title="倒咖啡，开始计时">
          <Cup/>
          <span className="coffee-time__paused" data-coffee-paused="" aria-hidden="true" hidden><svg viewBox="0 0 12 12"><path d="M3 2v8M9 2v8" stroke="currentColor" strokeWidth="2"/></svg></span>
        </button>
        <button className="coffee-time__details" type="button" data-coffee-details="" title="收起咖啡时间"><output className="coffee-time__clock" data-coffee-clock="" aria-label="本节剩余时间" aria-live="off">22:00</output><span className="coffee-time__number" data-coffee-number="">第 1 杯</span><span className="sr-only">，点击收起咖啡时间</span></button>
      </div>
      <p className="coffee-time__status" data-coffee-status="" role="status" hidden/>
      <p className="coffee-time__storage" data-coffee-storage="" hidden>浏览器无法保存计时，刷新后将重置。</p>
    </section>
    <button className="coffee-time__toggle" type="button" data-coffee-toggle="" aria-label="展开咖啡时间" aria-expanded="false" aria-controls="coffee-time-panel"><Cup small/><span data-coffee-minutes="" aria-hidden="true">22′</span></button>
  </aside>;
}
