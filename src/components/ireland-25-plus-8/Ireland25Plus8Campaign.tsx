import { ireland25Plus8Schools, ireland25Plus8Tiers, ireland25Plus8Video } from "@/content/ireland-25-plus-8-copy";
import { Ireland25Plus8Interactions } from "./Ireland25Plus8Interactions";
import { Ireland25Plus8Cta } from "./Ireland25Plus8Cta";
import { Ireland25Plus8Faq } from "./Ireland25Plus8Faq";
import "./fonts.css";

// Round 10 (2026-12-19) editable React campaign preserving shared shell,
// approved paid booking URL, YouTube highlights, Notion school links, and local assets.
export function Ireland25Plus8Campaign() {
  return (
    <Ireland25Plus8Interactions>
    <nav className="l-jr" aria-label="閱讀旅程" data-show="false" data-flash="false">
      <ol style={{"listStyle":"none","margin":"0px","padding":"0px","display":"flex","flexDirection":"column","gap":"14px","position":"relative"}}>
        <li aria-hidden="true" style={{"position":"absolute","left":"21px","top":"22px","bottom":"22px","width":"2px","background":"rgb(207, 224, 211)"}}></li>
        <li aria-hidden="true" style={{"position":"absolute","left":"21px","top":"22px","width":"2px","height":"calc(0% - 0px)","background":"rgb(0, 82, 48)","transition":"height 250ms"}}></li>
        <li style={{"position":"relative"}}><a className="l-jr-a" href="#system" data-jump="system" data-state="todo" aria-current="false" aria-label="01 認識 25+8"><span className="l-jr-dot">01</span><span className="l-jr-lb" aria-hidden="true">認識 25+8</span></a></li>
        <li style={{"position":"relative"}}><a className="l-jr-a" href="#budget" data-jump="budget" data-state="todo" aria-current="false" aria-label="02 探索預算與生活"><span className="l-jr-dot">02</span><span className="l-jr-lb" aria-hidden="true">探索預算與生活</span></a></li>
        <li style={{"position":"relative"}}><a className="l-jr-a" href="#choose" data-jump="choose" data-state="todo" aria-current="false" aria-label="03 挑選適合的學校"><span className="l-jr-dot">03</span><span className="l-jr-lb" aria-hidden="true">挑選適合的學校</span></a></li>
        <li style={{"position":"relative"}}><a className="l-jr-a" href="#why-lilai" data-jump="why-lilai" data-state="todo" aria-current="false" aria-label="04 準備你的出發"><span className="l-jr-dot">04</span><span className="l-jr-lb" aria-hidden="true">準備你的出發</span></a></li>
      </ol>
    </nav>
      <main>
      <section id="top" className="l-sec" style={{"padding":"56px 0px 48px","borderBottom":"1px solid rgb(207, 224, 211)"}}>
        <div style={{"width":"min(1160px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"40px"}}>
          <nav aria-label="麵包屑" style={{"fontSize":"13px","lineHeight":"1.6","color":"rgb(95, 103, 95)"}}><a href="https://lilaiireland.com/" style={{"color":"rgb(95, 103, 95)"}}>哩來愛爾蘭</a><span aria-hidden="true" style={{"margin":"0px 8px"}}>/</span><span aria-current="page" style={{"color":"rgb(11, 57, 39)"}}>愛爾蘭 25+8 打工遊學</span></nav>
          <div className="l-split" style={{"display":"grid","gridTemplateColumns":"minmax(0px, 1fr) minmax(0px, 1fr)","gap":"56px","alignItems":"center","marginTop":"-16px"}}>
            <div style={{"display":"flex","flexDirection":"column","gap":"20px"}}>
              <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(0, 82, 48)"}}>IRELAND WORK &amp; STUDY GUIDE</p>
              <h1 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(36px, 5vw, 60px)","fontWeight":"900","lineHeight":"1.16","letterSpacing":"-0.02em","color":"rgb(11, 57, 39)"}}><span style={{"display":"inline-block"}}>愛爾蘭 25+8</span> <span style={{"display":"inline-block"}}>是什麼？</span></h1>
              <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(20px, 2.2vw, 26px)","fontWeight":"700","lineHeight":"1.45","color":"rgb(0, 82, 48)","textWrap":"balance"}}>25 週學英文，開啟不一樣的愛爾蘭生活。</p>
              <p style={{"margin":"0px","maxWidth":"560px","fontSize":"17px","lineHeight":"1.75","color":"rgb(63, 70, 63)","textWrap":"pretty"}}>讀滿 25 週合格英文課程，就有機會取得最長約 8 個月的學生居留，並在規定內打工。</p>
              <div data-cta-zone="hero" style={{"display":"flex","flexWrap":"wrap","gap":"12px 16px","alignItems":"center","marginTop":"4px"}}><div data-cta-id="hero-assessment" style={{"display":"contents"}}>
  <div className="sc-host-x" style={{"display":"contents"}}><Ireland25Plus8Cta href="/consult" label="免費評估我的 25+8 出發計畫" /></div>
</div><div data-cta-id="hero-learn" style={{"display":"contents"}}>
  <div className="sc-host-x" style={{"display":"contents"}}><Ireland25Plus8Cta href="#system" variant="surface" label="先了解 25+8" /></div>
</div></div>
            </div>
            <div className="sc-host-x" style={{"display":"contents"}}>
              <figure style={{"margin":"0px","display":"flex","flexDirection":"column","gap":"var(--space-3)"}}>
                <div style={{"position":"relative","aspectRatio":"4 / 5","overflow":"hidden","border":"1px solid var(--border-hairline)","borderRadius":"var(--radius-card)","background":"var(--surface-accent-soft)","boxShadow":"var(--shadow-offset)"}}>
                  <img src="/assets/ireland-25-plus-8/photos/hero-dublin-pub-street.jpg" alt="都柏林 Temple Bar 街角的綠色愛爾蘭酒吧，門口有行人經過" style={{"width":"100%","height":"100%","objectFit":"cover","display":"block"}} width="1200" height="1500" decoding="async" loading="eager" fetchPriority="high" />
                </div>
              </figure>
            </div>
          </div>
          <nav aria-label="快速導覽" className="l-qn" style={{"display":"grid","gridTemplateColumns":"repeat(3, minmax(0px, 1fr))","gap":"12px"}}><a href="#system" data-cta-id="quicknav-system" className="scp0" style={{"display":"flex","alignItems":"center","justifyContent":"space-between","gap":"10px","minHeight":"68px","padding":"12px 20px","background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","textDecoration":"none","color":"rgb(11, 57, 39)","fontSize":"16.5px","fontWeight":"800","lineHeight":"1.35","transition":"border-color 200ms, transform 200ms"}}><span style={{"display":"flex","flexDirection":"column","gap":"2px"}}><span className="l-qn-n" style={{"fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","color":"rgb(213, 149, 0)"}}>01 制度</span><span>25+8 是什麼？</span></span><span className="l-qn-ar" aria-hidden="true" style={{"color":"rgb(0, 82, 48)"}}>→</span></a><a href="#budget" data-cta-id="quicknav-budget" className="scp0" style={{"display":"flex","alignItems":"center","justifyContent":"space-between","gap":"10px","minHeight":"68px","padding":"12px 20px","background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","textDecoration":"none","color":"rgb(11, 57, 39)","fontSize":"16.5px","fontWeight":"800","lineHeight":"1.35","transition":"border-color 200ms, transform 200ms"}}><span style={{"display":"flex","flexDirection":"column","gap":"2px"}}><span className="l-qn-n" style={{"fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","color":"rgb(213, 149, 0)"}}>02 費用</span><span>要準備多少錢？</span></span><span className="l-qn-ar" aria-hidden="true" style={{"color":"rgb(0, 82, 48)"}}>→</span></a><a href="#choose" data-cta-id="quicknav-choose" className="scp0" style={{"display":"flex","alignItems":"center","justifyContent":"space-between","gap":"10px","minHeight":"68px","padding":"12px 20px","background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","textDecoration":"none","color":"rgb(11, 57, 39)","fontSize":"16.5px","fontWeight":"800","lineHeight":"1.35","transition":"border-color 200ms, transform 200ms"}}><span style={{"display":"flex","flexDirection":"column","gap":"2px"}}><span className="l-qn-n" style={{"fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","color":"rgb(213, 149, 0)"}}>03 選校</span><span>如何選學校？</span></span><span className="l-qn-ar" aria-hidden="true" style={{"color":"rgb(0, 82, 48)"}}>→</span></a></nav>
          <div className="l-stats" style={{"display":"grid","gridTemplateColumns":"repeat(3, minmax(0px, 1fr))","borderTop":"1px solid rgb(207, 224, 211)","paddingTop":"20px","marginTop":"-8px"}}>
            <div style={{"padding":"0px 20px 0px 0px","display":"flex","flexDirection":"column","gap":"2px"}}>
              <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"26px","fontWeight":"900","color":"rgb(11, 57, 39)","lineHeight":"1.2"}}>400+</p>
              <p style={{"margin":"0px","fontSize":"14px","color":"rgb(95, 103, 95)"}}>位學弟妹的陪伴經驗</p>
            </div>
            <div style={{"padding":"0px 20px","borderLeft":"1px solid rgb(207, 224, 211)","display":"flex","flexDirection":"column","gap":"2px"}}>
              <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"26px","fontWeight":"900","color":"rgb(11, 57, 39)","lineHeight":"1.2"}}>20+</p>
              <p style={{"margin":"0px","fontSize":"14px","color":"rgb(95, 103, 95)"}}>間精選合作語校</p>
            </div>
            <div style={{"padding":"0px 20px","borderLeft":"1px solid rgb(207, 224, 211)","display":"flex","flexDirection":"column","gap":"2px"}}>
              <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"26px","fontWeight":"900","color":"rgb(11, 57, 39)","lineHeight":"1.2"}}>4.8 / 5</p>
              <p style={{"margin":"0px","fontSize":"14px","color":"rgb(95, 103, 95)"}}>說明會滿意度（以上）</p>
            </div>
          </div>
        </div>
      </section>
      <section id="system" className="l-sec" style={{"background":"rgb(255, 255, 246)","borderBottom":"1px solid rgb(207, 224, 211)","padding":"96px 0px"}}>
        <div style={{"width":"min(1160px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"36px"}}>
          <header style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
            <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(0, 82, 48)"}}>HOW 25+8 WORKS</p>
            <h2 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(27px, 3.4vw, 42px)","fontWeight":"900","lineHeight":"1.3","letterSpacing":"-0.012em","color":"rgb(11, 57, 39)","textWrap":"balance"}}>25+8 到底是什麼？一次看懂愛爾蘭打工遊學制度。</h2>
            <p style={{"margin":"0px","maxWidth":"680px","fontSize":"17px","lineHeight":"1.75","color":"rgb(63, 70, 63)","textWrap":"pretty"}}>大家常說的 25+8，其實是「25 週英文課程＋最長約 8 個月學生居留」的簡稱。點選下方三個階段看細節。</p>
          </header>
          <div style={{"display":"flex","flexDirection":"column","gap":"0px"}}>
            <div role="tablist" aria-label="25+8 的三個階段" className="l-tl" style={{"display":"grid","gridTemplateColumns":"minmax(0px, 2.4fr) minmax(0px, 1fr) minmax(0px, 1.3fr)","gap":"6px"}}>
              <button type="button" role="tab" id="tl-tab-0" aria-controls="tl-panel-0" aria-selected="true" className="l-tab" tabIndex={0} style={{"font":"inherit","textAlign":"left","cursor":"pointer","minHeight":"44px","padding":"16px 18px","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px 4px 0px 0px","background":"rgb(250, 248, 239)","color":"rgb(11, 57, 39)","display":"flex","flexDirection":"column","gap":"10px","transition":"background 200ms"}}><span aria-hidden="true" style={{"display":"block","height":"10px","background":"rgb(0, 82, 48)"}}></span><span className="l-tab-ey" style={{"fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","color":"rgb(0, 82, 48)"}}>25 WEEKS</span><span className="l-tab-t" style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"20px","fontWeight":"900","lineHeight":"1.35"}}>25 週英文課程</span><span className="l-tab-sub" style={{"fontSize":"14px","color":"rgb(95, 103, 95)"}}>每週至少 15 小時</span></button>
              <button type="button" role="tab" id="tl-tab-1" aria-controls="tl-panel-1" aria-selected="false" className="l-tab" tabIndex={-1} style={{"font":"inherit","textAlign":"left","cursor":"pointer","minHeight":"44px","padding":"16px 18px","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px 4px 0px 0px","background":"rgb(250, 248, 239)","color":"rgb(11, 57, 39)","display":"flex","flexDirection":"column","gap":"10px","transition":"background 200ms"}}><span aria-hidden="true" style={{"display":"block","height":"10px","background":"rgb(255, 190, 18)"}}></span><span className="l-tab-ey" style={{"fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","color":"rgb(138, 90, 0)"}}>HOLIDAY</span><span className="l-tab-t" style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"20px","fontWeight":"900","lineHeight":"1.35"}}>假期與生活</span><span className="l-tab-sub" style={{"fontSize":"14px","color":"rgb(95, 103, 95)"}}>依學校課程安排</span></button>
              <button type="button" role="tab" id="tl-tab-2" aria-controls="tl-panel-2" aria-selected="false" className="l-tab" tabIndex={-1} style={{"font":"inherit","textAlign":"left","cursor":"pointer","minHeight":"44px","padding":"16px 18px","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px 4px 0px 0px","background":"rgb(250, 248, 239)","color":"rgb(11, 57, 39)","display":"flex","flexDirection":"column","gap":"10px","transition":"background 200ms"}}><span aria-hidden="true" style={{"display":"block","height":"10px","border":"2px dashed rgb(169, 198, 177)","boxSizing":"border-box"}}></span><span className="l-tab-ey" style={{"fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","color":"rgb(0, 82, 48)"}}>RENEWAL</span><span className="l-tab-t" style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"20px","fontWeight":"900","lineHeight":"1.35"}}>續簽可能性</span><span className="l-tab-sub" style={{"fontSize":"14px","color":"rgb(95, 103, 95)"}}>最多三期、約兩年</span></button>
            </div>
            <div role="tabpanel" id="tl-panel-0" aria-labelledby="tl-tab-0" style={{"borderWidth":"0px 1px 1px","borderStyle":"none solid solid","borderColor":"currentcolor rgb(207, 224, 211) rgb(207, 224, 211)","borderImage":"none","background":"rgb(250, 248, 239)","padding":"clamp(20px, 3vw, 32px)"}}>
              <div className="l-split" style={{"display":"grid","gridTemplateColumns":"minmax(0px, 1fr) minmax(0px, 1fr)","gap":"16px 40px"}}>
                <p style={{"margin":"0px","fontSize":"16.5px","lineHeight":"1.75","color":"rgb(26, 26, 26)"}}>課程是 25+8 的核心，也是取得學生居留的前提。主要目的是學習英文。</p>
                <ul style={{"margin":"0px","paddingLeft":"18px","display":"flex","flexDirection":"column","gap":"6px","fontSize":"15.5px","lineHeight":"1.7"}}>
                  <li>至少 25 週、每週至少 15 小時的合格英文課程</li>
                  <li>出席率至少 85%</li>
                  <li>須完成符合規定的期末考試</li>
                  <li>課程須在當期官方合格名單內（TrustEd Ireland 正逐步取代 ILEP）</li>
                </ul>
              </div>
            </div>
            <div role="tabpanel" id="tl-panel-1" aria-labelledby="tl-tab-1" hidden style={{"borderWidth":"0px 1px 1px","borderStyle":"none solid solid","borderColor":"currentcolor rgb(207, 224, 211) rgb(207, 224, 211)","borderImage":"none","background":"rgb(250, 248, 239)","padding":"clamp(20px, 3vw, 32px)"}}>
              <div className="l-split" style={{"display":"grid","gridTemplateColumns":"minmax(0px, 1fr) minmax(0px, 1fr)","gap":"16px 40px"}}>
                <p style={{"margin":"0px","fontSize":"16.5px","lineHeight":"1.75","color":"rgb(26, 26, 26)"}}>「8」常用來指搭配課程的假期安排。實際假期日期與居留效期，以學校及官方規定為準。</p>
                <ul style={{"margin":"0px","paddingLeft":"18px","display":"flex","flexDirection":"column","gap":"6px","fontSize":"15.5px","lineHeight":"1.7"}}>
                  <li>可以利用休假探索愛爾蘭或歐洲</li>
                  <li>工時依官方指定期間判斷，不是依你的假期</li>
                  <li>每週 40 小時只適用 6–9 月，及 12 月 15 日至 1 月 15 日</li>
                </ul>
              </div>
            </div>
            <div role="tabpanel" id="tl-panel-2" aria-labelledby="tl-tab-2" hidden style={{"borderWidth":"0px 1px 1px","borderStyle":"none solid solid","borderColor":"currentcolor rgb(207, 224, 211) rgb(207, 224, 211)","borderImage":"none","background":"rgb(250, 248, 239)","padding":"clamp(20px, 3vw, 32px)"}}>
              <div className="l-split" style={{"display":"grid","gridTemplateColumns":"minmax(0px, 1fr) minmax(0px, 1fr)","gap":"16px 40px"}}>
                <p style={{"margin":"0px","fontSize":"16.5px","lineHeight":"1.75","color":"rgb(26, 26, 26)"}}>符合條件可申請延長，每一次都需要重新審核，無法保證通過。</p>
                <ul style={{"margin":"0px","paddingLeft":"18px","display":"flex","flexDirection":"column","gap":"6px","fontSize":"15.5px","lineHeight":"1.7"}}>
                  <li>合格語言課程最多三期</li>
                  <li>學生居留累計最長約兩年</li>
                  <li>需符合出席率、考試、財力與合格課程等條件</li>
                </ul>
              </div>
            </div>
          </div>
          <p style={{"margin":"0px","fontSize":"13.5px","lineHeight":"1.7","color":"rgb(95, 103, 95)"}}>
            居留許可與續簽由愛爾蘭移民局審核核發。資料整理日期：2026 年 11 月 16 日｜來源：
            <a href="https://www.irishimmigration.ie/" target="_blank" rel="noopener noreferrer">Irish Immigration Service</a>
            、
            <a href="https://www.qqi.ie/" target="_blank" rel="noopener noreferrer">QQI</a>
            ，以官方最新公告為準。
          </p>
        </div>
      </section>
      <section id="budget" className="l-sec" style={{"borderBottom":"1px solid rgb(207, 224, 211)","padding":"96px 0px"}}>
        <div style={{"width":"min(1160px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"40px"}}>
          <header style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
            <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(0, 82, 48)"}}>COST &amp; BUDGET</p>
            <h2 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(27px, 3.4vw, 42px)","fontWeight":"900","lineHeight":"1.3","letterSpacing":"-0.012em","color":"rgb(11, 57, 39)"}}>愛爾蘭 25+8 要準備多少錢？</h2>
            <p style={{"margin":"0px","maxWidth":"680px","fontSize":"17px","lineHeight":"1.75","color":"rgb(63, 70, 63)","textWrap":"pretty"}}>學費會因城市、上課時段和方案而不同。我們依各校 25+8 標準方案的成本，把合作語校分成三個預算級距。</p>
          </header>
          <div className="l-3" style={{"display":"grid","gridTemplateColumns":"repeat(3, minmax(0px, 1fr))","gap":"20px","alignItems":"stretch"}}>
            {ireland25Plus8Tiers.map(tier => {
              const school = ireland25Plus8Schools.find(item => item.id === tier.schoolId)!;
              return (
                <article key={tier.schoolId} style={{ background: "rgb(255, 255, 246)", borderWidth: "4px 1px 1px", borderStyle: "solid", borderColor: "rgb(0, 82, 48) rgb(207, 224, 211) rgb(207, 224, 211)", borderImage: "none", borderRadius: "4px", padding: "26px", display: "flex", flexDirection: "column", gap: "12px" }}>
                  <p style={{ margin: "0px", display: "flex", alignItems: "baseline", gap: "10px" }}>
                    <span style={{ fontSize: "22px", fontWeight: "900", color: "rgb(0, 82, 48)", letterSpacing: "0.04em" }}>{tier.symbol}</span>
                    <span style={{ fontSize: "14px", fontWeight: "800", color: "rgb(63, 70, 63)" }}>{tier.label}</span>
                  </p>
                  <h3 style={{ margin: "0px", fontFamily: '"Ireland25 Noto Serif TC", "Noto Serif TC", serif', fontSize: "26px", fontWeight: "900", lineHeight: "1.3", color: "rgb(11, 57, 39)" }}>{tier.price}</h3>
                  <p style={{ margin: "0px", fontSize: "15px", lineHeight: "1.7", color: "rgb(63, 70, 63)" }}>{tier.description}</p>
                  <div style={{ margin: "auto 0px 0px", paddingTop: "14px", borderTop: "1px solid rgb(207, 224, 211)", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 10px" }}>
                    <span style={{ fontSize: "13.5px", color: "rgb(95, 103, 95)" }}>代表語校</span>
                    <a className="l-chip l-chip-sm" href={`#${tier.schoolId}`} data-jump={tier.schoolId} data-flash="1" data-cta-id={`tier-${tier.schoolId.replace(/^school-/, "")}`}>
                      {school.name}
                      <span className="l-ar l-ar-d" aria-hidden="true">↓</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="sc-host-x" style={{"display":"contents"}}>
            <div style={{"display":"flex","gap":"var(--space-3)","padding":"14px 16px","background":"var(--surface-warm-soft)","border":"1px solid rgb(240, 214, 138)","borderRadius":"var(--radius-control)"}}>
              <span style={{"color":"rgb(107, 74, 0)","flex":"0 0 auto","marginTop":"2px"}}><span role="presentation" aria-hidden="true" data-lucide="info" style={{"display":"inline-block","width":"18px","height":"18px","flex":"0 0 auto","background":"currentcolor","maskImage":"url(\"/assets/ireland-25-plus-8/icons/info.svg\")","maskRepeat":"no-repeat","maskPosition":"center center","maskSize":"contain"}}></span></span>
              <div style={{"display":"flex","flexDirection":"column","gap":"4px"}}>
                <p style={{"fontFamily":"var(--font-body)","fontSize":"var(--fs-body)","fontWeight":"var(--fw-bold)","color":"rgb(107, 74, 0)","margin":"0px"}}>以上單純按價格區間分類，每個級距都是哩來篩選過的優質語校</p>
                <div style={{"fontFamily":"var(--font-body)","fontSize":"var(--fs-small)","lineHeight":"1.7","color":"var(--text-body)"}}>比較成本含學費與報名、教材、保險、考試等必要費用，不含限時優惠與抵達後生活費。實際費用以學校當期方案與正式報價為準。</div>
              </div>
            </div>
          </div>
          <div className="l-split" style={{"display":"grid","gridTemplateColumns":"minmax(0px, 1.2fr) minmax(0px, 0.8fr)","gap":"48px","alignItems":"start"}}>
            <details className="l-fold l-fold-bar" data-fold="budget-other-costs">
              <summary>
                <div style={{"display":"flex","alignItems":"center","gap":"14px","minWidth":"0px"}}>
                  <span className="l-ico" aria-hidden="true"><span className="l-i l-i-md" data-icon="wallet" aria-hidden="true"></span></span>
                  <div style={{"display":"flex","flexDirection":"column","gap":"3px","minWidth":"0px"}}>
                    <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"21px","fontWeight":"900","lineHeight":"1.35","color":"rgb(11, 57, 39)"}}>除了學費，還要準備這些</h3>
                    <span style={{"fontSize":"13.5px","lineHeight":"1.5","color":"rgb(95, 103, 95)"}}>機票、住宿、交通通訊、居留註冊、初期安頓⋯⋯</span>
                  </div>
                </div>
                <span className="l-more"><span className="l-closed">看 6 項費用</span><span className="l-opened">收起</span><span className="l-chev" style={{"display":"flex"}}><span className="l-i l-i-md" data-icon="chevron-down" aria-hidden="true"></span></span></span>
              </summary>
              <ul className="l-2" style={{"listStyle":"none","margin":"0px","padding":"6px 18px 4px","display":"grid","gridTemplateColumns":"repeat(2, minmax(0px, 1fr))","gap":"0px 28px"}}>
                <li style={{"display":"grid","gridTemplateColumns":"40px minmax(0px, 1fr)","gap":"14px","alignItems":"start","padding":"14px 0px","borderTop":"1px solid rgb(207, 224, 211)"}}>
                  <span style={{"width":"40px","height":"40px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="graduation-cap" aria-hidden="true"></span></span>
                  <div style={{"display":"flex","flexDirection":"column","gap":"2px"}}>
                    <p style={{"margin":"0px","fontSize":"15.5px","fontWeight":"800","color":"rgb(11, 57, 39)"}}>語校課程與必要費用</p>
                    <p style={{"margin":"0px","fontSize":"14px","lineHeight":"1.6","color":"rgb(95, 103, 95)"}}>參考上方三個級距</p>
                  </div>
                </li>
                <li style={{"display":"grid","gridTemplateColumns":"40px minmax(0px, 1fr)","gap":"14px","alignItems":"start","padding":"14px 0px","borderTop":"1px solid rgb(207, 224, 211)"}}>
                  <span style={{"width":"40px","height":"40px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="plane-takeoff" aria-hidden="true"></span></span>
                  <div style={{"display":"flex","flexDirection":"column","gap":"2px"}}>
                    <p style={{"margin":"0px","fontSize":"15.5px","fontWeight":"800","color":"rgb(11, 57, 39)"}}>機票</p>
                    <p style={{"margin":"0px","fontSize":"14px","lineHeight":"1.6","color":"rgb(95, 103, 95)"}}>依季節、航線與購票時間</p>
                  </div>
                </li>
                <li style={{"display":"grid","gridTemplateColumns":"40px minmax(0px, 1fr)","gap":"14px","alignItems":"start","padding":"14px 0px","borderTop":"1px solid rgb(207, 224, 211)"}}>
                  <span style={{"width":"40px","height":"40px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="house" aria-hidden="true"></span></span>
                  <div style={{"display":"flex","flexDirection":"column","gap":"2px"}}>
                    <p style={{"margin":"0px","fontSize":"15.5px","fontWeight":"800","color":"rgb(11, 57, 39)"}}>住宿與日常生活費</p>
                    <p style={{"margin":"0px","fontSize":"14px","lineHeight":"1.6","color":"rgb(95, 103, 95)"}}>城市與住宿類型影響最大</p>
                  </div>
                </li>
                <li style={{"display":"grid","gridTemplateColumns":"40px minmax(0px, 1fr)","gap":"14px","alignItems":"start","padding":"14px 0px","borderTop":"1px solid rgb(207, 224, 211)"}}>
                  <span style={{"width":"40px","height":"40px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="bus" aria-hidden="true"></span></span>
                  <div style={{"display":"flex","flexDirection":"column","gap":"2px"}}>
                    <p style={{"margin":"0px","fontSize":"15.5px","fontWeight":"800","color":"rgb(11, 57, 39)"}}>交通與通訊</p>
                    <p style={{"margin":"0px","fontSize":"14px","lineHeight":"1.6","color":"rgb(95, 103, 95)"}}>通勤、手機門號與網路</p>
                  </div>
                </li>
                <li style={{"display":"grid","gridTemplateColumns":"40px minmax(0px, 1fr)","gap":"14px","alignItems":"start","padding":"14px 0px","borderTop":"1px solid rgb(207, 224, 211)"}}>
                  <span style={{"width":"40px","height":"40px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="id-card" aria-hidden="true"></span></span>
                  <div style={{"display":"flex","flexDirection":"column","gap":"2px"}}>
                    <p style={{"margin":"0px","fontSize":"15.5px","fontWeight":"800","color":"rgb(11, 57, 39)"}}>居留註冊相關費用</p>
                    <p style={{"margin":"0px","fontSize":"14px","lineHeight":"1.6","color":"rgb(95, 103, 95)"}}>IRP 官方費用，依當期公告</p>
                  </div>
                </li>
                <li style={{"display":"grid","gridTemplateColumns":"40px minmax(0px, 1fr)","gap":"14px","alignItems":"start","padding":"14px 0px","borderTop":"1px solid rgb(207, 224, 211)"}}>
                  <span style={{"width":"40px","height":"40px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="wallet" aria-hidden="true"></span></span>
                  <div style={{"display":"flex","flexDirection":"column","gap":"2px"}}>
                    <p style={{"margin":"0px","fontSize":"15.5px","fontWeight":"800","color":"rgb(11, 57, 39)"}}>初期安頓費用</p>
                    <p style={{"margin":"0px","fontSize":"14px","lineHeight":"1.6","color":"rgb(95, 103, 95)"}}>租屋押金、生活用品等</p>
                  </div>
                </li>
              </ul>
            </details>
            <aside style={{"background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","boxShadow":"rgba(0, 82, 48, 0.08) 14px 14px 0px","padding":"28px","display":"flex","flexDirection":"column","gap":"14px"}}>
              <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","color":"rgb(0, 82, 48)"}}>財力證明</p>
              <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"44px","fontWeight":"900","lineHeight":"1","color":"rgb(11, 57, 39)"}}>€6,665</p>
              <p style={{"margin":"0px","fontSize":"15px","lineHeight":"1.7"}}>非簽證需求國籍、就讀 8 個月課程的學生，需具備可直接支配的資金。</p>
              <p style={{"margin":"0px","background":"rgb(234, 244, 236)","borderRadius":"11px","padding":"12px 14px","fontSize":"15px","lineHeight":"1.65","fontWeight":"700","color":"rgb(11, 57, 39)"}}>這筆錢留在你自己的帳戶裡當生活費使用，無須繳給政府，也不用和日常開銷重複計算。</p>
              <p style={{"margin":"0px","fontSize":"13px","lineHeight":"1.6","color":"rgb(95, 103, 95)"}}>資料整理日期：2026-11-16｜<a href="https://www.irishimmigration.ie/coming-to-study-in-ireland/what-are-my-study-options/a-fee-paying-private-primary-or-secondary-school/information-on-student-finances/" target="_blank" rel="noopener noreferrer">官方財力規定</a></p>
            </aside>
          </div>
          <div style={{"display":"flex","flexWrap":"wrap","gap":"12px 16px","alignItems":"center"}}>
            <div data-cta-id="budget-assessment" style={{"display":"contents"}}>
              <div className="sc-host-x" style={{"display":"contents"}}><Ireland25Plus8Cta href="/consult" label="看看我的預算適合哪些學校" /></div>
            </div>
            <p style={{"margin":"0px","fontSize":"14px","color":"rgb(95, 103, 95)"}}>免費出發評估，不需要先付款。</p>
          </div>
        </div>
      </section>
      <section id="webinar" className="l-sec" style={{"borderBottom":"1px solid rgb(207, 224, 211)","padding":"96px 0px"}}>
        <div style={{"width":"min(1080px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"36px"}}>
          <div id="hv-block" style={{ display: "flex", flexDirection: "column", gap: "36px" }}>
            <header style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <p style={{ margin: "0", fontSize: "12px", fontWeight: "900", letterSpacing: ".09em", textTransform: "uppercase", color: "#005230" }}>25+8 WEBINAR HIGHLIGHTS</p>
              <h2 style={{ margin: "0", fontFamily: '"Ireland25 Noto Serif TC", "Noto Serif TC", serif', fontSize: "clamp(27px,3.4vw,42px)", fontWeight: "900", lineHeight: "1.3", letterSpacing: "-.012em", color: "#0b3927", textWrap: "balance" }}>先花幾分鐘，認識你可能的愛爾蘭生活。</h2>
              <p style={{ margin: "0", maxWidth: "680px", fontSize: "17px", lineHeight: "1.75", color: "#3f463f", textWrap: "pretty" }}>從課程安排、打工規定到出發準備，跟著哩來學長姐快速了解 25+8 的重點。</p>
            </header>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="l-player" id="hv-player" style={{ position: "relative", aspectRatio: "16 / 9", background: "#0b3927", border: "1px solid #cfe0d3", borderRadius: "4px", overflow: "hidden", boxShadow: "14px 14px 0 rgba(0,82,48,.08)" }} />
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "6px 20px" }}>
                <h3 id="hv-title" style={{ margin: "0", fontFamily: '"Ireland25 Noto Serif TC", "Noto Serif TC", serif', fontSize: "20px", fontWeight: "900", lineHeight: "1.4", color: "#0b3927" }}>{ireland25Plus8Video.title}</h3>
                <p id="hv-meta" style={{ margin: "0", fontSize: "13.5px", lineHeight: "1.6", color: "#5f675f" }}>
                  公開免費觀看 · 點擊後才播放 · <a href={ireland25Plus8Video.watchUrl} target="_blank" rel="noopener noreferrer">在 YouTube 觀看</a>
                </p>
              </div>
              <details hidden id="hv-summary" style={{ background: "#fffff6", border: "1px solid #cfe0d3", borderRadius: "13px" }}>
                <summary style={{ listStyle: "none", cursor: "pointer", minHeight: "52px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "12px 18px", fontSize: "15px", fontWeight: "800", color: "#0b3927" }}>
                  影片文字摘要
                  <span className="l-chev" style={{ display: "flex", color: "#005230", transition: "transform 200ms ease" }}>
                    <span className="l-i" data-icon="chevron-down" aria-hidden="true" />
                  </span>
                </summary>
                <ul id="hv-summary-list" style={{ margin: "0", padding: "0 18px 18px 38px", display: "flex", flexDirection: "column", gap: "6px", fontSize: "15px", lineHeight: "1.7", color: "#3f463f" }} />
              </details>
            </div>
          </div>
          <div className="l-split" data-cta-zone="webinar" style={{"display":"grid","gridTemplateColumns":"minmax(0px, 1.15fr) minmax(0px, 0.85fr)","gap":"28px 48px","alignItems":"center","background":"rgb(255, 255, 246)","borderWidth":"4px 1px 1px","borderStyle":"solid","borderColor":"rgb(0, 82, 48) rgb(207, 224, 211) rgb(207, 224, 211)","borderImage":"none","borderRadius":"4px","padding":"clamp(22px, 4vw, 40px)"}}>
            <div style={{"display":"flex","flexDirection":"column","gap":"14px"}}>
              <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","color":"rgb(0, 82, 48)"}}>FULL REPLAY</p>
              <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(23px, 2.6vw, 28px)","fontWeight":"900","lineHeight":"1.35","color":"rgb(11, 57, 39)"}}>想看完整的 25+8 說明會？</h3>
              <div className="l-wrapbtn" data-cta-id="webinar-replay" style={{"display":"flex","marginTop":"4px"}}>
                <div className="sc-host-x" style={{"display":"contents"}}><Ireland25Plus8Cta href="/consult" label="填寫免費出發評估，索取完整重播" /></div>
              </div>
              <p style={{"margin":"0px","fontSize":"13.5px","lineHeight":"1.65","color":"rgb(95, 103, 95)"}}>完整重播不會公開在本頁，由哩來確認後開通。想跳過重播、直接討論，可以選擇<a href="#consult" data-cta-id="webinar-paid-link">付費快速諮詢</a>。</p>
            </div>
            <div style={{"display":"flex","flexDirection":"column","gap":"14px","borderLeft":"1px solid rgb(207, 224, 211)","paddingLeft":"clamp(16px, 2.4vw, 28px)"}}>
              <ol aria-label="索取完整重播的三個階段" style={{"listStyle":"none","margin":"0px","padding":"0px","display":"flex","flexDirection":"column","gap":"12px"}}>
                <li style={{"display":"grid","gridTemplateColumns":"28px minmax(0px, 1fr)","gap":"10px","alignItems":"baseline"}}><span style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"15px","fontWeight":"900","color":"rgb(213, 149, 0)"}}>01</span><span style={{"fontSize":"15.5px","fontWeight":"800","lineHeight":"1.5","color":"rgb(11, 57, 39)"}}>填寫免費出發評估</span></li>
                <li style={{"display":"grid","gridTemplateColumns":"28px minmax(0px, 1fr)","gap":"10px","alignItems":"baseline"}}><span style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"15px","fontWeight":"900","color":"rgb(213, 149, 0)"}}>02</span><span style={{"fontSize":"15.5px","fontWeight":"800","lineHeight":"1.5","color":"rgb(11, 57, 39)"}}>向哩來申請完整重播</span></li>
                <li style={{"display":"grid","gridTemplateColumns":"28px minmax(0px, 1fr)","gap":"10px","alignItems":"baseline"}}><span style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"15px","fontWeight":"900","color":"rgb(213, 149, 0)"}}>03</span><span style={{"display":"flex","flexDirection":"column","gap":"2px"}}><span style={{"fontSize":"15.5px","fontWeight":"800","lineHeight":"1.5","color":"rgb(11, 57, 39)"}}>開通後享有 7 天觀看權限</span><span style={{"fontSize":"13.5px","lineHeight":"1.6","color":"rgb(95, 103, 95)"}}>從哩來實際開通當天起算，不是送出表單的時間。</span></span></li>
              </ol>
              <p style={{"margin":"0px","paddingTop":"12px","borderTop":"1px solid rgb(207, 224, 211)","fontSize":"14px","lineHeight":"1.65","color":"rgb(63, 70, 63)"}}>看完重播後，即可依流程預約免費一對一諮詢。</p>
            </div>
          </div>
        </div>
      </section>
      <section id="why-ireland" className="l-sec" style={{"background":"rgb(255, 255, 246)","borderBottom":"1px solid rgb(207, 224, 211)","padding":"96px 0px"}}>
        <div style={{"width":"min(1160px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"40px"}}>
          <header style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
            <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(0, 82, 48)"}}>WHY IRELAND</p>
            <h2 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(27px, 3.4vw, 42px)","fontWeight":"900","lineHeight":"1.3","letterSpacing":"-0.012em","color":"rgb(11, 57, 39)"}}>為什麼選擇愛爾蘭？</h2>
            <p style={{"margin":"0px","maxWidth":"640px","fontSize":"17px","lineHeight":"1.75","color":"rgb(63, 70, 63)"}}>把學習、工作與旅行，結合成一段真正的海外生活。</p>
          </header>
          <div className="l-pg" style={{"gap":"40px 24px","alignItems":"start"}}>
            <article style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
              <div className="sc-host-x" style={{"display":"contents"}}>
                <figure style={{"margin":"0px","display":"flex","flexDirection":"column","gap":"var(--space-3)"}}>
                  <div style={{"position":"relative","aspectRatio":"3 / 2","overflow":"hidden","border":"1px solid var(--border-hairline)","borderRadius":"var(--radius-card)","background":"var(--surface-accent-soft)","boxShadow":"none"}}>
                    <img src="/assets/ireland-25-plus-8/photos/why-english-classroom.jpg" alt="語校老師在白板前講解英文假設語氣文法" style={{"width":"100%","height":"100%","objectFit":"cover","display":"block"}} width="1200" height="800" decoding="async" loading="lazy" />
                  </div>
                </figure>
              </div>
              <div style={{"display":"grid","gridTemplateColumns":"44px minmax(0px, 1fr)","gap":"10px","borderTop":"1px solid rgb(207, 224, 211)","paddingTop":"14px"}}>
                <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","color":"rgb(213, 149, 0)","lineHeight":"1.35"}}>01</p>
                <div style={{"display":"flex","flexDirection":"column","gap":"6px"}}>
                  <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"21px","fontWeight":"900","lineHeight":"1.4","color":"rgb(11, 57, 39)"}}>把英文融入生活</h3>
                  <p style={{"margin":"0px","fontSize":"15px","lineHeight":"1.7","color":"rgb(63, 70, 63)"}}>從課堂、咖啡廳到日常交流，處處都是用英文的機會。</p>
                </div>
              </div>
            </article>
            <article style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
              <div className="sc-host-x" style={{"display":"contents"}}>
                <figure style={{"margin":"0px","display":"flex","flexDirection":"column","gap":"var(--space-3)"}}>
                  <div style={{"position":"relative","aspectRatio":"4 / 5","overflow":"hidden","border":"1px solid var(--border-hairline)","borderRadius":"var(--radius-card)","background":"var(--surface-accent-soft)","boxShadow":"none"}}>
                    <img src="/assets/ireland-25-plus-8/photos/why-work-office-treats.jpg" alt="愛爾蘭辦公室茶水間桌上的甜甜圈與點心" style={{"width":"100%","height":"100%","objectFit":"cover","display":"block"}} width="1200" height="1500" decoding="async" loading="lazy" />
                  </div>
                </figure>
              </div>
              <div style={{"display":"grid","gridTemplateColumns":"44px minmax(0px, 1fr)","gap":"10px","borderTop":"1px solid rgb(207, 224, 211)","paddingTop":"14px"}}>
                <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","color":"rgb(213, 149, 0)","lineHeight":"1.35"}}>02</p>
                <div style={{"display":"flex","flexDirection":"column","gap":"6px"}}>
                  <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"21px","fontWeight":"900","lineHeight":"1.4","color":"rgb(11, 57, 39)"}}>累積海外工作經驗</h3>
                  <p style={{"margin":"0px","fontSize":"15px","lineHeight":"1.7","color":"rgb(63, 70, 63)"}}>在規定範圍內接觸當地職場，學習不同文化的工作方式。</p>
                </div>
              </div>
            </article>
            <article style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
              <div className="sc-host-x" style={{"display":"contents"}}>
                <figure style={{"margin":"0px","display":"flex","flexDirection":"column","gap":"var(--space-3)"}}>
                  <div style={{"position":"relative","aspectRatio":"4 / 5","overflow":"hidden","border":"1px solid var(--border-hairline)","borderRadius":"var(--radius-card)","background":"var(--surface-accent-soft)","boxShadow":"none"}}>
                    <img src="/assets/ireland-25-plus-8/photos/why-explore-bray-seafront.jpg" alt="海邊小鎮的摩天輪，背後是綠色山丘與藍天" style={{"width":"100%","height":"100%","objectFit":"cover","display":"block"}} width="1200" height="1500" decoding="async" loading="lazy" />
                  </div>
                </figure>
              </div>
              <div style={{"display":"grid","gridTemplateColumns":"44px minmax(0px, 1fr)","gap":"10px","borderTop":"1px solid rgb(207, 224, 211)","paddingTop":"14px"}}>
                <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","color":"rgb(213, 149, 0)","lineHeight":"1.35"}}>03</p>
                <div style={{"display":"flex","flexDirection":"column","gap":"6px"}}>
                  <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"21px","fontWeight":"900","lineHeight":"1.4","color":"rgb(11, 57, 39)"}}>從愛爾蘭探索歐洲</h3>
                  <p style={{"margin":"0px","fontSize":"15px","lineHeight":"1.7","color":"rgb(63, 70, 63)"}}>善用假期旅行，讓探索成為生活的一部分。</p>
                </div>
              </div>
            </article>
            <article style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
              <div className="sc-host-x" style={{"display":"contents"}}>
                <figure style={{"margin":"0px","display":"flex","flexDirection":"column","gap":"var(--space-3)"}}>
                  <div style={{"position":"relative","aspectRatio":"3 / 2","overflow":"hidden","border":"1px solid var(--border-hairline)","borderRadius":"var(--radius-card)","background":"var(--surface-accent-soft)","boxShadow":"none"}}>
                    <img src="/assets/ireland-25-plus-8/photos/why-self-liffey-boat.jpg" alt="都柏林 Liffey 河上的橘色觀光船，河面映著岸邊建築" style={{"width":"100%","height":"100%","objectFit":"cover","display":"block"}} width="1200" height="800" decoding="async" loading="lazy" />
                  </div>
                </figure>
              </div>
              <div style={{"display":"grid","gridTemplateColumns":"44px minmax(0px, 1fr)","gap":"10px","borderTop":"1px solid rgb(207, 224, 211)","paddingTop":"14px"}}>
                <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","color":"rgb(213, 149, 0)","lineHeight":"1.35"}}>04</p>
                <div style={{"display":"flex","flexDirection":"column","gap":"6px"}}>
                  <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"21px","fontWeight":"900","lineHeight":"1.4","color":"rgb(11, 57, 39)"}}>重新看見自己的可能</h3>
                  <p style={{"margin":"0px","fontSize":"15px","lineHeight":"1.7","color":"rgb(63, 70, 63)"}}>多元文化與不同生活節奏，可能讓你對未來有新的想法。</p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section id="fit" className="l-sec" style={{"borderBottom":"1px solid rgb(207, 224, 211)","padding":"96px 0px"}}>
        <div style={{"width":"min(1160px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"40px"}}>
          <header style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
            <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(0, 82, 48)"}}>IS 25+8 FOR YOU</p>
            <h2 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(27px, 3.4vw, 42px)","fontWeight":"900","lineHeight":"1.3","letterSpacing":"-0.012em","color":"rgb(11, 57, 39)","textWrap":"balance"}}>人生不只有一種出發方式，你適合 25+8 嗎？</h2>
          </header>
          <ul className="l-2" style={{"listStyle":"none","margin":"0px","padding":"0px","display":"grid","gridTemplateColumns":"repeat(2, minmax(0px, 1fr))","gap":"0px 40px"}}>
            <li style={{"display":"grid","gridTemplateColumns":"auto minmax(0px, 1fr)","gap":"4px 16px","alignItems":"baseline","padding":"16px 0px","borderTop":"1px solid rgb(207, 224, 211)"}}><span style={{"fontSize":"12px","fontWeight":"900","letterSpacing":"0.06em","color":"rgb(138, 90, 0)","whiteSpace":"nowrap"}}>探索方向</span><span style={{"display":"flex","flexDirection":"column","gap":"2px"}}><strong style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"18px","fontWeight":"900","lineHeight":"1.45","color":"rgb(11, 57, 39)"}}>剛畢業的你</strong><span style={{"fontSize":"14.5px","lineHeight":"1.65","color":"rgb(63, 70, 63)"}}>想用一段海外生活，提升英文、思考未來。</span></span></li>
            <li style={{"display":"grid","gridTemplateColumns":"auto minmax(0px, 1fr)","gap":"4px 16px","alignItems":"baseline","padding":"16px 0px","borderTop":"1px solid rgb(207, 224, 211)"}}><span style={{"fontSize":"12px","fontWeight":"900","letterSpacing":"0.06em","color":"rgb(138, 90, 0)","whiteSpace":"nowrap"}}>轉換節奏</span><span style={{"display":"flex","flexDirection":"column","gap":"2px"}}><strong style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"18px","fontWeight":"900","lineHeight":"1.45","color":"rgb(11, 57, 39)"}}>工作幾年的你</strong><span style={{"fontSize":"14.5px","lineHeight":"1.65","color":"rgb(63, 70, 63)"}}>想離開熟悉的環境，重新學習與探索。</span></span></li>
            <li style={{"display":"grid","gridTemplateColumns":"auto minmax(0px, 1fr)","gap":"4px 16px","alignItems":"baseline","padding":"16px 0px","borderTop":"1px solid rgb(207, 224, 211)"}}><span style={{"fontSize":"12px","fontWeight":"900","letterSpacing":"0.06em","color":"rgb(138, 90, 0)","whiteSpace":"nowrap"}}>不受年齡上限</span><span style={{"display":"flex","flexDirection":"column","gap":"2px"}}><strong style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"18px","fontWeight":"900","lineHeight":"1.45","color":"rgb(11, 57, 39)"}}>超過打工度假年齡的你</strong><span style={{"fontSize":"14.5px","lineHeight":"1.65","color":"rgb(63, 70, 63)"}}>透過合格的長期語言課程，體驗海外生活。</span></span></li>
            <li style={{"display":"grid","gridTemplateColumns":"auto minmax(0px, 1fr)","gap":"4px 16px","alignItems":"baseline","padding":"16px 0px","borderTop":"1px solid rgb(207, 224, 211)"}}><span style={{"fontSize":"12px","fontWeight":"900","letterSpacing":"0.06em","color":"rgb(138, 90, 0)","whiteSpace":"nowrap"}}>實用英文</span><span style={{"display":"flex","flexDirection":"column","gap":"2px"}}><strong style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"18px","fontWeight":"900","lineHeight":"1.45","color":"rgb(11, 57, 39)"}}>想把英文用出來的你</strong><span style={{"fontSize":"14.5px","lineHeight":"1.65","color":"rgb(63, 70, 63)"}}>不只待在教室，而是在生活中持續使用英文。</span></span></li>
          </ul>
          <div style={{"display":"flex","flexDirection":"column","gap":"18px"}}>
            <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"24px","fontWeight":"900","color":"rgb(11, 57, 39)"}}>WHV（打工度假）、25+8、短期遊學怎麼選？</h3>
            <details className="l-fold l-fold-bar" data-fold="fit-compare-table">
              <summary>
                <div style={{"display":"flex","alignItems":"center","gap":"14px","minWidth":"0px"}}>
                  <span className="l-ico" aria-hidden="true"><span className="l-i l-i-md" data-icon="columns-3" aria-hidden="true"></span></span>
                  <div style={{"display":"flex","flexDirection":"column","gap":"3px","minWidth":"0px"}}><span style={{"fontSize":"16.5px","fontWeight":"900","lineHeight":"1.4","color":"rgb(11, 57, 39)"}}>三種出發方式並排比較</span><span style={{"fontSize":"13.5px","lineHeight":"1.5","color":"rgb(95, 103, 95)"}}>主要目的・停留時間・工作條件・申請限制・適合誰</span></div>
                </div>
                <span className="l-more"><span className="l-closed">展開比較表</span><span className="l-opened">收起</span><span className="l-chev" style={{"display":"flex"}}><span className="l-i l-i-md" data-icon="chevron-down" aria-hidden="true"></span></span></span>
              </summary>
              <div style={{"display":"flex","flexDirection":"column","gap":"18px","marginTop":"18px"}}>
                <div role="tablist" aria-label="選擇要查看的出發方式" className="l-cmp-tabs" style={{"gridTemplateColumns":"repeat(3, minmax(0px, 1fr))","gap":"6px"}}>
                  <button type="button" role="tab" aria-controls="cmp-table" aria-selected="false" className="l-seg" tabIndex={-1} style={{"fontStyle":"inherit","fontVariant":"inherit","fontWeight":"800","fontStretch":"inherit","fontSize":"14px","lineHeight":"1.25","fontFamily":"inherit","fontOpticalSizing":"inherit","fontSizeAdjust":"inherit","fontKerning":"inherit","fontFeatureSettings":"inherit","fontVariationSettings":"inherit","fontLanguageOverride":"inherit","cursor":"pointer","minHeight":"46px","padding":"6px 8px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","background":"rgb(255, 255, 246)","color":"rgb(11, 57, 39)"}}>WHV（打工度假）</button>
                  <button type="button" role="tab" aria-controls="cmp-table" aria-selected="true" className="l-seg" tabIndex={0} style={{"fontStyle":"inherit","fontVariant":"inherit","fontWeight":"800","fontStretch":"inherit","fontSize":"14px","lineHeight":"inherit","fontFamily":"inherit","fontOpticalSizing":"inherit","fontSizeAdjust":"inherit","fontKerning":"inherit","fontFeatureSettings":"inherit","fontVariationSettings":"inherit","fontLanguageOverride":"inherit","cursor":"pointer","minHeight":"46px","padding":"6px 8px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","background":"rgb(255, 255, 246)","color":"rgb(11, 57, 39)"}}>25+8</button>
                  <button type="button" role="tab" aria-controls="cmp-table" aria-selected="false" className="l-seg" tabIndex={-1} style={{"fontStyle":"inherit","fontVariant":"inherit","fontWeight":"800","fontStretch":"inherit","fontSize":"14px","lineHeight":"inherit","fontFamily":"inherit","fontOpticalSizing":"inherit","fontSizeAdjust":"inherit","fontKerning":"inherit","fontFeatureSettings":"inherit","fontVariationSettings":"inherit","fontLanguageOverride":"inherit","cursor":"pointer","minHeight":"46px","padding":"6px 8px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","background":"rgb(255, 255, 246)","color":"rgb(11, 57, 39)"}}>短期遊學</button>
                </div>
                <table id="cmp-table" className="l-cmp" data-active="1" style={{"width":"100%","borderCollapse":"collapse","tableLayout":"fixed","background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)"}}>
                  <caption style={{"textAlign":"left","fontSize":"13.5px","color":"rgb(95, 103, 95)","padding":"10px 0px","captionSide":"bottom"}}>制度細節以官方及台愛打工度假計畫最新公告為準。</caption>
                  <thead>
                    <tr>
                      <th scope="col" style={{"width":"18%","padding":"14px 16px","borderBottom":"1px solid rgb(207, 224, 211)"}}></th>
                      <th scope="col" style={{"padding":"14px 16px","textAlign":"left","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"18px","fontWeight":"900","color":"rgb(11, 57, 39)","borderBottom":"1px solid rgb(207, 224, 211)"}}>WHV（打工度假）</th>
                      <th scope="col" style={{"padding":"14px 16px","textAlign":"left","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"18px","fontWeight":"900","borderBottom":"1px solid rgb(0, 82, 48)"}}>25+8 長期打工遊學</th>
                      <th scope="col" style={{"padding":"14px 16px","textAlign":"left","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"18px","fontWeight":"900","color":"rgb(11, 57, 39)","borderBottom":"1px solid rgb(207, 224, 211)"}}>短期語言課程</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row" style={{"padding":"14px 16px","textAlign":"left","verticalAlign":"top","fontSize":"13.5px","fontWeight":"800","color":"rgb(95, 103, 95)","borderTop":"1px solid rgb(207, 224, 211)"}}>主要目的</th>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>以度假為主，可打工體驗生活</td>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>以學英文為主，搭配海外生活與兼職</td>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>短時間密集學英文</td>
                    </tr>
                    <tr>
                      <th scope="row" style={{"padding":"14px 16px","textAlign":"left","verticalAlign":"top","fontSize":"13.5px","fontWeight":"800","color":"rgb(95, 103, 95)","borderTop":"1px solid rgb(207, 224, 211)"}}>停留時間</th>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>依計畫規定，最長約一年</td>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>一期約 8 個月；最多三期、累計約兩年</td>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>數週到數月</td>
                    </tr>
                    <tr>
                      <th scope="row" style={{"padding":"14px 16px","textAlign":"left","verticalAlign":"top","fontSize":"13.5px","fontWeight":"800","color":"rgb(95, 103, 95)","borderTop":"1px solid rgb(207, 224, 211)"}}>工作條件</th>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>計畫期間可打工</td>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>Stamp 2：一般每週 20 小時，指定期間 40 小時</td>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>一般不具工作許可</td>
                    </tr>
                    <tr>
                      <th scope="row" style={{"padding":"14px 16px","textAlign":"left","verticalAlign":"top","fontSize":"13.5px","fontWeight":"800","color":"rgb(95, 103, 95)","borderTop":"1px solid rgb(207, 224, 211)"}}>申請限制</th>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>有年齡上限與名額限制</td>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>無打工度假年齡上限，需符合課程、財力、出席等條件</td>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>依學校與入境規定</td>
                    </tr>
                    <tr>
                      <th scope="row" style={{"padding":"14px 16px","textAlign":"left","verticalAlign":"top","fontSize":"13.5px","fontWeight":"800","color":"rgb(95, 103, 95)","borderTop":"1px solid rgb(207, 224, 211)"}}>適合誰</th>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>符合年齡、想彈性安排工作與旅行</td>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>想長期學英文並體驗海外生活</td>
                      <td style={{"padding":"14px 16px","verticalAlign":"top","fontSize":"15px","lineHeight":"1.6","borderTop":"1px solid rgb(207, 224, 211)"}}>時間有限、想先體驗再決定</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        </div>
      </section>
      <section id="choose" className="l-sec" style={{"background":"rgb(255, 255, 246)","borderBottom":"1px solid rgb(207, 224, 211)","padding":"96px 0px"}}>
        <div style={{"width":"min(1160px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"40px"}}>
          <header style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
            <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(0, 82, 48)"}}>CHOOSING A SCHOOL</p>
            <h2 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(27px, 3.4vw, 42px)","fontWeight":"900","lineHeight":"1.3","letterSpacing":"-0.012em","color":"rgb(11, 57, 39)","textWrap":"balance"}}>語言學校那麼多，怎麼知道哪一間適合自己？</h2>
            <p style={{"margin":"0px","fontSize":"18px","fontWeight":"700","lineHeight":"1.6","color":"rgb(0, 82, 48)"}}>沒有最好的語言學校，只有更適合你的選擇。</p>
          </header>
          <div className="l-split l-auto" style={{"display":"grid","gridTemplateColumns":"minmax(0px, 1fr) minmax(0px, 1fr)","gap":"48px","alignItems":"center"}}>
            <div style={{"display":"flex","flexDirection":"column","gap":"28px"}}>
              <ul className="l-2" style={{"listStyle":"none","margin":"0px","padding":"0px","display":"grid","gridTemplateColumns":"repeat(2, minmax(0px, 1fr))","gap":"20px 24px"}}>
                <li style={{"display":"flex","flexDirection":"column","gap":"8px"}}><span style={{"display":"flex","alignItems":"center","gap":"10px","fontSize":"16.5px","fontWeight":"900","color":"rgb(11, 57, 39)"}}><span style={{"width":"36px","height":"36px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="wallet" aria-hidden="true"></span></span>預算</span><span style={{"fontSize":"14.5px","lineHeight":"1.65","color":"rgb(63, 70, 63)"}}>不只看學費，也要算整體生活成本。</span></li>
                <li style={{"display":"flex","flexDirection":"column","gap":"8px"}}><span style={{"display":"flex","alignItems":"center","gap":"10px","fontSize":"16.5px","fontWeight":"900","color":"rgb(11, 57, 39)"}}><span style={{"width":"36px","height":"36px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="map-pin" aria-hidden="true"></span></span>城市</span><span style={{"fontSize":"14.5px","lineHeight":"1.65","color":"rgb(63, 70, 63)"}}>生活節奏、住宿與交通條件都不同。</span></li>
                <li style={{"display":"flex","flexDirection":"column","gap":"8px"}}><span style={{"display":"flex","alignItems":"center","gap":"10px","fontSize":"16.5px","fontWeight":"900","color":"rgb(11, 57, 39)"}}><span style={{"width":"36px","height":"36px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="book-open" aria-hidden="true"></span></span>學習需求</span><span style={{"fontSize":"14.5px","lineHeight":"1.65","color":"rgb(63, 70, 63)"}}>英文程度、課程時段與個人目標。</span></li>
                <li style={{"display":"flex","flexDirection":"column","gap":"8px"}}><span style={{"display":"flex","alignItems":"center","gap":"10px","fontSize":"16.5px","fontWeight":"900","color":"rgb(11, 57, 39)"}}><span style={{"width":"36px","height":"36px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="badge-check" aria-hidden="true"></span></span>品質與保障</span><span style={{"fontSize":"14.5px","lineHeight":"1.65","color":"rgb(63, 70, 63)"}}>合格課程、學校政策與 Learner Protection。</span></li>
              </ul>
              <ol aria-label="哩來的選校方式" style={{"listStyle":"none","margin":"0px","padding":"20px 0px 0px","borderTop":"1px solid rgb(207, 224, 211)","display":"flex","flexDirection":"column","gap":"10px"}}>
                <li style={{"display":"grid","gridTemplateColumns":"40px minmax(0px, 1fr)","gap":"12px","alignItems":"center"}}><span className="l-ico" aria-hidden="true"><span className="l-i l-i-md" data-icon="messages-square" aria-hidden="true"></span></span><span style={{"fontSize":"15.5px","fontWeight":"700"}}><span style={{"marginRight":"8px","fontWeight":"900","color":"rgb(213, 149, 0)"}}>1</span>了解你的目標、預算、城市與英文程度</span></li>
                <li style={{"display":"grid","gridTemplateColumns":"40px minmax(0px, 1fr)","gap":"12px","alignItems":"center"}}><span className="l-ico" aria-hidden="true"><span className="l-i l-i-md" data-icon="list-filter" aria-hidden="true"></span></span><span style={{"fontSize":"15.5px","fontWeight":"700"}}><span style={{"marginRight":"8px","fontWeight":"900","color":"rgb(213, 149, 0)"}}>2</span>從合格語校中篩掉不適合的選項</span></li>
                <li style={{"display":"grid","gridTemplateColumns":"40px minmax(0px, 1fr)","gap":"12px","alignItems":"center"}}><span className="l-ico l-ico-on" aria-hidden="true"><span className="l-i l-i-md" data-icon="school" aria-hidden="true"></span></span><span style={{"fontSize":"15.5px","fontWeight":"900","color":"rgb(11, 57, 39)"}}><span style={{"marginRight":"8px","fontWeight":"900","color":"rgb(213, 149, 0)"}}>3</span>最多推薦三間，並說明每間的取捨</span></li>
              </ol>
            </div>
          </div>
        </div>
      </section>
      <section id="schools" className="l-sec" style={{"borderBottom":"1px solid rgb(207, 224, 211)","padding":"96px 0px"}}>
        <div style={{"width":"min(1160px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"36px"}}>
          <header style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
            <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(0, 82, 48)"}}>PARTNER SCHOOLS</p>
            <h2 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(27px, 3.4vw, 42px)","fontWeight":"900","lineHeight":"1.3","letterSpacing":"-0.012em","color":"rgb(11, 57, 39)","textWrap":"balance"}}>不同預算、不同生活方式，都有值得探索的選擇。</h2>
          </header>
          <div className="l-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0px, 1fr))", gap: "24px", alignItems: "stretch" }}>
            {ireland25Plus8Schools.map(school => {
              const slug = school.id.replace(/^school-/, "");
              return (
                <article key={school.id} id={school.id} className="l-sch" tabIndex={-1} style={{ display: "flex", flexDirection: "column", background: "rgb(255, 255, 246)", borderWidth: "4px 1px 1px", borderStyle: "solid", borderColor: "rgb(0, 82, 48) rgb(207, 224, 211) rgb(207, 224, 211)", borderImage: "none", borderRadius: "4px", overflow: "hidden" }}>
                  <div className="sc-host-x" style={{ display: "contents" }}>
                    <figure style={{ margin: "0px", display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                      <div style={{ position: "relative", aspectRatio: "4 / 3", overflow: "hidden", border: "1px solid var(--border-hairline)", borderRadius: "var(--radius-card)", background: "var(--surface-accent-soft)", boxShadow: "none" }}>
                        <img src={school.image.src} alt={school.image.alt} width={school.image.width} height={school.image.height} loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                      </div>
                    </figure>
                  </div>
                  <div style={{ flex: "1 1 auto", padding: "20px 22px 18px", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "8px" }}>
                      <div className="sc-host-x" style={{ display: "contents" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-1)", padding: "6px 12px", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontSize: "12.5px", fontWeight: "var(--fw-semibold)", lineHeight: "1.35", whiteSpace: "nowrap", background: "var(--cta-bg)", color: "var(--cta-fg)", border: "1px solid transparent" }}>{school.tier}</span>
                      </div>
                      <p className="l-loc" style={{ margin: "0px", display: "flex", alignItems: "flex-start", gap: "6px", fontSize: "14px", lineHeight: "1.55", color: "rgb(63, 70, 63)" }}>
                        <span style={{ flex: "0 0 auto", display: "flex", paddingTop: "2px", color: "rgb(0, 82, 48)" }}>
                          <span className="l-i l-i-sm" data-icon="map-pin" aria-hidden="true" />
                        </span>
                        <span>{school.location}</span>
                      </p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <h3 style={{ margin: "0px", fontFamily: '"Ireland25 Noto Serif TC", "Noto Serif TC", serif', fontSize: "23px", fontWeight: "900", lineHeight: "1.35", color: "rgb(11, 57, 39)" }}>
                        <a aria-label={`${school.name} 語校詳細介紹（另開新分頁）`} className="l-sch-name" data-cta-id={`school-detail-${slug}`} data-school-detail={school.name} href={school.detailUrl} rel="noopener noreferrer" target="_blank">
                          {school.name}
                          <span aria-hidden="true" className="l-ext" style={{ color: "#005230" }}>
                            <span className="l-i l-i-sm" data-icon="external-link" aria-hidden="true" />
                          </span>
                        </a>
                      </h3>
                      <p style={{ margin: "0px", fontSize: "13.5px", fontWeight: "800", color: "rgb(0, 82, 48)" }}>{school.tagline}</p>
                    </div>
                    <p style={{ margin: "0px", fontSize: "15px", lineHeight: "1.7", color: "rgb(63, 70, 63)" }}>{school.description}</p>
                    <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "12px" }}>
                      <p style={{ margin: "0px", fontSize: "14px", lineHeight: "1.6", color: "rgb(11, 57, 39)", background: "rgb(234, 244, 236)", borderRadius: "11px", padding: "10px 12px" }}>
                        <strong style={{ fontWeight: "900" }}>適合：</strong>{school.suitableFor}
                      </p>
                      <details className="l-fold l-fold-link" data-fold={`school-features-${slug}`} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        <summary>
                          <span className="l-more l-more-o">
                            <span className="l-closed">看 3 個學校特色</span>
                            <span className="l-opened">收起特色</span>
                            <span className="l-chev" style={{ display: "flex" }}>
                              <span className="l-i l-i-md" data-icon="chevron-down" aria-hidden="true" />
                            </span>
                          </span>
                        </summary>
                        <ul style={{ margin: "0px", padding: "4px 0px 4px 18px", display: "flex", flexDirection: "column", gap: "4px", fontSize: "14.5px", lineHeight: "1.65" }}>
                          {school.features.map(feature => <li key={feature}>{feature}</li>)}
                        </ul>
                      </details>
                      <a className="l-chip" href="/consult" data-school={school.name} data-cta-id={`school-card-${slug}`} style={{ justifyContent: "center" }}>
                        問問哩來這間適不適合我<span className="l-ar" aria-hidden="true">→</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="l-city" style={{"display":"grid","gridTemplateColumns":"minmax(0px, 1fr) auto","gap":"12px 24px","alignItems":"center","background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","padding":"20px 24px"}}>
            <div style={{"display":"flex","flexDirection":"column","gap":"4px"}}>
              <p style={{"margin":"0px","fontSize":"16px","fontWeight":"900","color":"rgb(11, 57, 39)"}}>不只都柏林</p>
              <p style={{"margin":"0px","fontSize":"14.5px","lineHeight":"1.65","color":"rgb(63, 70, 63)"}}>哩來也有其他愛爾蘭城市的合作語校。真正適合你的學校，要從預算、城市與個人目標一起評估。</p>
            </div>
            <a className="l-chip" href="/consult" data-cta-id="schools-other-cities" style={{"whiteSpace":"nowrap"}}>一起比較其他城市<span className="l-ar" aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>
      <section id="why-lilai" className="l-sec" style={{"background":"rgb(255, 255, 246)","borderBottom":"1px solid rgb(207, 224, 211)","padding":"96px 0px"}}>
        <div style={{"width":"min(1160px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"56px"}}>
          <header style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
            <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(0, 82, 48)"}}>WHY LILAI</p>
            <h2 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(27px, 3.4vw, 42px)","fontWeight":"900","lineHeight":"1.3","letterSpacing":"-0.012em","color":"rgb(11, 57, 39)","textWrap":"balance"}}>不只是幫你報名學校，更陪你把出發準備好。</h2>
          </header>
          <div className="l-3" style={{"display":"grid","gridTemplateColumns":"repeat(3, minmax(0px, 1fr))","gap":"0px","borderTop":"2px solid rgb(11, 57, 39)"}}>
            <div style={{"padding":"22px 24px 0px 0px","display":"flex","flexDirection":"column","gap":"8px"}}>
              <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","color":"rgb(213, 149, 0)"}}>01</p>
              <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","color":"rgb(11, 57, 39)"}}>客製化選校</h3>
              <p style={{"margin":"0px","fontSize":"15px","lineHeight":"1.7","color":"rgb(63, 70, 63)"}}>先了解你的需求，最多推薦三間語校，並說明取捨。</p>
              <a className="l-chip l-chip-sm" href="#choose" data-cta-id="lilai-choose" style={{"alignSelf":"flex-start","marginTop":"4px"}}>看選校方式<span className="l-ar" aria-hidden="true">→</span></a>
            </div>
            <div style={{"padding":"22px 24px 0px 0px","display":"flex","flexDirection":"column","gap":"8px"}}>
              <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","color":"rgb(213, 149, 0)"}}>02</p>
              <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","color":"rgb(11, 57, 39)"}}>開局大禮包</h3>
              <p style={{"margin":"0px","fontSize":"15px","lineHeight":"1.7","color":"rgb(63, 70, 63)"}}>依方案條件提供行前、求職、通訊與英語練習資源。</p>
              <a className="l-chip l-chip-sm" href="#gift" data-cta-id="lilai-gift" style={{"alignSelf":"flex-start","marginTop":"4px"}}>看內容<span className="l-ar" aria-hidden="true">→</span></a>
            </div>
            <div style={{"padding":"22px 0px 0px","display":"flex","flexDirection":"column","gap":"8px"}}>
              <p style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","color":"rgb(213, 149, 0)"}}>03</p>
              <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","color":"rgb(11, 57, 39)"}}>愛爾蘭在地經驗</h3>
              <p style={{"margin":"0px","fontSize":"15px","lineHeight":"1.7","color":"rgb(63, 70, 63)"}}>找房、PPSN、IRP、開戶與打工，學長姐自己都走過。</p>
              <a className="l-chip l-chip-sm" href="#team" data-cta-id="lilai-team" style={{"alignSelf":"flex-start","marginTop":"4px"}}>認識團隊<span className="l-ar" aria-hidden="true">→</span></a>
            </div>
          </div>
          <div id="gift" className="l-gift l-auto" style={{"display":"grid","gridTemplateColumns":"minmax(0px, 1fr) minmax(0px, 1fr)","gap":"48px","alignItems":"center","background":"rgb(250, 248, 239)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","padding":"clamp(24px, 4vw, 44px)"}}>
            <div className="sc-host-x" style={{"display":"contents"}}>
              <figure style={{"margin":"0px","display":"flex","flexDirection":"column","gap":"var(--space-3)"}}>
                <div style={{"position":"relative","aspectRatio":"4 / 3","overflow":"hidden","border":"1px solid var(--border-hairline)","borderRadius":"var(--radius-card)","background":"var(--surface-accent-soft)","boxShadow":"var(--shadow-offset)"}}>
                  <img src="/assets/ireland-25-plus-8/photos/starter-pack.jpg" alt="愛爾蘭開局大禮包：行前開局雙手冊、服務業求職攻略、抵達後的網路方案、AI 英文練功系統、出發前 30 天準備清單" style={{"width":"100%","height":"100%","objectFit":"cover","display":"block"}} width="1600" height="1200" decoding="async" loading="lazy" />
                </div>
              </figure>
            </div>
            <div style={{"display":"flex","flexDirection":"column","gap":"20px"}}>
              <div style={{"display":"flex","flexDirection":"column","gap":"8px"}}>
                <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","color":"rgb(0, 82, 48)"}}>開局大禮包</p>
                <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"26px","fontWeight":"900","lineHeight":"1.35","color":"rgb(11, 57, 39)"}}>出發前後會用到的資源，先幫你整理好</h3>
              </div>
              <ul className="l-2" style={{"listStyle":"none","margin":"0px","padding":"0px","display":"grid","gridTemplateColumns":"repeat(2, minmax(0px, 1fr))","gap":"12px"}}>
                <li style={{"display":"flex","flexDirection":"column","gap":"0px","background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","overflow":"hidden"}}>
                  <div style={{"display":"flex","alignItems":"center","gap":"12px","minHeight":"56px","padding":"10px 14px"}}><span style={{"flex":"0 0 auto","width":"36px","height":"36px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="book-open" aria-hidden="true"></span></span><span style={{"fontSize":"15px","fontWeight":"800","lineHeight":"1.45","color":"rgb(11, 57, 39)"}}>行前準備與生活指南</span></div>
                </li>
                <li style={{"display":"flex","flexDirection":"column","gap":"0px","background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","overflow":"hidden"}}>
                  <div style={{"display":"flex","alignItems":"center","gap":"12px","minHeight":"56px","padding":"10px 14px"}}><span style={{"flex":"0 0 auto","width":"36px","height":"36px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="briefcase" aria-hidden="true"></span></span><span style={{"fontSize":"15px","fontWeight":"800","lineHeight":"1.45","color":"rgb(11, 57, 39)"}}>愛爾蘭服務業求職攻略</span></div>
                </li>
                <li style={{"display":"flex","flexDirection":"column","gap":"0px","background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","overflow":"hidden"}}>
                  <div style={{"display":"flex","alignItems":"center","gap":"12px","minHeight":"56px","padding":"10px 14px"}}><span style={{"flex":"0 0 auto","width":"36px","height":"36px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="smartphone" aria-hidden="true"></span></span><span style={{"fontSize":"15px","fontWeight":"800","lineHeight":"1.45","color":"rgb(11, 57, 39)"}}>通訊與 eSIM 相關資源</span></div>
                </li>
                <li style={{"display":"flex","flexDirection":"column","gap":"0px","background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","overflow":"hidden"}}>
                  <div style={{"display":"flex","alignItems":"center","gap":"12px","minHeight":"56px","padding":"10px 14px"}}><span style={{"flex":"0 0 auto","width":"36px","height":"36px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","display":"flex","alignItems":"center","justifyContent":"center","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="messages-square" aria-hidden="true"></span></span><span style={{"fontSize":"15px","fontWeight":"800","lineHeight":"1.45","color":"rgb(11, 57, 39)"}}>AI 英語練習相關資源</span></div>
                </li>
              </ul>
              <p style={{"margin":"0px","fontSize":"14px","lineHeight":"1.65","color":"rgb(63, 70, 63)"}}>透過哩來適用方案報名的學弟妹，可依方案條件取得。不同方案（如 LITE／PRO）內容與資格不同，以報名方案與當期公告為準。</p>
            </div>
          </div>
          <div id="team" className="l-split l-auto" style={{"display":"grid","gridTemplateColumns":"minmax(0px, 1.1fr) minmax(0px, 0.9fr)","gap":"48px","alignItems":"center"}}>
            <div className="sc-host-x" style={{"display":"contents"}}>
              <figure style={{"margin":"0px","display":"flex","flexDirection":"column","gap":"var(--space-3)"}}>
                <div style={{"position":"relative","aspectRatio":"3 / 2","overflow":"hidden","border":"1px solid var(--border-hairline)","borderRadius":"var(--radius-card)","background":"var(--surface-accent-soft)","boxShadow":"var(--shadow-offset)"}}>
                  <img src="/assets/ireland-25-plus-8/photos/lilai-community-meetup.jpg" alt="哩來團隊與學弟妹在都柏林咖啡廳聚會，手拿歡迎卡片" style={{"width":"100%","height":"100%","objectFit":"cover","display":"block"}} width="724" height="543" decoding="async" loading="lazy" />
                </div>
                <figcaption style={{"fontFamily":"var(--font-body)","fontSize":"var(--fs-small)","lineHeight":"1.6","color":"var(--text-muted)"}}>哩來與學弟妹在都柏林的聚會。</figcaption>
              </figure>
            </div>
            <div style={{"display":"flex","flexDirection":"column","gap":"14px","maxWidth":"620px"}}>
              <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","color":"rgb(0, 82, 48)"}}>在地經驗</p>
              <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"26px","fontWeight":"900","lineHeight":"1.35","color":"rgb(11, 57, 39)"}}>有愛爾蘭在地生活經驗的學長姐，陪你少走一點冤枉路</h3>
              <p style={{"margin":"0px","fontSize":"15.5px","lineHeight":"1.72","color":"rgb(63, 70, 63)"}}>除了選校報名，還有行前說明會、抵達後的資訊整理，和學長姐走過的經驗。</p>
              <p style={{"margin":"0px","fontSize":"13.5px","color":"rgb(95, 103, 95)"}}>服務內容依實際方案為準；哩來不承諾保證工作或保證住宿。</p>
              <div data-cta-id="team-assessment" style={{"display":"flex","marginTop":"6px"}}>
                <div className="sc-host-x" style={{"display":"contents"}}><Ireland25Plus8Cta href="/consult" label="讓哩來幫我規劃 25+8" /></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="stories" className="l-sec" style={{"borderBottom":"1px solid rgb(207, 224, 211)","padding":"96px 0px"}}>
        <div style={{"width":"min(1160px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"36px"}}>
          <header style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
            <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(0, 82, 48)"}}>REAL STORIES</p>
            <h2 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(27px, 3.4vw, 42px)","fontWeight":"900","lineHeight":"1.3","letterSpacing":"-0.012em","color":"rgb(11, 57, 39)","textWrap":"balance"}}>每一段愛爾蘭生活，都從不同的起點開始。</h2>
          </header>
          <div className="l-car-ctrl" style={{"alignItems":"center","justifyContent":"space-between","gap":"12px","margin":"-16px 0px -20px"}}>
            <p style={{"margin":"0px","fontSize":"13.5px","color":"rgb(95, 103, 95)"}}>左右滑動，或用按鈕切換 ·<span aria-live="polite">01 / 02</span></p>
            <div style={{"display":"flex","gap":"8px"}}>
              <button type="button" aria-label="上一則故事" title="上一則故事" disabled className="l-car-btn" data-car-prev="1" style={{"fontStyle":"inherit","fontVariant":"inherit","fontWeight":"inherit","fontStretch":"inherit","fontSize":"18px","lineHeight":"inherit","fontFamily":"inherit","fontOpticalSizing":"inherit","fontSizeAdjust":"inherit","fontKerning":"inherit","fontFeatureSettings":"inherit","fontVariationSettings":"inherit","fontLanguageOverride":"inherit","cursor":"pointer","width":"44px","height":"44px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","background":"rgb(255, 255, 246)","color":"rgb(0, 82, 48)"}}>←</button>
              <button type="button" aria-label="下一則故事" title="下一則故事" className="l-car-btn" data-car-next="1" style={{"fontStyle":"inherit","fontVariant":"inherit","fontWeight":"inherit","fontStretch":"inherit","fontSize":"18px","lineHeight":"inherit","fontFamily":"inherit","fontOpticalSizing":"inherit","fontSizeAdjust":"inherit","fontKerning":"inherit","fontFeatureSettings":"inherit","fontVariationSettings":"inherit","fontLanguageOverride":"inherit","cursor":"pointer","width":"44px","height":"44px","border":"1px solid rgb(207, 224, 211)","borderRadius":"999px","background":"rgb(255, 255, 246)","color":"rgb(0, 82, 48)"}}>→</button>
            </div>
          </div>
          <div data-car="1" role="region" aria-label="學弟妹故事（可用左右方向鍵切換）" className="l-car l-2" tabIndex={0} style={{"display":"grid","gridTemplateColumns":"repeat(2, minmax(0px, 1fr))","gap":"24px","alignItems":"start"}}>
            <article data-active="true" style={{"display":"flex","flexDirection":"column","background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","overflow":"hidden"}}>
              <div className="sc-host-x" style={{"display":"contents"}}>
                <figure style={{"margin":"0px","display":"flex","flexDirection":"column","gap":"var(--space-3)"}}>
                  <div style={{"position":"relative","aspectRatio":"4 / 3","overflow":"hidden","border":"1px solid var(--border-hairline)","borderRadius":"var(--radius-card)","background":"var(--surface-accent-soft)","boxShadow":"none"}}>
                    <img src="/assets/ireland-25-plus-8/photos/story-mo.jpg" alt="Mo 分享的都柏林生活照片" style={{"width":"100%","height":"100%","objectFit":"cover","display":"block"}} width="1400" height="1050" decoding="async" loading="lazy" />
                  </div>
                </figure>
              </div>
              <div style={{"padding":"22px 24px 24px","display":"flex","flexDirection":"column","gap":"12px"}}>
                <p style={{"margin":"0px","display":"flex","alignItems":"center","gap":"12px"}}><span style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"18px","fontWeight":"900","lineHeight":"1","color":"rgb(213, 149, 0)"}}>01</span><span style={{"display":"flex","alignItems":"center","minHeight":"28px","padding":"0px 12px","borderRadius":"999px","background":"rgb(234, 244, 236)","fontSize":"13px","fontWeight":"800","color":"rgb(0, 82, 48)"}}>25+8｜英文成長</span></p>
                <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(20px, 2vw, 23px)","fontWeight":"900","lineHeight":"1.4","color":"rgb(11, 57, 39)","textWrap":"balance"}}>從聽不懂英文，到勇敢在都柏林工作</h3>
                <figure style={{"margin":"0px","padding":"2px 0px 2px 16px","borderLeft":"3px solid rgb(255, 190, 18)","display":"flex","flexDirection":"column","gap":"6px"}}>
                  <blockquote style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"17.5px","fontWeight":"700","lineHeight":"1.65","color":"rgb(11, 57, 39)"}}>「英文不好真的不是什麼嚴重的問題，只要你敢踏出第一步去嘗試，你就已經是最厲害的了！」</blockquote>
                  <figcaption style={{"fontSize":"13.5px","color":"rgb(95, 103, 95)"}}>— Mo</figcaption>
                </figure>
                <details className="l-fold l-fold-link" data-fold="story-mo" style={{"display":"flex","flexDirection":"column","gap":"10px"}}>
                  <summary>
                    <span className="l-more l-more-o"><span className="l-closed">讀 Mo 的故事</span><span className="l-opened">收起</span><span className="l-chev" style={{"display":"flex"}}><span className="l-i l-i-md" data-icon="chevron-down" aria-hidden="true"></span></span></span>
                  </summary>
                  <p style={{"margin":"0px","padding":"4px 0px 6px","fontSize":"15px","lineHeight":"1.72","color":"rgb(63, 70, 63)"}}>剛畢業的 Mo，曾經連最基本的英文對話都聽不懂。來到都柏林後，她透過課堂互動慢慢累積信心，六個月後開始能應付餐廳工作中的客人提問。雖然也有挫折，她仍一步步找到開口的勇氣。</p>
                </details>
              </div>
            </article>
            <article data-active="false" style={{"display":"flex","flexDirection":"column","background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","overflow":"hidden"}}>
              <div className="sc-host-x" style={{"display":"contents"}}>
                <figure style={{"margin":"0px","display":"flex","flexDirection":"column","gap":"var(--space-3)"}}>
                  <div style={{"position":"relative","aspectRatio":"4 / 3","overflow":"hidden","border":"1px solid var(--border-hairline)","borderRadius":"var(--radius-card)","background":"var(--surface-accent-soft)","boxShadow":"none"}}>
                    <img src="/assets/ireland-25-plus-8/photos/story-lynne.jpg" alt="Lynne 分享的語校課堂照片" style={{"width":"100%","height":"100%","objectFit":"cover","display":"block"}} width="1400" height="1050" decoding="async" loading="lazy" />
                  </div>
                </figure>
              </div>
              <div style={{"padding":"22px 24px 24px","display":"flex","flexDirection":"column","gap":"12px"}}>
                <p style={{"margin":"0px","display":"flex","alignItems":"center","gap":"12px"}}><span style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"18px","fontWeight":"900","lineHeight":"1","color":"rgb(213, 149, 0)"}}>02</span><span style={{"display":"flex","alignItems":"center","minHeight":"28px","padding":"0px 12px","borderRadius":"999px","background":"rgb(234, 244, 236)","fontSize":"13px","fontWeight":"800","color":"rgb(0, 82, 48)"}}>25+8｜人生探索</span></p>
                <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(20px, 2vw, 23px)","fontWeight":"900","lineHeight":"1.4","color":"rgb(11, 57, 39)","textWrap":"balance"}}>工作一年後，決定看看更大的世界</h3>
                <figure style={{"margin":"0px","padding":"2px 0px 2px 16px","borderLeft":"3px solid rgb(255, 190, 18)","display":"flex","flexDirection":"column","gap":"6px"}}>
                  <blockquote style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"17.5px","fontWeight":"700","lineHeight":"1.65","color":"rgb(11, 57, 39)"}}>「後面遇到的事情也不太會擔心了，會覺得後面有人在的感覺。」</blockquote>
                  <figcaption style={{"fontSize":"13.5px","color":"rgb(95, 103, 95)"}}>— Lynne</figcaption>
                </figure>
                <details className="l-fold l-fold-link" data-fold="story-lynne" style={{"display":"flex","flexDirection":"column","gap":"10px"}}>
                  <summary>
                    <span className="l-more l-more-o"><span className="l-closed">讀 Lynne 的故事</span><span className="l-opened">收起</span><span className="l-chev" style={{"display":"flex"}}><span className="l-i l-i-md" data-icon="chevron-down" aria-hidden="true"></span></span></span>
                  </summary>
                  <p style={{"margin":"0px","padding":"4px 0px 6px","fontSize":"15px","lineHeight":"1.72","color":"rgb(63, 70, 63)"}}>景觀設計系畢業、工作一年的 Lynne，原本計畫前往英國，後來選擇了愛爾蘭。她享受國際化的語校生活，也曾遇到寄宿家庭問題。哩來協助她與學校溝通，讓她在異地感受到有人可以一起面對困難。</p>
                </details>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section id="process" className="l-sec" style={{"background":"rgb(255, 255, 246)","borderBottom":"1px solid rgb(207, 224, 211)","padding":"96px 0px"}}>
        <div style={{"width":"min(1160px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"36px"}}>
          <header style={{"display":"flex","flexDirection":"column","gap":"16px"}}>
            <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(0, 82, 48)"}}>HOW TO START</p>
            <h2 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(27px, 3.4vw, 42px)","fontWeight":"900","lineHeight":"1.3","letterSpacing":"-0.012em","color":"rgb(11, 57, 39)","textWrap":"balance"}}>你的愛爾蘭冒險，可以從這四步開始。</h2>
          </header>
          <ol className="l-4" aria-label="出發流程四步驟" style={{"listStyle":"none","margin":"0px","padding":"0px","display":"grid","gridTemplateColumns":"repeat(4, minmax(0px, 1fr))","gap":"16px","alignItems":"stretch"}}>
            <li style={{"background":"rgb(234, 244, 236)","border":"1px solid rgb(0, 82, 48)","borderRadius":"4px","padding":"22px","display":"flex","flexDirection":"column","gap":"12px"}}>
              <span style={{"display":"flex","alignItems":"center","justifyContent":"space-between","gap":"12px"}}><span className="l-ico l-ico-on" aria-hidden="true"><span className="l-i l-i-md" data-icon="clipboard-list" aria-hidden="true"></span></span><span style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"26px","fontWeight":"900","lineHeight":"1","color":"rgb(0, 82, 48)"}}>01</span></span>
              <h3 style={{"margin":"0px","fontSize":"17px","fontWeight":"800","lineHeight":"1.4","color":"rgb(11, 57, 39)"}}>填寫免費出發評估</h3>
              <p style={{"margin":"0px","fontSize":"14.5px","lineHeight":"1.65","color":"rgb(95, 103, 95)"}}>讓哩來初步了解你的目標、預算與出發計畫。</p>
            </li>
            <li style={{"background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","padding":"22px","display":"flex","flexDirection":"column","gap":"12px"}}>
              <span style={{"display":"flex","alignItems":"center","justifyContent":"space-between","gap":"12px"}}><span className="l-ico" aria-hidden="true"><span className="l-i l-i-md" data-icon="monitor-play" aria-hidden="true"></span></span><span style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"26px","fontWeight":"900","lineHeight":"1","color":"rgb(0, 82, 48)"}}>02</span></span>
              <h3 style={{"margin":"0px","fontSize":"17px","fontWeight":"800","lineHeight":"1.4","color":"rgb(11, 57, 39)"}}>觀看說明會重播</h3>
              <p style={{"margin":"0px","fontSize":"14.5px","lineHeight":"1.65","color":"rgb(95, 103, 95)"}}>依流程取得說明會重播，先了解 25+8 與出發方式。</p>
            </li>
            <li style={{"background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","padding":"22px","display":"flex","flexDirection":"column","gap":"12px"}}>
              <span style={{"display":"flex","alignItems":"center","justifyContent":"space-between","gap":"12px"}}><span className="l-ico" aria-hidden="true"><span className="l-i l-i-md" data-icon="messages-square" aria-hidden="true"></span></span><span style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"26px","fontWeight":"900","lineHeight":"1","color":"rgb(0, 82, 48)"}}>03</span></span>
              <h3 style={{"margin":"0px","fontSize":"17px","fontWeight":"800","lineHeight":"1.4","color":"rgb(11, 57, 39)"}}>預約免費一對一諮詢</h3>
              <p style={{"margin":"0px","fontSize":"14.5px","lineHeight":"1.65","color":"rgb(95, 103, 95)"}}>看完重播後預約，一起討論你的出發計畫與語校選擇。</p>
            </li>
            <li style={{"background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","padding":"22px","display":"flex","flexDirection":"column","gap":"12px"}}>
              <span style={{"display":"flex","alignItems":"center","justifyContent":"space-between","gap":"12px"}}><span className="l-ico" aria-hidden="true"><span className="l-i l-i-md" data-icon="plane-takeoff" aria-hidden="true"></span></span><span style={{"fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"26px","fontWeight":"900","lineHeight":"1","color":"rgb(0, 82, 48)"}}>04</span></span>
              <h3 style={{"margin":"0px","fontSize":"17px","fontWeight":"800","lineHeight":"1.4","color":"rgb(11, 57, 39)"}}>確認學校、報名與行前準備</h3>
              <p style={{"margin":"0px","fontSize":"14.5px","lineHeight":"1.65","color":"rgb(95, 103, 95)"}}>完成適用的報名流程，並使用行前資源。</p>
            </li>
          </ol>
          <div id="consult" style={{"display":"flex","flexDirection":"column","gap":"18px","paddingTop":"12px"}}>
            <div style={{"display":"flex","flexDirection":"column","gap":"8px"}}>
              <h3 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(22px, 2.4vw, 28px)","fontWeight":"900","lineHeight":"1.35","color":"rgb(11, 57, 39)"}}>想跟哩來一對一聊聊？有兩種方式。</h3>
              <p style={{"margin":"0px","fontSize":"15.5px","lineHeight":"1.7","color":"rgb(63, 70, 63)"}}>差別只在要不要先填評估、看重播。</p>
            </div>
            <div className="l-2" style={{"display":"grid","gridTemplateColumns":"repeat(2, minmax(0px, 1fr))","gap":"16px","alignItems":"stretch"}}>
              <article data-cta-zone="consult" style={{"background":"rgb(255, 255, 246)","border":"2px solid rgb(0, 82, 48)","borderRadius":"4px","padding":"clamp(20px, 3vw, 28px)","display":"flex","flexDirection":"column","gap":"14px","boxShadow":"rgba(0, 82, 48, 0.08) 14px 14px 0px"}}>
                <div style={{"margin":"0px","display":"flex","flexWrap":"wrap","alignItems":"center","gap":"8px"}}>
                  <div className="sc-host-x" style={{"display":"contents"}}><span style={{"display":"inline-flex","alignItems":"center","gap":"var(--space-1)","padding":"6px 12px","borderRadius":"var(--radius-pill)","fontFamily":"var(--font-body)","fontSize":"12.5px","fontWeight":"var(--fw-semibold)","lineHeight":"1.35","whiteSpace":"nowrap","background":"var(--cta-bg)","color":"var(--cta-fg)","border":"1px solid transparent"}}>免費</span></div>
                  <span style={{"fontSize":"13px","fontWeight":"800","color":"rgb(63, 70, 63)"}}>一般流程</span>
                </div>
                <div style={{"display":"flex","flexDirection":"column","gap":"4px"}}>
                  <h4 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","lineHeight":"1.4","color":"rgb(11, 57, 39)"}}>免費一對一諮詢</h4>
                  <p style={{"margin":"0px","fontSize":"15.5px","lineHeight":"1.7","color":"rgb(95, 103, 95)"}}>先了解，再討論</p>
                </div>
                <ul style={{"listStyle":"none","margin":"0px","padding":"0px","display":"flex","flexDirection":"column","gap":"10px","fontSize":"15.5px","lineHeight":"1.6","color":"rgb(26, 26, 26)"}}>
                  <li style={{"display":"flex","alignItems":"center","gap":"10px"}}><span style={{"display":"flex","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="check" aria-hidden="true"></span></span>完成免費出發評估</li>
                  <li style={{"display":"flex","alignItems":"center","gap":"10px"}}><span style={{"display":"flex","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="check" aria-hidden="true"></span></span>觀看說明會重播</li>
                  <li style={{"display":"flex","alignItems":"center","gap":"10px"}}><span style={{"display":"flex","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="check" aria-hidden="true"></span></span>預約免費一對一諮詢</li>
                </ul>
                <p style={{"margin":"0px","fontSize":"14px","lineHeight":"1.65","color":"rgb(95, 103, 95)"}}>不收費，依流程完成即可預約。</p>
                <div className="l-wrapbtn" data-cta-id="consult-free" style={{"display":"flex","marginTop":"auto","paddingTop":"6px"}}>
                  <div className="sc-host-x" style={{"display":"contents"}}><Ireland25Plus8Cta href="/consult" compact label="開始免費出發評估 →" /></div>
                </div>
              </article>
              <article data-cta-zone="consult-paid" style={{"background":"rgb(255, 255, 246)","border":"1px solid rgb(207, 224, 211)","borderRadius":"4px","padding":"clamp(20px, 3vw, 28px)","display":"flex","flexDirection":"column","gap":"14px"}}>
                <div style={{"margin":"0px","display":"flex","flexWrap":"wrap","alignItems":"center","gap":"8px"}}>
                  <div className="sc-host-x" style={{"display":"contents"}}><span style={{"display":"inline-flex","alignItems":"center","gap":"var(--space-1)","padding":"6px 12px","borderRadius":"var(--radius-pill)","fontFamily":"var(--font-body)","fontSize":"12.5px","fontWeight":"var(--fw-semibold)","lineHeight":"1.35","whiteSpace":"nowrap","background":"var(--surface-accent-soft)","color":"var(--color-green)","border":"1px solid var(--border-hairline)"}}>付費</span></div>
                  <span style={{"fontSize":"13px","fontWeight":"800","color":"rgb(63, 70, 63)"}}>免前置</span>
                </div>
                <div style={{"display":"flex","flexDirection":"column","gap":"4px"}}>
                  <h4 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"22px","fontWeight":"900","lineHeight":"1.4","color":"rgb(11, 57, 39)"}}>付費快速諮詢</h4>
                  <p style={{"margin":"0px","fontSize":"15.5px","lineHeight":"1.7","color":"rgb(95, 103, 95)"}}>有方向，就直接聊</p>
                </div>
                <ul style={{"listStyle":"none","margin":"0px","padding":"0px","display":"flex","flexDirection":"column","gap":"10px","fontSize":"15.5px","lineHeight":"1.6","color":"rgb(26, 26, 26)"}}>
                  <li style={{"display":"flex","alignItems":"center","gap":"10px"}}><span style={{"display":"flex","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="check" aria-hidden="true"></span></span>免填完整評估</li>
                  <li style={{"display":"flex","alignItems":"center","gap":"10px"}}><span style={{"display":"flex","color":"rgb(0, 82, 48)"}}><span className="l-i l-i-md" data-icon="check" aria-hidden="true"></span></span>免看說明會重播</li>
                  <li style={{"display":"flex","alignItems":"flex-start","gap":"10px"}}><span style={{"display":"flex","color":"rgb(0, 82, 48)","paddingTop":"3px"}}><span className="l-i l-i-md" data-icon="check" aria-hidden="true"></span></span>透過哩來報名並開課後，退還諮詢費</li>
                </ul>
                <p style={{"margin":"0px","fontSize":"14px","lineHeight":"1.65","color":"rgb(95, 103, 95)"}}>費用與退費條件以哩來正式公告為準。</p>
                <div className="l-wrapbtn" data-cta-id="consult-paid" style={{"display":"flex","marginTop":"auto","paddingTop":"6px"}}>
                  <div className="sc-host-x" style={{"display":"contents"}}><Ireland25Plus8Cta data-paid-consult href="https://lilaiireland.com/language-school-signup/#direct-application-form" compact variant="surface" label="直接預約付費快速諮詢 →" /></div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>
      <section id="faq" className="l-sec" style={{"borderBottom":"1px solid rgb(207, 224, 211)","padding":"96px 0px"}}>
        <div style={{"width":"min(940px, 100% - 40px)","margin":"0px auto","display":"flex","flexDirection":"column","gap":"32px"}}>
          <header style={{"display":"flex","flexDirection":"column","gap":"16px","alignItems":"center","textAlign":"center"}}>
            <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(0, 82, 48)"}}>FREQUENTLY ASKED</p>
            <h2 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(27px, 3.4vw, 42px)","fontWeight":"900","lineHeight":"1.3","color":"rgb(11, 57, 39)"}}>愛爾蘭 25+8 常見問題</h2>
          </header>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <Ireland25Plus8Faq />
          </div>
          <p style={{"margin":"0px","fontSize":"13.5px","lineHeight":"1.65","color":"rgb(95, 103, 95)","textAlign":"center"}}>移民法規、財力要求與學校資格以<a href="https://www.irishimmigration.ie/coming-to-study-in-ireland/what-are-my-study-options/a-third-level-course-or-a-language-course/" target="_blank" rel="noopener noreferrer">Irish Immigration Service</a>最新資料為準。資料整理日期：2026 年 11 月 16 日。</p>
        </div>
      </section>
      <section id="start" data-cta-zone="final" style={{"background":"rgb(11, 57, 39)","padding":"96px 0px"}}>
        <div className="l-split l-auto" style={{"width":"min(1160px, 100% - 40px)","margin":"0px auto","display":"grid","gridTemplateColumns":"minmax(0px, 1fr) minmax(0px, 1fr)","gap":"56px","alignItems":"center"}}>
          <div className="sc-host-x" style={{"display":"contents"}}>
            <figure style={{"margin":"0px","display":"flex","flexDirection":"column","gap":"var(--space-3)"}}>
              <div style={{"position":"relative","aspectRatio":"4 / 3","overflow":"hidden","border":"1px solid var(--border-hairline)","borderRadius":"var(--radius-card)","background":"var(--surface-accent-soft)","boxShadow":"none"}}>
                <img src="/assets/ireland-25-plus-8/photos/final-guinness-cheers.jpg" alt="兩杯健力士啤酒在都柏林高處窗邊乾杯" style={{"width":"100%","height":"100%","objectFit":"cover","display":"block"}} width="1200" height="900" decoding="async" loading="lazy" />
              </div>
            </figure>
          </div>
          <div style={{"display":"flex","flexDirection":"column","gap":"20px","maxWidth":"640px"}}>
            <p style={{"margin":"0px","fontSize":"12px","fontWeight":"900","letterSpacing":"0.09em","textTransform":"uppercase","color":"rgb(255, 190, 18)"}}>YOUR IRELAND JOURNEY STARTS HERE</p>
            <h2 style={{"margin":"0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"clamp(30px, 4vw, 46px)","fontWeight":"900","lineHeight":"1.25","color":"rgb(255, 255, 255)"}}>你的愛爾蘭冒險，從這裡開始。</h2>
            <p style={{"margin":"0px","fontSize":"17px","lineHeight":"1.8","color":"rgba(255, 255, 255, 0.86)"}}>不確定 25+8 適不適合、預算夠不夠、該選哪間學校？不用一開始就想清楚，先說說你的想法，我們一起整理出發方向。</p>
            <div data-cta-id="final-assessment" style={{"display":"flex","marginTop":"4px"}}>
              <div className="sc-host-x" style={{"display":"contents"}}><Ireland25Plus8Cta href="/consult" variant="white" label="免費評估我的愛爾蘭出發計畫" /></div>
            </div>
            <p style={{"margin":"0px","fontSize":"13.5px","lineHeight":"1.65","color":"rgba(255, 255, 255, 0.75)"}}>免費出發評估是了解需求的第一步，不代表保證入學、居留或工作機會。</p>
            <p style={{"margin":"8px 0px 0px","fontFamily":"\"Ireland25 Noto Serif TC\", \"Noto Serif TC\", serif","fontSize":"21px","fontWeight":"700","color":"rgb(255, 190, 18)"}}>一起把夢，過成生活。</p>
          </div>
        </div>
      </section>
      </main>
    <div data-sticky="1" data-cta-id="sticky-assessment" data-show="false" aria-hidden="true">
      <div aria-hidden="true" style={{"display":"grid","gridTemplateColumns":"repeat(4, minmax(0px, 1fr))","gap":"3px","background":"rgb(250, 248, 239)"}}><span className="l-jm" data-state="todo" style={{"display":"block","height":"3px","background":"rgb(207, 224, 211)","transition":"background-color 250ms"}}></span><span className="l-jm" data-state="todo" style={{"display":"block","height":"3px","background":"rgb(207, 224, 211)","transition":"background-color 250ms"}}></span><span className="l-jm" data-state="todo" style={{"display":"block","height":"3px","background":"rgb(207, 224, 211)","transition":"background-color 250ms"}}></span><span className="l-jm" data-state="todo" style={{"display":"block","height":"3px","background":"rgb(207, 224, 211)","transition":"background-color 250ms"}}></span></div>
      <div className="sc-host-x" style={{"display":"contents"}}>
        <div style={{"position":"sticky","bottom":"0px","zIndex":"30","background":"var(--color-header-veil)","backdropFilter":"blur(var(--header-blur))","borderTop":"1px solid var(--border-hairline)","padding":"var(--space-3) var(--gutter-mobile) calc(var(--space-3) + env(safe-area-inset-bottom))","display":"flex","flexDirection":"column","gap":"var(--space-2)"}}>
          <p style={{"fontFamily":"var(--font-body)","fontSize":"var(--fs-small)","lineHeight":"1.5","color":"var(--text-muted)","margin":"0px","textAlign":"center"}}>免費 · 不需要先付款</p>
          <Ireland25Plus8Cta href="/consult" compact label="免費評估我的 25+8 出發計畫" />
        </div>
      </div>
    </div>
    </Ireland25Plus8Interactions>
  );
}
