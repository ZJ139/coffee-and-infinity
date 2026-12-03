import React from 'react';

function Cup({small = false}: {small?: boolean}) {
  const id = small ? 'coffee-icon' : 'coffee-cup';
  return <svg className={small ? 'coffee-time__icon' : 'coffee-time__cup'} viewBox="0 0 100 100" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}-glass`} x1="24" y1="60" x2="84" y2="72" gradientUnits="userSpaceOnUse"><stop stopColor="#b7ac9d"/><stop offset=".18" stopColor="#fffdf7"/><stop offset=".48" stopColor="#f1e9dc"/><stop offset=".8" stopColor="#e2d6c5"/><stop offset="1" stopColor="#aa9984"/></linearGradient>
      <linearGradient id={`${id}-liquid`} x1="32" y1="51" x2="67" y2="88" gradientUnits="userSpaceOnUse"><stop className="coffee-time__brew-light"/><stop offset="1" className="coffee-time__brew-dark"/></linearGradient>
      <linearGradient id={`${id}-reflection`} x1="26" y1="60" x2="82" y2="68" gradientUnits="userSpaceOnUse"><stop stopColor="#fffdf7" stopOpacity=".1"/><stop offset=".18" stopColor="#fffdf7" stopOpacity=".5"/><stop offset=".4" stopColor="#fffdf7" stopOpacity=".06"/><stop offset=".75" stopColor="#392416" stopOpacity=".05"/><stop offset="1" stopColor="#392416" stopOpacity=".26"/></linearGradient>
      <linearGradient id={`${id}-rim`} x1="48" y1="41" x2="57" y2="60" gradientUnits="userSpaceOnUse"><stop stopColor="#fffef9"/><stop offset=".52" stopColor="#c7b9a4"/><stop offset="1" stopColor="#fff9ed"/></linearGradient>
      <radialGradient id={`${id}-well`}><stop stopColor="#c8b9a4"/><stop offset="1" stopColor="#82705b"/></radialGradient>
      <radialGradient id={`${id}-shadow`}><stop stopColor="#3b291b" stopOpacity=".3"/><stop offset="1" stopColor="#3b291b" stopOpacity="0"/></radialGradient>
      <clipPath id={`${id}-clip`}><path d="M26 51c0 25 10 37 28 37s28-12 28-37Z"/></clipPath>
    </defs>
    <path d="M48 8c12 12-13 18-5 30M66 16c10 10-11 15-5 23" stroke="#b6a593" strokeWidth="2" strokeLinecap="round" opacity=".5"/>
    <ellipse cx="53" cy="94" rx="43" ry="6" fill={`url(#${id}-shadow)`}/>
    <ellipse cx="53" cy="91" rx="37" ry="5" fill={`url(#${id}-glass)`} stroke="#c1b4a1" strokeWidth=".8"/>
    <path d="M20 91c13 5 53 5 66-1" stroke="#fffdf7" strokeWidth="1.2" strokeLinecap="round"/>
    <ellipse cx="54" cy="90" rx="26" ry="4" fill={`url(#${id}-shadow)`}/>
    <path d="M25 54C1 43 0 80 32 81" stroke="#a59682" strokeWidth="9"/>
    <path d="M25 54C1 43 0 80 32 81" stroke={`url(#${id}-glass)`} strokeWidth="6"/>
    <path d="M22 54C9 49 6 63 14 71" stroke="#fffdf7" strokeWidth="1.8" strokeLinecap="round" opacity=".85"/>
    <path d="M24 50c0 27 11 40 30 40s30-13 30-40Z" fill={`url(#${id}-glass)`} stroke="#aa9984" strokeWidth="1.5"/>
    <g clipPath={`url(#${id}-clip)`}><rect {...(!small ? {'data-coffee-liquid': ''} : {})} x="26" y="51" width="56" height="37" fill={`url(#${id}-liquid)`}/></g>
    <path d="M26 51c0 25 10 37 28 37s28-12 28-37Z" fill={`url(#${id}-reflection)`}/>
    <path d="M37 85c9 5 24 5 33-1" stroke="#fff9ed" strokeWidth="1.4" strokeLinecap="round" opacity=".7"/>
    <ellipse cx="54" cy="50" rx="30" ry="9" fill={`url(#${id}-rim)`} stroke="#b4a48d" strokeWidth="1"/>
    <ellipse cx="54" cy="50" rx="26" ry="6" fill={`url(#${id}-well)`}/>
    <g {...(!small ? {'data-coffee-surface': ''} : {})}>
      <ellipse cx="54" cy="50" rx="26" ry="6" fill={`url(#${id}-liquid)`}/>
      <ellipse cx="54" cy="50" rx="24.5" ry="5" stroke="#e6c89f" strokeWidth=".8" opacity=".5"/>
      <path d="M34 49c7-3 18-4 28-2" stroke="#fff1d3" strokeWidth="1.4" strokeLinecap="round" opacity=".7"/>
    </g>
    <path d="M27 49c5-8 43-11 54 0" stroke="#fffef9" strokeWidth="1.6" strokeLinecap="round" opacity=".9"/>
    <path d="M30 63c1 8 3 13 6 16" stroke="#fffdf7" strokeWidth="2.6" strokeLinecap="round" opacity=".75"/>
    <path d="M78 63c-1 8-4 14-7 17" stroke="#fffdf7" strokeWidth="1.1" strokeLinecap="round" opacity=".4"/>
  </svg>;
}

export function CoffeeTimer() {
  return <aside id="coffee-time" className="coffee-time" aria-label="咖啡时间" data-coffee-kind="americano" hidden>
    <section id="coffee-time-panel" className="coffee-time__panel" aria-labelledby="coffee-time-title" hidden>
      <h2 id="coffee-time-title" className="sr-only">咖啡时间</h2>
      <div className="coffee-time__body">
        <button className="coffee-time__action" type="button" data-coffee-action="" aria-label="倒咖啡，开始计时" aria-description="拖动可移动；Alt 加方向键也可移动" title="倒咖啡，开始计时">
          <Cup/>
          <span className="coffee-time__paused" data-coffee-paused="" aria-hidden="true" hidden><svg viewBox="0 0 12 12"><path d="M3 2v8M9 2v8" stroke="currentColor" strokeWidth="2"/></svg></span>
        </button>
        <button className="coffee-time__kind" type="button" data-coffee-kind-button="" lang="en" title="切换咖啡" aria-label="Americano，点击切换咖啡">Americano</button>
        <button className="coffee-time__details" type="button" data-coffee-details="" title="收起"><output className="coffee-time__clock" data-coffee-clock="" aria-label="本节剩余时间" aria-live="off">22:00</output><span className="coffee-time__number" data-coffee-number="" aria-label="第 1 杯">1°</span><span className="sr-only">，点击收起咖啡时间</span></button>
      </div>
      <p className="coffee-time__status" data-coffee-status="" role="status" hidden/>
      <p className="coffee-time__storage" data-coffee-storage="" hidden>无法保存，刷新后重置。</p>
    </section>
    <button className="coffee-time__toggle" type="button" data-coffee-toggle="" aria-label="展开咖啡时间" aria-description="拖动可移动；Alt 加方向键也可移动" aria-expanded="false" aria-controls="coffee-time-panel"><Cup small/><span data-coffee-minutes="" aria-hidden="true">22′</span></button>
  </aside>;
}
