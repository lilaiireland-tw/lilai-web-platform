"use client";

import { submissionAttribution } from "@/lib/analytics/attribution-schema";
import { useEffect, useRef, useState } from "react";
import { createConsultAnalytics } from "@/lib/analytics/consult";
import { DISCOVERY_QUESTION, toggleDiscoveryChannel, type DiscoveryChannel } from "@/lib/discovery";
import { CONSENT_CHANGE_EVENT } from "@/lib/analytics/consent";
import { trackMetaAssessmentPixel } from "@/lib/analytics/meta-assessment";
import { getAttributionTracker, type AttributionSnapshot } from "@/lib/analytics/attribution";
import {
  assessmentResourceCopy,
  classifyLead,
  classifyStage,
  getAssessmentContent,
  getBlockerDiagnosis,
  getRouteRecommendation,
  getTimeAnchor,
  type AssessmentData,
} from "@/lib/consult/assessment";
import {
  trackConsultationConversion,
  type GoogleAdsConversionGuard,
} from "@/lib/analytics/google-ads";
import {
  runAccuracyFeedbackSubmission,
  runConsultationSubmission,
  type ConsultationSubmissionGate,
} from "@/lib/consult/submission";
import { requestConsultation, RECEIPT_UNCONFIRMED } from "@/lib/consult/request";
import { assessmentFormContract, benefits, contactPreferences, faqs, heroImages, optionLabels, options, privacyNotice, nextStepInvitation } from "./consult-content";
import styles from "./consultation.module.css";

const TEAM_EMAIL = "lilaiireland@gmail.com";
const RESOURCE_LINK = "https://linktr.ee/lilaiireland";
const WEBINAR_DISCOUNT = { original_price: "NT$500", discount_price: "NT$250" };
const LINE_LINK = "https://line.me/R/ti/p/@138pukoz";

type ChoiceName = keyof typeof options;
type FormValues = {
  name: string; nickname: string; email: string; instagram: string; lineId: string;
  location: string; awareness: string; timeline: string; plan: string;
  workIntention: string; goals: string[]; englishGoal: string; lifeChange: string;
  barriers: string[]; cityPreference: string; budget: string; resources: string[];
  webinar: string[]; contactConsent: boolean; marketingConsent: boolean;
  discoveryChannels: (typeof options.discoveryChannels)[number][]; discoveryOther: string;
};

const initialValues: FormValues = {
  name: "", nickname: "", email: "", instagram: "", lineId: "", location: "",
  awareness: "", timeline: "", plan: "", workIntention: "", goals: [],
  englishGoal: "", lifeChange: "", barriers: [], cityPreference: "", budget: "",
  resources: [], webinar: [], contactConsent: false, marketingConsent: false,
  discoveryChannels: [], discoveryOther: "",
};

const stepFields: Record<number, (keyof FormValues)[]> = {
  1: ["name", "nickname", "email", "instagram", "lineId", "location"],
  2: ["awareness", "timeline", "plan"],
  3: ["workIntention", "goals", "englishGoal"],
  4: ["barriers", "cityPreference", "budget", "resources"],
  5: [],
};

const errorCopy: Record<string, string> = {
  name: "請填寫姓名", nickname: "請填寫暱稱", email: "請填寫正確的 Email 格式",
  instagram: "Instagram 帳號請控制在 100 字元以內", lineId: "LINE ID 請控制在 100 字元以內",
  location: "請選擇所在地", awareness: "請選擇了解程度", timeline: "請選擇出發時間",
  plan: "請選擇感興趣的方案", workIntention: "請選擇一個選項", goals: "請至少選擇一個選項",
  englishGoal: "請選擇一個選項", barriers: "請至少選擇一個選項",
  cityPreference: "請選擇一個選項", budget: "請選擇預算區間", resources: "請至少選擇一個選項",
};

const fieldLimits: Partial<Record<keyof FormValues, number>> = {
  name: 100, nickname: 100, email: 254, instagram: 100, lineId: 100, lifeChange: 3000, discoveryOther: 200,
};

function cx(...names: (string | false | undefined)[]) {
  return names.filter(Boolean).join(" ");
}

function FieldError({ field, errors, message }: { field: string; errors: Set<string>; message?: string }) {
  return <span id={`${field}-error`} className={cx(styles.fieldError, errors.has(field) && styles.show)}>{message || errorCopy[field]}</span>;
}

function OptionGroup({
  name, values, value, onChange, multiple = false, singleColumn = false,
}: {
  name: ChoiceName;
  values: readonly string[];
  value: string | string[];
  onChange: (value: string) => void;
  multiple?: boolean;
  singleColumn?: boolean;
}) {
  const selected = (option: string) => Array.isArray(value) ? value.includes(option) : value === option;
  return (
    <div role="group" aria-labelledby={`${name}-label`} className={cx(styles.optionsGrid, singleColumn && styles.singleCol)} id={`${name}-options`}>
      {values.map(option => (
        <label key={option} className={cx(styles.optionItem, selected(option) && styles.selected)} data-value={option}>
          <input type={multiple ? "checkbox" : "radio"} name={name} value={option} checked={selected(option)} onChange={() => onChange(option)} />
          <span className={cx(styles.optionCustomCheck, multiple && styles.checkbox)} />
          <span className={styles.optionText}>{optionLabels[name]?.[option] || option}</span>
        </label>
      ))}
    </div>
  );
}

function StageCta({ type, followUp }: { type: string; followUp: string }) {
  return (
    <div className={cx(styles.resultCtaBox, (type === "twentyfive_plus8" || type === "action_consult") && styles.resultCtaBoxAction)}>
      <p className={styles.resultCtaLabel}>✦ 你的下一步</p>
      <div className={styles.resultCtaItem}>
        <div className={styles.resultCtaTitle}>免費索取《歐洲漫遊錄》說明會重播</div>
        <div className={styles.resultCtaDesc}>{assessmentResourceCopy}</div>
        <a href={LINE_LINK} target="_blank" rel="noreferrer" className={styles.resultCtaBtn}>加入 LINE 免費索取重播</a>
        <a href={`mailto:${TEAM_EMAIL}`} className={cx(styles.resultCtaBtn, styles.resultCtaBtnSecondary)}>透過 Email 索取重播</a>
      </div>
      <div className={styles.resultCtaDivider}>觀看後的下一步</div>
      <div className={styles.resultCtaItem}>
        <div className={styles.resultCtaTitle}>免費一對一諮詢</div>
        <div className={styles.resultCtaDesc}>觀看重播後，可透過 LINE 或回覆報告 Email 預約，一起確認學校、預算與出發安排。</div>
        <a href={LINE_LINK} target="_blank" rel="noreferrer" className={styles.resultCtaBtn}>透過 LINE 預約免費一對一諮詢</a>
      </div>
      {followUp.split("\n").map(message => <p key={message} className={styles.resultCtaDesc}>{message}</p>)}
    </div>
  );
}

export function ConsultationPage({ googleAdsEnabled }: { googleAdsEnabled: boolean }) {
  const [slide, setSlide] = useState(0);
  const [step, setStep] = useState(1);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Set<string>>(new Set());
  const [barrierLimit, setBarrierLimit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<null | { data: AssessmentData; stageInfo: ReturnType<typeof getAssessmentContent>; stageName: string; leadQuality: string }>(null);
  const [submitError, setSubmitError] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const feedbackGate = useRef<ConsultationSubmissionGate>({ inFlight: false, completed: false });
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const acceptedJobId = useRef<string | null>(null);
  const previousAttempt = useRef<{ fingerprint: string; payload: Record<string, unknown> & { submissionId: string } } | null>(null);
  const [accuracy, setAccuracy] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const conversionGuard = useRef<GoogleAdsConversionGuard>({ sent: false });
  const submissionId = useRef<string | null>(null);
  const attribution = useRef<AttributionSnapshot | null>(null);
  const submissionGate = useRef<ConsultationSubmissionGate>({ inFlight: false, completed: false });
  const formRef = useRef<HTMLElement>(null);
  const analytics = useRef<ReturnType<typeof createConsultAnalytics> | null>(null);
  analytics.current ??= createConsultAnalytics({
    productionDeployment: googleAdsEnabled,
    measurementId: process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID,
  });
  const track = analytics.current;

  useEffect(() => {
    const view = () => {
      if (!submitted) track("consult_step_view", step);
    };
    view();
    // A visitor may grant analytics consent while already viewing this step.
    // Record only the currently visible step, never replay earlier steps.
    window.addEventListener(CONSENT_CHANGE_EVENT, view);
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, view);
  }, [step, submitted, track]);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide(current => (current + 1) % heroImages.length), 4500);
    return () => window.clearInterval(timer);
  }, []);

  const setText = (field: keyof FormValues, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
  };

  const setChoice = (field: ChoiceName, option: string, multiple = false) => {
    if (field === "barriers" && multiple && !values.barriers.includes(option) && values.barriers.length >= 3) {
      track("consult_validation_error", 4);
    }
    setValues(current => {
      if (!multiple) return { ...current, [field]: option };
      const selected = current[field] as string[];
      const toggled = selected.includes(option) ? selected.filter(item => item !== option) : [...selected, option];
      if (field === "discoveryChannels") {
        const channels = toggleDiscoveryChannel(current.discoveryChannels, option as DiscoveryChannel);
        return { ...current, discoveryChannels: options.discoveryChannels.filter(item => channels.includes(item)), discoveryOther: channels.includes("other") ? current.discoveryOther : "" };
      }
      if (field === "barriers" && !selected.includes(option) && selected.length >= 3) {
        setBarrierLimit(true);
        window.setTimeout(() => setBarrierLimit(false), 2000);
        return current;
      }
      return { ...current, [field]: toggled };
    });
  };

  const fieldValid = (field: keyof FormValues) => {
    const value = values[field];
    const limit = fieldLimits[field];
    if (limit && typeof value === "string" && value.length > limit) return false;
    if (["instagram", "lineId"].includes(field)) return true;
    if (field === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim());
    if (value === null) return true;
    return Array.isArray(value) ? value.length > 0 : typeof value === "boolean" ? value : value.trim().length > 0;
  };

  useEffect(() => {
    setErrors(current => {
      const next = new Set([...current].filter(field => !fieldValid(field as keyof FormValues)));
      return next.size === current.size && [...next].every(field => current.has(field)) ? current : next;
    });
  }, [values]);

  const validateFields = (fields: (keyof FormValues)[]) => {
    const invalid = fields.filter(field => !fieldValid(field));
    setErrors(current => {
      const next = new Set(current);
      fields.forEach(field => next.delete(field));
      invalid.forEach(field => next.add(field));
      return next;
    });
    return invalid;
  };

  const scrollToFirstError = () => window.setTimeout(() => {
    formRef.current?.querySelector(`.${styles.fieldError}.${styles.show}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 0);

  const goToStep = (next: number) => {
    setStep(next);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const nextStep = () => {
    if (submitting || submitted) return;
    if (validateFields(stepFields[step]).length) {
      track("consult_validation_error", step);
      return scrollToFirstError();
    }
    track("consult_step_complete", step);
    goToStep(step + 1);
  };

  const assessmentData = (): AssessmentData => ({
    name: values.name.trim(), nickname: values.nickname.trim(), email: values.email.trim(),
    instagram: values.instagram.trim() ? `@${values.instagram.trim().replace(/^@+/, "")}` : "",
    lineId: values.lineId.trim(), location: values.location, awareness: values.awareness,
    timeline: values.timeline, plan: values.plan, workIntention: values.workIntention,
    wantWork: ["有，這是我出發的重要原因之一", "還在考慮中"].includes(values.workIntention),
    goals: values.goals.join("、"), englishGoal: values.englishGoal, lifeChange: values.lifeChange.trim(),
    barriers: values.barriers.join("、"), cityPreference: values.cityPreference, budget: values.budget,
    resources: values.resources.join("、"), webinar: values.webinar.join("、"),
  });

  const submit = async () => {
    if (submissionGate.current.inFlight || submissionGate.current.completed) return;
    track("consult_submit_attempt");
    const data = assessmentData();
    const stage = classifyStage(data);
    const leadQuality = classifyLead(data);
    const stageInfo = getAssessmentContent(data, stage, values);
    const stageName = `${stageInfo.emoji} ${stageInfo.name}`;
    const fingerprint = JSON.stringify(values);
    if (previousAttempt.current && previousAttempt.current.fingerprint !== fingerprint) {
      if (!window.confirm("你已修改填答。先前提交是否接收仍未確認；繼續會以新的提交編號送出，可能產生另一筆評估。確定要送出修改後的內容嗎？")) return;
      submissionId.current = null;
      attribution.current = null;
      previousAttempt.current = null;
    }
    submissionId.current ??= crypto.randomUUID();
    const payload = {
      ...assessmentFormContract, submissionId: submissionId.current,
      contactConsent: values.contactConsent, marketingConsent: values.marketingConsent,
      discoveryChannels: values.discoveryChannels,
      discoveryOther: values.discoveryChannels.includes("other") ? values.discoveryOther.trim() : "",
      dcardExposure: null,
      name: data.name, nickname: data.nickname, email: data.email, instagram: data.instagram,
      lineId: data.lineId, location: data.location, awareness: data.awareness, timeline: data.timeline,
      plan: data.plan, workIntention: data.workIntention, wantWork: data.wantWork,
      englishGoal: data.englishGoal, cityPreference: data.cityPreference, budget: data.budget,
      goals: data.goals, lifeChange: data.lifeChange, barriers: data.barriers, resources: data.resources,
      webinar: data.webinar, stage, routeResult: getRouteRecommendation(data),
      blockerDiagnosis: getBlockerDiagnosis(data.barriers), stageName, stageDescription: stageInfo.description,
      nextSteps: stageInfo.nextSteps, followUp: stageInfo.followUp, leadQuality, teamEmail: TEAM_EMAIL,
      resourceLink: RESOURCE_LINK, discountPrice: WEBINAR_DISCOUNT.discount_price,
      originalPrice: WEBINAR_DISCOUNT.original_price,
      submittedAt: new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei" }),
    };
    try {
      await runConsultationSubmission({
        gate: submissionGate.current,
        validate: () => {
          for (let target = 1; target <= 5; target += 1) {
            if (validateFields(stepFields[target]).length) {
              track("consult_validation_error", target);
              goToStep(target);
              scrollToFirstError();
              return false;
            }
          }
          track("consult_step_complete", 5);
          return true;
        },
        request: () => {
          setSubmitError("");
          attribution.current = getAttributionTracker().snapshot(attribution.current);
          previousAttempt.current ??= { fingerprint, payload };
          return requestConsultation({ ...previousAttempt.current.payload, ...submissionAttribution(attribution.current.data, attribution.current.history) });
        },
        onResolved: ack => {
          acceptedJobId.current = ack.jobId;
          trackConsultationConversion(conversionGuard.current, {
            productionDeployment: googleAdsEnabled,
          }, payload.submissionId, { email: payload.email });
          track("consult_submit_success", undefined, payload.submissionId, { email: payload.email });
          try { if (ack.metaAssessmentEventId === payload.submissionId) trackMetaAssessmentPixel(ack.metaAssessmentEventId); }
          catch { /* Optional measurement cannot interrupt the complete assessment result. */ }
          setResult({ data, stageInfo, stageName, leadQuality });
          setSubmitted(true);
          formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        },
        onSubmittingChange: setSubmitting,
      });
    } catch {
      setSubmitError(RECEIPT_UNCONFIRMED);
    }
  };

  const submitAccuracy = async (answer: string) => {
    if (!result || accuracy || feedbackGate.current.inFlight || !submissionId.current || !acceptedJobId.current) return;
    setFeedbackError("");
    const feedbackPayload = {
      submissionId: submissionId.current, jobId: acceptedJobId.current,
      type: "accuracy_feedback", name: result.data.name, nickname: result.data.nickname,
      email: result.data.email, stageName: result.stageName, leadQuality: result.leadQuality,
      accuracyAnswer: answer, submittedAt: new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei" }),
    };
    try {
      await runConsultationSubmission({
        gate: feedbackGate.current, validate: () => true,
        request: () => runAccuracyFeedbackSubmission(() => requestConsultation(feedbackPayload, true)),
        onResolved: () => setAccuracy(answer), onSubmittingChange: setFeedbackSubmitting,
      });
    } catch {
      setFeedbackError("尚未確認是否成功接收回饋，請稍後再試。重試可能重複記錄回饋。");
    }
  };

  const textField = (id: keyof FormValues, label: string, required: boolean, hint: string, placeholder: string, type = "text") => (
    <div className={styles.fieldGroup}>
      <label className={styles.fieldLabel} htmlFor={id}>{label}{required && <span className={styles.required}>*</span>}{hint && <span className={styles.fieldHint}>{hint}</span>}</label>
      <input className={styles.textInput} id={id} type={type} placeholder={placeholder} required={required} maxLength={fieldLimits[id]} value={values[id] as string} onChange={event => setText(id, id === "instagram" ? event.target.value.replace(/^@+/, "") : event.target.value)} aria-invalid={errors.has(id)} aria-describedby={`${id}-error`} />
      <FieldError field={id} errors={errors} />
    </div>
  );

  const optionField = (name: ChoiceName, label: string, required: boolean, hint = "", multiple = false, singleColumn = false) => (
    <div className={styles.fieldGroup}>
      <div className={styles.fieldLabel} id={`${name}-label`}>{label}{required && <span className={styles.required}>*</span>}{hint && <span className={cx(styles.fieldHint, name === "barriers" && barrierLimit && styles.limitError)}>{name === "barriers" && barrierLimit ? "最多只能選 3 個" : hint}</span>}</div>
      <OptionGroup name={name} values={options[name]} value={values[name] ?? ""} onChange={value => setChoice(name, value, multiple)} multiple={multiple} singleColumn={singleColumn} />
      <FieldError field={name} errors={errors} message={name === "barriers" && values.barriers.length > 3 ? "最多只能選 3 個" : undefined} />
    </div>
  );

  return (
    <main className={styles.page}>
      <section className={styles.carouselHero} aria-label="哩來出發計畫精選照片">
        <div className={styles.carouselTrack} style={{ transform: `translateX(-${slide * 100}%)` }}>
          {heroImages.map((image, index) => <div key={image.src} className={cx(styles.carouselSlide, index === slide && styles.active)}><img src={image.src} alt={image.alt} loading={index === 0 ? "eager" : "lazy"} /></div>)}
        </div>
        <button type="button" className={cx(styles.carouselArrow, styles.prev)} onClick={() => setSlide(current => (current - 1 + heroImages.length) % heroImages.length)} aria-label="上一張">←</button>
        <button type="button" className={cx(styles.carouselArrow, styles.next)} onClick={() => setSlide(current => (current + 1) % heroImages.length)} aria-label="下一張">→</button>
        <div className={styles.carouselContent}>
          <div className={styles.carouselBadge}>哩來出發計畫</div>
          <h1>每個想出發的人，<br />都需要先看懂自己。</h1>
          <p>填寫出發計畫，我們幫你判斷目前的出發階段<br />與最適合你的下一步。</p>
          <a href="#form" className={styles.btnHero}>開始免費出發評估</a>
          <p className={styles.heroTagline}>一起把夢，過成生活。</p>
        </div>
        <div className={styles.carouselDots}>{heroImages.map((_, index) => <button key={index} type="button" className={cx(styles.carouselDot, index === slide && styles.active)} onClick={() => setSlide(index)} aria-label={`第 ${index + 1} 張`} />)}</div>
      </section>

      <section className={styles.benefits}>
        <p className={styles.sectionLabel}>完成表單後，你將獲得</p>
        <h2 className={styles.sectionTitle}>先看懂自己，再出發</h2>
        <div className={styles.benefitsGrid}>{benefits.map(([title, copy], index) => <article className={styles.benefitCard} key={title}><div className={styles.benefitNum}>{index + 1}</div><h3>{title}</h3><p>{copy}</p></article>)}</div>
        <div className={styles.earlyBird}><div><h4>依照自己的需求選擇下一步</h4><p>{nextStepInvitation}</p></div></div>
      </section>

      <section className={styles.formSection} id="form" ref={formRef}>
        <div className={styles.formContainer}>
          {!submitted && <div className={styles.formProgress} aria-label={`表單進度：第 ${step} 步，共 5 步`}>{[1,2,3,4,5].map(item => <span key={item} className={cx(styles.progressDot, item === step && styles.active, item < step && styles.done)} />)}</div>}
          {!submitted && <div aria-live="polite" className={styles.srOnly}>{errors.size ? "請修正標示的欄位" : ""}</div>}

          {!submitted && <form
            id="consult-assessment"
            name="consult-assessment"
            aria-label="出發評估"
            noValidate
            onSubmit={event => {
              event.preventDefault();
              if (step === 5) void submit();
            }}
            onKeyDown={event => {
              // Preserve existing text-input Enter behavior, including IME confirmation.
              // Textareas and buttons retain their native keyboard behavior.
              if (event.key === "Enter" && event.target instanceof HTMLInputElement) event.preventDefault();
            }}
            onChangeCapture={event => {
              const target = event.target;
              if ((target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) && target.value.trim()) {
                track("consult_form_start");
              }
            }}
          >
          {!submitted && step === 1 && <div className={cx(styles.formStep, styles.active)}>
            <div className={styles.stepHeader}><p className={styles.stepNum}>SECTION 01 / 05</p><h2 className={styles.stepTitle}>先認識一下你</h2><p className={styles.stepDesc}>填寫評估結果會寄到你的 Email，請確認正確。</p></div>
            <p className={styles.privacyNotice}>{privacyNotice.short} <a href={privacyNotice.url} target="_blank" rel="noreferrer">個人資料蒐集告知聲明（另開分頁）</a></p>
            {textField("name", "姓名", true, "", "你的名字")}
            {textField("nickname", "暱稱", true, "你希望哩來如何稱呼你？", "暱稱（英文 / 中文都可以）")}
            {textField("email", "Email", true, "評估結果與資料包將寄到這裡", "your@email.com", "email")}
            <div className={styles.fieldGroup}><label className={styles.fieldLabel} htmlFor="instagram">Instagram 帳號<span className={styles.fieldHint}>溝通更方便，推薦留！（選填）</span></label><div className={styles.igInputWrapper}><span className={styles.igPrefix}>@</span><input className={styles.textInput} id="instagram" placeholder="your_handle" maxLength={100} value={values.instagram} onChange={event => setText("instagram", event.target.value.replace(/^@+/, ""))} aria-describedby="instagram-error" /></div><FieldError field="instagram" errors={errors} /></div>
            {textField("lineId", "Line ID", false, "也可以透過 Line 聯繫，選填", "你的 Line ID")}
            {optionField("location", "目前所在地", true)}
            <div className={styles.formNav}><span /><button type="button" className={styles.btnNext} onClick={nextStep}>繼續 →</button></div>
          </div>}

          {!submitted && step === 2 && <div className={cx(styles.formStep, styles.active)}>
            <div className={styles.stepHeader}><p className={styles.stepNum}>SECTION 02 / 05</p><h2 className={styles.stepTitle}>你目前在哪個出發階段？</h2><p className={styles.stepDesc}>沒有對錯，誠實最有幫助。</p></div>
            {optionField("awareness", "你目前對愛爾蘭的了解程度是？", true)}
            {optionField("timeline", "你預計什麼時候出發？", true)}
            {optionField("plan", "你目前比較感興趣的方案是？", true)}
            <div className={styles.formNav}><button type="button" className={styles.btnBack} onClick={() => goToStep(1)}>← 返回</button><button type="button" className={styles.btnNext} onClick={nextStep}>繼續 →</button></div>
          </div>}

          {!submitted && step === 3 && <div className={cx(styles.formStep, styles.active)}>
            <div className={styles.stepHeader}><p className={styles.stepNum}>SECTION 03 / 05</p><h2 className={styles.stepTitle}>你為什麼想出發？</h2><p className={styles.stepDesc}>可複選，選出最符合你的原因。</p></div>
            {optionField("workIntention", "你有沒有打算在愛爾蘭工作？", true, "", false, true)}
            {optionField("goals", "你考慮去愛爾蘭，主要是為了什麼？", true, "可複選", true)}
            {optionField("englishGoal", "英文提升對你來說是？", true, "", false, true)}
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="lifeChange">如果真的去愛爾蘭，你最希望這趟旅程幫你改變什麼？（選填）</label>
              <p id="lifeChange-hint" className={styles.fieldHint}>寫下你希望透過這趟旅程達成的目標，或對未來生活的期待。沒有標準答案，不需要提供身分證號、護照資訊、健康狀況或其他敏感個人資料。</p>
              <textarea className={styles.textInput} id="lifeChange" placeholder="僅分享與出發計畫相關的內容" rows={5} maxLength={3000} value={values.lifeChange} onChange={event => setText("lifeChange", event.target.value)} aria-describedby="lifeChange-hint" />
            </div>
            <div className={styles.formNav}><button type="button" className={styles.btnBack} onClick={() => goToStep(2)}>← 返回</button><button type="button" className={styles.btnNext} onClick={nextStep}>繼續 →</button></div>
          </div>}

          {!submitted && step === 4 && <div className={cx(styles.formStep, styles.active)}>
            <div className={styles.stepHeader}><p className={styles.stepNum}>SECTION 04 / 05</p><h2 className={styles.stepTitle}>現在最卡住你的是什麼？</h2><p className={styles.stepDesc}>說出來，才能幫你找出路。</p></div>
            {optionField("barriers", "你現在最卡住的地方是什麼？", true, "最多選 3 個", true)}
            {optionField("cityPreference", "你對城市有偏好嗎？", true, "", false, true)}
            {optionField("budget", "你大概可以準備多少錢出發？", true, "含學費與前期準備費用，不含個人零用")}
            {optionField("resources", "你希望哩來優先提供哪一類資訊？", true, "可複選", true)}
            <div className={styles.formNav}><button type="button" className={styles.btnBack} onClick={() => goToStep(3)}>← 返回</button><button type="button" className={styles.btnNext} onClick={nextStep}>繼續 →</button></div>
          </div>}

          {!submitted && step === 5 && <div className={cx(styles.formStep, styles.active)}>
            <div className={styles.stepHeader}><p className={styles.stepNum}>SECTION 05 / 05</p><h2 className={styles.stepTitle}>最後一步了！</h2><p className={styles.stepDesc}>選填感興趣的主題、認識哩來的管道，以及你的聯繫偏好。</p></div>
            {optionField("webinar", "如果哩來未來有主題說明會，你會想參加哪一類？", false, "可複選，選填", true)}
            {optionField("discoveryChannels", `${DISCOVERY_QUESTION}（可複選、選填）`, false, "", true)}
            {values.discoveryChannels.includes("other") && textField("discoveryOther", "其他管道（選填）", false, "最多 200 字元", "其他認識哩來的管道")}
            <div className={styles.fieldGroup}>
              <h3 className={styles.fieldLabel}>關於你的資料與聯繫偏好</h3>
              <p className={styles.privacyNotice}>{privacyNotice.full}<a href={privacyNotice.url} target="_blank" rel="noreferrer">《個人資料蒐集告知聲明》（另開分頁）</a>。</p>
              {contactPreferences.map(({ field, label, hint }) => <div key={field}>
                <label className={cx(styles.consentItem, values[field] && styles.checked)}>
                  <input type="checkbox" name={field} checked={values[field]} onChange={event => setValues(current => ({ ...current, [field]: event.target.checked }))} aria-describedby={`${field}-hint`} />
                  <span className={styles.consentText}>{label}</span>
                </label>
                <p id={`${field}-hint`} className={styles.preferenceHint}>{hint}</p>
              </div>)}
            </div>
            {submitError && <p role="alert" id="consult-submit-error">{submitError}</p>}
            <div className={styles.formNav}><button type="button" className={styles.btnBack} onClick={() => goToStep(4)}>← 返回</button><button type="submit" className={styles.btnSubmit} disabled={submitting} aria-describedby={submitError ? "consult-submit-error" : undefined}>{submitting && <span className={styles.spinner} />}{submitting ? "正在送出資料，請稍等……" : "取得我的出發評估 🍀"}</button></div>
          </div>}

          </form>}

          {submitted && result && <div className={cx(styles.successScreen, styles.show)} aria-live="polite">
            <div className={styles.successIcon}>🍀</div><h2 className={styles.successTitle}>你的出發評估來了</h2>
            <p>已確認接收你的評估資料；這不代表 PDF 已生成或 Email 已寄出。</p>
            <div className={styles.stageBadge}>{result.stageInfo.emoji} 你目前是「{result.stageInfo.name}」</div>
            <div className={styles.resultSummary}>{result.stageInfo.description}</div>
            <div className={styles.resultDiagnosis}>{getBlockerDiagnosis(result.data.barriers)}</div>
            <div className={styles.resultNextsteps}><strong>建議你的下一步</strong>{result.stageInfo.nextSteps.split("\n").filter(Boolean).map(item => <div key={item} className={styles.nextStepItem}>{item}</div>)}{getTimeAnchor(result.data.timeline, result.data.plan) && <div className={styles.timeAnchor}>⏰ {getTimeAnchor(result.data.timeline, result.data.plan)}</div>}</div>
            <StageCta type={result.stageInfo.cta} followUp={result.stageInfo.followUp} />
            <p className={styles.resultEmailHint}>完整報告與 PDF 由 Email 提供，與兩項選填授權無關。若未收到，可透過上方 LINE 或 Email 入口詢問。</p>
            {!accuracy ? <div className={styles.accuracyCheck}>{feedbackError && <p role="alert">{feedbackError}</p>}<p className={styles.accuracyQuestion}>這個評估結果準嗎？</p><p>回饋僅用於改善評估，不代表額外的聯繫或行銷授權。</p><div className={styles.accuracyOptions}>{["很準 😊", "還好 🤔", "不太準 😕"].map(label => <button key={label} type="button" className={cx(styles.accuracyBtn, label.startsWith("不太準") && styles.accuracyBtnMiss)} disabled={feedbackSubmitting} onClick={() => submitAccuracy(label.split(" ")[0])}>{label}</button>)}</div></div> : <div className={styles.accuracyDone}><p>{accuracy === "很準" ? "太好了！很高興這個評估對你有幫助 🍀" : accuracy === "還好" ? "謝謝你的回饋，我們會繼續優化評估邏輯！" : "謝謝你告訴我們，我們會用來改善評估。若想重新討論，你可以自行透過上方 LINE 或 Email 入口預約免費諮詢。"}</p></div>}
            <p className={styles.signature}>哩來愛爾蘭 · 一起把夢，過成生活。</p>
          </div>}
        </div>
      </section>

      <section className={styles.faqSection}>
        <div className={styles.faqContainer}><p className={styles.sectionLabel}>FREQUENTLY ASKED</p><h2 className={cx(styles.sectionTitle, styles.faqTitle)}>常見問題</h2>
          {faqs.map(([question, answer], index) => <article key={question} className={cx(styles.faqItem, openFaq === index && styles.open)}><button type="button" className={styles.faqQuestion} aria-expanded={openFaq === index} onClick={() => setOpenFaq(current => current === index ? null : index)}><span>{question}</span><span className={styles.faqToggle}>+</span></button><div className={styles.faqAnswer}>{answer}</div></article>)}
        </div>
      </section>
    </main>
  );
}
