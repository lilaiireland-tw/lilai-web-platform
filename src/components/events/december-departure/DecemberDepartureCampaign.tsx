import { departureConfig } from "@/content/events/december-departure-config";
import type { EventContent } from "@/lib/events/event-types";
import { DecemberDepartureInteractions } from "./DecemberDepartureInteractions";
import "./december-departure.css";
import "./december-departure-fonts.css";

const instagramLink = <a className="ldc-textlink" href="https://www.instagram.com/lilaiireland/" target="_blank" rel="noopener noreferrer">Instagram 粉絲專頁</a>;
const drawAnnouncement = <>抽獎日期待公布，請關注我們的{instagramLink}，得獎者將另行以 Email 通知。</>;

export function DecemberDepartureCampaign({ event }: { event: EventContent }) {
  const state = event.status === "archived" ? "ended" : event.status;
  const ctaEnabled = event.status !== "archived";
  return <DecemberDepartureInteractions event={event}>
<div id="lilai-dc2026" className="ldc alignfull" lang="zh-Hant" data-ldc-root data-ldc-state={state} data-ldc-server-state={state} data-ldc-locked-amounts="plan:500,planWinners:2,talk:155,talkQuota:20,go:3000,goWinners:3,goPerWinner:1000" data-ldc-version="1.5.0">


{event.status === "draft" && <div data-ldc-draft-only className="ldc-draft" role="note">DRAFT・內部審閱版｜活動辦法仍有 NEEDS_CONFIRMATION 項目，未達正式發布條件。紅色虛線標記只在審閱模式顯示。</div>}
<div className="ldc-main">

<section className="ldc-hero" id="top" aria-labelledby="ldc-h1">
  <div className="ldc-wrap ldc-hero__grid">
    <div className="ldc-hero__text">
      <span className="ldc-eyebrow ldc-eyebrow--hero">LILAI IRELAND · DECEMBER DEPARTURE CAMPAIGN</span>
      <h1 className="ldc-h1" id="ldc-h1"><span className="ldc-h1__main">你的愛爾蘭冒險，<br />從這一步開始。</span><span className="ldc-h1__sub">哩來 12 月出發應援計畫</span></h1>
      <span className="ldc-chip ldc-period">活動期間 2026/12/1–12/31</span>
      <p className="ldc-hero__copy">想去愛爾蘭，卻還在煩惱預算、選校與出發準備？這個 12 月，哩來學長姐團隊準備了三份出發應援，陪你把計畫往前推進一點。</p>
      <div className="ldc-btnrow ldc-hero__ctas">
        <a className="ldc-btn ldc-btn--primary" href={ctaEnabled ? departureConfig.planUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="planUrl" data-track="plan_cta_click" data-track-location="hero">立即完成免費出發評估</a>
        <a className="ldc-btn ldc-btn--ghost" href="#rewards">看看三份出發應援</a>
      </div>
    </div>
    <div className="ldc-hero__visual">
      <div className="ldc-photo">
        <img fetchPriority="high" decoding="async" src="/events/december-departure-2026/team-window.webp" width="1600" height="888" alt="哩來學長姐團隊在窗邊錄節目、聊天" />
        <div className="ldc-stamp" aria-hidden="true"><div><b>DEC 2026</b><strong>12月限定</strong><span>出發應援</span></div></div>
      </div>
      <div className="ldc-caption"><strong>哩來學長姐團隊</strong><span>結合在地學長姐經驗，陪你把出發這件事想清楚。</span></div>
      <div className="ldc-minis">
        <a className="ldc-mini ldc-mini--plan" href="#plan"><div className="ldc-mini__img"><div className="ldc-crop"><img loading="lazy" decoding="async" src="/events/december-departure-2026/rewards/PLAN_Calculator_Product_Hero.webp" width="1200" height="698" alt="《冒險資金計算機》商品形象圖標題" /></div><img loading="lazy" decoding="async" className="ldc-mini__fm" src="/events/december-departure-2026/rewards/PLAN_FamilyMart_500.webp" width="352" height="553" alt="全家 $500 虛擬禮物卡" /></div><div className="ldc-mini__txt"><b>PLAN</b><span>送計算機＋抽 2 位 $500</span></div></a>
        <a className="ldc-mini" href="#talk"><div className="ldc-mini__img"><img loading="lazy" decoding="async" src="/events/december-departure-2026/rewards/TALK_Starbucks_155.webp" width="720" height="720" alt="星巴克 $155 星享飲料券" /></div><div className="ldc-mini__txt"><b>TALK</b><span>前 20 位送 $155</span></div></a>
        <a className="ldc-mini" href="#go"><div className="ldc-mini__img"><img loading="lazy" decoding="async" src="/events/december-departure-2026/rewards/GO_FamilyMart_1000.webp" width="545" height="860" alt="全家 $1,000 禮物卡" /><span style={{"font": "800 14px var(--font-sans)", "color": "#0b3927"}}>3 位</span></div><div className="ldc-mini__txt"><b>GO</b><span>抽 3 位，每位 $1,000</span></div></a>
      </div>
    </div>
  </div>
</section>

<section className="ldc-sec ldc-sec--sage" id="rewards" aria-labelledby="ldc-rewards-h">
  <div className="ldc-wrap">
    <div className="ldc-sechead">
      <span className="ldc-eyebrow">THREE DEPARTURE REWARDS</span>
      <h2 className="ldc-h2" id="ldc-rewards-h">這個 12 月，三份出發應援</h2>
      <p className="ldc-lead">還在規劃的話，從免費出發評估開始；已經準備報名，可以直接參加 GO。免費一對一諮詢則需要先完成評估，再由學長姐團隊確認資格。</p>
    </div>
    <div className="ldc-cards">
      <article className="ldc-card">
        <div className="ldc-card__img"><div className="ldc-pcrop"><img loading="lazy" decoding="async" src="/events/december-departure-2026/rewards/PLAN_Calculator_Product_Hero.webp" width="1200" height="698" alt="《冒險資金計算機》商品形象圖標題" /></div><img loading="lazy" decoding="async" className="ldc-fm" src="/events/december-departure-2026/rewards/PLAN_FamilyMart_500.webp" width="352" height="553" alt="全家 $500 虛擬禮物卡商品圖（LINE 禮物官方圖）" /></div>
        <div className="ldc-card__body">
          <span className="ldc-card__stage">01 PLAN</span>
          <h3 className="ldc-card__title">免費出發評估</h3>
          <p className="ldc-card__reward">送冒險資金計算機，再抽全家 $500 禮物卡。</p>
          <p className="ldc-card__cond">活動期間完成符合資格的免費出發評估。計算機以 Email 人工交付；$500 禮物卡共抽 2 位，非每人皆得。{drawAnnouncement}</p>
          <a className="ldc-card__link" href="#plan">看 PLAN 詳細說明</a>
        </div>
      </article>
      <article className="ldc-card">
        <div className="ldc-card__img"><img loading="lazy" decoding="async" className="ldc-sb" src="/events/december-departure-2026/rewards/TALK_Starbucks_155.webp" width="720" height="720" alt="星巴克 $155 星享飲料券原圖：一杯星冰樂與一杯拿鐵" /></div>
        <div className="ldc-card__body">
          <span className="ldc-card__stage">02 TALK</span>
          <h3 className="ldc-card__title">免費一對一諮詢</h3>
          <p data-ldc-talk="open" className="ldc-card__reward">前 20 位實際完成符合資格的首次免費一對一諮詢，送星巴克 $155 星享飲料券。</p>

          <p className="ldc-card__cond">免費諮詢採資格確認制：完成免費評估、聯繫官方 LINE 並提供 Gmail，團隊人工開放 7 天重播；看完回覆、確認資格後才提供預約連結。</p>
          <a className="ldc-card__link" href={ctaEnabled ? "#talk" : undefined} aria-disabled={!ctaEnabled || undefined} data-track="talk_qualification_cta_click" data-track-location="rewards_card">了解免費諮詢資格</a>
        </div>
      </article>
      <article className="ldc-card">
        <div className="ldc-card__img"><div className="ldc-go-fan"><div className="ldc-go3 ldc-go3--winners"><div className="ldc-go3w"><div className="ldc-go3w__w"><img loading="lazy" decoding="async" className="ldc-go3w__card" src="/events/december-departure-2026/rewards/GO_FamilyMart_1000.webp" width="545" height="860" alt="全家 $1,000 禮物卡（得獎者 1）" /></div><div className="ldc-go3w__w"><img loading="lazy" decoding="async" className="ldc-go3w__card" src="/events/december-departure-2026/rewards/GO_FamilyMart_1000.webp" width="545" height="860" alt="全家 $1,000 禮物卡（得獎者 2）" /></div><div className="ldc-go3w__w"><img loading="lazy" decoding="async" className="ldc-go3w__card" src="/events/december-departure-2026/rewards/GO_FamilyMart_1000.webp" width="545" height="860" alt="全家 $1,000 禮物卡（得獎者 3）" /></div></div><span className="ldc-go3__badge ldc-go3__badge--pill" aria-hidden="true">3 位</span></div></div></div>
        <div className="ldc-card__body">
          <span className="ldc-card__stage">03 GO</span>
          <h3 className="ldc-card__title">12 月成功報名語校</h3>
          <p className="ldc-card__reward">總獎額 $3,000：共抽 3 位，每位全家 $1,000 禮物卡。</p>
          <p className="ldc-card__cond">12/31 前完成訂金支付並繳交學校報名資料，經哩來核對符合資格即可參加，非每位報名者皆得。{drawAnnouncement}</p>
          <a className="ldc-card__link" href="#go">看 GO 詳細說明</a>
        </div>
      </article>
    </div>
  </div>
</section>

<section className="ldc-sec" id="plan" aria-labelledby="ldc-plan-h">
  <div className="ldc-wrap">
    <div className="ldc-split">
      <div className="ldc-prodimg"><img loading="lazy" decoding="async" src="/events/december-departure-2026/rewards/PLAN_Calculator_Product_Hero_Master_1080x1350.webp" width="1080" height="1350" alt="《冒險資金計算機》商品形象圖：大標題、金幣堆疊與筆電中的預算試算畫面" /></div>
      <div className="ldc-col">
        <span className="ldc-tag">01 PLAN・免費出發評估</span>
        <h2 className="ldc-h2" id="ldc-plan-h">想去愛爾蘭？<br />先算算你的出發預算。</h2>
        <p className="ldc-reward">完成免費出發評估，<br />就送你《冒險資金計算機》。</p>
        <ul className="ldc-feats">
          <li><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#005230" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8" y2="11"/><line x1="12" y1="11" x2="12" y2="11"/><line x1="16" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="8" y2="15"/><line x1="12" y1="15" x2="12" y2="15"/><line x1="16" y1="15" x2="16" y2="18"/></svg><span>估算每月生活開銷</span></li>
          <li><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#005230" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg><span>規劃出發資金目標</span></li>
          <li><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#005230" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/><line x1="12" y1="11" x2="12" y2="19"/></svg><span>用 Excel 依自己的條件試算</span></li>
          <li><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#005230" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg><span>完成評估後以 Email 寄送 Excel</span></li>
        </ul>
        <div className="ldc-btnrow"><a className="ldc-btn ldc-btn--primary" href={ctaEnabled ? departureConfig.planUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="planUrl" data-track="plan_cta_click" data-track-location="plan_section">免費評估，領取出發工具</a></div>
        <p className="ldc-hint"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#005230" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>完成評估後，記得留下聯絡方式或私訊官方 LINE，才能接續取得說明分享會重播資訊喔！</span></p>
        {event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・計算機正式交付檔案版本與 Email 寄送時程</span>}
      </div>
    </div>
    <div className="ldc-draw">
      <img loading="lazy" decoding="async" src="/events/december-departure-2026/rewards/PLAN_FamilyMart_500.webp" width="352" height="553" alt="全家 $500 虛擬禮物卡商品圖（LINE 禮物官方圖）" />
      <div style={{"display": "flex", "flexDirection": "column", "gap": "8px"}}>
        <span className="ldc-tag ldc-tag--gold">PLAN 加碼抽獎</span>
        <p className="ldc-draw__t">加碼抽全家 $500 禮物卡！</p>
        <p><strong>共抽 2 位，每位全家 $500 禮物卡。</strong>2026/12/1 起完成符合資格的免費出發評估即可參加，每人限一次（以姓名與 Email 核對），非每人皆得。{drawAnnouncement}完整規則請見<a className="ldc-textlink" href="#terms">活動辦法</a>。</p>
      </div>
    </div>
  </div>
</section>

<section className="ldc-sec" id="contact" aria-labelledby="ldc-contact-h" style={{"paddingTop": "0"}}>
  <div className="ldc-wrap">
    <div className="ldc-contact">
      <div>
        <span className="ldc-tag ldc-tag--gold">下一步・取得重播與諮詢資訊</span>
        <h2 id="ldc-contact-h" style={{"marginTop": "14px"}}>完成評估了？<br />記得跟學長姐打聲招呼！</h2>
        <p className="ldc-contact__body">想取得說明分享會重播，建議留下方便聯繫的 LINE ID 或 IG 帳號，也可以直接私訊哩來官方 LINE，並提供一個用來觀看重播的 Gmail 帳號。學長姐團隊會人工開放 YouTube 重播，觀看權限自開放起 7 天有效。看完後記得回覆我們，團隊確認資格後才會提供免費諮詢預約連結。</p>
        <div className="ldc-btnrow"><a data-ldc-line="ready" className="ldc-btn ldc-btn--primary" href={ctaEnabled ? departureConfig.officialLineUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="officialLineUrl" target="_blank" rel="noopener" data-track="official_line_click" data-track-location="contact">我已完成評估，聯繫哩來領取重播</a><a className="ldc-btn ldc-btn--ghost" href={ctaEnabled ? departureConfig.planUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="planUrl" data-track="plan_cta_click" data-track-location="contact">還沒評估？先完成免費出發評估</a></div>
        <div className="ldc-prefill"><span className="ldc-prefill__k">不知道怎麼開口？可以直接傳：</span><span className="ldc-prefill__msg">「嗨，我已完成免費出發評估，想領取說明分享會重播。請問如何確認我的評估資料？」</span><span className="ldc-prefill__s">核對時提供你填寫評估時的 Email；開放重播時，再提供一個觀看用的 Gmail 帳號。</span></div>
        <div style={{"marginTop": "12px"}}>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・官方 LINE 連結已提供，待實機點擊測試</span>}</div>
      </div>
      <div className="ldc-ways">
        <span className="ldc-ways__t">完成評估後，兩件事</span>
        <ol>
          <li><b>1</b><span><strong>領取冒險資金計算機</strong>：完成符合資格的評估即可領取，計算機以 Email 寄送，同時取得全家 $500 禮物卡抽獎資格（共抽 2 位，非每人皆得）。</span></li>
          <li><b>2</b><span><strong>聯繫哩來，取得說明分享會重播</strong>：留下 LINE ID／IG，或主動私訊官方 LINE。學長姐以你的評估 Email 核對，再以你提供的 Gmail 人工開放 7 天 YouTube 重播；看完回覆我們，由團隊確認免費諮詢資格，符合資格者才會收到預約連結。</span></li>
        </ol>
        <p className="ldc-ways__tip">留了 LINE ID 或 IG，不代表一定能順利聯繫上。如果尚未收到我們的聯繫，也歡迎主動私訊哩來官方 LINE。</p>
        <p className="ldc-privacy">留下的聯絡方式依評估表單的同意條款與<a href="https://lilaiireland.com/agreement/">隱私權政策</a>使用。</p>
        {event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・計算機寄送時程；同意條款是否涵蓋活動聯繫、重播 Gmail 與抽獎核對</span>}
      </div>
    </div>
  </div>
</section>

<section className="ldc-sec ldc-sec--card" id="talk" aria-labelledby="ldc-talk-h">
  <div className="ldc-wrap">
    <div className="ldc-split ldc-split--rev">
      <div className="ldc-col">
        <span className="ldc-tag">02 TALK・免費一對一諮詢</span>
        <h2 className="ldc-h2" id="ldc-talk-h">有些出發問題，<br />找學長姐聊聊就清楚了。</h2>
        <p className="ldc-lead">完成免費出發評估後，記得留下 LINE／IG 聯絡方式，或直接私訊哩來官方 LINE！提供觀看用的 Gmail 後，學長姐團隊會人工開放 7 天的說明分享會重播；看完回覆我們，團隊確認資格後才提供免費一對一諮詢預約連結。</p>
        <p className="ldc-small">免費諮詢採資格確認制，連結由學長姐團隊人工提供，官網沒有公開的免費諮詢預約入口；和官網付費的「一對一語校出發諮詢」不同。</p>
        <div className="ldc-btnrow"><a data-ldc-line="ready" className="ldc-btn ldc-btn--primary" href={ctaEnabled ? departureConfig.officialLineUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="officialLineUrl" target="_blank" rel="noopener" data-track="official_line_click" data-track-location="talk_section">我已完成評估，聯繫哩來領取重播</a><a className="ldc-btn ldc-btn--ghost" href={ctaEnabled ? departureConfig.planUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="planUrl" data-track="plan_cta_click" data-track-location="talk_section">先完成免費出發評估</a></div>
      </div>
      <div className="ldc-talkvis">
        <div className="ldc-photo"><img loading="lazy" decoding="async" src="/events/december-departure-2026/team-studio.webp" width="624" height="347" alt="哩來學長姐團隊在錄音室對談" /></div>
        <img loading="lazy" decoding="async" className="ldc-talkvis__sb" src="/events/december-departure-2026/rewards/TALK_Starbucks_155.webp" width="720" height="720" alt="星巴克 $155 星享飲料券原圖" />
      </div>
    </div>
    <div className="ldc-qual" id="talk-flow">
      <div className="ldc-qual__head"><span className="ldc-eyebrow">HOW IT WORKS</span><h3>免費一對一諮詢，這樣取得</h3></div>
      <ol className="ldc-flow"><li className="ldc-step"><span className="ldc-step__n">01</span><div className="ldc-step__body"><span className="ldc-step__who">你</span><span className="ldc-step__t">完成免費評估</span><span className="ldc-step__d">在免費出發評估填寫你的出發狀況。</span></div></li><li className="ldc-step"><span className="ldc-step__n">02</span><div className="ldc-step__body"><span className="ldc-step__who">你</span><span className="ldc-step__t">聯繫學長姐</span><span className="ldc-step__d">留下 LINE ID 或 IG 帳號，或私訊官方 LINE；等學長姐回覆，雙方聯繫上才算完成。還沒收到聯繫的話，歡迎主動私訊。</span></div></li><li className="ldc-step ldc-step--team"><span className="ldc-step__n">03</span><div className="ldc-step__body"><span className="ldc-step__who">學長姐團隊／你</span><span className="ldc-step__t">開放 7 天重播</span><span className="ldc-step__d">提供觀看用的 Gmail 帳號，學長姐團隊人工開放 YouTube 重播；觀看權限自開放起 7 天有效。</span></div></li><li className="ldc-step"><span className="ldc-step__n">04</span><div className="ldc-step__body"><span className="ldc-step__who">你</span><span className="ldc-step__t">回覆確認</span><span className="ldc-step__d">看完後，主動透過官方 LINE 或原本的聯絡管道回覆我們；重播觀看以你的回覆為準。</span></div></li><li className="ldc-step ldc-step--team"><span className="ldc-step__n">05</span><div className="ldc-step__body"><span className="ldc-step__who">學長姐團隊</span><span className="ldc-step__t">取得諮詢連結</span><span className="ldc-step__d">團隊確認資格後，提供免費一對一諮詢的專屬預約連結。</span></div></li></ol>
      <div className="ldc-legend"><span><i></i>你要做的事</span><span><i className="t"></i>學長姐團隊人工處理</span></div>
      <p className="ldc-qual__note">評估完成後不會自動開放重播，加入官方 LINE 好友也不等於已完成聯繫；看完重播後也不會自動寄出預約連結。每一步都由學長姐團隊確認後提供。</p>
    </div>
    <div className="ldc-gift">
      <span data-ldc-talk="open" className="ldc-badge">限前 <b>20</b> 位</span>
      <div className="ldc-col" style={{"gap": "14px"}}>
        <div className="ldc-contents" data-ldc-talk="open">
          <p className="ldc-benefit">前 20 位實際完成符合資格的首次免費一對一諮詢，贈星巴克 $155 星享飲料券。</p>
          <div className="ldc-rules">依實際完成諮詢的時間排序，不是評估或預約順序；每人限一次，2027 年 1 月統一派發。完成評估或預約諮詢，不代表已保留星巴克贈禮名額。前 20 位是贈禮名額，不是免費諮詢的總名額，額滿後不再提供新的贈禮資格。</div>
        </div>

      </div>
    </div>
  </div>
</section>

<section className="ldc-sec" id="go" aria-labelledby="ldc-go-h">
  <div className="ldc-wrap">
    <div className="ldc-split">
      <div className="ldc-gocards">
        <div className="ldc-gocards__set"><div className="ldc-go3 ldc-go3--winners"><div className="ldc-go3w"><div className="ldc-go3w__w"><img loading="lazy" decoding="async" className="ldc-go3w__card" src="/events/december-departure-2026/rewards/GO_FamilyMart_1000.webp" width="545" height="860" alt="全家 $1,000 禮物卡（得獎者 1）" /><span className="ldc-go3w__label ldc-go3w__label--md">得獎者 1</span></div><div className="ldc-go3w__w"><img loading="lazy" decoding="async" className="ldc-go3w__card" src="/events/december-departure-2026/rewards/GO_FamilyMart_1000.webp" width="545" height="860" alt="全家 $1,000 禮物卡（得獎者 2）" /><span className="ldc-go3w__label ldc-go3w__label--md">得獎者 2</span></div><div className="ldc-go3w__w"><img loading="lazy" decoding="async" className="ldc-go3w__card" src="/events/december-departure-2026/rewards/GO_FamilyMart_1000.webp" width="545" height="860" alt="全家 $1,000 禮物卡（得獎者 3）" /><span className="ldc-go3w__label ldc-go3w__label--md">得獎者 3</span></div></div></div></div>
        <span className="ldc-eq">共 3 位・每位 NT$1,000</span>
      </div>
      <div className="ldc-col">
        <span className="ldc-tag">03 GO・12 月成功報名</span>
        <h2 className="ldc-h2" id="ldc-go-h">決定出發了？<br />再為你加碼一份祝福。</h2>
        <p className="ldc-reward">12 月成功報名，<br />抽全家 NT$3,000 禮物卡！</p>
        <p className="ldc-lead"><strong>總獎額 NT$3,000｜共抽 3 位，每位全家 NT$1,000 禮物卡。</strong>2026/12/31 前完成訂金支付並繳交學校報名所需資料，經哩來核對符合資格，即可參加抽獎；不需要先完成免費評估或免費諮詢。非每位報名者皆可獲得。{drawAnnouncement}</p>
        <div className="ldc-btnrow"><a className="ldc-btn ldc-btn--primary" href={ctaEnabled ? departureConfig.goUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="goUrl" data-track="go_cta_click" data-track-location="go_section">了解適合我的語言學校方案</a></div>
        {event.status === "draft" && <span className="ldc-contents" data-ldc-draft-only><span className="ldc-note">NEEDS_CONFIRMATION・GO 獎項改為 3 位各 $1,000（原寫法為單一得獎者拿 3 張）是否影響先前已公開的承諾</span><span className="ldc-note">內部：取消報名、訂金退款與已領禮券的處理規則待契約與法務審查，未核准前不得對外公布</span></span>}
      </div>
    </div>
  </div>
</section>

<section className="ldc-sec ldc-sec--sage" id="why" aria-labelledby="ldc-why-h">
  <div className="ldc-wrap">
    <div className="ldc-split">
      <div className="ldc-col" style={{"paddingTop": "8px"}}>
        <span className="ldc-eyebrow">WHY LILAI</span>
        <h2 className="ldc-h2" id="ldc-why-h">不只是幫你選學校，<br />而是陪你把出發想清楚。</h2>
        <p className="ldc-lead">哩來學長姐團隊結合愛爾蘭在地生活經驗與過來人的視角，從出發準備、語校選擇到生活規劃，陪你整理資訊，找到適合自己的下一步。</p>
        <a className="ldc-textlink" href="https://g.page/r/CWJ8OfbyjJMKEBE/review" target="_blank" rel="noopener">看學弟妹在 Google 上的真實回饋</a>
      </div>
      <div className="ldc-hero__visual ldc-why__photo"><div className="ldc-photo"><img loading="lazy" decoding="async" src="/events/december-departure-2026/team-window.webp" width="1600" height="888" alt="哩來學長姐團隊一起討論出發規劃" /></div></div>
    </div>
    <div className="ldc-values">
      <div className="ldc-value"><span className="ldc-value__n">01</span><h3>在地學長姐經驗</h3><p>用愛爾蘭在地生活經驗和過來人的視角，補上查資料看不到的細節。</p></div>
      <div className="ldc-value"><span className="ldc-value__n">02</span><h3>依個人需求提供規劃方向</h3><p>預算、城市、語校放在一起看，找出適合你的下一步。</p></div>
      <div className="ldc-value"><span className="ldc-value__n">03</span><h3>從行前準備到落地生活的支持</h3><p>出發準備、語校選擇到抵達後的生活規劃，一路陪你整理資訊。</p></div>
    </div>
  </div>
</section>

<section className="ldc-sec" id="join" aria-labelledby="ldc-join-h">
  <div className="ldc-wrap">
    <div className="ldc-sechead">
      <span className="ldc-eyebrow">CHOOSE YOUR ROUTE</span>
      <h2 className="ldc-h2" id="ldc-join-h">現在的你，最適合哪一步？</h2>
      <p className="ldc-lead">依你現在的階段，選一條路線就好。</p>
    </div>
    <div className="ldc-routes">
      <div className="ldc-routeAB">
        <span className="ldc-routeAB__k">路線 A・PLAN → TALK</span>
        <h3>還在規劃愛爾蘭</h3>
        <ol className="ldc-path"><li>完成免費出發評估</li><li>聯繫官方 LINE，提供 Gmail 取得 7 天重播</li><li>看完重播後回覆確認</li><li>符合資格者，預約免費一對一諮詢</li></ol>
        <p className="ldc-routeAB__note">可以只參加 PLAN：完成符合資格的免費評估，就能領取冒險資金計算機並取得全家 $500 抽獎資格（共抽 2 位），不一定要進入 TALK。</p>
        <div className="ldc-btnrow"><a className="ldc-btn ldc-btn--primary" href={ctaEnabled ? departureConfig.planUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="planUrl" data-track="plan_cta_click" data-track-location="join_route_a">開始免費出發評估</a><a className="ldc-textlink" href={ctaEnabled ? "#talk-flow" : undefined} aria-disabled={!ctaEnabled || undefined} data-track="talk_qualification_cta_click" data-track-location="join_route_a">了解免費諮詢資格</a></div>
      </div>
      <div className="ldc-routeAB">
        <span className="ldc-routeAB__k">路線 B・GO</span>
        <h3>已經準備好報名</h3>
        <ol className="ldc-path"><li>直接了解語校方案</li><li>12/31 前付訂金並交齊報名資料</li><li>經哩來核對後參加 GO 抽獎（共 3 位，每位 $1,000）</li></ol>
        <p className="ldc-routeAB__note">不需要先完成免費評估或免費諮詢。</p>
        <div className="ldc-btnrow"><a className="ldc-btn ldc-btn--primary" href={ctaEnabled ? departureConfig.goUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="goUrl" data-track="go_cta_click" data-track-location="join_route_b">了解語校報名方案</a></div>
      </div>
    </div>
  </div>
</section>

<section className="ldc-sec ldc-sec--card" id="faq" aria-labelledby="ldc-faq-h">
  <div className="ldc-wrap">
    <div className="ldc-sechead"><span className="ldc-eyebrow">FAQ</span><h2 className="ldc-h2" id="ldc-faq-h">常見問題</h2></div>
    <div className="ldc-faq">
      <div className="ldc-faq__item" data-faq="q1"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q1-btn" aria-expanded="false" aria-controls="ldc-faq-q1">三個活動一定要全部參加嗎？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q1" role="region" aria-labelledby="ldc-faq-q1-btn"><p>不用。只想先算預算，參加 PLAN 就好；已經準備報名，可以直接參加 GO。免費一對一諮詢（TALK）則需要先完成免費評估，聯繫學長姐團隊、看完 7 天重播並回覆後，由團隊確認資格。</p></div></div>
      <div className="ldc-faq__item" data-faq="q2"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q2-btn" aria-expanded="false" aria-controls="ldc-faq-q2">完成免費出發評估，就一定能得到 Excel 嗎？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q2" role="region" aria-labelledby="ldc-faq-q2-btn"><p>活動期間完成符合資格的免費出發評估，就能免費領取《冒險資金計算機》Excel 工具，以 Email 寄送。這份工具不是抽獎，也不需要另外留下 LINE ID 才能領取。</p>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・正式交付檔案版本與寄送時程</span>}</div></div>
      <div className="ldc-faq__item" data-faq="q3"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q3-btn" aria-expanded="false" aria-controls="ldc-faq-q3">完成評估就能拿到 $500 禮物卡嗎？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q3" role="region" aria-labelledby="ldc-faq-q3-btn"><p>不一定。全家 $500 禮物卡是抽獎：完成符合資格的免費出發評估就能參加，共抽 2 位、每位 $500，非每人皆得。{drawAnnouncement}</p>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・備取回覆期限與發獎日期</span>}</div></div>
      <div className="ldc-faq__item" data-faq="q4"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q4-btn" aria-expanded="false" aria-controls="ldc-faq-q4">完成免費評估後，如何觀看說明分享會重播？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q4" role="region" aria-labelledby="ldc-faq-q4-btn"><p>完成評估後，建議留下 LINE ID 或 IG 帳號，或直接私訊<a data-ldc-line="ready" href={ctaEnabled ? departureConfig.officialLineUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="officialLineUrl" target="_blank" rel="noopener" data-track="official_line_click" data-track-location="faq">哩來官方 LINE</a>。學長姐回覆、雙方聯繫上之後，請提供一個觀看用的 Gmail 帳號，團隊會人工開放 YouTube 重播，觀看權限自開放起 7 天有效。如果尚未收到我們的聯繫，也歡迎主動私訊哩來官方 LINE。</p>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・YouTube 七天授權與撤銷尚未實測</span>}</div></div>
      <div className="ldc-faq__item" data-faq="q5"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q5-btn" aria-expanded="false" aria-controls="ldc-faq-q5">看完重播，就可以直接預約免費諮詢嗎？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q5" role="region" aria-labelledby="ldc-faq-q5-btn"><p>觀看完畢後，請再次聯繫哩來學長姐團隊確認。符合免費諮詢資格者，將由團隊提供專屬預約連結。重播觀看是以你的回覆為準，系統不會自動判定。</p></div></div>
      <div className="ldc-faq__item" data-faq="q8"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q8-btn" aria-expanded="false" aria-controls="ldc-faq-q8">星巴克飲料券是預約成功就送嗎？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q8" role="region" aria-labelledby="ldc-faq-q8-btn"><p>不是。活動期間前 20 位符合資格且實際完成首次免費一對一諮詢者，才能獲得星巴克 $155 星享飲料券，於 2027 年 1 月統一派發。完成評估或預約諮詢，不代表已保留贈禮名額。</p></div></div>
      <div className="ldc-faq__item" data-faq="q13"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q13-btn" aria-expanded="false" aria-controls="ldc-faq-q13">可以跳過免費評估，直接報名語校嗎？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q13" role="region" aria-labelledby="ldc-faq-q13-btn"><p>可以。已準備好出發的學生，可直接了解語校方案及報名方式。2026/12/31 前完成訂金支付並繳交學校報名資料、經哩來核對符合資格者，可以參加 GO 抽獎（共 3 位，每位全家 $1,000 禮物卡）。</p></div></div>
      <div className="ldc-faq__item" data-faq="q14"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q14-btn" aria-expanded="false" aria-controls="ldc-faq-q14">如果對獎品與抽獎規則有疑問，該如何聯絡哩來？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q14" role="region" aria-labelledby="ldc-faq-q14-btn"><p>可以直接私訊<a data-ldc-line="ready" href={ctaEnabled ? departureConfig.officialLineUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="officialLineUrl" target="_blank" rel="noopener" data-track="official_line_click" data-track-location="faq">哩來官方 LINE</a>，或寫信到 <a href="mailto:lilaiireland@gmail.com">lilaiireland@gmail.com</a>、到 Instagram <a href="https://www.instagram.com/lilaiireland/" target="_blank" rel="noopener">@lilaiireland</a> 私訊我們。</p>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・OFFICIAL_LINE_URL</span>}</div></div>
      <div className="ldc-faq__moreblock"><button type="button" className="ldc-faq__more" data-faq="more" aria-expanded="false" aria-controls="ldc-faq-morelist">查看更多常見問題（8）</button><div className="ldc-faq__morelist" hidden id="ldc-faq-morelist">
        <div className="ldc-faq__item" data-faq="q6"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q6-btn" aria-expanded="false" aria-controls="ldc-faq-q6">一定要提供 LINE ID 和 IG 帳號嗎？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q6" role="region" aria-labelledby="ldc-faq-q6-btn"><p>不需要同時提供兩種聯絡方式。建議至少提供一個可聯繫的管道，也可以直接透過<a data-ldc-line="ready" href={ctaEnabled ? departureConfig.officialLineUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="officialLineUrl" target="_blank" rel="noopener" data-track="official_line_click" data-track-location="faq">哩來官方 LINE</a>主動聯繫。</p></div></div>
        <div className="ldc-faq__item" data-faq="q6b"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q6b-btn" aria-expanded="false" aria-controls="ldc-faq-q6b">加入哩來官方 LINE 好友，就算完成聯繫了嗎？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q6b" role="region" aria-labelledby="ldc-faq-q6b-btn"><p>還不算。加入好友後，請傳訊息給我們，例如「我已完成免費出發評估，想領取說明分享會重播」。學長姐回覆並用你評估時的 Email 核對資料後，才算聯繫上。</p></div></div>
        <div className="ldc-faq__item" data-faq="q7"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q7-btn" aria-expanded="false" aria-controls="ldc-faq-q7">免費諮詢可以直接從官網預約嗎？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q7" role="region" aria-labelledby="ldc-faq-q7-btn"><p>免費諮詢採資格確認制，符合條件的學生會由哩來學長姐團隊提供預約連結。</p></div></div>
        <div className="ldc-faq__item" data-faq="q9"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q9-btn" aria-expanded="false" aria-controls="ldc-faq-q9">如果前 20 位已額滿怎麼辦？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q9" role="region" aria-labelledby="ldc-faq-q9-btn"><p>額滿後就不再提供新的星巴克贈禮資格。前 20 位只是贈禮名額，不是免費諮詢的名額，仍歡迎了解適合你的諮詢方式。頁面不會顯示即時剩餘名額。</p></div></div>
        <div className="ldc-faq__item" data-faq="q10"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q10-btn" aria-expanded="false" aria-controls="ldc-faq-q10">星巴克飲料券什麼時候發送？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q10" role="region" aria-labelledby="ldc-faq-q10-btn"><p>2027 年 1 月統一派發，每人限領一次。</p>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・星巴克飲料券派發管道</span>}</div></div>
        <div className="ldc-faq__item" data-faq="q11"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q11-btn" aria-expanded="false" aria-controls="ldc-faq-q11">成功報名語校如何認定？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q11" role="region" aria-labelledby="ldc-faq-q11-btn"><p>2026/12/31 前完成訂金支付，並繳交學校報名所需資料，經哩來核對符合資格，即視為成功報名。</p>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・正式活動辦法與條款審核</span>}</div></div>
        <div className="ldc-faq__item" data-faq="q12"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q12-btn" aria-expanded="false" aria-controls="ldc-faq-q12">GO 的 $3,000 是一個人拿到嗎？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q12" role="region" aria-labelledby="ldc-faq-q12-btn"><p>不是。GO 總獎額 NT$3,000，共抽 3 位得獎者，每位獲得一張全家 NT$1,000 禮物卡；不是一位得獎者拿 3 張，也不是每位報名者都會收到。{drawAnnouncement}</p></div></div>
        <div className="ldc-faq__item" data-faq="q15"><h3 className="ldc-faq__h"><button type="button" className="ldc-faq__btn" id="ldc-faq-q15-btn" aria-expanded="false" aria-controls="ldc-faq-q15">中獎後怎麼領獎？</button></h3><div className="ldc-faq__a" hidden id="ldc-faq-q15" role="region" aria-labelledby="ldc-faq-q15-btn"><p>我們會以 Email 通知中獎者，得獎名單以暱稱或去識別化姓名公布（例如「夏○皓」）。正取需於通知後 7 日內回覆；PLAN 與 GO 各設一位備取，正取逾期未回覆時依正式辦法通知備取，備取也未回覆則該獎項不再遞補。獎品透過 LINE 禮物發送。</p>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・備取回覆期限起訖、獎品發放日期、LINE 禮物收件資訊、公告方式</span>}</div></div>
      </div></div>
    </div>
  </div>
</section>

<section className="ldc-sec" id="terms" aria-labelledby="ldc-terms-h">
  <div className="ldc-wrap">
    <div className="ldc-sechead"><span className="ldc-eyebrow">OFFICIAL TERMS</span><h2 className="ldc-h2" id="ldc-terms-h">活動辦法與注意事項</h2></div>
    <p className="ldc-disclaimer">本活動由哩來愛爾蘭自行舉辦，並非星巴克或全家便利商店官方合作活動。</p>
    <dl className="ldc-terms">
      <div><dt>主辦單位</dt><dd><span>哩來愛爾蘭 Lilai Ireland</span>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・正式主辦公司名稱</span>}</dd></div>
      <div><dt>活動期間</dt><dd><span>2026/12/1–12/31</span></dd></div>
      <div><dt>活動參加資格</dt><dd><span>PLAN：2026/12/1 起完成符合資格的免費出發評估，每人限一次，以姓名與 Email 核對重複紀錄。TALK：依下方免費諮詢資格流程。GO：2026/12/31 前完成訂金支付並繳交學校報名所需資料，經哩來核對符合資格，不需先完成免費評估或免費諮詢。</span>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・個資與活動條款最終審核</span>}</dd></div>
      <div><dt>免費評估贈品與抽獎規則</dt><dd><span>完成符合資格的免費出發評估，可免費領取《冒險資金計算機》Excel 工具（以 Email 寄送），並取得全家 NT$500 虛擬禮物卡抽獎資格；共抽 2 位，非每人皆得。</span>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・計算機正式交付檔案版本與寄送時程</span>}</dd></div>
      <div><dt>免費諮詢資格與前 20 位認定標準</dt><dd><span>免費一對一諮詢採資格確認制：完成免費出發評估並與哩來取得聯繫、提供觀看用的 Gmail 帳號後，由學長姐團隊人工開放 YouTube 說明分享會重播，觀看權限自開放起 7 天有效；觀看後回覆確認，經團隊確認資格者取得專屬預約連結。星巴克 $155 星享飲料券限本次活動前 20 位符合資格且實際完成首次免費一對一諮詢者，依諮詢實際完成時間排序（非評估或預約順序），每人限一次，2027 年 1 月統一派發；額滿後不再提供新的贈禮資格。</span>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・免費諮詢資格條件是否對外說明</span>}</dd></div>
      <div><dt>成功報名認定標準</dt><dd><span>2026/12/31 前完成訂金支付，並繳交學校報名所需資料，經哩來核對符合資格。</span>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・條款審核；GO 獎項變更是否影響先前公開承諾</span>}</dd></div>
      <div><dt>抽獎得獎人數</dt><dd><span>PLAN：共 2 位，每位全家 NT$500 虛擬禮物卡。GO：共 3 位，每位全家 NT$1,000 虛擬禮物卡（總獎額 NT$3,000）。PLAN 與 GO 各另設 1 位備取。</span></dd></div>
      <div><dt>抽獎日期</dt><dd><span>PLAN 與 GO 統一抽獎，日期待公布，請關注我們的{instagramLink}。</span></dd></div>
      <div><dt>得獎通知方式</dt><dd><span>以 Email 通知中獎者；得獎名單以暱稱或去識別化姓名公布（例如「夏○皓」）。</span><span className="ldc-tbd">（待補：得獎名單公布管道與日期）</span>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION</span>}</dd></div>
      <div><dt>領獎期限與方法</dt><dd><span>正取須於通知後 7 日內回覆；逾期未回覆，依正式辦法通知備取；備取也未回覆，該獎項不再遞補。獎品透過 LINE 禮物發送。</span><span className="ldc-tbd">（待補：備取回覆期限起訖、獎品發放日期、LINE 禮物收件資訊）</span>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・備取通知及發獎完整細則</span>}</dd></div>
      <div><dt>禮券使用與有效期限</dt><dd><span className="ldc-tbd">（待補）</span>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION</span>}</dd></div>
      <div><dt>個人資料使用與隱私告知</dt><dd><span>網站隱私權政策：<a href="https://lilaiireland.com/agreement/">lilaiireland.com/agreement</a></span>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION・本活動的個資使用說明</span>}</dd></div>
      <div><dt>稅務與依法應遵守事項</dt><dd><span className="ldc-tbd">（待補）</span>{event.status === "draft" && <span data-ldc-draft-only className="ldc-note">NEEDS_CONFIRMATION</span>}</dd></div>
    </dl>
  </div>
</section>

<section className="ldc-final" aria-labelledby="ldc-final-h">
  <div className="ldc-wrap">
    <h2 id="ldc-final-h">出發不需要一步到位，<br />先走現在這一步。</h2>
    <p>無論你還在觀望，還是已經準備好出發，哩來學長姐團隊都希望陪你把下一步想清楚。</p>
    <div className="ldc-btnrow">
      <a className="ldc-btn ldc-btn--gold" href={ctaEnabled ? departureConfig.planUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="planUrl" data-track="plan_cta_click" data-track-location="final">立即完成免費出發評估</a>
      <a className="ldc-btn ldc-btn--onDark" href="#join">了解其他出發方式</a>
    </div>
    <p className="ldc-final__slogan">一起把夢，過成生活。</p>
  </div>
</section>
</div>

<div className="ldc-sticky">
  <a className="ldc-btn ldc-btn--primary" href={ctaEnabled ? departureConfig.planUrl : undefined} aria-disabled={!ctaEnabled || undefined} data-ldc-href="planUrl" data-track="plan_cta_click" data-track-location="sticky">免費出發評估</a>
  <a className="ldc-sticky__link" href="#rewards">查看三份應援</a>
  {event.status === "draft" && <span data-ldc-draft-only className="ldc-sticky__safe" aria-hidden="true">LINE／<br />Cookie<br />保留區</span>}
</div>
</div>
  </DecemberDepartureInteractions>;
}
